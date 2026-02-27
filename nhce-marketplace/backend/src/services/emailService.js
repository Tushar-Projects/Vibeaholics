// backend/src/services/emailService.js
// Phase 5 — Nodemailer email sender

let transporter = null;

const getTransporter = () => {
    if (!transporter) {
        const { EMAIL_USER, EMAIL_PASS } = process.env;
        if (!EMAIL_USER || !EMAIL_PASS) {
            console.warn('[Email] Nodemailer credentials missing — email disabled');
            return null;
        }
        const nodemailer = require('nodemailer');
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: EMAIL_USER, pass: EMAIL_PASS },
        });
    }
    return transporter;
};

/**
 * Send an email via Nodemailer (Gmail).
 * @param {string} to      — Recipient email address
 * @param {string} subject — Email subject
 * @param {string} text    — Plain-text body
 * @param {string} [html]  — Optional HTML body
 */
const sendEmail = async ({ to, subject, text, html }) => {
    if (!to) return;
    const t = getTransporter();
    if (!t) return;
    try {
        await t.sendMail({
            from: `"Parrot 🦜" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            ...(html ? { html } : {}),
        });
        console.log(`[Email] Sent "${subject}" → ${to}`);
    } catch (err) {
        // Non-fatal — log and continue
        console.error(`[Email] Failed to send to ${to}:`, err.message);
    }
};

module.exports = { sendEmail };
