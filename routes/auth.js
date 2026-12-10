const express = require('express');
const router = express.Router();

const authService = require('../services/authService');

function startSession(req, res, next, token, user) {
    req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.token = token;
        req.session.user = user;
        req.flash('success', `Welcome, ${user.firstName || user.username}!`);
        req.session.save((err) => {
            if (err) return next(err);
            res.redirect('/');
        });
    });
}

router.get('/login', (req, res) => {
    if(req.session.user) {
        return res.redirect('/');
    }

    res.render('auth/login', { title: 'Login', error: null, username: '' });
});

router.post('/login', async (req, res, next) => {
    const username = (req.body.username || '').trim();
    const password = (req.body.password || '');

    if((username === '' || password === '') ||
      (username.length > 150 || password.length > 128)){
        return res.status(400).render('auth/login', { title: 'Login', error: 'Please enter a valid username and password', username });
    }

    try{
        const token = await authService.login(username, password); 
        const user = await authService.getMe(token);

        startSession(req, res, next, token, user);
    } catch (err) {
        if(err.status === 400) {
            return res.status(401).render('auth/login', { title: 'Login', error: 'Invalid username or password', username });
        }

        return next(err);
    }
});

router.post('/logout', async (req, res, next) => {
    const token = req.session.token; 
    if(token) {
        try {
            await authService.logout(token);
        } catch {
            // ignore: we log out locally anyway
        }
    }

    req.session.destroy((err) => {
        if(err) return next(err);
        res.clearCookie('sid');
        res.redirect('/login');
    });
});

module.exports = router;
