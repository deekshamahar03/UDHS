// Lists organizations visible to a user and manages admin/manager updates.
const Organization = require('../models/Organization');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const activityService = require('../services/activity.service');

const editableFields = ['name', 'type', 'description', 'website'];

exports.listOrganizations = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && !req.user.organization) {
    return res.json({ success: true, data: [] });
  }

  const query = req.user.role === 'admin' ? {} : { _id: req.user.organization };
  const organizations = await Organization.find(query).sort({ name: 1 }).lean();
  return res.json({ success: true, data: organizations });
});

exports.createOrganization = asyncHandler(async (req, res) => {
  const organization = await Organization.create({
    name: req.body.name,
    type: req.body.type,
    description: req.body.description,
    website: req.body.website,
    createdBy: req.user._id,
  });
  await activityService.logActivity({
    user: req.user._id,
    organization: organization._id,
    action: 'organization_created',
    description: `${req.user.name} created ${organization.name}.`,
  });
  return res.status(201).json({
    success: true,
    data: organization,
    message: 'Organization created successfully.',
  });
});

exports.updateOrganization = asyncHandler(async (req, res) => {
  const organization = await Organization.findById(req.params.id);
  if (!organization) {
    throw new ApiError(404, 'Organization not found.');
  }

  const isAdmin = req.user.role === 'admin';
  const belongsToManager = req.user.role === 'manager'
    && String(req.user.organization) === String(organization._id);
  if (!isAdmin && !belongsToManager) {
    throw new ApiError(403, 'You do not have permission to update this organization.');
  }

  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      organization[field] = req.body[field];
    }
  }
  await organization.save();
  await activityService.logActivity({
    user: req.user._id,
    organization: organization._id,
    action: 'organization_updated',
    description: `${req.user.name} updated ${organization.name}.`,
  });
  return res.json({
    success: true,
    data: organization,
    message: 'Organization updated successfully.',
  });
});
