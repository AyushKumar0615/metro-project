const express        = require('express');
const db             = require('../db');
const authMiddleware = require('../middleware/auth');
const router         = express.Router();

// Admin check middleware
const adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Admin access only' });
    next();
};

// GET /api/admin/stats — dashboard summary
router.get('/stats', authMiddleware, adminOnly, async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_revenue_summary');
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/users — all users
router.get('/users', authMiddleware, adminOnly, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, f_name, email, phone, role, created_at FROM users ORDER BY created_at DESC'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/tickets — all tickets
router.get('/tickets', authMiddleware, adminOnly, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT t.*, 
                u.f_name, u.email,
                s1.s_name AS source_station,
                s2.s_name AS dest_station
             FROM tickets t
             JOIN users    u  ON t.user_id        = u.id
             JOIN stations s1 ON t.source_stat_id = s1.id
             JOIN stations s2 ON t.dest_stat_id   = s2.id
             ORDER BY t.booked_at DESC`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/trains — all trains
router.get('/trains', authMiddleware, adminOnly, async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_live_trains');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/admin/trains/:id/status — update train status
router.patch('/trains/:id/status', authMiddleware, adminOnly, async (req, res) => {
    const { status } = req.body;
    if (!['active', 'inactive', 'maintenance'].includes(status))
        return res.status(400).json({ message: 'Invalid status' });

    try {
        await db.query('UPDATE trains SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Train status updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/admin/users/:id — delete a user
router.delete('/users/:id', authMiddleware, adminOnly, async (req, res) => {
    try {
        await db.query('DELETE FROM users WHERE id = ? AND role != ?', [req.params.id, 'admin']);
        res.json({ message: 'User deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;