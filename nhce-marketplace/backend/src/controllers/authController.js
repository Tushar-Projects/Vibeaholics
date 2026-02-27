// backend/src/controllers/authController.js
// Phase 2 — Register with OCR verification + Login

require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { verifyNHCEId } = require('../services/ocrService');

const prisma = new PrismaClient();

// ─── Helpers ─────────────────────────────────────────────────────────────────

const signToken = (user) =>
    jwt.sign(
        { id: user.id, email: user.email, dept: user.dept, isVerified: user.isVerified },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

const sanitizeUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    dept: user.dept,
    phone: user.phone || null,
    isVerified: user.isVerified,
    idImageUrl: user.idImageUrl || null,
    createdAt: user.createdAt,
});

// ─── REGISTER ────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 *
 * Body (multipart/form-data):
 *   - name        (string, required)
 *   - email       (string, required)
 *   - password    (string, required, min 6 chars)
 *   - dept        (string, required)
 *   - phone       (string, optional — E.164 for SMS)
 *   - idCard      (file,   required — NHCE ID card image)
 *
 * Flow:
 *   1. Validate required fields
 *   2. Check email is not already registered
 *   3. Run OCR on the uploaded ID card image
 *   4. Assert "New Horizon College" appears in OCR output
 *   5. Hash password, create user (isVerified: true)
 *   6. Return JWT + user object
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password, dept, phone } = req.body;

        // ── 1. Field validation ─────────────────────────────────────────────────
        if (!name || !email || !password || !dept) {
            return res.status(400).json({ error: 'name, email, password, and dept are required.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }
        if (!req.file) {
            return res.status(400).json({ error: 'NHCE ID card image (field: idCard) is required.' });
        }

        // ── 2. Duplicate email check ────────────────────────────────────────────
        const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
        if (existing) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        // ── 3. OCR verification ─────────────────────────────────────────────────
        let ocrResult;
        try {
            ocrResult = await verifyNHCEId(req.file.buffer, req.file.mimetype);
        } catch (ocrErr) {
            return res.status(502).json({
                error: `ID scan failed: ${ocrErr.message}. Please try a clearer image.`,
            });
        }

        // ── 4. Robust two-stage NHCE ID validation ──────────────────────────────
        const rawText = ocrResult.extractedText;

        // ── Stage A: Normalize → strip whitespace, newlines & punctuation,
        //   then check for college name as one continuous slug.
        //   This handles OCR noise like "NEW HORIZON \n COLLEGE OF ENGG."
        const normalized = rawText
            .toLowerCase()
            .replace(/[\s\n\r\t.,\-_:;|'"()\/\\]+/g, '');

        const COLLEGE_SLUG = 'newhorizoncollegeofengineering';

        if (!normalized.includes(COLLEGE_SLUG)) {
            return res.status(403).json({
                error:
                    '[Check 1 Failed] College name not detected. The scanned text does not contain "New Horizon College of Engineering". Ensure the college name on your ID card is clearly visible and not obscured.',
                scannedText: rawText.slice(0, 300),
            });
        }

        // ── Stage B: USN must be present — pattern: 1NH + 2-digit year +
        //   2–3 letter dept code + 3-digit roll number.
        //   e.g. 1NH23CS012, 1NH22ISE045, 1NH21EC001
        const USN_REGEX = /1NH\d{2}[A-Z]{2,3}\d{3}/i;
        const usnMatch = rawText.match(USN_REGEX);

        if (!usnMatch) {
            return res.status(403).json({
                error:
                    '[Check 2 Failed] Valid NHCE USN not found on ID card. Ensure your USN (format: 1NHxxXXxxx, e.g. 1NH23CS012) is clearly visible and not obscured.',
                scannedText: rawText.slice(0, 300),
            });
        }

        const detectedUsn = usnMatch[0].toUpperCase();
        console.log(`[Auth] OCR passed — College ✓ | USN: ${detectedUsn}`);

        // ── 5. Create user ──────────────────────────────────────────────────────
        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: email.toLowerCase().trim(),
                password: hashedPassword,
                dept: dept.toUpperCase().trim(),
                phone: phone ? phone.trim() : null,
                isVerified: true, // OCR passed → permanently verified
            },
        });

        // ── 6. Return JWT ───────────────────────────────────────────────────────
        const token = signToken(user);

        return res.status(201).json({
            message: 'Account created and NHCE ID verified! Welcome to the marketplace.',
            token,
            user: sanitizeUser(user),
        });
    } catch (err) {
        next(err);
    }
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 *
 * Body (JSON):
 *   - email    (string, required)
 *   - password (string, required)
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() },
        });

        // Generic message — don't reveal whether email exists
        const invalidCreds = () =>
            res.status(401).json({ error: 'Invalid email or password.' });

        if (!user) return invalidCreds();

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) return invalidCreds();

        const token = signToken(user);

        return res.json({
            token,
            user: sanitizeUser(user),
        });
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login };
