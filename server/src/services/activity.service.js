// Centralizes activity creation so state changes use the same event format.
const Activity = require('../models/Activity');

async function logActivity({ user, organization, handover, action, description, meta }) {
  return Activity.create({
    user,
    organization,
    handover,
    action,
    description,
    meta,
  });
}

module.exports = { logActivity };
