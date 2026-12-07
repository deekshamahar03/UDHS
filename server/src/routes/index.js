// Mounts resource routers under the shared /api prefix.
const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const organizationRoutes = require('./organization.routes');
const handoverRoutes = require('./handover.routes');
const taskRoutes = require('./task.routes');
const documentRoutes = require('./document.routes');
const notificationRoutes = require('./notification.routes');
const dashboardRoutes = require('./dashboard.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/organizations', organizationRoutes);
router.use('/handovers', handoverRoutes);
router.use('/tasks', taskRoutes);
router.use('/', documentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
