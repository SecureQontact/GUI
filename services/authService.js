const api = require('./apiClient');

async function login(username, password) {
    const data = await api.post('/auth/login', {username, password});
    return data.key;
}

async function getMe(token) {
    const data = await api.get('/auth/user', { token });
    return {
        id: data.pk,
        username: data.username,
        firstName: data.firstName,
        // TODO: remove fallback once the backend exposes role on /auth/user
        role: data.role || null
    }
}

async function logout(token) {
    await api.post('/auth/logout', {}, { token });   
}

async function register(form) {
    const body = {
        username: form.username,
        email: form.email,
        password1: form.password1,
        password2: form.password2,
        first_name: form.firstName,
        last_name: form.lastName
    };
    const data = await api.post('/auth/registration/', body);
    return data.key;
}

module.exports = { login, getMe, logout, register };