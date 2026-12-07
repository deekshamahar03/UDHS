// Stores notifications that users can read or dismiss in the dashboard.
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: [
      'handover_assigned',
      'handover_submitted',
      'handover_accepted',
      'handover_rejected',
      'task_assigned',
      'task_due_soon',
      'task_overdue',
      'system',
    ],
    required: true,
  },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  link: { type: String, trim: true, maxlength: 300 },
  handover: { type: mongoose.Schema.Types.ObjectId, ref: 'Handover' },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ task: 1, type: 1, user: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
