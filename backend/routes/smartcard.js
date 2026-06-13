const express  = require('express');
const db       = require('../db');
const authMiddleware = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
const router   = express.Router();

// GET /api/smartcard/me — get smart card details and balance
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT sc.*, u.f_name, u.email FROM smart_cards sc JOIN users u ON sc.user_id = u.id WHERE sc.user_id = ?',
            [req.user.id]
        );

        if (!rows.length)
            return res.status(404).json({ message: 'Smart card not found' });

        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/smartcard/recharge — recharge smart card
router.post('/recharge', authMiddleware, async (req, res) => {
    const { amount, payment_method } = req.body;

    if (!amount || amount < 50 || amount > 5000)
        return res.status(400).json({ message: 'Amount must be between ₹50 and ₹5000' });

    try {
        // Get smart card
        const [cards] = await db.query(
            'SELECT * FROM smart_cards WHERE user_id = ?',
            [req.user.id]
        );

        if (!cards.length)
            return res.status(404).json({ message: 'Smart card not found' });

        const card  = cards[0];
        const txnId = 'TXN-' + Date.now() + '-' + uuidv4().slice(0, 6).toUpperCase();

        // Update balance
        await db.query(
            'UPDATE smart_cards SET balance = balance + ? WHERE id = ?',
            [amount, card.id]
        );

        // Insert recharge record
        await db.query(
            'INSERT INTO recharges (smart_card_id, user_id, amount, txn_id, payment_method, payment_status) VALUES (?, ?, ?, ?, ?, ?)',
            [card.id, req.user.id, amount, txnId, payment_method || 'UPI', 'success']
        );

        // Get updated balance
        const [updated] = await db.query(
            'SELECT balance FROM smart_cards WHERE id = ?',
            [card.id]
        );

        res.json({
            message:    'Recharge successful',
            txnId,
            amount,
            newBalance: updated[0].balance
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/smartcard/recharges — recharge history
router.get('/recharges', authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM recharges WHERE user_id = ? ORDER BY recharged_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;