// Implements registration, login, and self-service account endpoints.
const User = require('../models/User');
const Organization = require('../models/Organization');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const activityService = require('../services/activity.service');

const organizationFields = 'name type description website';

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, organizationName, organizationType } = req.body;
  let user;
  let createdOrganization;

  try {
    user = await User.create({ name, email, password });

    if (organizationName) {
      let organization = await Organization.findOne({ name: organizationName });
      if (!organization) {
        organization = await Organization.create({
          name: organizationName,
          type: organizationType || 'other',
          createdBy: user._id,
        });
        createdOrganization = organization;
      }

      user.organization = organization._id;
      await user.save();
    }
  } catch (error) {
    if (user) {
      await User.deleteOne({ _id: user._id });
    }
    throw error;
  }

  if (createdOrganization) {
    await activityService.logActivity({
      user: user._id,
      organization: createdOrganization._id,
      action: 'organization_created',
      description: `${user.name} created ${createdOrganization.name}.`,
    });
  }

  const populatedUser = await User.findById(user._id).select('-password')
    .populate('organization', organizationFields);
  await activityService.logActivity({
    user: user._id,
    organization: user.organization,
    action: 'user_registered',
    description: `${user.name} registered an account.`,
  });
  return res.status(201).json({
    success: true,
    data: { token: generateToken(user), user: populatedUser },
    message: 'Account created successfully.',
  });
});

exports.login = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLogin = new Date();
  await user.save();
  await activityService.logActivity({
    user: user._id,
    organization: user.organization,
    action: 'user_logged_in',
    description: `${user.name} logged in.`,
  });
  const populatedUser = await User.findById(user._id).select('-password')
    .populate('organization', organizationFields);
  return res.json({
    success: true,
    data: { token: generateToken(user), user: populatedUser },
    message: 'Logged in successfully.',
  });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password')
    .populate('organization', organizationFields);
  return res.json({ success: true, data: user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'department', 'designation'];
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      req.user[field] = req.body[field];
    }
  }

  await req.user.save();
  await activityService.logActivity({
    user: req.user._id,
    organization: req.user.organization,
    action: 'user_updated',
    description: `${req.user.name} updated their profile.`,
  });
  const user = await User.findById(req.user._id).select('-password')
    .populate('organization', organizationFields);
  return res.json({
    success: true,
    data: user,
    message: 'Profile updated successfully.',
  });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = req.body.newPassword;
  await user.save();
  await activityService.logActivity({
    user: user._id,
    organization: user.organization,
    action: 'password_changed',
    description: `${user.name} changed their password.`,
  });
  return res.json({ success: true, message: 'Password changed successfully.' });
});

exports.logout = asyncHandler(async (req, res) => {
  await activityService.logActivity({
    user: req.user._id,
    organization: req.user.organization,
    action: 'user_logged_out',
    description: `${req.user.name} logged out.`,
  });
  return res.json({ success: true, message: 'Logged out successfully.' });
});
