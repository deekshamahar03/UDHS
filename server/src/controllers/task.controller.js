// Implements handover task lists, assignment, updates, and completion behavior.
const Task = require('../models/Task');
const Handover = require('../models/Handover');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const access = require('../services/access.service');
const activityService = require('../services/activity.service');
const notificationService = require('../services/notification.service');
const completenessService = require('../services/completeness.service');

const editableFields = ['title', 'description', 'priority', 'deadline', 'instructions'];

async function findHandoverOrThrow(id) {
  const handover = await Handover.findById(id);
  if (!handover) {
    throw new ApiError(404, 'Handover not found.');
  }
  return handover;
}

async function findAssignee(id) {
  if (!id) {
    return undefined;
  }
  const user = await User.findById(id).select('name isActive');
  if (!user || !user.isActive) {
    throw new ApiError(400, 'Assignee must be an active registered user.');
  }
  return user._id;
}

async function finishHandoverWhenTasksAreDone(handoverId, actor) {
  const handover = await Handover.findById(handoverId);
  if (!handover || handover.status !== 'accepted') {
    return;
  }

  const total = await Task.countDocuments({ handover: handoverId });
  if (!total) {
    return;
  }
  const completed = await Task.countDocuments({ handover: handoverId, status: 'Completed' });
  if (completed !== total) {
    return;
  }

  handover.status = 'completed';
  handover.completedAt = new Date();
  await handover.save();
  await activityService.logActivity({
    user: actor._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'handover_completed',
    description: `${actor.name} completed "${handover.title}" after all tasks were finished.`,
  });
}

exports.listHandoverTasks = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.handoverId);
  if (!access.canView(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to view this handover.');
  }

  const filter = { handover: handover._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  const tasks = await Task.find(filter)
    .populate('assignedTo', 'name email designation')
    .populate('assignedBy', 'name email')
    .sort({ deadline: 1, createdAt: -1 })
    .lean();
  return res.json({ success: true, data: tasks });
});

exports.listMyTasks = asyncHandler(async (req, res) => {
  const conditions = [{ assignedTo: req.user._id }];
  if (req.query.status) conditions.push({ status: req.query.status });
  if (req.query.overdue === 'true') {
    conditions.push({ deadline: { $lt: new Date() } }, { status: { $ne: 'Completed' } });
  }

  const tasks = await Task.find(conditions.length === 1 ? conditions[0] : { $and: conditions })
    .populate({
      path: 'handover',
      select: 'title organizationName department status createdBy successor',
    })
    .populate('assignedBy', 'name email')
    .sort({ deadline: 1, createdAt: -1 })
    .lean();
  return res.json({ success: true, data: tasks });
});

exports.createTask = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.handoverId);
  if (!access.canManageTasks(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to manage tasks for this handover.');
  }
  const assignedTo = await findAssignee(req.body.assignedTo);
  const status = req.body.status || 'Pending';
  const task = await Task.create({
    handover: handover._id,
    title: req.body.title,
    description: req.body.description,
    assignedTo,
    assignedBy: req.user._id,
    priority: req.body.priority,
    status,
    deadline: req.body.deadline,
    instructions: req.body.instructions,
    completedAt: status === 'Completed' ? new Date() : undefined,
  });

  await completenessService.calculateCompleteness(handover._id);
  if (assignedTo) {
    await notificationService.createNotification({
      user: assignedTo,
      type: 'task_assigned',
      title: 'New task assigned',
      message: `You were assigned "${task.title}" in ${handover.title}.`,
      link: `/handovers/${handover._id}`,
      handover: handover._id,
      task: task._id,
    });
  }
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'task_created',
    description: `${req.user.name} created task "${task.title}".`,
  });
  await finishHandoverWhenTasksAreDone(handover._id, req.user);
  return res.status(201).json({
    success: true,
    data: task,
    message: 'Task created successfully.',
  });
});

exports.updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  const handover = await findHandoverOrThrow(task.handover);
  const canManage = access.canManageTasks(req.user, handover);
  if (!canManage) {
    if (String(task.assignedTo) !== String(req.user._id)) {
      throw new ApiError(403, 'You do not have permission to update this task.');
    }
    const nonStatusFields = Object.keys(req.body).filter((field) => field !== 'status');
    if (nonStatusFields.length || !Object.prototype.hasOwnProperty.call(req.body, 'status')) {
      throw new ApiError(403, 'Assignees may update task status only.');
    }
  }

  const oldAssignee = task.assignedTo && String(task.assignedTo);
  const oldStatus = task.status;
  if (canManage) {
    for (const field of editableFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        task[field] = req.body[field] || undefined;
      }
    }
    if (Object.prototype.hasOwnProperty.call(req.body, 'assignedTo')) {
      task.assignedTo = await findAssignee(req.body.assignedTo);
    }
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'status')) {
    task.status = req.body.status;
    if (req.body.status === 'Completed' && oldStatus !== 'Completed') {
      task.completedAt = new Date();
    } else if (req.body.status !== 'Completed') {
      task.completedAt = undefined;
    }
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'deadline')) {
    task.reminderSent = false;
  }

  await task.save();
  await completenessService.calculateCompleteness(handover._id);
  if (task.assignedTo && String(task.assignedTo) !== oldAssignee) {
    await notificationService.createNotification({
      user: task.assignedTo,
      type: 'task_assigned',
      title: 'New task assigned',
      message: `You were assigned "${task.title}" in ${handover.title}.`,
      link: `/handovers/${handover._id}`,
      handover: handover._id,
      task: task._id,
    });
  }
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'task_updated',
    description: `${req.user.name} updated task "${task.title}".`,
  });
  await finishHandoverWhenTasksAreDone(handover._id, req.user);
  return res.json({
    success: true,
    data: task,
    message: 'Task updated successfully.',
  });
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  const handover = await findHandoverOrThrow(task.handover);
  if (!access.canManageTasks(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to delete this task.');
  }

  await task.deleteOne();
  await completenessService.calculateCompleteness(handover._id);
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'task_deleted',
    description: `${req.user.name} deleted task "${task.title}".`,
  });
  await finishHandoverWhenTasksAreDone(handover._id, req.user);
  return res.json({ success: true, message: 'Task deleted successfully.' });
});
