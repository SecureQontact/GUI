const { doubleCsrf } = require('csrf-csrf');
const { config } = require('../config');

const { doubleCsrfProtection } = doubleCsrf({
  getSecret: () => config.sessionSecret,   
  getSessionIdentifier: (req) => req.session.id,
  cookieName: 'qontact.csrf',
  cookieOptions: {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.isProduction,           
  },
  getCsrfTokenFromRequest: (req) => req.body._csrf,
});

module.exports = { csrfProtection: doubleCsrfProtection };