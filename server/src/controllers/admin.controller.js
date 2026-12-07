// Implements system-wide administration with audit records and safe account controls.
const User = require('../models/User');
const Organization = require('../models/Organization');
const Handover = require('../models/Handover');
const Task = require('../models/Task');
const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const activityService = require('../services/activity.service');
const { HANDOVER_STATUSES, ROLES } = require('../utils/constants');

function escapedRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function paginationFor(query) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  return { page, limit, skip: (page - 1) * limit };
}

function paginatedResponse(data, page, limit, total) {
  return {
    success: true,
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

async function findOrganizationOrThrow(id) {
  const organization = await Organization.findById(id);
  if (!organization) {
    throw new ApiError(404, 'Organization not found.');
  }
  return organization;
}

async function ensureAdminRemains(user, nextRole, nextIsActive) {
  const removesActiveAdmin = user.role === 'admin'
    && user.isActive
    && (nextRole !== 'admin' || !nextIsActive);
  if (removesActiveAdmin && await User.countDocuments({ role: 'admin', isActive: true }) <= 1) {
    throw new ApiError(400, 'The last active admin cannot be demoted or deactivated.');
  }
}

exports.getOverview = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const firstDay = new Date(today);
  firstDay.setUTCDate(firstDay.getUTCDate() - 13);

  const [
    users,
    organizations,
    handovers,
    tasks,
    documents,
    notifications,
    activities,
    userRoleRows,
    handoverStatusRows,
    organizationTypeRows,
    activityRows,
  ] = await Promise.all([
    User.countDocuments(),
    Organization.countDocuments(),
    Handover.countDocuments(),
    Task.countDocuments(),
    Document.countDocuments(),
    Notification.countDocuments(),
    Activity.countDocuments(),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Handover.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Handover.aggregate([
      {
        $lookup: {
          from: Organization.collection.name,
          localField: 'organization',
          foreignField: '_id',
          as: 'organizationRecord',
        },
      },
      { $unwind: { path: '$organizationRecord', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$organizationRecord.type', 'unassigned'] },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Activity.aggregate([
      { $match: { createdAt: { $gte: firstDay, $lte: new Date() } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' },
          },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);
  const userCounts = Object.fromEntries(userRoleRows.map((row) => [row._id, row.count]));
  const handoverCounts = Object.fromEntries(handoverStatusRows.map((row) => [row._id, row.count]));
  const activityCounts = Object.fromEntries(activityRows.map((row) => [row._id, row.count]));
  const activityPerDay = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(firstDay);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { date: key, count: activityCounts[key] || 0 };
  });

  return res.json({
    success: true,
    data: {
      counts: { users, organizations, handovers, tasks, documents, notifications, activities },
      usersByRole: ROLES.map((role) => ({ role, count: userCounts[role] || 0 })),
      handoversByStatus: HANDOVER_STATUSES.map((status) => ({
        status,
        count: handoverCounts[status] || 0,
      })),
      handoversByOrganizationType: organizationTypeRows.map((row) => ({
        type: row._id,
        count: row.count,
      })),
      activityPerDay,
    },
  });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginationFor(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) {
    const search = new RegExp(escapedRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: search }, { email: search }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .populate('organization', 'name type')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  return res.json(paginatedResponse(users, page, limit, total));
});

exports.createUser = asyncHandler(async (req, res) => {
  if (await User.exists({ email: req.body.email.toLowerCase() })) {
    throw new ApiError(409, 'Email already exists.');
  }
  let organization;
  if (req.body.organization) {
    organization = await findOrganizationOrThrow(req.body.organization);
  }
  const user = await User.create({
    name: req.body.name,
    email: req.body.email.toLowerCase(),
    password: req.body.password,
    role: req.body.role,
    organization: organization && organization._id,
    department: req.body.department,
    designation: req.body.designation,
    phone: req.body.phone,
  });
  await activityService.logActivity({
    user: req.user._id,
    organization: user.organization,
    action: 'user_created',
    description: `${req.user.name} created account ${user.email}.`,
    meta: { targetUser: user._id },
  });
  return res.status(201).json({
    success: true,
    data: user,
    message: 'User created successfully.',
  });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  const fields = ['name', 'role', 'isActive', 'organization'];
  if (!fields.some((field) => Object.prototype.hasOwnProperty.call(req.body, field))) {
    throw new ApiError(400, 'Provide at least one supported user field to update.');
  }

  const nextRole = req.body.role || user.role;
  const nextIsActive = Object.prototype.hasOwnProperty.call(req.body, 'isActive')
    ? req.body.isActive
    : user.isActive;
  await ensureAdminRemains(user, nextRole, nextIsActive);

  if (Object.prototype.hasOwnProperty.call(req.body, 'name')) user.name = req.body.name;
  if (Object.prototype.hasOwnProperty.call(req.body, 'role')) user.role = req.body.role;
  if (Object.prototype.hasOwnProperty.call(req.body, 'isActive')) user.isActive = req.body.isActive;
  if (Object.prototype.hasOwnProperty.call(req.body, 'organization')) {
    user.organization = req.body.organization
      ? (await findOrganizationOrThrow(req.body.organization))._id
      : undefined;
  }

  const roleChanged = user.isModified('role');
  await user.save();
  await activityService.logActivity({
    user: req.user._id,
    organization: user.organization,
    action: roleChanged ? 'role_changed' : 'user_updated',
    description: roleChanged
      ? `${req.user.name} changed ${user.email}'s role to ${user.role}.`
      : `${req.user.name} updated ${user.email}'s account.`,
    meta: { targetUser: user._id },
  });
  return res.json({
    success: true,
    data: user,
    message: 'User updated successfully.',
  });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own account.');
  }
  await ensureAdminRemains(user, 'member', false);
  await user.deleteOne();
  await activityService.logActivity({
    user: req.user._id,
    organization: user.organization,
    action: 'user_deleted',
    description: `${req.user.name} deleted ${user.email}'s account.`,
    meta: { targetUser: user._id },
  });
  return res.json({ success: true, message: 'User deleted successfully.' });
});

exports.listHandovers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginationFor(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.organization) filter.organization = req.query.organization;
  if (req.query.search) {
    const search = new RegExp(escapedRegex(req.query.search.trim()), 'i');
    filter.$or = [{ title: search }, { description: search }, { organizationName: search }];
  }

  const [handovers, total] = await Promise.all([
    Handover.find(filter)
      .select('title organization organizationName department outgoingPerson successor status completenessScore createdBy updatedAt')
      .populate('organization', 'name type')
      .populate('createdBy', 'name email')
      .populate('successor.user', 'name email designation')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Handover.countDocuments(filter),
  ]);
  return res.json(paginatedResponse(handovers, page, limit, total));
});

exports.listActivities = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginationFor(req.query);
  const filter = {};
  if (req.query.user) filter.user = req.query.user;
  if (req.query.action) filter.action = req.query.action;

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('user', 'name email')
      .populate('handover', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Activity.countDocuments(filter),
  ]);
  return res.json(paginatedResponse(activities, page, limit, total));
});
