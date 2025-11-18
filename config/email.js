// config/email.js
// Configure Nodemailer transporter from environment variables.
const nodemailer = require('nodemailer');

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

let transporter = null;

if (emailUser && emailPass) {
    transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: emailUser,
            pass: emailPass
        }
    });
} else {
    console.warn('Email credentials not configured. Email sending will be disabled.');
}

module.exports = transporter;