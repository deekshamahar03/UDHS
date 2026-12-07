// Manages document metadata, secure downloads, procedures, and the knowledge base.
const path = require('path');
const Document = require('../models/Document');
const Handover = require('../models/Handover');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const access = require('../services/access.service');
const activityService = require('../services/activity.service');
const completenessService = require('../services/completeness.service');
const {
  getStoredRelativePath,
  removeStoredFile,
  resolveStoredFilePath,
} = require('../utils/fileStorage');

const editableFields = ['title', 'description', 'category'];

function escapedRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseTags(value) {
  if (value === undefined) {
    return [];
  }
  let tags = value;
  if (typeof tags === 'string') {
    try {
      tags = JSON.parse(tags);
    } catch (error) {
      throw new ApiError(400, 'Tags must be a JSON array.');
    }
  }
  if (!Array.isArray(tags) || tags.length > 30
    || !tags.every((tag) => typeof tag === 'string' && tag.trim().length <= 50)) {
    throw new ApiError(400, 'Tags must be an array of up to 30 short text values.');
  }
  return tags.map((tag) => tag.trim()).filter(Boolean);
}

function sanitizeDocument(document) {
  const result = document.toJSON ? document.toJSON() : { ...document };
  if (result.file) {
    result.file = { ...result.file };
    delete result.file.path;
    delete result.file.storedName;
  }
  delete result.__v;
  return result;
}

async function findDocumentOrThrow(id) {
  const document = await Document.findById(id);
  if (!document) {
    throw new ApiError(404, 'Document not found.');
  }
  return document;
}

async function findHandoverOrThrow(id) {
  const handover = await Handover.findById(id);
  if (!handover) {
    throw new ApiError(404, 'Handover not found.');
  }
  return handover;
}

exports.requireHandoverWriteAccess = asyncHandler(async (req, res, next) => {
  const handover = await findHandoverOrThrow(req.params.handoverId);
  if (!access.canManageTasks(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to add documents to this handover.');
  }
  req.handover = handover;
  return next();
});

exports.listHandoverDocuments = asyncHandler(async (req, res) => {
  const handover = await findHandoverOrThrow(req.params.handoverId);
  if (!access.canView(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to view this handover.');
  }

  const filter = { handover: handover._id };
  if (req.query.category) filter.category = req.query.category;
  const documents = await Document.find(filter)
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });
  return res.json({ success: true, data: documents.map(sanitizeDocument) });
});

exports.createDocument = asyncHandler(async (req, res) => {
  if (req.body.type === 'file' && !req.file) {
    throw new ApiError(400, 'Choose a file to upload.');
  }
  if (req.file && req.body.type !== 'file') {
    await removeStoredFile(getStoredRelativePath(req.file.path));
    throw new ApiError(400, 'Files can only be uploaded for file documents.');
  }

  const documentData = {
    handover: req.handover._id,
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    type: req.body.type,
    content: req.body.type === 'procedure' ? req.body.content : undefined,
    url: req.body.type === 'link' ? req.body.url : undefined,
    tags: parseTags(req.body.tags),
    uploadedBy: req.user._id,
  };
  if (req.file) {
    documentData.file = {
      originalName: path.basename(req.file.originalname),
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: getStoredRelativePath(req.file.path),
    };
  }

  let document;
  try {
    document = await Document.create(documentData);
  } catch (error) {
    if (req.file) {
      await removeStoredFile(getStoredRelativePath(req.file.path));
    }
    throw error;
  }
  await completenessService.calculateCompleteness(req.handover._id);
  await activityService.logActivity({
    user: req.user._id,
    organization: req.handover.organization,
    handover: req.handover._id,
    action: 'document_uploaded',
    description: `${req.user.name} added "${document.title}" to "${req.handover.title}".`,
  });
  return res.status(201).json({
    success: true,
    data: document,
    message: 'Document added successfully.',
  });
});

exports.updateDocument = asyncHandler(async (req, res) => {
  const document = await findDocumentOrThrow(req.params.id);
  const handover = await findHandoverOrThrow(document.handover);
  if (!access.canManageTasks(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to update this document.');
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'content') && document.type !== 'procedure') {
    throw new ApiError(400, 'Only procedure documents can have editable content.');
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'url') && document.type !== 'link') {
    throw new ApiError(400, 'Only link documents can have an editable URL.');
  }

  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      document[field] = req.body[field];
    }
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'content')) {
    document.content = req.body.content;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'url')) {
    document.url = req.body.url;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'tags')) {
    document.tags = parseTags(req.body.tags);
  }
  await document.save();
  await completenessService.calculateCompleteness(handover._id);
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'document_updated',
    description: `${req.user.name} updated "${document.title}".`,
  });
  return res.json({
    success: true,
    data: document,
    message: 'Document updated successfully.',
  });
});

exports.deleteDocument = asyncHandler(async (req, res) => {
  const document = await findDocumentOrThrow(req.params.id);
  const handover = await findHandoverOrThrow(document.handover);
  if (!access.canManageTasks(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to delete this document.');
  }

  if (document.file && document.file.path) {
    await removeStoredFile(document.file.path);
  }
  await document.deleteOne();
  await completenessService.calculateCompleteness(handover._id);
  await activityService.logActivity({
    user: req.user._id,
    organization: handover.organization,
    handover: handover._id,
    action: 'document_deleted',
    description: `${req.user.name} deleted "${document.title}".`,
  });
  return res.json({ success: true, message: 'Document deleted successfully.' });
});

exports.downloadDocument = asyncHandler(async (req, res, next) => {
  const document = await findDocumentOrThrow(req.params.id);
  const handover = await findHandoverOrThrow(document.handover);
  if (!access.canView(req.user, handover)) {
    throw new ApiError(403, 'You do not have permission to download this document.');
  }
  if (document.type !== 'file' || !document.file) {
    throw new ApiError(400, 'This document does not contain a downloadable file.');
  }

  const filePath = resolveStoredFilePath(document.file.path);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.download(filePath, path.basename(document.file.originalName), (error) => {
    if (error && !res.headersSent) {
      next(error);
    }
  });
});

exports.listKnowledgeBase = asyncHandler(async (req, res) => {
  const handovers = await Handover.find(access.visibleHandoverFilter(req.user))
    .select('_id')
    .lean();
  const filter = { handover: { $in: handovers.map((handover) => handover._id) } };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.search) {
    const search = new RegExp(escapedRegex(req.query.search), 'i');
    filter.$or = [{ title: search }, { description: search }, { tags: search }];
  }

  const documents = await Document.find(filter)
    .populate('handover', 'title organizationName department status')
    .populate('uploadedBy', 'name email')
    .sort({ updatedAt: -1 })
    .lean();
  return res.json({ success: true, data: documents.map(sanitizeDocument) });
});
