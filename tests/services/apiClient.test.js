const nock = require('nock');
const { get, post, patch, ApiError } = require('../../services/apiClient');

// API_BASE_URL in tests is http://django.test/api/v1 (see tests/setup.js)
const DJANGO = 'http://django.test';
const API = '/api/v1';

// returns the error a promise rejects with, fails if it resolves
async function captureError(promise) {
  try {
    await promise;
  } catch (err) {
    return err;
  }
  throw new Error('Expected the promise to reject');
}

afterEach(() => {
  nock.cleanAll();
  jest.restoreAllMocks();
});

describe('apiClient', () => {
  describe('successful requests', () => {
    test('GET returns the parsed JSON body', async () => {
      const page = { count: 1, next: null, previous: null, results: [{ id: 1, name: 'Prof. Rossi' }] };
      const scope = nock(DJANGO).get(`${API}/contacts/`).reply(200, page);

      const data = await get('/contacts/');

      expect(data).toEqual(page);
      expect(scope.isDone()).toBe(true);
    });

    test('GET forwards the query string', async () => {
      const scope = nock(DJANGO).get(`${API}/contacts/`).query({ search: 'rossi' }).reply(200, []);

      await get('/contacts/?search=rossi');

      expect(scope.isDone()).toBe(true);
    });

    test('POST sends a JSON body with the right Content-Type', async () => {
      const body = { professor: 7, reason: 'Thesis meeting' };
      const scope = nock(DJANGO)
        .matchHeader('content-type', /application\/json/)
        .post(`${API}/call-requests/`, body)
        .reply(201, { id: 42, status: 'pending' });

      const data = await post('/call-requests/', body);

      expect(data).toEqual({ id: 42, status: 'pending' });
      expect(scope.isDone()).toBe(true);
    });

    test('PATCH sends a JSON body', async () => {
      const scope = nock(DJANGO)
        .matchHeader('content-type', /application\/json/)
        .patch(`${API}/call-requests/42/`, { status: 'approved' })
        .reply(200, { id: 42, status: 'approved' });

      const data = await patch('/call-requests/42/', { status: 'approved' });

      expect(data.status).toBe('approved');
      expect(scope.isDone()).toBe(true);
    });

    test('a 204 response without body does not crash and returns null', async () => {
      nock(DJANGO).post(`${API}/auth/logout/`).reply(204);

      await expect(post('/auth/logout/', {})).resolves.toBeNull();
    });
  });

  describe('Authorization header', () => {
    test('sends "Authorization: Token <key>" when a token is given', async () => {
      const scope = nock(DJANGO)
        .matchHeader('authorization', 'Token abc')
        .get(`${API}/me/`)
        .reply(200, { id: 1 });

      await get('/me/', { token: 'abc' });

      expect(scope.isDone()).toBe(true);
    });

    test('sends no Authorization header without a token', async () => {
      // badheaders: the interceptor does not match if this header is present
      const scope = nock(DJANGO, { badheaders: ['authorization'] })
        .get(`${API}/contacts/`)
        .reply(200, []);

      await get('/contacts/');

      expect(scope.isDone()).toBe(true);
    });
  });

  describe('error responses from Django', () => {
    test('400 throws ApiError with the field errors in data', async () => {
      const errors = { reason: ['This field is required.'], non_field_errors: ['Invalid request.'] };
      nock(DJANGO).post(`${API}/call-requests/`).reply(400, errors);

      const err = await captureError(post('/call-requests/', {}));

      expect(err).toBeInstanceOf(ApiError);
      expect(err).toBeInstanceOf(Error);
      expect(err.name).toBe('ApiError');
      expect(err.status).toBe(400);
      expect(err.data).toEqual(errors);
    });

    test.each([
      [401, { detail: 'Invalid token.' }],
      [403, { detail: 'You do not have permission to perform this action.' }],
      [404, { detail: 'Not found.' }],
      [409, { detail: 'Request already approved.' }],
    ])('%i throws ApiError with that status and data', async (status, body) => {
      nock(DJANGO).get(`${API}/call-requests/42/`).reply(status, body);

      const err = await captureError(get('/call-requests/42/', { token: 'abc' }));

      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(status);
      expect(err.data).toEqual(body);
    });

    test('500 throws ApiError 500', async () => {
      nock(DJANGO).get(`${API}/contacts/`).reply(500, { detail: 'Server error.' });

      const err = await captureError(get('/contacts/'));

      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(500);
    });

    test('a non-JSON error body (e.g. HTML from a proxy) does not crash', async () => {
      nock(DJANGO)
        .get(`${API}/contacts/`)
        .reply(502, '<html>Bad Gateway</html>', { 'Content-Type': 'text/html' });

      const err = await captureError(get('/contacts/'));

      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(502);
      expect(err.data).toBeNull();
    });
  });

  describe('Django unreachable', () => {
    test('connection refused throws ApiError 503 without internal details', async () => {
      nock(DJANGO)
        .get(`${API}/contacts/`)
        .replyWithError({ code: 'ECONNREFUSED', message: 'connect ECONNREFUSED 10.0.0.5:8000' });

      const err = await captureError(get('/contacts/'));

      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(503);
      expect(err.data).toBeNull();
      // the message must not leak internal addresses or error codes
      expect(err.message).not.toMatch(/ECONNREFUSED|10\.0\.0\.5|django\.test/);
    });

    test('timeout throws ApiError 503', async () => {
      jest.spyOn(global, 'fetch').mockImplementation(
        (url, options) =>
          new Promise((resolve, reject) => {
            options.signal.addEventListener('abort', () => reject(options.signal.reason));
          })
      );

      const err = await captureError(get('/contacts/', { timeoutMs: 20 }));

      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(503);
      expect(err.data).toBeNull();
    });
  });

  describe('path safety', () => {
    test.each(['http://evil.test/steal', '//evil.test/steal', 'contacts/'])(
      'rejects a path that is not relative to the API (%s)',
      async (badPath) => {
        const err = await captureError(get(badPath));

        expect(err).not.toBeInstanceOf(ApiError);
        expect(err.message).toMatch(/path/i);
      }
    );
  });
});