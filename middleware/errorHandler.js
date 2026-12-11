// 404: no route matched the URL
function notFound(req, res) {
  res.status(404).render('error', { title: 'Page not found', message: 'This page does not exist.' });
}

// Express needs all 4 parameters to recognise an error handler
function errorHandler(err, req, res, next) {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('error', { title: 'Forbidden', message: 'Invalid form. Please reload the page.' });
  }

  // Django no longer accepts our token: log out locally and ask to log in again
  if (err.status === 401) {
    return req.session.destroy(() => {
      res.clearCookie('sid');
      res.redirect('/login');
    });
  }

  if (err.status === 403) {
    return res.status(403).render('error', { title: 'Forbidden', message: 'You do not have permission to do this.' });
  }

  if (err.status === 404) {
    return res.status(404).render('error', { title: 'Not found', message: 'The requested item does not exist.' });
  }

  // Django unreachable or timed out (ApiError 503 from apiClient)
  if (err.status === 503) {
    return res.status(503).render('error', { title: 'Service unavailable', message: 'The service is temporarily unavailable. Please try again later.' });
  }

  console.error(err); // details only in the server log
  res.status(500).render('error', { title: 'Something went wrong', message: 'Please try again later.' });
}

module.exports = { notFound, errorHandler };