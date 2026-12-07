// Rebuilds the documented local demo data and prints the demo login accounts.
const mongoose = require('mongoose');
const connectDatabase = require('../config/db');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Handover = require('../models/Handover');
const Task = require('../models/Task');
const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const { calculateCompleteness } = require('../services/completeness.service');

const demoPassword = 'Password@123';
const daysFromNow = (days) => new Date(Date.now() + (days * 24 * 60 * 60 * 1000));
const daysAgo = (days) => new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

async function clearCollections() {
  await Promise.all([
    User.deleteMany({}), Organization.deleteMany({}), Handover.deleteMany({}),
    Task.deleteMany({}), Document.deleteMany({}), Notification.deleteMany({}), Activity.deleteMany({}),
  ]);
}

async function createOrganizations() {
  const records = await Organization.create([
    { name: 'TechNova Solutions', type: 'company', description: 'Software product company.' },
    { name: 'SRM Institute of Technology', type: 'college', description: 'Technology and student organizations.' },
    { name: 'GreenFuture Foundation', type: 'ngo', description: 'Community and environmental programs.' },
  ]);
  return { techNova: records[0], srm: records[1], greenFuture: records[2] };
}

async function createUsers(organizations) {
  const records = await User.create([
    { name: 'Admin User', email: 'admin@udhs.com', password: demoPassword, role: 'admin', organization: organizations.techNova._id, designation: 'System Administrator' },
    { name: 'Priya Sharma', email: 'manager@udhs.com', password: demoPassword, role: 'manager', organization: organizations.techNova._id, designation: 'Engineering Manager' },
    { name: 'Rahul Verma', email: 'rahul@udhs.com', password: demoPassword, role: 'member', organization: organizations.techNova._id, designation: 'Senior Developer' },
    { name: 'Anita Desai', email: 'anita@udhs.com', password: demoPassword, role: 'member', organization: organizations.techNova._id, designation: 'Developer' },
    { name: 'Karthik R', email: 'karthik@udhs.com', password: demoPassword, role: 'member', organization: organizations.srm._id, designation: 'Tech Club President' },
    { name: 'Meera Iyer', email: 'meera@udhs.com', password: demoPassword, role: 'member', organization: organizations.srm._id, designation: 'Tech Club Vice President' },
    { name: 'Sanjay Gupta', email: 'sanjay@udhs.com', password: demoPassword, role: 'member', organization: organizations.greenFuture._id, designation: 'Program Coordinator' },
  ]);
  return Object.fromEntries(records.map((user) => [user.email, user]));
}

function personRecord(user) {
  return { user: user._id, name: user.name, email: user.email, designation: user.designation };
}

function handoverBase(organization, department, outgoing, successor) {
  return {
    organization: organization._id,
    organizationName: organization.name,
    department,
    outgoingPerson: personRecord(outgoing),
    successor: personRecord(successor),
    createdBy: outgoing._id,
  };
}

