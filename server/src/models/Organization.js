// Stores organizations that own users and handovers.
const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 2,
    maxlength: 120,
  },
  type: {
    type: String,
    enum: ['company', 'college', 'club', 'ngo', 'startup', 'government', 'other'],
    default: 'other',
  },
  description: { type: String, trim: true, maxlength: 1000 },
  website: { type: String, trim: true, maxlength: 300 },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

module.exports = mongoose.model('Organization', organizationSchema);
