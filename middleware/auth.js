
function requireLogin(req, res, next) {
    if(req.session.user) {
        return next();
    }
    res.redirect('/login');
}

function requireRole(role) {
    return function (req, res, next) {
        if(!req.session.user) {
            res.redirect('/login');
            return ;
        }
        if(req.session.user.role !== role){
            res.status(403).render('error', { title: 'Forbidden', message: 'You do not have permission to view this page' });
            return ;
        }
        return next();
    }
}


module.exports = { requireLogin, requireRole };