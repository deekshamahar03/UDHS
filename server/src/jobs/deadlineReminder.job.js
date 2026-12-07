// Sends daily deduplicated reminders for due-soon and overdue tasks.
const cron = require('node-cron');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const notificationService = require('../services/notification.service');

async function runDeadlineReminders() {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const twoDaysFromNow = new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000));
  const tasks = await Task.find({
    status: { $ne: 'Completed' },
    deadline: { $lte: twoDaysFromNow },
  })
    .populate('handover', 'title createdBy successor')
    .exec();
  let createdCount = 0;

  for (const task of tasks) {
    const handover = task.handover;
    if (!handover) {
      console.warn(`Skipping reminder for task ${task._id}: its handover is missing.`);
      continue;
    }

    const isOverdue = task.deadline < now;
    const type = isOverdue ? 'task_overdue' : 'task_due_soon';
    const assignee = task.assignedTo
      || (!isOverdue && handover.successor && handover.successor.user);
    const recipientIds = isOverdue
      ? [task.assignedTo, handover.createdBy]
      : [assignee];
    const uniqueRecipientIds = [...new Set(
      recipientIds.filter(Boolean).map((recipientId) => String(recipientId)),
    )];

    if (!uniqueRecipientIds.length) {
      console.warn(`Skipping reminder for task ${task._id}: no eligible recipient exists.`);
      continue;
    }

    let taskReminderCreated = false;
    for (const userId of uniqueRecipientIds) {
      const alreadyNotified = await Notification.exists({
        task: task._id,
        type,
        user: userId,
        createdAt: { $gte: startOfToday },
      });
      if (alreadyNotified) continue;

      await notificationService.createNotification({
        user: userId,
        type,
        title: isOverdue ? 'Task is overdue' : 'Task due soon',
        message: isOverdue
          ? `"${task.title}" in ${handover.title} is overdue.`
          : `"${task.title}" in ${handover.title} is due within two days.`,
        link: `/handovers/${handover._id}`,
        handover: handover._id,
        task: task._id,
      });
      createdCount += 1;
      taskReminderCreated = true;
    }

    if (taskReminderCreated && !task.reminderSent) {
      await Task.updateOne(
        { _id: task._id },
        { $set: { reminderSent: true } },
        { timestamps: false },
      );
    }
  }

  console.log(`Deadline reminders created: ${createdCount}`);
  return createdCount;
}

function scheduleDeadlineReminders() {
  const job = cron.schedule('0 8 * * *', () => {
    runDeadlineReminders().catch((error) => {
      console.error('Deadline reminder job failed:', error);
    });
  });
  return job;
}

module.exports = { runDeadlineReminders, scheduleDeadlineReminders };
