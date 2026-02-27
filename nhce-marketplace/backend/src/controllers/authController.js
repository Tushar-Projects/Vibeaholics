// src/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { extractTextFromImage } = require('../services/ocrService');
const { uploadBuffer } = require('../services/cloudinaryService');

const prisma = new PrismaClient();

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password, dept } = req.body;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return res.status(409).json({ error: 'Email already registered' });

        const hashed = await bcrypt.hash(password, 12);
        const user = await prisma.user.create({
            data: { name, email, password: hashed, dept },
        });

        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        return res.status(201).json({
            token,
            user: { id: user.id, name: user.name, email: user.email, dept: user.dept, isVerified: user.isVerified },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        return res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email, dept: user.dept, isVerified: user.isVerified },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/auth/verify-id
 * Accepts multipart image, runs OCR, checks for "New Horizon College"
 */
const verifyId = async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No image provided' });

        // Upload to Cloudinary for storage
        const imageUrl = await uploadBuffer(req.file.buffer, 'nhce-ids');

        // Run OCR
        const extractedText = await extractTextFromImage(req.file.buffer);

        const isNHCE = extractedText.toLowerCase().includes('new horizon college');
        if (!isNHCE) {
            return res.status(403).json({ error: 'ID does not appear to be from New Horizon College of Engineering' });
        }

        // Mark user as verified
        const updated = await prisma.user.update({
            where: { id: req.body.userId },
            data: { isVerified: true, idImageUrl: imageUrl },
        });

        return res.json({ message: 'ID verified successfully', isVerified: updated.isVerified });
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login, verifyId };
