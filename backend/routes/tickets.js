const express        = require('express');
const db             = require('../db');
const authMiddleware = require('../middleware/auth');
const router         = express.Router();

// POST /api/tickets/book — book a ticket
router.post('/book', authMiddleware, async (req, res) => {
    const { source_stat_id, dest_stat_id, payment_method, passenger_count, travel_date } = req.body;

    if (!source_stat_id || !dest_stat_id)
        return res.status(400).json({ message: 'Source and destination stations are required' });

    try {
        // Get source and destination stations
        const [srcRows]  = await db.query('SELECT * FROM stations WHERE id = ?', [source_stat_id]);
        const [destRows] = await db.query('SELECT * FROM stations WHERE id = ?', [dest_stat_id]);

        if (!srcRows.length || !destRows.length)
            return res.status(404).json({ message: 'Station not found' });

        const src  = srcRows[0];
        const dest = destRows[0];

        // Calculate stops and fare
        let numStops = Math.abs(src.sequence_order - dest.sequence_order);
        if (src.line !== dest.line) numStops += 5; // interchange penalty
        const fare        = Math.min(10 + numStops * 2, 60);
        const totalFare   = fare * (passenger_count || 1);

        // If smart card payment, check and deduct balance
        if (!payment_method || payment_method === 'smart_card') {
            const [cards] = await db.query(
                'SELECT * FROM smart_cards WHERE user_id = ?',
                [req.user.id]
            );

            if (!cards.length)
                return res.status(404).json({ message: 'Smart card not found' });

            if (parseFloat(cards[0].balance) < totalFare)
                return res.status(400).json({ message: `Insufficient balance. Required ₹${totalFare}, Available ₹${cards[0].balance}` });

            await db.query(
                'UPDATE smart_cards SET balance = balance - ? WHERE user_id = ?',
                [totalFare, req.user.id]
            );
        }

        // Insert ticket
        const [result] = await db.query(
            'INSERT INTO tickets (user_id, source_stat_id, dest_stat_id, fare, passenger_count, travel_date, payment_method, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
                req.user.id,
                source_stat_id,
                dest_stat_id,
                totalFare,
                passenger_count || 1,
                travel_date || new Date().toISOString().slice(0, 10),
                payment_method || 'smart_card',
                'booked'
            ]
        );

        res.status(201).json({
            message:    'Ticket booked successfully',
            ticketId:   result.insertId,
            from:       src.s_name,
            to:         dest.s_name,
            fare:       totalFare,
            passengers: passenger_count || 1,
            payment:    payment_method || 'smart_card',
            status:     'booked'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/tickets/my — get logged in user's tickets
router.get('/my', authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT t.*, 
                s1.s_name AS source_station, 
                s2.s_name AS dest_station 
             FROM tickets t
             JOIN stations s1 ON t.source_stat_id = s1.id
             JOIN stations s2 ON t.dest_stat_id   = s2.id
             WHERE t.user_id = ?
             ORDER BY t.booked_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/tickets/:id/cancel — cancel a ticket
router.patch('/:id/cancel', authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM tickets WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (!rows.length)
            return res.status(404).json({ message: 'Ticket not found' });

        if (rows[0].status !== 'booked')
            return res.status(400).json({ message: 'Only booked tickets can be cancelled' });

        await db.query(
            'UPDATE tickets SET status = ? WHERE id = ?',
            ['cancelled', req.params.id]
        );

        // Refund to smart card if paid by smart card
        if (rows[0].payment_method === 'smart_card') {
            await db.query(
                'UPDATE smart_cards SET balance = balance + ? WHERE user_id = ?',
                [rows[0].fare, req.user.id]
            );
        }

        res.json({ message: 'Ticket cancelled and fare refunded to smart card' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;