import api from './api.js';

export const getShowrooms = (includeInactive = false) =>
  api.get('/showrooms', { params: { includeInactive } }).then((res) => res.data.data.showrooms);

export const createShowroom = (payload) =>
  api.post('/showrooms', payload).then((res) => res.data.data.showroom);

export const updateShowroom = (id, payload) =>
  api.patch(`/showrooms/${id}`, payload).then((res) => res.data.data.showroom);

export const deleteShowroom = (id) =>
  api.delete(`/showrooms/${id}`).then((res) => res.data);