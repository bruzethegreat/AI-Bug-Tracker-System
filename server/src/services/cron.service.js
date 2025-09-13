const cron = require('node-cron');
const Bug = require('../models/Bug');
const User = require('../models/User');
const emailService = require('./email.service');

const checkDueDateReminders = async () => {
  try {
    console.log('Running due date check...');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const threeDaysFromNow = new Date(today);
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const oneWeekFromNow = new Date(today);
    oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);

    const bugs = await Bug.find({
      dueDate: { $exists: true, $ne: null },
      status: { $in: ['Open', 'In Progress'] },
      $or: [
        { dueDate: { $lt: today } },
        { dueDate: { $gte: today, $lt: tomorrow } },
        { dueDate: { $gte: threeDaysFromNow, $lt: new Date(threeDaysFromNow.getTime() + 24 * 60 * 60 * 1000) } },
        { dueDate: { $gte: oneWeekFromNow, $lt: new Date(oneWeekFromNow.getTime() + 24 * 60 * 60 * 1000) } }
      ]
    }).populate('assignedTo', 'name email').populate('createdBy', 'name email');

    console.log(`Found ${bugs.length} bugs requiring notifications`);

    for (const bug of bugs) {
      const bugDueDate = new Date(bug.dueDate);
      bugDueDate.setHours(0, 0, 0, 0);

      const diffTime = bugDueDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      const recipients = [];

      if (bug.assignedTo) {
        recipients.push(bug.assignedTo);
      }

      if (bug.createdBy && (!bug.assignedTo || bug.createdBy._id.toString() !== bug.assignedTo._id.toString())) {
        recipients.push(bug.createdBy);
      }

      for (const user of recipients) {
        try {
          const result = await emailService.sendDueDateReminderEmail(user, bug, diffDays);
          if (result.success) {
            console.log(`Due date reminder sent to ${user.email} for bug: ${bug.title}`);
          } else {
            console.error(`Failed to send due date reminder to ${user.email}:`, result.error);
          }
        } catch (error) {
          console.error(`Error sending due date reminder to ${user.email}:`, error.message);
        }
      }
    }

    console.log('Due date check completed');
  } catch (error) {
    console.error('Error in due date check:', error);
  }
};

const startCronJobs = () => {
  console.log('Starting cron jobs...');

  cron.schedule('0 9 * * *', () => {
    console.log('Running daily due date check at 9:00 AM');
    checkDueDateReminders();
  }, {
    scheduled: true,
    timezone: "UTC"
  });

  cron.schedule('0 17 * * 1-5', () => {
    console.log('Running workday evening due date check at 5:00 PM');
    checkDueDateReminders();
  }, {
    scheduled: true,
    timezone: "UTC"
  });

  console.log('Cron jobs scheduled:');
  console.log('- Daily due date check: 9:00 AM UTC');
  console.log('- Workday evening check: 5:00 PM UTC (Mon-Fri)');

  if (process.env.NODE_ENV === 'development') {
    cron.schedule('*/5 * * * *', () => {
      console.log('Running development due date check (every 5 minutes)');
      checkDueDateReminders();
    }, {
      scheduled: true,
      timezone: "UTC"
    });
    console.log('- Development check: Every 5 minutes');
  }
};

const stopCronJobs = () => {
  console.log('Stopping all cron jobs...');
  cron.getTasks().forEach((task, name) => {
    task.stop();
    console.log(`Stopped cron job: ${name}`);
  });
};

module.exports = {
  startCronJobs,
  stopCronJobs,
  checkDueDateReminders
};