// src/services/emailService.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Use App Password for Gmail
    },
});

/**
 * @param {string} to      Recipient email
 * @param {string} subject Email subject
 * @param {string} text    Plain text body
 * @param {string} [html]  Optional HTML body
 */
const sendEmail = async ({ to, subject, text, html }) => {
    await transporter.sendMail({
        from: `"NHCE Marketplace" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html: html || `<p>${text}</p>`,
    });
};

module.exports = { sendEmail };
