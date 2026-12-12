const api = require('./apiClient');

// Builds a map { professorId: 'First Last' } reading every page of professors.
async function getNames(token) {
    const names = {};
    let page = 1;
    let hasNext = true;

    while (hasNext) {
        const result = await list(token, page);
        result.professors.forEach((p) => {
            names[p.id] = `${p.firstName} ${p.lastName}`.trim() || p.username;
        });
        hasNext = result.hasNext;
        page++;
    }

    return names;
}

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

module.exports = { list, getNames };