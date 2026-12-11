const express = require('express');
const router = express.Router();

const { requireLogin } = require('../middleware/auth');

router.get('/', (req, res) => {
    res.render('home', { title: 'Home' });
});

router.get('/profile', requireLogin, (req, res) => {
    res.render('profile', { title: 'Profile' });
});

module.exports = router;