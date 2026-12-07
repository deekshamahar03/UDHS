// Lists, counts, reads, and deletes only the current user's notifications.
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

async function findOwnedNotificationOrThrow(id, userId) {
  const notification = await Notification.findOne({ _id: id, user: userId });
  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }
  return notification;
}

exports.listNotifications = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.isRead = false;

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .populate('handover', 'title organizationName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
  ]);
  return res.json({
    success: true,
    data: notifications,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, isRead: false });
  return res.json({ success: true, data: { count } });
});

exports.markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await findOwnedNotificationOrThrow(req.params.id, req.user._id);
  notification.isRead = true;
  await notification.save();
  return res.json({
    success: true,
    data: notification,
    message: 'Notification marked as read.',
  });
});

exports.markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { user: req.user._id, isRead: false },
    { $set: { isRead: true } },
  );
  return res.json({
    success: true,
    data: { modified: result.modifiedCount },
    message: 'All notifications marked as read.',
  });
});

exports.deleteNotification = asyncHandler(async (req, res) => {
  const notification = await findOwnedNotificationOrThrow(req.params.id, req.user._id);
  await notification.deleteOne();
  return res.json({ success: true, message: 'Notification deleted successfully.' });
});
