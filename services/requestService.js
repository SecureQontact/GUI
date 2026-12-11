const api = require('./apiClient');

async function create(token, professorId, motivation) {
    const body = {
        professor: professorId,
        motivation,
    };

    return api.post('/requests/', body, { token });
}

module.exports = { create };