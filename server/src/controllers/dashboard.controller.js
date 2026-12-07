// Returns dashboard summaries scoped to the current user's accessible work.
const Handover = require('../models/Handover');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const access = require('../services/access.service');
const completenessService = require('../services/completeness.service');
const asyncHandler = require('../utils/asyncHandler');

const handoverStatuses = ['draft', 'pending', 'accepted', 'rejected', 'completed'];

exports.getStats = asyncHandler(async (req, res) => {
  const handovers = await Handover.find(access.visibleHandoverFilter(req.user))
    .select('title status completenessScore organization createdBy successor')
    .lean();
  const handoverIds = handovers.map((handover) => handover._id);
  const taskFilter = req.user.role === 'admin' || req.user.role === 'manager'
    ? { handover: { $in: handoverIds } }
    : { assignedTo: req.user._id };
  const now = new Date();
  const upcomingLimit = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000));
  const activityFilter = req.user.role === 'admin'
    ? {}
    : {
      $or: [
        { handover: { $in: handoverIds } },
        { user: req.user._id },
      ],
    };

  const [taskSummaryRows, priorityRows, recentActivities, upcomingDeadlines] = await Promise.all([
    Task.aggregate([
      { $match: taskFilter },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          overdue: {
            $sum: {
              $cond: [{
                $and: [
                  { $ne: ['$status', 'Completed'] },
                  { $lt: ['$deadline', now] },
                ],
              }, 1, 0],
            },
          },
        },
      },
    ]),
    Task.aggregate([
      { $match: taskFilter },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Activity.find(activityFilter)
      .populate('user', 'name email')
      .populate('handover', 'title')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    Task.find({
      ...taskFilter,
      status: { $ne: 'Completed' },
      deadline: { $gte: now, $lte: upcomingLimit },
    })
      .populate('handover', 'title')
      .populate('assignedTo', 'name email')
      .sort({ deadline: 1 })
      .limit(10)
      .lean(),
  ]);
  const taskSummary = taskSummaryRows[0] || {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  };
  const statusCounts = handovers.reduce((counts, handover) => {
    counts[handover.status] = (counts[handover.status] || 0) + 1;
    return counts;
  }, {});
  const lowScoreHandovers = handovers
    .filter((handover) => handover.completenessScore < 70)
    .sort((first, second) => first.completenessScore - second.completenessScore)
    .slice(0, 5);
  const missingInfoAlerts = await Promise.all(lowScoreHandovers.map(async (handover) => {
    const completeness = await completenessService.calculateCompleteness(handover._id);
    handover.completenessScore = completeness.score;
    return {
      handoverId: handover._id,
      title: handover.title,
      score: completeness.score,
      warnings: completeness.warnings,
    };
  }));
  const average = handovers.length
    ? handovers.reduce((total, handover) => total + handover.completenessScore, 0) / handovers.length
    : 0;

  return res.json({
    success: true,
    data: {
      totalHandovers: handovers.length,
      pendingHandovers: statusCounts.pending || 0,
      completedHandovers: statusCounts.completed || 0,
      draftHandovers: statusCounts.draft || 0,
      assignedTasks: {
        total: taskSummary.total,
        pending: taskSummary.pending,
        inProgress: taskSummary.inProgress,
        completed: taskSummary.completed,
        overdue: taskSummary.overdue,
      },
      avgCompleteness: Math.round(average),
      statusBreakdown: handoverStatuses.map((status) => ({
        status,
        count: statusCounts[status] || 0,
      })),
      tasksByPriority: priorityRows.map((row) => ({
        priority: row._id,
        count: row.count,
      })),
      recentActivities,
      missingInfoAlerts,
      upcomingDeadlines,
    },
  });
});
