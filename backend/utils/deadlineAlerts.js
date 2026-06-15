
const cron = require('node-cron');
const Assignment = require('../models/Assignment');
const Notification = require('../models/Notification');
const Student = require('../models/Student');
const Class = require('../models/Class');

const sendDeadlineAlerts = async (io) => {
  try {
    const now = new Date();
    const threeHoursFromNow = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find assignments with deadlines in 3 hours and 1 day
    const assignments = await Assignment.find({
      status: 'published',
      dueDate: { $gt: now, $lte: oneDayFromNow }
    })
      .populate('teacher', 'user')
      .populate('class', 'students');

    for (const assignment of assignments) {
      const dueDate = new Date(assignment.dueDate);
      const timeUntilDue = dueDate.getTime() - now.getTime();

      // Determine alert type based on time left
      let alertType;
      let alertTitle;
      let alertMessage;

      if (timeUntilDue <= 3 * 60 * 60 * 1000 && timeUntilDue > 0) {
        alertType = 'urgent';
        alertTitle = `⚠️ Assignment Deadline Approaching!`;
        alertMessage = `Assignment "${assignment.title}" is due in less than 3 hours!`;
      } else if (timeUntilDue <= 24 * 60 * 60 * 1000 && timeUntilDue > 3 * 60 * 60 * 1000) {
        alertType = 'warning';
        alertTitle = `⏰ Assignment Deadline Tomorrow!`;
        alertMessage = `Assignment "${assignment.title}" is due tomorrow!`;
      } else {
        continue; // Skip if not in our alert windows
      }

      // Get students in the class
      const cls = await Class.findById(assignment.class).populate('students.user');
      if (!cls || !cls.students) continue;

      for (const student of cls.students) {
        const studentUser = student.user;
        if (!studentUser) continue;

        // Check if student already submitted
        const hasSubmitted = assignment.submissions.some(
          (sub) => sub.student && sub.student.toString() === student._id.toString()
        );
        if (hasSubmitted) continue;

        // Check if we already sent this alert
        const existingAlert = await Notification.findOne({
          user: studentUser._id,
          type: alertType,
          'meta.assignmentId': assignment._id,
          createdAt: { $gte: new Date(now.getTime() - 3 * 60 * 60 * 1000) } // Check last 3 hours
        });
        if (existingAlert) continue;

        // Create notification
        const notification = new Notification({
          user: studentUser._id,
          type: alertType,
          title: alertTitle,
          message: alertMessage,
          meta: { assignmentId: assignment._id, classId: assignment.class },
          channel: 'in-app'
        });
        await notification.save();

        // Send real-time notification via socket.io
        if (io) {
          io.to(`user-${studentUser._id.toString()}`).emit('new-notification', notification);
        }
      }
    }

    console.log('Deadline alerts checked and sent!');
  } catch (err) {
    console.error('Error sending deadline alerts:', err);
  }
};

const startDeadlineAlertCron = (io) => {
  // Run every 15 minutes
  cron.schedule('*/15 * * * *', () => {
    console.log('Running deadline alert check...');
    sendDeadlineAlerts(io);
  });

  // Run once immediately on startup
  sendDeadlineAlerts(io);
  console.log('Deadline alert cron job started!');
};

module.exports = { startDeadlineAlertCron };
