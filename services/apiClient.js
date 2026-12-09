const { config } = require('../config');

const DEFAULT_TIMEOUT_MS = 5000;

class ApiError extends Error {
    constructor(status, data, message){
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

function buildUrl(path) {
    if(typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
        throw new Error('Invalid API path');
    }

    return config.apiBaseUrl + path;
}

async function parseBody(res) {
    const text = await res.text();
    if(!text) {
        return null;
    }
    try{
        return JSON.parse(text);
    } catch {
        return null;
    }
}


async function request(method, path, {body, token, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
    const url = buildUrl(path);

    const headers = { Accept: 'application/json' };
    if(body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }
    if(token) {
        headers.Authorization = `Token ${token}`;
    }

    let res; 
    let data;
    try {
        res = await fetch(url, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(timeoutMs)
        });
        data = await parseBody(res);
    } catch {
        throw new ApiError(503, null, 'Service unavailable')
    }

    if(!res.ok) {
        throw new ApiError(res.status, data, `Request failed with status ${res.status}`);
    }
    
    return data;
}

const get = (path, options) => request('GET', path, options);
const post = (path, body, options) => request('POST', path, { ...options, body });
const patch = (path, body, options) => request('PATCH', path, { ...options, body });

module.exports = { get, post, patch, ApiError };
