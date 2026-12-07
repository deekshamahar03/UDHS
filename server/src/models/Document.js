// Stores uploaded files and structured procedures or links for a handover.
const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  originalName: { type: String, required: true, maxlength: 255 },
  storedName: { type: String, required: true, maxlength: 255 },
  mimeType: { type: String, required: true, maxlength: 120 },
  size: { type: Number, required: true, min: 0 },
  path: { type: String, required: true, maxlength: 500 },
}, { _id: false });

const documentSchema = new mongoose.Schema({
  handover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Handover',
    required: true,
    index: true,
  },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 2000 },
  category: {
    type: String,
    enum: ['sop', 'policy', 'report', 'credentials-guide', 'contract', 'template', 'reference', 'other'],
    default: 'other',
  },
  type: { type: String, enum: ['file', 'procedure', 'link'], required: true },
  file: { type: fileSchema },
  content: { type: String, trim: true, maxlength: 20000 },
  url: { type: String, trim: true, maxlength: 2000 },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tags: { type: [String], default: [] },
}, { timestamps: true });

documentSchema.pre('validate', function validateDocumentContent() {
  if (this.type === 'file' && !this.file) {
    this.invalidate('file', 'A file is required for file documents.');
  }
  if (this.type === 'procedure' && !this.content) {
    this.invalidate('content', 'Procedure content is required.');
  }
  if (this.type === 'link' && !this.url) {
    this.invalidate('url', 'A URL is required for link documents.');
  }
});

documentSchema.set('toJSON', {
  transform(document, result) {
    delete result.__v;
    if (result.file) {
      delete result.file.path;
      delete result.file.storedName;
    }
    return result;
  },
});

module.exports = mongoose.model('Document', documentSchema);
