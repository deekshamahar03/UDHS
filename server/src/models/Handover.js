// Stores the people, responsibilities, dependencies, and review state of a handover.
const mongoose = require('mongoose');
const { HANDOVER_STATUSES, PRIORITIES } = require('../utils/constants');

const personSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, trim: true, maxlength: 80 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  designation: { type: String, trim: true, maxlength: 100 },
  lastWorkingDate: { type: Date },
  startDate: { type: Date },
}, { _id: false });

const responsibilitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 2000 },
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'adhoc'],
    default: 'adhoc',
  },
  priority: { type: String, enum: PRIORITIES, default: 'medium' },
}, { _id: false });

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, trim: true, maxlength: 120 },
  organization: { type: String, trim: true, maxlength: 120 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 30 },
  notes: { type: String, trim: true, maxlength: 1000 },
  relationship: { type: String, trim: true, maxlength: 120 },
}, { _id: false });

const dependencySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  type: { type: String, enum: ['system', 'vendor', 'team', 'approval', 'tool', 'other'], default: 'other' },
  description: { type: String, trim: true, maxlength: 2000 },
  accessInfo: { type: String, trim: true, maxlength: 1000 },
  criticality: { type: String, enum: PRIORITIES, default: 'medium' },
}, { _id: false });

const deadlineSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  date: { type: Date, required: true },
  description: { type: String, trim: true, maxlength: 1000 },
}, { _id: false });

const handoverSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  organizationName: { type: String, required: true, trim: true, maxlength: 120 },
  department: { type: String, required: true, trim: true, maxlength: 120 },
  outgoingPerson: {
    type: personSchema,
    required: true,
    validate: {
      validator: (person) => Boolean(person && person.name && person.email),
      message: 'Outgoing person name and email are required.',
    },
  },
  successor: { type: personSchema },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  responsibilities: { type: [responsibilitySchema], default: [] },
  contacts: { type: [contactSchema], default: [] },
  dependencies: { type: [dependencySchema], default: [] },
  upcomingDeadlines: { type: [deadlineSchema], default: [] },
  notes: { type: String, trim: true, maxlength: 10000 },
  status: { type: String, enum: HANDOVER_STATUSES, default: 'draft' },
  review: {
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: { type: String, trim: true, maxlength: 2000 },
    decision: { type: String, enum: ['accepted', 'rejected'] },
    reviewedAt: { type: Date },
  },
  submittedAt: { type: Date },
  acceptedAt: { type: Date },
  completedAt: { type: Date },
  completenessScore: { type: Number, min: 0, max: 100, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

handoverSchema.index({ createdBy: 1 });
handoverSchema.index({ 'successor.user': 1 });
handoverSchema.index({ organization: 1, status: 1 });
handoverSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Handover', handoverSchema);
