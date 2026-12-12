const express = require('express');
const router = express.Router();

const { requireLogin } = require('../middleware/auth');
const requestService = require('../services/requestService');
const professorService = require('../services/professorService');

router.get('/', async (req, res, next) => {
    if(!req.session.user) {
        return res.render('home', { title: 'Home' });
    }
    try {
        const approved = await requestService.listActive(req.session.token);
        let professorNames = {};
        if(req.session.user.role === 'Student' && approved.length > 0) {
            professorNames = await professorService.getNames(req.session.token);
        }
        res.render('home', { title: 'Home', approved, professorNames});
    } catch (err) {
        return next(err);
    }
});

router.get('/profile', requireLogin, (req, res) => {
    res.render('profile', { title: 'Profile' });
});

module.exports = router;