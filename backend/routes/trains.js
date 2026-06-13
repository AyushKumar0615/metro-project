const express = require('express');
const db      = require('../db');
const router  = express.Router();

// GET /api/trains/live — all active trains with current and next station
router.get('/live', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_live_trains');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/trains/:id/occupancy — coach occupancy for a train
router.get('/:id/occupancy', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM v_coach_occupancy WHERE train_id = ?',
            [req.params.id]
        );

        if (!rows.length)
            return res.status(404).json({ message: 'Train not found' });

        // Sort by occupancy and recommend 2 least crowded coaches
        const sorted     = [...rows].sort((a, b) => a.occupancy_pct - b.occupancy_pct);
        const recommended = sorted.slice(0, 2).map(c => c.coach_number);

        res.json({ coaches: rows, recommended });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/trains — all trains with status
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_live_trains');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;