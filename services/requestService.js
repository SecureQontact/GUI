const api = require('./apiClient');

function toRequest(r) {
    return {
        id: r.id,
        state: r.state,
        motivation: r.motivation,
        rejectionReason: r.rejection_reason,
        expiresAt: r.expires_at,
        createdAt: r.created_at,
        professorId: r.professor,
        student: {
            id: r.student.id,
            username: r.student.username,
            firstName: r.student.first_name,
            lastName: r.student.last_name
        }
    };
}

async function create(token, professorId, motivation) {
    const body = {
        professor: professorId,
        motivation,
    };

    return api.post('/requests/', body, { token });
}

async function listMine(token, page = 1) {
    const data = await api.get(`/requests/mine/?page=${page}`, { token });
    return {
        requests: data.results.map(toRequest),
        page,
        hasPrevious: data.previous !== null,
        hasNext: data.next !== null
    };
}

async function approve(token, id, hours) {
    return api.post(`/requests/${id}/approve/`, { hours }, { token });
}

async function reject(token, id, reason) {
    return api.post(`/requests/${id}/reject/`, { reason }, { token });
}

async function revoke(token, id) {
    return api.post(`/requests/${id}/revoke/`, {}, { token });
}

async function initiateCall(token, id) {
    return api.post(`/calls/${id}/initiate/`, {}, { token });
}

module.exports = { create, listMine, approve, reject, revoke, initiateCall };