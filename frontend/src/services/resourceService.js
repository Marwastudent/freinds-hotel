import http from '../api/http';

const hasFile = (payload) => Object.values(payload || {}).some((value) => value instanceof File);

const toFormData = (payload, method = null) => {
  const formData = new FormData();
  if (method) {
    formData.append('_method', method);
  }

  Object.entries(payload || {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;

    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(`${key}[]`, item));
      return;
    }

    formData.append(key, value);
  });

  return formData;
};

export const resourceService = (endpoint) => ({
  list: (params = {}) => http.get(endpoint, { params }).then((response) => response.data),
  get: (id) => http.get(`${endpoint}/${id}`).then((response) => response.data.data),
  create: (payload) => http.post(endpoint, hasFile(payload) ? toFormData(payload) : payload).then((response) => response.data.data),
  update: (id, payload) => {
    if (hasFile(payload)) {
      return http.post(`${endpoint}/${id}`, toFormData(payload, 'PUT')).then((response) => response.data.data);
    }

    return http.put(`${endpoint}/${id}`, payload).then((response) => response.data.data);
  },
  remove: (id) => http.delete(`${endpoint}/${id}`),
});

export const dashboardService = {
  stats: () => http.get('/dashboard').then((response) => response.data),
};

export const reportService = {
  get: (type) => http.get(`/reports/${type}`).then((response) => response.data.data),
  csv: (type) => http.get(`/reports/${type}`, { params: { format: 'csv' }, responseType: 'blob' }),
};

export const profileService = {
  get: () => http.get('/profile').then((response) => response.data.data),
  update: (payload) => http.put('/profile', payload).then((response) => response.data.user),
};

export const notificationService = {
  list: () => http.get('/notifications').then((response) => response.data.data),
};

export const activityService = {
  list: (params = {}) => http.get('/activity', { params }).then((response) => response.data),
};
