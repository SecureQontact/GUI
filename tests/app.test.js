const request = require('supertest');
const app = require('../app');

describe('app setup', () => {
  test('GET / responds 200', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
  });

  test('unknown URL responds 404', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.status).toBe(404);
  });

  test('does not reveal Express in the headers', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});