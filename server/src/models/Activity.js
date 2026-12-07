// Records meaningful user and organization events for later activity feeds.
const mongoose = require('mongoose');

const activityActions = [
  'handover_created',
  'handover_updated',
  'handover_submitted',
  'handover_accepted',
  'handover_rejected',
  'handover_completed',
  'handover_deleted',
  'task_created',
  'task_updated',
  'task_deleted',
  'document_uploaded',
  'document_updated',
  'document_deleted',
  'user_registered',
  'user_created',
  'user_deleted',
  'user_logged_in',
  'user_logged_out',
  'user_updated',
  'password_changed',
  'organization_created',
  'organization_updated',
  'role_changed',
];

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
  },
  handover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Handover',
  },
  action: {
    type: String,
    enum: activityActions,
    required: true,
  },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  meta: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

activitySchema.index({ createdAt: -1 });
activitySchema.index({ handover: 1 });

module.exports = mongoose.model('Activity', activitySchema);
