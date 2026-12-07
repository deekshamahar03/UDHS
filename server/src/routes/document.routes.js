// Routes for handover documents, authenticated downloads, and knowledge search.
const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const validator = require('../validators/document.validator');
const controller = require('../controllers/document.controller');

const router = express.Router();

router.get('/handovers/:handoverId/documents', auth, validator.handoverId, validate, controller.listHandoverDocuments);
router.post(
  '/handovers/:handoverId/documents',
  auth,
  validator.handoverId,
  validate,
  controller.requireHandoverWriteAccess,
  upload.single('file'),
  validator.create,
  validate,
  controller.createDocument,
);
router.get('/documents', auth, validator.list, validate, controller.listKnowledgeBase);
router.get('/documents/:id/download', auth, validator.id, validate, controller.downloadDocument);
router.put('/documents/:id', auth, validator.update, validate, controller.updateDocument);
router.delete('/documents/:id', auth, validator.id, validate, controller.deleteDocument);

module.exports = router;
