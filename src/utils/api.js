// src/utils/api.js
import axios from 'axios';
import {store} from '../store';

// In development: set REACT_APP_API_URL in your .env file
// Android emulator default: http://10.0.2.2:3000
// Physical device on LAN:   http://192.168.X.X:3000
// Production:               https://your-backend.up.railway.app
const BASE_URL = process.env.REACT_APP_API_URL || 'http://10.0.2.2:3000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {'Content-Type': 'application/json'},
});

api.interceptors.request.use(config => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;

export const authAPI = {
  sendOTP:   (phone, name, role) =>
    api.post('/api/auth/send-otp', {phone, name, role}),
  verifyOTP: (phone, otp, name, role) =>
    api.post('/api/auth/verify-otp', {phone, otp, name, role}),
};

export const eventsAPI = {
  getAll:       ()         => api.get('/api/events'),
  getById:      (id)       => api.get(`/api/events/${id}`),
  create:       (data)     => api.post('/api/events', data),
  updateStatus: (id, status) => api.patch(`/api/events/${id}/status`, {status}),
  end:          (id)       => api.post(`/api/events/${id}/end`),
};

export const stallsAPI = {
  getById:        (id)           => api.get(`/api/stalls/${id}`),
  getMenu:        (id, params)   => api.get(`/api/stalls/${id}/menu`, {params}),
  getByEvent:     (eventId)      => api.get(`/api/stalls/event/${eventId}`),
  create:         (data)         => api.post('/api/stalls', data),
  addMenuItem:    (id, data)     => api.post(`/api/stalls/${id}/menu`, data),
  updateMenuItem: (id, itemId, data) => api.patch(`/api/stalls/${id}/menu/${itemId}`, data),
  deleteMenuItem: (id, itemId)   => api.delete(`/api/stalls/${id}/menu/${itemId}`),
};

export const ordersAPI = {
  place:           (data)     => api.post('/api/orders', data),
  getById:         (id)       => api.get(`/api/orders/${id}`),
  getByStall:      (stallId)  => api.get(`/api/orders/stall/${stallId}`),
  getByCustomer:   ()         => api.get('/api/orders/customer/me'),
  updateStatus:    (id, status) => api.patch(`/api/orders/${id}/status`, {status}),
  createRazorpay:  (data)     => api.post('/api/orders/razorpay/create', data),
};

export const usersAPI = {
  getById: (id)      => api.get(`/api/users/${id}`),
  update:  (id, data) => api.patch(`/api/users/${id}`, data),
};

export const payoutsAPI = {
  request: (eventId) => api.post('/api/payouts', {event_id: eventId}),
  getAll:  ()        => api.get('/api/payouts'),
};
