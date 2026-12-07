// Routes for authenticated notification inbox operations.
const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const validator = require('../validators/notification.validator');
const controller = require('../controllers/notification.controller');

const router = express.Router();

router.use(auth);
router.get('/', validator.list, validate, controller.listNotifications);
router.get('/unread-count', controller.getUnreadCount);
router.put('/read-all', controller.markAllNotificationsRead);
router.put('/:id/read', validator.id, validate, controller.markNotificationRead);
router.delete('/:id', validator.id, validate, controller.deleteNotification);

module.exports = router;
