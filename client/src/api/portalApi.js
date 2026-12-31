import axiosClient from './axiosClient';

export const applicationApi = {
  submit: (payload) => axiosClient.post('/applications', payload).then((r) => r.data),
  getMine: () => axiosClient.get('/applications/me').then((r) => r.data),
  updateMine: (payload) => axiosClient.patch('/applications/me', payload).then((r) => r.data),
  list: (params) => axiosClient.get('/applications', { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/applications/${id}`).then((r) => r.data),
  updateStatus: (id, payload) =>
    axiosClient.patch(`/applications/${id}/status`, payload).then((r) => r.data),
  allocateMentor: (id, mentorId) =>
    axiosClient.patch(`/applications/${id}/mentor`, { mentorId }).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/applications/${id}`).then((r) => r.data),
};

export const mentorApi = {
  getMine: () => axiosClient.get('/mentors/my-mentor').then((r) => r.data),
  list: (params) => axiosClient.get('/mentors', { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/mentors/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/mentors', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.patch(`/mentors/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/mentors/${id}`).then((r) => r.data),
};

export const taskApi = {
  getMine: (params) => axiosClient.get('/tasks/my', { params }).then((r) => r.data),
  list: (params) => axiosClient.get('/tasks', { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/tasks/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/tasks', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.patch(`/tasks/${id}`, payload).then((r) => r.data),
  startMine: (id) =>
    axiosClient.patch(`/tasks/${id}/status`, { status: 'in_progress' }).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/tasks/${id}`).then((r) => r.data),
};

export const submissionApi = {
  submit: (payload) => axiosClient.post('/submissions', payload).then((r) => r.data),
  getMine: (params) => axiosClient.get('/submissions/me', { params }).then((r) => r.data),
  list: (params) => axiosClient.get('/submissions', { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/submissions/${id}`).then((r) => r.data),
  review: (id, payload) =>
    axiosClient.patch(`/submissions/${id}/review`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/submissions/${id}`).then((r) => r.data),
};

export const analyticsApi = {
  getIntern: () => axiosClient.get('/analytics/intern').then((r) => r.data),
  getAdmin: () => axiosClient.get('/analytics/admin').then((r) => r.data),
};

export const activityApi = {
  getMine: (params) => axiosClient.get('/activities/me', { params }).then((r) => r.data),
  list: (params) => axiosClient.get('/activities', { params }).then((r) => r.data),
};
