// config/sms.js
// Configure Twilio client from environment variables.
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhone = process.env.TWILIO_FROM_PHONE;

let client = null;
if (accountSid && authToken) {
	client = require('twilio')(accountSid, authToken);
} else {
	console.warn('Twilio credentials not configured. SMS sending will be disabled.');
}

module.exports = { client, fromPhone };