const nodemailer = require('nodemailer');
const config = require('./env');

const createTransporter = () => {
  if (!config.SMTP_HOST || !config.SMTP_PORT || !config.SMTP_USER || !config.SMTP_PASS) {
    console.warn('Email configuration incomplete. Email notifications will be disabled.');
    return null;
  }

  return nodemailer.createTransporter({
    host: config.SMTP_HOST,
    port: parseInt(config.SMTP_PORT),
    secure: config.SMTP_PORT === '465',
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS
    }
  });
};

module.exports = createTransporter;