async function createHandovers(users, organizations) {
  const rahul = users['rahul@udhs.com'];
  const anita = users['anita@udhs.com'];
  const karthik = users['karthik@udhs.com'];
  const meera = users['meera@udhs.com'];
  const sanjay = users['sanjay@udhs.com'];
  const priya = users['manager@udhs.com'];
  return Handover.create([
    {
      ...handoverBase(organizations.techNova, 'Engineering', rahul, anita),
      title: 'Backend Services Ownership — Rahul → Anita',
      description: 'Operational ownership of backend services, release responsibilities, and support workflows.',
      responsibilities: [
        { title: 'Monitor production services', description: 'Review health dashboards and respond to alerts.', frequency: 'daily', priority: 'high' },
        { title: 'Review service pull requests', description: 'Check tests, migrations, and operational impact.', frequency: 'daily', priority: 'high' },
        { title: 'Coordinate weekly releases', description: 'Confirm release notes and deployment readiness.', frequency: 'weekly', priority: 'medium' },
        { title: 'Review monthly service costs', description: 'Check usage reports and flag unusual changes.', frequency: 'monthly', priority: 'low' },
      ],
      contacts: [
        { name: 'Cloud Operations', role: 'Platform support', organization: 'TechNova Solutions', email: 'cloud-ops@technova.example', phone: '+1-555-0101' },
        { name: 'Release Team', role: 'Release coordination', organization: 'TechNova Solutions', email: 'releases@technova.example', phone: '+1-555-0102' },
        { name: 'Payments Support', role: 'Vendor support', organization: 'PayLine', email: 'support@payline.example', phone: '+1-555-0103' },
      ],
      dependencies: [
        { name: 'AWS account', type: 'system', description: 'Production cloud environment.', accessInfo: 'Request membership through Cloud Operations.', criticality: 'high' },
        { name: 'Jenkins CI', type: 'tool', description: 'Build and deployment pipelines.', accessInfo: 'Request access from Platform Engineering.', criticality: 'high' },
        { name: 'Payments vendor', type: 'vendor', description: 'Payment processing support.', accessInfo: 'Request vendor portal access from the team lead.', criticality: 'medium' },
      ],
      upcomingDeadlines: [{ title: 'Quarterly service review', date: daysFromNow(14), description: 'Review availability and operational follow-ups.' }],
      notes: 'Review the service dashboard each morning. Coordinate deployments with the release team and record operational decisions in the engineering workspace.',
      status: 'pending',
      submittedAt: daysAgo(2),
    },
    {
      ...handoverBase(organizations.srm, 'Technical Club', karthik, meera),
      title: 'Tech Club Leadership Transition 2026–27',
      description: 'Draft transition notes for the next student technology club leadership team.',
      responsibilities: [{ title: 'Plan weekly club meetings', description: 'Coordinate topics and room bookings.', frequency: 'weekly', priority: 'medium' }],
      contacts: [],
      dependencies: [],
      upcomingDeadlines: [],
      notes: '',
      status: 'draft',
    },
    {
      ...handoverBase(organizations.greenFuture, 'Programs', sanjay, priya),
      title: 'Volunteer Program Coordination',
      description: 'Coordinate volunteer onboarding, community event schedules, and program reporting.',
      responsibilities: [{ title: 'Coordinate weekly volunteer activities', description: 'Confirm volunteer availability and event preparation.', frequency: 'weekly', priority: 'medium' }],
      contacts: [{ name: 'Volunteer Desk', role: 'Volunteer coordination', organization: 'GreenFuture Foundation', email: 'volunteers@greenfuture.example', phone: '+1-555-0201' }],
      dependencies: [],
      upcomingDeadlines: [{ title: 'Community event', date: daysFromNow(2), description: 'Confirm the event plan with volunteers.' }],
      notes: 'Confirm volunteer assignments before each event and send the weekly participation report to the program team.',
      status: 'accepted',
      submittedAt: daysAgo(8),
      acceptedAt: daysAgo(7),
      review: { reviewedBy: priya._id, decision: 'accepted', comment: 'Accepted for transition.', reviewedAt: daysAgo(7) },
    },
    {
      ...handoverBase(organizations.techNova, 'Engineering', rahul, anita),
      title: 'Q3 Release Management',
      description: 'Release checklist and coordination for the third-quarter product release.',
      responsibilities: [
        { title: 'Coordinate release approvals', frequency: 'weekly', priority: 'high' },
        { title: 'Publish release notes', frequency: 'adhoc', priority: 'medium' },
      ],
      contacts: [{ name: 'Release Team', role: 'Release coordination', email: 'releases@technova.example', phone: '+1-555-0102' }],
      dependencies: [{ name: 'Jenkins CI', type: 'tool', accessInfo: 'Request access through Platform Engineering.', criticality: 'high' }],
      upcomingDeadlines: [],
      notes: 'Confirm owner approval and deployment readiness before scheduling the release.',
      status: 'rejected',
      submittedAt: daysAgo(5),
      review: {
        reviewedBy: anita._id,
        decision: 'rejected',
        comment: 'Please add vendor contacts and deployment checklist.',
        reviewedAt: daysAgo(4),
      },
    },
    {
      ...handoverBase(organizations.techNova, 'Engineering', rahul, anita),
      title: 'Legacy CRM Migration',
      description: 'Completed transition of legacy CRM migration ownership and documentation.',
      responsibilities: [{ title: 'Review migration results', frequency: 'adhoc', priority: 'medium' }],
      contacts: [{ name: 'CRM Team', role: 'Application support', email: 'crm-team@technova.example', phone: '+1-555-0104' }],
      dependencies: [{ name: 'Legacy CRM', type: 'system', accessInfo: 'Request access from the CRM team.', criticality: 'medium' }],
      upcomingDeadlines: [],
      notes: 'Migration was completed and the final handover checklist was reviewed by the team.',
      status: 'completed',
      submittedAt: daysAgo(12),
      acceptedAt: daysAgo(11),
      completedAt: daysAgo(1),
      review: { reviewedBy: anita._id, decision: 'accepted', comment: 'Accepted.', reviewedAt: daysAgo(11) },
    },
  ]);
}

