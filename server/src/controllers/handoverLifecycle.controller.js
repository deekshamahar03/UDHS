// Handles handover submit, review, and completion transitions.
const Handover = require('../models/Handover');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const access = require('../services/access.service');
const activityService = require('../services/activity.service');
const notificationService = require('../services/notification.service');
const completenessService = require('../services/completeness.service');

async function findHandoverOrThrow(id) {
  const handover = await Handover.findById(id);
  if (!handover) {
    throw new ApiError(404, 'Handover not found.');
  }
  return handover;
}

exports.submitHandover = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canEdit(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to submit this handover.');
  }
  if (!['draft', 'rejected'].includes(handover.status)) {
    throw new ApiError(400, 'Only draft or rejected handovers can be submitted.');
  }
  if (!handover.successor || !handover.successor.user) {
    throw new ApiError(400, 'Assign an active registered successor before submitting.');
  }
  if (!handover.description) {
    throw new ApiError(400, 'Add a description before submitting.');
  }

  handover.status = 'pending';
  handover.submittedAt = new Date();
  handover.review = undefined;
  await handover.save();
  const completeness = await completenessService.calculateCompleteness(handover._id);
  handover.completenessScore = completeness.score;
  await notificationService.createNotification({
    user: handover.successor.user,
    type: 'handover_assigned',
    title: 'New handover assigned',
    message: `${handover.title} is ready for your review.`,
    link: `/handovers/${handover._id}`,
    handover: handover._id,
  });
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'handover_submitted',
    description: `${req.user.name} submitted "${handover.title}".`,
  });
  return res.json({
    success: true,
    data: handover,
    warnings: completeness.score < 50 ? completeness.warnings : [],
    message: 'Handover submitted successfully.',
  });
});

exports.reviewHandover = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canReview(req.user, handover)) {
    throw new ApiError(403, 'Only the assigned successor or an admin can review this handover.');
  }
  if (handover.status !== 'pending') {
    throw new ApiError(400, 'Only pending handovers can be reviewed.');
  }

  const { decision, comment = '' } = req.body;
  handover.status = decision;
  handover.review = {
    reviewedBy: req.user._id,
    comment,
    decision,
    reviewedAt: new Date(),
  };
  handover.acceptedAt = decision === 'accepted' ? new Date() : undefined;
  await handover.save();
  const completeness = await completenessService.calculateCompleteness(handover._id);
  handover.completenessScore = completeness.score;
  const notificationType = decision === 'accepted' ? 'handover_accepted' : 'handover_rejected';
  await notificationService.createNotification({
    user: handover.createdBy,
    type: notificationType,
    title: decision === 'accepted' ? 'Handover accepted' : 'Handover needs changes',
    message: decision === 'accepted'
      ? `${handover.title} was accepted.`
      : `${handover.title} was rejected: ${comment}`,
    link: `/handovers/${handover._id}`,
    handover: handover._id,
  });
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: decision === 'accepted' ? 'handover_accepted' : 'handover_rejected',
    description: `${req.user.name} ${decision} "${handover.title}".`,
  });
  return res.json({
    success: true,
    data: handover,
    message: `Handover ${decision} successfully.`,
  });
});

exports.completeHandover = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.id);
  if (!access.canComplete(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to complete this handover.');
  }
  if (handover.status !== 'accepted') {
    throw new ApiError(400, 'Only accepted handovers can be completed.');
  }

  handover.status = 'completed';
  handover.completedAt = new Date();
  await handover.save();
  const completeness = await completenessService.calculateCompleteness(handover._id);
  handover.completenessScore = completeness.score;
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'handover_completed',
    description: `${req.user.name} completed "${handover.title}".`,
  });
  return res.json({
    success: true,
    data: handover,
    message: 'Handover completed successfully.',
  });
});
