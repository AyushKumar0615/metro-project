const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../db');
const { v4: uuidv4 } = require('uuid');
const router   = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { f_name, email, pass, phone } = req.body;

    if (!f_name || !email || !pass)
        return res.status(400).json({ message: 'Name, email and password are required' });

    try {
        // Check if email already exists
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0)
            return res.status(400).json({ message: 'Email already registered' });

        // Hash password
        const hashed = await bcrypt.hash(pass, 10);

        // Insert user
        const [result] = await db.query(
            'INSERT INTO users (f_name, email, pass, phone, role) VALUES (?, ?, ?, ?, ?)',
            [f_name, email, hashed, phone, 'passenger']
        );

        const userId = result.insertId;

        // Auto-create smart card
        const cardNumber = 'NM-' + Math.floor(10000000 + Math.random() * 90000000);
        await db.query(
            'INSERT INTO smart_cards (user_id, card_number, balance) VALUES (?, ?, ?)',
            [userId, cardNumber, 0.00]
        );

        // Generate JWT
        const token = jwt.sign(
            { id: userId, role: 'passenger' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Registered successfully',
            token,
            user: { id: userId, f_name, email, role: 'passenger', cardNumber }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, pass } = req.body;

    if (!email || !pass)
        return res.status(400).json({ message: 'Email and password are required' });

    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0)
            return res.status(401).json({ message: 'Invalid email or password' });

        const user = rows[0];

        const match = await bcrypt.compare(pass, user.pass);
        if (!match)
            return res.status(401).json({ message: 'Invalid email or password' });

        // Get smart card
        const [cards] = await db.query(
            'SELECT card_number, balance FROM smart_cards WHERE user_id = ?',
            [user.id]
        );

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id:         user.id,
                f_name:     user.f_name,
                email:      user.email,
                role:       user.role,
                cardNumber: cards[0]?.card_number || null,
                balance:    cards[0]?.balance || 0
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;