const express = require('express');
const FartuboLibrary = require('../database/db.js');
const users = require('../middleware/Users.js');

const subscriptionsRoute = express.Router();


subscriptionsRoute.post('/', users, (req, res) => {

    const { plan_name, start_date, end_date } = req.body;
    FartuboLibrary.Subscriptions.forEach(sub => {
        if (sub.user_id === req.user.id && sub.status === 'active') {
            sub.status = 'cancelled';
        }
    });

    const newSub = {
        id: Date.now(),
        user_id: req.user.id,
        plan_name,
        start_date,
        end_date,
        status: 'active',
        created_at: new Date().toISOString()
    };

    FartuboLibrary.Subscriptions.push(newSub);
    res.status(201).json(newSub);
});


subscriptionsRoute.get('/me', users, (req, res) => {
    const userSubs = FartuboLibrary.Subscriptions
        .filter(sub => sub.user_id === req.user.id)
        .map(sub => ({
            ...sub,
            is_active: sub.status === 'active' && new Date(sub.end_date) > new Date()
        }));

    res.json(userSubs);
});


subscriptionsRoute.put('/cancel', users, (req, res) => {
    const activeSub = FartuboLibrary.Subscriptions.find(
        sub => sub.user_id === req.user.id && sub.status === 'active'
    );

    if (!activeSub) {
        return res.status(404).json({ error: 'No active subscription found' });
    }

    activeSub.status = 'cancelled';
    res.json({ message: 'Subscription cancelled successfully' });
});
module.exports = subscriptionsRoute;
