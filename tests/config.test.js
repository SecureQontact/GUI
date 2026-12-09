const { loadConfig } = require('../config');

describe('loadConfig', () => {
  describe('in development', () => {
    test('uses default values when no variables are set', () => {
      const config = loadConfig({});

      expect(config.env).toBe('development');
      expect(config.isProduction).toBe(false);
      expect(config.port).toBe(8001);
      expect(config.apiBaseUrl).toBe('http://127.0.0.1:8000/api/v1');
      expect(typeof config.sessionSecret).toBe('string');
      expect(config.sessionSecret.length).toBeGreaterThan(0);
    });

    test('reads values from the given env', () => {
      const config = loadConfig({
        NODE_ENV: 'development',
        PORT: '9000',
        API_BASE_URL: 'http://django.local/api/v1',
        SESSION_SECRET: 'my-secret',
      });

      expect(config.port).toBe(9000);
      expect(config.apiBaseUrl).toBe('http://django.local/api/v1');
      expect(config.sessionSecret).toBe('my-secret');
    });

    test('strips the trailing slash from API_BASE_URL', () => {
      const config = loadConfig({ API_BASE_URL: 'http://django.local/api/v1/' });
      expect(config.apiBaseUrl).toBe('http://django.local/api/v1');
    });
  });

  describe('in production (fail safe)', () => {
    const prodEnv = {
      NODE_ENV: 'production',
      API_BASE_URL: 'https://api.qontact.example/api/v1',
      SESSION_SECRET: 'a-very-long-production-secret',
    };

    test('loads the configuration when all variables are set', () => {
      const config = loadConfig(prodEnv);
      expect(config.isProduction).toBe(true);
      expect(config.sessionSecret).toBe(prodEnv.SESSION_SECRET);
    });

    test('throws when SESSION_SECRET is missing', () => {
      const env = { ...prodEnv };
      delete env.SESSION_SECRET;
      expect(() => loadConfig(env)).toThrow(/SESSION_SECRET/);
    });

    test('throws when API_BASE_URL is missing', () => {
      const env = { ...prodEnv };
      delete env.API_BASE_URL;
      expect(() => loadConfig(env)).toThrow(/API_BASE_URL/);
    });

    test('throws when SESSION_SECRET is empty', () => {
      expect(() => loadConfig({ ...prodEnv, SESSION_SECRET: '' })).toThrow(/SESSION_SECRET/);
    });
  });

  test('exported config is built from process.env (set in tests/setup.js)', () => {
    const { config } = require('../config');
    expect(config.env).toBe('test');
    expect(config.apiBaseUrl).toBe('http://django.test/api/v1');
  });
});