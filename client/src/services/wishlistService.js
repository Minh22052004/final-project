import api from './api.js';

export const getWishlist = () =>
  api.get('/wishlist').then((res) => res.data.data.vehicles);

export const toggleWishlistApi = (vehicleId) =>
  api.post(`/wishlist/${vehicleId}/toggle`).then((res) => res.data.data);