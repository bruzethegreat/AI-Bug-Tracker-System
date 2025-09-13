const nodemailer = require('nodemailer');
const config = require('../config/env');

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  secure: false,
  auth: {
    user: config.SMTP_USER,
    pass: config.SMTP_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log('Email service connected successfully');
    return true;
  } catch (error) {
    console.error('Email service connection failed:', error.message);
    return false;
  }
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const mailOptions = {
      from: `"Bug Tracker System" <${config.SMTP_USER}>`,
      to,
      subject,
      html,
      text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email send failed:', error.message);
    return { success: false, error: error.message };
  }
};

const sendBugAssignmentEmail = async (user, bug) => {
  const subject = `New Bug Assigned: ${bug.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Bug Assignment Notification</h2>
      <p>Hello ${user.name},</p>
      <p>You have been assigned a new bug:</p>
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1f2937;">${bug.title}</h3>
        <p><strong>Severity:</strong> <span style="color: ${getSeverityColor(bug.severity)}">${bug.severity}</span></p>
        <p><strong>Status:</strong> ${bug.status}</p>
        <p><strong>Description:</strong></p>
        <p>${bug.description}</p>
        ${bug.dueDate ? `<p><strong>Due Date:</strong> ${new Date(bug.dueDate).toLocaleDateString()}</p>` : ''}
      </div>
      <p>Please log in to the Bug Tracker system to view more details and start working on this bug.</p>
      <p>Best regards,<br>Bug Tracker System</p>
    </div>
  `;

  const text = `
    Bug Assignment Notification

    Hello ${user.name},

    You have been assigned a new bug:

    Title: ${bug.title}
    Severity: ${bug.severity}
    Status: ${bug.status}
    Description: ${bug.description}
    ${bug.dueDate ? `Due Date: ${new Date(bug.dueDate).toLocaleDateString()}` : ''}

    Please log in to the Bug Tracker system to view more details.

    Best regards,
    Bug Tracker System
  `;

  return await sendEmail({
    to: user.email,
    subject,
    html,
    text
  });
};

const sendBugStatusUpdateEmail = async (user, bug, oldStatus) => {
  const subject = `Bug Status Updated: ${bug.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Bug Status Update</h2>
      <p>Hello ${user.name},</p>
      <p>The status of bug "${bug.title}" has been updated:</p>
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1f2937;">${bug.title}</h3>
        <p><strong>Status changed:</strong> ${oldStatus} → <span style="color: #059669;">${bug.status}</span></p>
        <p><strong>Severity:</strong> <span style="color: ${getSeverityColor(bug.severity)}">${bug.severity}</span></p>
      </div>
      <p>Best regards,<br>Bug Tracker System</p>
    </div>
  `;

  const text = `
    Bug Status Update

    Hello ${user.name},

    The status of bug "${bug.title}" has been updated:
    Status changed: ${oldStatus} → ${bug.status}
    Severity: ${bug.severity}

    Best regards,
    Bug Tracker System
  `;

  return await sendEmail({
    to: user.email,
    subject,
    html,
    text
  });
};

const sendDueDateReminderEmail = async (user, bug, daysUntilDue) => {
  const isOverdue = daysUntilDue < 0;
  const subject = isOverdue
    ? `OVERDUE: Bug "${bug.title}" is past due date`
    : `REMINDER: Bug "${bug.title}" is due ${daysUntilDue === 0 ? 'today' : `in ${daysUntilDue} day${daysUntilDue === 1 ? '' : 's'}`}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: ${isOverdue ? '#dc2626' : '#f59e0b'};">${isOverdue ? 'OVERDUE BUG' : 'Due Date Reminder'}</h2>
      <p>Hello ${user.name},</p>
      <p>${isOverdue
        ? `The following bug is overdue by ${Math.abs(daysUntilDue)} day${Math.abs(daysUntilDue) === 1 ? '' : 's'}:`
        : `The following bug is due ${daysUntilDue === 0 ? 'today' : `in ${daysUntilDue} day${daysUntilDue === 1 ? '' : 's'}`}:`
      }</p>
      <div style="background-color: ${isOverdue ? '#fef2f2' : '#fefce8'}; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${isOverdue ? '#dc2626' : '#f59e0b'};">
        <h3 style="margin-top: 0; color: #1f2937;">${bug.title}</h3>
        <p><strong>Severity:</strong> <span style="color: ${getSeverityColor(bug.severity)}">${bug.severity}</span></p>
        <p><strong>Status:</strong> ${bug.status}</p>
        <p><strong>Due Date:</strong> ${new Date(bug.dueDate).toLocaleDateString()}</p>
        <p><strong>Description:</strong></p>
        <p>${bug.description}</p>
      </div>
      <p>${isOverdue
        ? 'Please prioritize this bug and update its status as soon as possible.'
        : 'Please ensure this bug is completed on time.'
      }</p>
      <p>Best regards,<br>Bug Tracker System</p>
    </div>
  `;

  const text = `
    ${isOverdue ? 'OVERDUE BUG' : 'Due Date Reminder'}

    Hello ${user.name},

    ${isOverdue
      ? `The following bug is overdue by ${Math.abs(daysUntilDue)} day${Math.abs(daysUntilDue) === 1 ? '' : 's'}:`
      : `The following bug is due ${daysUntilDue === 0 ? 'today' : `in ${daysUntilDue} day${daysUntilDue === 1 ? '' : 's'}`}:`
    }

    Title: ${bug.title}
    Severity: ${bug.severity}
    Status: ${bug.status}
    Due Date: ${new Date(bug.dueDate).toLocaleDateString()}
    Description: ${bug.description}

    ${isOverdue
      ? 'Please prioritize this bug and update its status as soon as possible.'
      : 'Please ensure this bug is completed on time.'
    }

    Best regards,
    Bug Tracker System
  `;

  return await sendEmail({
    to: user.email,
    subject,
    html,
    text
  });
};

const getSeverityColor = (severity) => {
  switch (severity) {
    case 'Critical': return '#dc2626';
    case 'High': return '#ea580c';
    case 'Medium': return '#d97706';
    case 'Low': return '#65a30d';
    default: return '#6b7280';
  }
};

module.exports = {
  verifyConnection,
  sendEmail,
  sendBugAssignmentEmail,
  sendBugStatusUpdateEmail,
  sendDueDateReminderEmail
};