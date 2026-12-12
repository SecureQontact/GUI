const express = require('express');
const path = require('path');
const logger = require('morgan');
const helmet = require('helmet');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const { config } = require('./config');
const { csrfProtection } = require('./middleware/csrf');
const locals = require('./middleware/locals');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const pagesRouter = require('./routes/pages');
const authRouter = require('./routes/auth');
const professorsRouter = require('./routes/professors');
const requestsRouter = require('./routes/requests');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.disable('x-powered-by');

Object.assign(app.locals, { title: '', currentUser: null, csrfToken: '', flash: [] });

// security headers
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
}));

if (process.env.NODE_ENV !== 'test') {
  app.use(logger('dev'));
}

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
// duplicated fields (a=1&a=2) become arrays: accept only plain strings
app.use((req, res, next) => {
  const valid = Object.values(req.body || {}).every((value) => typeof value === 'string');
  if (!valid) {
    return res.status(400).render('error', { title: 'Bad request', message: 'Invalid form data.' });
  }
  next();
});
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser())

app.use(session({
  name: 'sid',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  rolling:true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    maxAge: 30*60*1000,
  }
}))

app.use(csrfProtection);
app.use(locals);

// routes
app.use('/', pagesRouter);
app.use('/', authRouter);
app.use('/', professorsRouter);
app.use('/', requestsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
