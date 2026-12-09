const locals = require('../middleware/locals');

// fake req and res: plain objects with only what locals needs
function fakeReq(session = {}) {
  return {
    session,
    path: '/home',
    csrfToken: () => 'fake-token',
  };
}

describe('locals middleware', () => {
  test('views get csrfToken, currentUser and currentPath', () => {
    const req = fakeReq();
    const res = { locals: {} };
    const next = jest.fn();

    locals(req, res, next);

    expect(res.locals.csrfToken).toBe('fake-token');
    expect(res.locals.currentUser).toBeNull();
    expect(res.locals.currentPath).toBe('/home');
    expect(next).toHaveBeenCalled();
  });

  test('currentUser comes from the session', () => {
    const req = fakeReq({ user: { username: 'mrossi' } });
    const res = { locals: {} };

    locals(req, res, jest.fn());

    expect(res.locals.currentUser).toEqual({ username: 'mrossi' });
  });

  test('a flash message is shown once', () => {
    const session = {};
    
    const req1 = fakeReq(session);
    locals(req1, { locals: {} }, jest.fn());
    req1.flash('success', 'Logged out');

    const res2 = { locals: {} };
    locals(fakeReq(session), res2, jest.fn());
    expect(res2.locals.flash).toEqual([{ type: 'success', message: 'Logged out' }]);

    const res3 = { locals: {} };
    locals(fakeReq(session), res3, jest.fn());
    expect(res3.locals.flash).toEqual([]);
  });
});