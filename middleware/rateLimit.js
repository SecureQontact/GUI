const { rateLimit } = require('express-rate-limit');

const authLimiter = rateLimit({
    windowMs: 15*60*1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => { 
        res.status(429).render('error', {
            title: 'Too many attempts', 
            message: 'Too many attempts. Try again in 15 minutes'
        });
    }
});

module.exports = { authLimiter };