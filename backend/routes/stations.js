const express = require('express');
const db      = require('../db');
const router  = express.Router();

// GET /api/stations — list all stations
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM stations ORDER BY line, sequence_order'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/stations/route?from=P01&to=P10 — calculate route and fare
router.get('/route', async (req, res) => {
    const { from, to } = req.query;
    if (!from || !to)
        return res.status(400).json({ message: 'from and to station codes are required' });

    try {
        const [fromStation] = await db.query('SELECT * FROM stations WHERE s_code = ?', [from]);
        const [toStation]   = await db.query('SELECT * FROM stations WHERE s_code = ?', [to]);

        if (!fromStation.length || !toStation.length)
            return res.status(404).json({ message: 'Station not found' });

        const src  = fromStation[0];
        const dest = toStation[0];

        let stops = [];
        let requiresInterchange = false;

        if (src.line === dest.line) {
            // Same line — direct route
            const minOrder = Math.min(src.sequence_order, dest.sequence_order);
            const maxOrder = Math.max(src.sequence_order, dest.sequence_order);
            const [rows] = await db.query(
                'SELECT * FROM stations WHERE line = ? AND sequence_order BETWEEN ? AND ? ORDER BY sequence_order',
                [src.line, minOrder, maxOrder]
            );
            stops = rows;
        } else {
            // Different lines — route via Majestic interchange
            requiresInterchange = true;

            const [interchange1] = await db.query(
                'SELECT * FROM stations WHERE line = ? AND is_interchange = TRUE LIMIT 1',
                [src.line]
            );
            const [interchange2] = await db.query(
                'SELECT * FROM stations WHERE line = ? AND is_interchange = TRUE LIMIT 1',
                [dest.line]
            );

            if (!interchange1.length || !interchange2.length)
                return res.status(400).json({ message: 'Interchange station not found' });

            const inter1 = interchange1[0];
            const inter2 = interchange2[0];

            // Stops from source to interchange (line 1)
            const minOrder1 = Math.min(src.sequence_order, inter1.sequence_order);
            const maxOrder1 = Math.max(src.sequence_order, inter1.sequence_order);
            const [part1] = await db.query(
                'SELECT * FROM stations WHERE line = ? AND sequence_order BETWEEN ? AND ? ORDER BY sequence_order',
                [src.line, minOrder1, maxOrder1]
            );

            // Stops from interchange to destination (line 2)
            const minOrder2 = Math.min(inter2.sequence_order, dest.sequence_order);
            const maxOrder2 = Math.max(inter2.sequence_order, dest.sequence_order);
            const [part2] = await db.query(
                'SELECT * FROM stations WHERE line = ? AND sequence_order BETWEEN ? AND ? ORDER BY sequence_order',
                [dest.line, minOrder2, maxOrder2]
            );

            // Merge and remove duplicate interchange station
            stops = [...part1, ...part2.filter(s => s.s_code !== inter1.s_code)];
        }

        const numStops = stops.length - 1;

        // Fare calculation: base ₹10 + ₹2 per stop, max ₹60
        const fare = Math.min(10 + numStops * 2, 60);

        // Travel time: ~2 min per stop
        const travelTime = numStops * 2;

        res.json({
            from:               src,
            to:                 dest,
            stops,
            totalStops:         numStops,
            requiresInterchange,
            fare,
            estimatedTime:      `${travelTime} mins`
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;