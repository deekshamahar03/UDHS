// Implements handover lifecycle endpoints with resource-level permission checks.
const Handover = require('../models/Handover');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const access = require('../services/access.service');
const activityService = require('../services/activity.service');
const completenessService = require('../services/completeness.service');
const { removeStoredFile } = require('../utils/fileStorage');

const listFields = 'title organization organizationName department outgoingPerson successor status completenessScore createdBy updatedAt';
const handoverFields = [
  'title', 'department', 'description', 'responsibilities', 'contacts',
  'dependencies', 'upcomingDeadlines', 'notes',
];

function escapedRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findHandoverOrThrow(id) {
  const handover = await Handover.findById(id);
  if (!handover) {
    throw new ApiError(404, 'Handover not found.');
  }
  return handover;
}

async function resolveOrganization(user, input, existing) {
  const requestedId = input.organization
    || (existing ? existing.organization : user.organization);
  if (requestedId) {
    if (user.role !== 'admin' && String(user.organization) !== String(requestedId)) {
      throw new ApiError(403, 'You can only use your own organization.');
    }

    const organization = await Organization.findById(requestedId);
    if (!organization) {
      throw new ApiError(404, 'Organization not found.');
    }
    return { organization: organization._id, organizationName: organization.name };
  }

  if (input.organization && user.role !== 'admin') {
    throw new ApiError(403, 'You can only use your own organization.');
  }

  const organizationName = input.organizationName
    || (existing && existing.organizationName);
  if (!organizationName) {
    throw new ApiError(400, 'Organization name is required when no organization is selected.');
  }
  return { organization: undefined, organizationName };
}

async function normalizeSuccessor(input, existing) {
  if (!input) {
    return existing;
  }
  if (!input.user) {
    return {
      name: input.name || '',
      email: input.email || '',
      designation: input.designation || '',
      startDate: input.startDate,
    };
  }

  const user = await User.findById(input.user).select('name email designation isActive');
  if (!user || !user.isActive) {
    throw new ApiError(400, 'Successor must be an active registered user.');
  }
  return {
    user: user._id,
    name: user.name,
    email: user.email,
    designation: user.designation,
    startDate: input.startDate,
  };
}

