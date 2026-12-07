// Shared backend enums prevent status and role strings from drifting.
module.exports = Object.freeze({
  ROLES: Object.freeze(['admin', 'manager', 'member']),
  HANDOVER_STATUSES: Object.freeze(['draft', 'pending', 'accepted', 'rejected', 'completed']),
  TASK_STATUSES: Object.freeze(['Pending', 'In Progress', 'Completed']),
  PRIORITIES: Object.freeze(['low', 'medium', 'high']),
});
