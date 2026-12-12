const express = require('express');
const router = express.Router();

const { requireRole, requireLogin } = require('../middleware/auth');
const requestService = require('../services/requestService');
const professorService = require('../services/professorService');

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

router.get('/requests', requireLogin, async (req, res, next) => {
    const page = parseId(req.query.page) || 1;

    try {
        const result = await requestService.listMine(req.session.token, page);

        let professorNames = {};
        if (req.session.user.role === 'Student') {
            professorNames = await professorService.getNames(req.session.token);
        }

        res.render('requests/index', { title: 'Requests', ...result, professorNames });
    } catch (err) {
        return next(err);
    }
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

router.post('/requests/:id/approve', requireRole('Professor'), async (req, res, next) => {
    const id = parseId(req.params.id);
    const hours = parseId(req.body.hours);
    if (id === null || hours === null || hours > 168) {
        req.flash('error', 'Hours must be a whole number between 1 and 168');
        return res.redirect('/requests');
    }
    try {
        await requestService.approve(req.session.token, id, hours);
        req.flash('success', 'Request approved');
        res.redirect('/requests');
    } catch (err) {
        return handleActionError(req, res, next, err);
    }
});

router.post('/requests/:id/reject', requireRole('Professor'), async (req, res, next) => {
    const id = parseId(req.params.id);
    const reason = (req.body.reason || '').trim();

    if( id === null || reason === '') {
        req.flash('error', 'Please enter a reason for the rejection');
        return res.redirect('/requests');
    }
    try {
        await requestService.reject(req.session.token, id, reason);
        req.flash('success', 'Request rejected');
        res.redirect('/requests');
    } catch (err) {
        return handleActionError(req, res, next, err);
    }
});

router.post('/requests/:id/revoke', requireRole('Professor'), async (req, res, next) => {
    const id = parseId(req.params.id);

    if(id === null) {
        req.flash('error', 'Invalid request');
        return res.redirect('/requests');
    }
    try {
        await requestService.revoke(req.session.token, id);
        req.flash('success', 'Permission revoked');
        res.redirect('/requests');
    } catch (err) {
        return handleActionError(req, res, next, err);
    }
});

router.post('/requests/:id/call', requireRole('Student'), async (req, res, next) => {
    const id = parseId(req.params.id);

    if(id === null) {
        req.flash('error', 'Invalid request');
        return res.redirect('/requests');
    }
    try{
        const result = await requestService.initiateCall(req.session.token, id);
        req.flash('success', result.message);
        res.redirect('/requests')
    } catch (err) {
        if (err.status === 403) {
            req.flash('error', 'You are not allowed to call this professor right now');
            return res.redirect('/requests');
        }
        return handleActionError(req, res, next, err);
    }
});

function firstMessage(data) {
    if (!data) return 'Action failed';
    if (data.detail) return data.detail;
    const first = Object.values(data)[0];
    return Array.isArray(first) ? first[0] : 'Action failed';
}

// Expected failures (invalid input, wrong state) go back to the list with a flash message.
function handleActionError(req, res, next, err) {
    if (err.status === 400 || err.status === 409) {
        req.flash('error', firstMessage(err.data));
        return res.redirect('/requests');
    }
    return next(err);
}

module.exports = router;