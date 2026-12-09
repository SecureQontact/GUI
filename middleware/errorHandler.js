// 404: no route matched the URL
function notFound(req, res) {
  res.status(404).render('error', { title: 'Page not found', message: 'This page does not exist.' });
}

// Express needs all 4 parameters to recognise an error handler
function errorHandler(err, req, res, next) {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('error', { title: 'Forbidden', message: 'Invalid form. Please reload the page.' });
  }
  console.error(err); // details only in the server log
  res.status(500).render('error', { title: 'Something went wrong', message: 'Please try again later.' });
}

module.exports = { notFound, errorHandler };