function taskRecord(handover, title, status, assignedTo, assignedBy, deadline, priority = 'medium') {
  return {
    handover: handover._id,
    title,
    description: `${title} and record the outcome for the next owner.`,
    status,
    priority,
    assignedTo: assignedTo && assignedTo._id,
    assignedBy: assignedBy._id,
    deadline,
    completedAt: status === 'Completed' ? daysAgo(3) : undefined,
  };
}

async function createTasks(handovers, users) {
  const rahul = users['rahul@udhs.com']; const anita = users['anita@udhs.com'];
  const karthik = users['karthik@udhs.com']; const sanjay = users['sanjay@udhs.com'];
  const priya = users['manager@udhs.com'];
  const specs = [
    taskRecord(handovers[0], 'Review service alerts', 'Completed', rahul, rahul, daysAgo(4), 'high'),
    taskRecord(handovers[0], 'Update API runbook', 'Completed', anita, rahul, daysAgo(3), 'medium'),
    taskRecord(handovers[0], 'Confirm deployment readiness', 'Pending', anita, rahul, daysFromNow(2), 'high'),
    taskRecord(handovers[0], 'Review database maintenance window', 'Pending', undefined, rahul, daysFromNow(6), 'medium'),
    taskRecord(handovers[0], 'Check monthly cost report', 'In Progress', undefined, rahul, undefined, 'low'),
    taskRecord(handovers[1], 'Book the first club meeting', 'Pending', undefined, karthik, undefined, 'medium'),
    taskRecord(handovers[1], 'Prepare member announcement', 'Pending', undefined, karthik, undefined, 'low'),
    taskRecord(handovers[2], 'Confirm volunteer assignments', 'Completed', priya, sanjay, daysAgo(4), 'medium'),
    taskRecord(handovers[2], 'Publish weekly program update', 'Completed', priya, sanjay, daysAgo(2), 'low'),
    taskRecord(handovers[2], 'Contact volunteers about schedule', 'Pending', priya, sanjay, daysAgo(1), 'high'),
    taskRecord(handovers[2], 'Prepare community event checklist', 'Pending', priya, sanjay, daysFromNow(2), 'medium'),
    taskRecord(handovers[3], 'Finalize release branch', 'Completed', rahul, rahul, daysAgo(8), 'high'),
    taskRecord(handovers[3], 'Review deployment plan', 'Completed', anita, rahul, daysAgo(6), 'high'),
    taskRecord(handovers[3], 'Add vendor escalation contacts', 'Pending', anita, rahul, daysFromNow(4), 'high'),
    taskRecord(handovers[3], 'Draft rollback checklist', 'In Progress', rahul, rahul, daysFromNow(5), 'medium'),
    taskRecord(handovers[4], 'Export legacy CRM records', 'Completed', rahul, rahul, daysAgo(9), 'high'),
    taskRecord(handovers[4], 'Validate migrated contacts', 'Completed', anita, rahul, daysAgo(8), 'high'),
    taskRecord(handovers[4], 'Reconcile account ownership', 'Completed', rahul, rahul, daysAgo(7), 'medium'),
    taskRecord(handovers[4], 'Archive legacy migration files', 'Completed', anita, rahul, daysAgo(6), 'low'),
    taskRecord(handovers[4], 'Publish migration summary', 'Completed', rahul, rahul, daysAgo(5), 'medium'),
  ];
  return Task.create(specs);
}

