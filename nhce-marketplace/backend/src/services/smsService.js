// src/services/smsService.js
const twilio = require('twilio');

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

/**
 * @param {string} to   E.164 phone number e.g. +919876543210
 * @param {string} body SMS body text
 */
const sendSms = async ({ to, body }) => {
    if (!to) return; // Skip if no phone on record
    await client.messages.create({ from: process.env.TWILIO_PHONE_NUMBER, to, body });
};

module.exports = { sendSms };
