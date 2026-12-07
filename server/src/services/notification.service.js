// Creates notifications using the documented recipient and resource fields.
const Notification = require('../models/Notification');

async function createNotification(notification) {
  return Notification.create(notification);
}

module.exports = { createNotification };
