// utils/notifications.js
const transporter = require('../config/email');
const { client, fromPhone } = require('../config/sms');

// Send Email
exports.sendEmail = (to, subject, text) => {
    if (!transporter) {
        console.log('sendEmail skipped: transporter not configured');
        return Promise.resolve();
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || `Awaso Academy <${process.env.EMAIL_USER || 'no-reply@example.com'}>`,
        to,
        subject,
        text
    };

    return transporter.sendMail(mailOptions)
        .then(info => console.log('Email sent:', info.response))
        .catch(err => console.log('Email error:', err));
};

// Send SMS
exports.sendSMS = (to, message) => {
    if (!client || !fromPhone) {
        console.log('sendSMS skipped: Twilio not configured');
        return Promise.resolve();
    }

    return client.messages
        .create({
            body: message,
            from: fromPhone,
            to
        })
        .then(message => console.log('SMS sent:', message.sid))
        .catch(err => console.log('SMS error:', err));
};

