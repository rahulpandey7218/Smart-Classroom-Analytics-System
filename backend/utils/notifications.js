const Notification = require('../models/Notification');
const { sendNotificationEmail } = require('./email');
const User = require('../models/User');

const createNotification = async ({ userId, targetRole, type, title, message, meta = {}, channel = 'in-app', sendEmail = false }) => {
  const notification = new Notification({ user: userId, targetRole, type, title, message, meta, channel });
  await notification.save();

  if (sendEmail && userId) {
    const user = await User.findById(userId);
    if (user?.email) {
      await sendNotificationEmail(user.email, title, message);
    }
  }

  return notification;
};

module.exports = { createNotification };
