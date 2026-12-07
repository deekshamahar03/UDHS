// Stores work items linked to a handover and optionally assigned to a user.
const mongoose = require('mongoose');
const { TASK_STATUSES, PRIORITIES } = require('../utils/constants');

const taskSchema = new mongoose.Schema({
  handover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Handover',
    required: true,
    index: true,
  },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 2000 },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  priority: { type: String, enum: PRIORITIES, default: 'medium' },
  status: { type: String, enum: TASK_STATUSES, default: 'Pending' },
  deadline: { type: Date },
  completedAt: { type: Date },
  instructions: { type: String, trim: true, maxlength: 5000 },
  reminderSent: { type: Boolean, default: false },
}, { timestamps: true });

taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ deadline: 1 });

module.exports = mongoose.model('Task', taskSchema);