exports.listHandovers = asyncHandler(async (req, res) => {
  const conditions = [access.visibleHandoverFilter(req.user, req.query.role || 'all')];
  if (req.query.status) {
    conditions.push({ status: req.query.status });
  }
  if (req.query.search) {
    const search = new RegExp(escapedRegex(req.query.search), 'i');
    conditions.push({ $or: [{ title: search }, { description: search }, { organizationName: search }] });
  }

  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const sortMap = {
    createdAt: { createdAt: 1 },
    '-createdAt': { createdAt: -1 },
    updatedAt: { updatedAt: 1 },
    '-updatedAt': { updatedAt: -1 },
    title: { title: 1 },
    '-title': { title: -1 },
    completenessScore: { completenessScore: 1 },
    '-completenessScore': { completenessScore: -1 },
  };
  const filter = conditions.length === 1 ? conditions[0] : { $and: conditions };
  const [handovers, total] = await Promise.all([
    Handover.find(filter)
      .select(listFields)
      .populate('organization', 'name type')
      .populate('createdBy', 'name email')
      .populate('successor.user', 'name email designation')
      .sort(sortMap[req.query.sort] || { updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Handover.countDocuments(filter),
  ]);

  return res.json({
    success: true,
    data: handovers,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.createHandover = asyncHandler(async (req, res) => {
  const organization = await resolveOrganization(req.user, req.body);
  const outgoingInput = req.body.outgoingPerson || {};
  const successor = await normalizeSuccessor(req.body.successor);
  const handover = await Handover.create({
    ...Object.fromEntries(handoverFields
      .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
      .map((field) => [field, req.body[field]])),
    ...organization,
    outgoingPerson: {
      user: req.user._id,
      name: outgoingInput.name || req.user.name,
      email: outgoingInput.email || req.user.email,
      designation: outgoingInput.designation || req.user.designation,
      lastWorkingDate: outgoingInput.lastWorkingDate,
    },
    successor,
    createdBy: req.user._id,
    status: 'draft',
  });

  const completeness = await completenessService.calculateCompleteness(handover._id);
  handover.completenessScore = completeness.score;
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'handover_created',
    description: `${req.user.name} created “${handover.title}”.`,
  });
  return res.status(201).json({
    success: true,
    data: handover,
    message: 'Handover draft created successfully.',
  });
});

exports.getHandover = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canView(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to view this handover.');
  }

  const completeness = await completenessService.calculateCompleteness(handover._id);
  handover.completenessScore = completeness.score;
  await handover.populate([
    { path: 'organization', select: 'name type description website' },
    { path: 'createdBy', select: 'name email designation' },
    { path: 'outgoingPerson.user', select: 'name email designation' },
    { path: 'successor.user', select: 'name email designation' },
    { path: 'review.reviewedBy', select: 'name email' },
  ]);
  const [taskSummary] = await Task.aggregate([
    { $match: { handover: handover._id } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
      },
    },
  ]);
  const tasks = taskSummary
    ? {
      total: taskSummary.total,
      completed: taskSummary.completed,
      pending: taskSummary.pending,
      inProgress: taskSummary.inProgress,
    }
    : { total: 0, completed: 0, pending: 0, inProgress: 0 };
  const documents = await Document.find({ handover: handover._id })
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });
  const data = handover.toObject();
  data.tasks = tasks;
  data.documents = documents.map((document) => document.toJSON());
  data.taskProgress = {
    total: tasks.total,
    completed: tasks.completed,
    percentage: tasks.total ? Math.round((tasks.completed / tasks.total) * 100) : 0,
  };
  data.completeness = completeness;
  return res.json({ success: true, data });
});

exports.getHandoverCompleteness = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canView(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to view this handover.');
  }
  const completeness = await completenessService.calculateCompleteness(handover._id);
  return res.json({ success: true, data: completeness });
});

exports.updateHandover = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canEdit(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to edit this handover.');
  }

  const organizationChanged = Object.prototype.hasOwnProperty.call(req.body, 'organization')
    || Object.prototype.hasOwnProperty.call(req.body, 'organizationName');
  if (organizationChanged) {
    Object.assign(handover, await resolveOrganization(req.user, req.body, handover));
  }
  for (const field of handoverFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      handover[field] = req.body[field];
    }
  }
  if (req.body.outgoingPerson) {
    handover.outgoingPerson = {
      ...req.body.outgoingPerson,
      user: handover.outgoingPerson.user || req.user._id,
    };
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'successor')) {
    handover.successor = await normalizeSuccessor(req.body.successor);
  }

  await handover.save();
  const completeness = await completenessService.calculateCompleteness(handover._id);
  handover.completenessScore = completeness.score;
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'handover_updated',
    description: `${req.user.name} updated “${handover.title}”.`,
  });
  return res.json({
    success: true,
    data: handover,
    message: 'Handover updated successfully.',
  });
});

exports.deleteHandover = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canDelete(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to delete this handover.');
  }

  const documents = await Document.find({ handover: handover._id }).select('file.path').lean();
  for (const document of documents) {
    if (document.file && document.file.path) {
      await removeStoredFile(document.file.path);
    }
  }
  await Promise.all([
    Task.deleteMany({ handover: handover._id }),
    Document.deleteMany({ handover: handover._id }),
    Notification.deleteMany({ handover: handover._id }),
    handover.deleteOne(),
  ]);
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'handover_deleted',
    description: `${req.user.name} deleted “${handover.title}”.`,
  });
  return res.json({ success: true, message: 'Handover deleted successfully.' });
});

exports.getHandoverActivities = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canView(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to view this handover.');
  }

  const activities = await Activity.find({ handover: handover._id })
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .lean();
  return res.json({ success: true, data: activities });
});
