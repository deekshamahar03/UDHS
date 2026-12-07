// Routes for public authentication and protected self-service account operations.
const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const validator = require('../validators/auth.validator');
const controller = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', validator.register, validate, controller.register);
router.post('/login', validator.login, validate, controller.login);
router.get('/me', auth, controller.me);
router.put('/profile', auth, validator.profile, validate, controller.updateProfile);
router.put('/change-password', auth, validator.changePassword, validate, controller.changePassword);
router.post('/logout', auth, controller.logout);

module.exports = router;
