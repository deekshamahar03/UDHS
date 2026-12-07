// Calculates the documented completeness score and refreshes its handover cache.
const Handover = require('../models/Handover');
const Task = require('../models/Task');
const Document = require('../models/Document');
const ApiError = require('../utils/ApiError');

function warning(code, severity, message, section) {
  return { code, severity, message, section };
}

function getLevel(score) {
  if (score < 40) return 'poor';
  if (score < 70) return 'fair';
  if (score < 90) return 'good';
  return 'excellent';
}

async function calculateCompleteness(handoverId) {
  const handover = await Handover.findById(handoverId);
  if (!handover) {
    throw new ApiError(404, 'Handover not found.');
  }

  const [tasks, documents] = await Promise.all([
    Task.find({ handover: handover._id })
      .select('status assignedTo deadline title')
      .lean(),
    Document.find({ handover: handover._id })
      .select('type')
      .lean(),
  ]);
  const warnings = [];
  const breakdown = [];
  let score = 0;
  const addCheck = (key, label, weight, earned) => {
    const points = Math.max(0, Math.min(weight, earned));
    score += points;
    breakdown.push({ key, label, weight, earned: points });
  };

  const hasBasicInfo = Boolean(
    handover.title
    && (handover.organization || handover.organizationName)
    && handover.department
    && handover.outgoingPerson && handover.outgoingPerson.name && handover.outgoingPerson.email
    && handover.successor && handover.successor.user
    && handover.description,
  );
  addCheck('basicInfo', 'Basic info', 10, hasBasicInfo ? 10 : 0);
  if (!hasBasicInfo) {
    warnings.push(warning('BASIC_INFO_INCOMPLETE', 'high', 'Basic details are incomplete', 'basicInfo'));
  }

  const responsibilityCount = handover.responsibilities.length;
  const responsibilityPoints = responsibilityCount >= 3 ? 20 : responsibilityCount > 0 ? 12 : 0;
  addCheck('responsibilities', 'Responsibilities', 20, responsibilityPoints);
  if (!responsibilityCount) {
    warnings.push(warning('NO_RESPONSIBILITIES', 'high', 'No responsibilities listed', 'responsibilities'));
  }

  const completedTasks = tasks.filter((task) => task.status === 'Completed').length;
  const pendingTasks = tasks.filter((task) => task.status === 'Pending').length;
  const incompleteTasks = tasks.filter((task) => task.status !== 'Completed');
  const hasTaskCoverage = tasks.length > 0
    && (pendingTasks > 0 || completedTasks === tasks.length);
  addCheck('tasks', 'Tasks listed', 15, hasTaskCoverage ? 15 : 0);
  if (!hasTaskCoverage) {
    warnings.push(warning(
      'NO_TASKS',
      'high',
      'No pending or completed tasks recorded',
      'tasks',
    ));
  }

  const contactCount = handover.contacts.length;
  const contactPoints = contactCount >= 2 ? 15 : contactCount === 1 ? 9 : 0;
  addCheck('contacts', 'Contacts', 15, contactPoints);
  if (!contactCount) {
    warnings.push(warning('NO_CONTACTS', 'high', 'No important contacts added', 'contacts'));
  }

  const dependencyCount = handover.dependencies.length;
  addCheck('dependencies', 'Dependencies', 10, dependencyCount ? 10 : 0);
  if (!dependencyCount) {
    warnings.push(warning('NO_DEPENDENCIES', 'medium', 'No dependencies documented', 'dependencies'));
  }

  const documentCount = documents.length;
  const documentPoints = documentCount >= 2 ? 15 : documentCount === 1 ? 9 : 0;
  addCheck('documents', 'Documents', 15, documentPoints);
  if (!documentCount) {
    warnings.push(warning(
      'NO_DOCUMENTS',
      'medium',
      'No supporting documents or procedures uploaded',
      'documents',
    ));
  }

  const notesComplete = Boolean(handover.notes && handover.notes.trim().length >= 30);
  addCheck('notes', 'Notes & instructions', 5, notesComplete ? 5 : 0);
  if (!notesComplete) {
    warnings.push(warning('NO_NOTES', 'low', 'Notes and instructions are missing', 'notes'));
  }

  const missingTaskQuality = incompleteTasks.filter((task) => !task.deadline || !task.assignedTo).length;
  const taskQualityPoints = tasks.length
    ? incompleteTasks.length
      ? Math.round((10 * (incompleteTasks.length - missingTaskQuality)) / incompleteTasks.length)
      : 10
    : 0;
  addCheck('taskQuality', 'Task quality', 10, taskQualityPoints);
  if (missingTaskQuality) {
    warnings.push(warning(
      'TASK_QUALITY',
      'medium',
      `${missingTaskQuality} pending task(s) missing deadline or assignee`,
      'tasks',
    ));
  }

  if (handover.responsibilities.some((item) => item.frequency !== 'adhoc')
    && !documents.some((document) => document.type === 'procedure')) {
    warnings.push(warning(
      'RECURRING_NO_PROCEDURE',
      'low',
      'Recurring responsibilities have no procedure document.',
      'documents',
    ));
  }
  const contactsWithoutDetails = handover.contacts.filter((contact) => !contact.email && !contact.phone).length;
  if (contactsWithoutDetails) {
    warnings.push(warning(
      'CONTACT_NO_DETAILS',
      'low',
      `${contactsWithoutDetails} contact(s) have neither an email nor a phone number.`,
      'contacts',
    ));
  }

  const now = new Date();
  const overdueTasks = incompleteTasks.filter((task) => task.deadline && task.deadline < now);
  if (overdueTasks.length) {
    warnings.push(warning(
      'TASK_OVERDUE',
      'high',
      `${overdueTasks.length} task(s) are overdue.`,
      'tasks',
    ));
  }
  const highRiskDependencies = handover.dependencies.filter(
    (dependency) => dependency.criticality === 'high' && !dependency.accessInfo,
  ).length;
  if (highRiskDependencies) {
    warnings.push(warning(
      'HIGH_RISK_ACCESS',
      'high',
      `${highRiskDependencies} high-criticality dependency(ies) need access instructions.`,
      'dependencies',
    ));
  }
  if (!handover.upcomingDeadlines.length && pendingTasks) {
    warnings.push(warning(
      'UPCOMING_DEADLINES_MISSING',
      'low',
      'Upcoming deadlines are empty while pending tasks exist.',
      'deadlines',
    ));
  }

  score = Math.round(score);
  const result = { score, level: getLevel(score), warnings, breakdown };
  if (handover.completenessScore !== score) {
    await Handover.updateOne(
      { _id: handover._id },
      { $set: { completenessScore: score } },
      { timestamps: false },
    );
  }
  return result;
}

module.exports = { calculateCompleteness };
