const api = require('./apiClient');

// Return one page of professors
async function list(token, page = 1) {
    const data = await api.get(`/professor/?page=${page}`, { token });
    return {
        professors: data.results.map((p) => ({
            id: p.id,
            username: p.username,
            firstName: p.first_name,
            lastName: p.last_name
        })),
        page,
        hasPrevious: data.previous !== null,
        hasNext: data.next !== null
    };
}

module.exports = { list };