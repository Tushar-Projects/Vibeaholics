// backend/src/services/smsService.js
// Phase 5 — Twilio SMS sender

let twilioClient = null;

const getTwilioClient = () => {
    if (!twilioClient) {
        const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = process.env;
        if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
            console.warn('[SMS] Twilio credentials missing — SMS disabled');
            return null;
        }
        const twilio = require('twilio');
        twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    }
    return twilioClient;
};

/**
 * Send an SMS via Twilio.
 * @param {string} to      — E.164 format e.g. '+919876543210'
 * @param {string} message — Body text
 */
const sendSms = async ({ to, message }) => {
    if (!to) return; // Phone numbers are optional in this app
    const client = getTwilioClient();
    if (!client) return;
    try {
        await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to,
        });
        console.log(`[SMS] Sent to ${to}`);
    } catch (err) {
        // Non-fatal — log and continue
        console.error(`[SMS] Failed to send to ${to}:`, err.message);
    }
};

module.exports = { sendSms };
