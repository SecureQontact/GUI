const DEFAULTS = {
    port: 8001,
    apiBaseUrl: 'http://127.0.0.1:8000/api/v1',
    sessionSecret: 'dev-only-insecure-secret'
};

const REQUIRED_IN_PRODUCTION = ['SESSION_SECRET', 'API_BASE_URL'];

function loadConfig(env) {
    const nodeEnv = env.NODE_ENV || 'development';
    const isProduction = nodeEnv === 'production';

    // fail-safe
    if(isProduction) {
        const missing = REQUIRED_IN_PRODUCTION.filter((name) => !env[name]);
        if(missing.length > 0) {
            throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
        }
    }

    return {
        env: nodeEnv,
        isProduction,
        port: Number(env.PORT) || DEFAULTS.port,
        apiBaseUrl: (env.API_BASE_URL || DEFAULTS.apiBaseUrl).replace(/\/+$/, ''),
        sessionSecret: env.SESSION_SECRET || DEFAULTS.sessionSecret,
    }
}

module.exports = { loadConfig, config: loadConfig(process.env) };
