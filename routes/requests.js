const express = require('express');
const router = express.Router();

const { requireRole } = require('../middleware/auth');
const requestService = require('../services/requestService');

function parseId(value) {
    const n = Number(value); 

    return Number.isInteger(n) && n >= 1 ? n : null;
}

router.get('/requests/new', requireRole('Student'), (req, res) => {
    const professorId = parseId(req.query.professor); 
    if(professorId === null) {
        req.flash('error', 'Invalid professor');
        return res.redirect('/professors');
    }

    res.render('requests/new', { title: 'Request contact', professorId, motivation: '', errors: {}});
});

router.post('/requests', requireRole('Student'), async (req, res, next) => {
    const professorId = parseId(req.body.professor);
    if(professorId === null) {
        req.flash('error', 'Invalid professor');
        return res.redirect('/professors');
    }
    const motivation = (req.body.motivation || '').trim();
    try {
        await requestService.create(req.session.token, professorId, motivation);
        req.flash('success', 'Request sent');
        res.redirect('/requests');
    } catch (err) {
        if(err.status === 400) {
            const errors = { ...(err.data || {}) };
            if(errors.motivation && !Array.isArray(errors.motivation)) {
                errors.motivation = errors.motivation.motivation;
            }
            return res.status(400).render('requests/new', {
                title: 'Request contact',
                professorId,
                motivation,
                errors
            });
        }
        return next(err);
    }
});

module.exports = router;