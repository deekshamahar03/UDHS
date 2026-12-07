// Validates document metadata, resource type, and knowledge-base filters.
const { body, param, query } = require('express-validator');

const categories = ['sop', 'policy', 'report', 'credentials-guide', 'contract', 'template', 'reference', 'other'];
const types = ['file', 'procedure', 'link'];

function validTags(value) {
  if (value === undefined) return true;
  let tags = value;
  if (typeof tags === 'string') {
    try {
      tags = JSON.parse(tags);
    } catch (error) {
      return false;
    }
  }
  return Array.isArray(tags)
    && tags.length <= 30
    && tags.every((tag) => typeof tag === 'string' && tag.trim().length <= 50);
}

exports.handoverId = [
  param('handoverId').isMongoId().withMessage('Handover ID is invalid.'),
];
exports.id = [param('id').isMongoId().withMessage('Document ID is invalid.')];
exports.create = [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Document title is required.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or fewer.'),
  body('category').optional().isIn(categories).withMessage('Document category is invalid.'),
  body('type').isIn(types).withMessage('Document type must be file, procedure, or link.'),
  body('content').if(body('type').equals('procedure')).trim().isLength({ min: 1, max: 20000 })
    .withMessage('Procedure content is required.'),
  body('url').if(body('type').equals('link')).isURL({ require_protocol: true })
    .withMessage('Enter a valid resource URL.'),
  body('tags').optional().custom(validTags).withMessage('Tags must be a JSON array of up to 30 short text values.'),
];
exports.update = [
  ...exports.id,
  body('title').optional().trim().isLength({ min: 1, max: 200 })
    .withMessage('Document title must be 1–200 characters.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or fewer.'),
  body('category').optional().isIn(categories).withMessage('Document category is invalid.'),
  body('content').optional({ checkFalsy: true }).trim().isLength({ max: 20000 })
    .withMessage('Content must be 20000 characters or fewer.'),
  body('url').optional({ checkFalsy: true }).isURL({ require_protocol: true })
    .withMessage('Enter a valid resource URL.'),
  body('tags').optional().custom(validTags).withMessage('Tags must be a JSON array of up to 30 short text values.'),
];
exports.list = [
  query('category').optional().isIn(categories).withMessage('Document category is invalid.'),
  query('type').optional().isIn(types).withMessage('Document type is invalid.'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search must be 100 characters or fewer.'),
];
