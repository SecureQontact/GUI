var express = require('express');
var path = require('path');
var logger = require('morgan');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.disable('x-powered-by');

if (process.env.NODE_ENV !== 'test') {
  app.use(logger('dev'));
}

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// route temporanea: verrà sostituita da routes/pages.js
app.get('/', (req, res) => {
  res.send('Qontact GUI');
});

// catch error 404
app.use((req, res) => {
  res.status(404).send('Not found');
});

// error handler
app.use(function(err, req, res, next) {
  console.error(err);
  res.status(500).send('Internal server error');
});

module.exports = app;
