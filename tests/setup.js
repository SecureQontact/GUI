const nock = require('nock');

// test environment: fixed values, independent from the developer's .env
process.env.NODE_ENV = 'test';
process.env.API_BASE_URL = 'http://django.test/api/v1';
process.env.SESSION_SECRET = 'test-secret-only-for-tests';

// no test may reach the real network: only supertest on localhost is allowed
nock.disableNetConnect();
nock.enableNetConnect('127.0.0.1');