async function createDocuments(handovers, users) {
  const rahul = users['rahul@udhs.com'];
  const sanjay = users['sanjay@udhs.com'];
  const anita = users['anita@udhs.com'];
  const specs = [
    { handover: handovers[0]._id, title: 'Backend deployment procedure', type: 'procedure', category: 'sop', content: 'Check the release pipeline, confirm required approvals, deploy to staging, verify health checks, and follow the rollback guide if validation fails.', uploadedBy: rahul._id },
    { handover: handovers[0]._id, title: 'Production incident response', type: 'procedure', category: 'sop', content: 'Acknowledge the alert, assess customer impact, notify the on-call team, follow the incident checklist, and record the resolution.', uploadedBy: rahul._id },
    { handover: handovers[0]._id, title: 'Payments vendor status page', type: 'link', category: 'reference', url: 'https://status.example.com/payments', uploadedBy: rahul._id },
    { handover: handovers[2]._id, title: 'Volunteer event checklist', type: 'procedure', category: 'template', content: 'Confirm volunteer assignments, venue access, event materials, attendance tracking, and the post-event report owner.', uploadedBy: sanjay._id },
    { handover: handovers[3]._id, title: 'Release approval procedure', type: 'procedure', category: 'sop', content: 'Confirm release approvals, prepare the release branch, validate tests, coordinate deployment, and report release status.', uploadedBy: rahul._id },
    { handover: handovers[3]._id, title: 'Deployment monitoring guide', type: 'procedure', category: 'reference', content: 'Monitor application health and service alerts during deployment. Escalate issues to the release team and use the rollback checklist when required.', uploadedBy: rahul._id },
    { handover: handovers[4]._id, title: 'CRM migration completion notes', type: 'procedure', category: 'report', content: 'The migration was validated, ownership reconciled, and legacy records archived. Contact the CRM team for follow-up questions.', uploadedBy: anita._id },
    { handover: handovers[4]._id, title: 'CRM support portal', type: 'link', category: 'reference', url: 'https://support.example.com/crm', uploadedBy: anita._id },
  ];
  return Document.create(specs);
}

async function createNotifications(handovers, tasks, users) {
  const anita = users['anita@udhs.com'];
  const meera = users['meera@udhs.com'];
  const priya = users['manager@udhs.com'];
  const buildNotification = (user, type, title, message, handover, task) => ({
    user: user._id,
    type,
    title,
    message,
    link: `/handovers/${handover._id}`,
    handover: handover._id,
    task: task && task._id,
  });
  return Notification.create([
    buildNotification(anita, 'handover_assigned', 'New handover assigned', `${handovers[0].title} is ready for your review.`, handovers[0]),
    buildNotification(anita, 'task_due_soon', 'Task due soon', `"${tasks[2].title}" is due within two days.`, handovers[0], tasks[2]),
    buildNotification(meera, 'handover_assigned', 'New handover assigned', `${handovers[1].title} is ready for your review.`, handovers[1]),
    buildNotification(priya, 'task_due_soon', 'Task due soon', `"${tasks[10].title}" is due within two days.`, handovers[2], tasks[10]),
  ]);
}

async function createActivities(handovers, users) {
  const actions = ['handover_created', 'handover_updated', 'handover_submitted', 'handover_accepted',
    'handover_rejected', 'handover_completed', 'task_created', 'task_updated',
    'document_uploaded', 'document_updated', 'user_logged_in', 'organization_updated'];
  const now = new Date();
  const events = Array.from({ length: 30 }, (_, index) => {
    const handover = handovers[index % handovers.length];
    const user = users[Object.keys(users)[index % Object.keys(users).length]];
    const createdAt = new Date(now);
    createdAt.setUTCDate(createdAt.getUTCDate() - (index % 14));
    createdAt.setUTCHours(now.getUTCHours() - Math.floor(index / 14), now.getUTCMinutes(), 0, 0);
    return {
      user: user._id,
      organization: handover.organization,
      handover: handover._id,
      action: actions[index % actions.length],
      description: `${user.name} recorded ${actions[index % actions.length].replace(/_/g, ' ')} for "${handover.title}".`,
      createdAt,
      updatedAt: createdAt,
    };
  });
  return Activity.create(events);
}

async function seed() {
  await connectDatabase();
  await clearCollections();
  const organizations = await createOrganizations();
  const users = await createUsers(organizations);
  const handovers = await createHandovers(users, organizations);
  const tasks = await createTasks(handovers, users);
  await createDocuments(handovers, users);
  await Promise.all(handovers.map((handover) => calculateCompleteness(handover._id)));
  await createNotifications(handovers, tasks, users);
  await createActivities(handovers, users);

  console.log('Seed complete. Demo logins (password: Password@123):');
  Object.values(users).forEach((user) => console.log(`${user.email} (${user.role})`));
}

seed()
  .catch((error) => {
    console.error('Unable to seed the database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
