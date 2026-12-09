function locals(req, res, next) {
  // flash helper: saves a message in the session, shown on the next page
  req.flash = (type, message) => {
    req.session.flash = req.session.flash || [];
    req.session.flash.push({ type, message });
  };

  // read the flash messages once, then delete them
  res.locals.flash = req.session.flash || [];
  delete req.session.flash;

  // save the session right away, so its id stays the same (the CSRF token depends on it)
  req.session.started = true;

  res.locals.csrfToken = req.csrfToken();
  res.locals.currentUser = req.session.user || null;
  res.locals.currentPath = req.path;
  next();
}

module.exports = locals;