import api from './api.js';

export const getNewsList = (params = {}) =>
  api.get('/news', { params }).then((res) => res.data.data.articles);

export const getNewsDetail = (idOrSlug) =>
  api.get(`/news/${idOrSlug}`).then((res) => res.data.data.article);

export const createNews = (payload) =>
  api.post('/news', payload).then((res) => res.data.data.article);

export const updateNews = (id, payload) =>
  api.patch(`/news/${id}`, payload).then((res) => res.data.data.article);

export const deleteNews = (id) => api.delete(`/news/${id}`).then((res) => res.data);