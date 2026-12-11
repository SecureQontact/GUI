const express = require('express');
const router = express.Router();

const { requireLogin } = require('../middleware/auth');
const  professorService = require('../services/professorService');

router.get('/professors', requireLogin, async (req, res, next) => {
    const n = Number(req.query.page);
    const page = Number.isInteger(n) && n >= 1 ? n : 1;

    try {
        const result = await professorService.list(req.session.token, page);
        res.render('professors', { title: 'Professors', ...result });
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
