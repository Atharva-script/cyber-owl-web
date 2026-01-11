const express = require('express');
const router = express.Router();

// @route   GET /api/stats
// @desc    Get dashboard statistics
// @access  Public (should be protected in production)
router.get('/', (req, res) => {
    // Mock data for the dashboard
    const stats = {
        threatsBlocked: 1245,
        systemHealth: 98,
        activeMonitors: 12,
        recentAlerts: [
            { id: 1, type: 'warning', message: 'Unusual login attempt detected', time: '10 mins ago' },
            { id: 2, type: 'info', message: 'System scan completed', time: '2 hours ago' },
            { id: 3, type: 'critical', message: 'Malware signature detected', time: 'Yesterday' }
        ],
        trafficData: [
            { name: 'Mon', value: 400 },
            { name: 'Tue', value: 300 },
            { name: 'Wed', value: 550 },
            { name: 'Thu', value: 450 },
            { name: 'Fri', value: 600 },
            { name: 'Sat', value: 700 },
            { name: 'Sun', value: 500 }
        ]
    };

    res.json(stats);
});

module.exports = router;
