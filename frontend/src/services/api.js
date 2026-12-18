import axios from 'axios';
import { mockHandlers } from './mockData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const MOCKS_ENABLED = import.meta.env.VITE_ENABLE_MOCKS === 'true';

export const TOKEN_STORAGE_KEY = 'campusflow_token';
export const USER_STORAGE_KEY = 'campusflow_user';

let unauthorizedHandler = null;
const mockedEndpointsSet = new Set();
const mockListeners = new Set();

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function subscribeMockedEndpoints(listener) {
  mockListeners.add(listener);
  listener(Array.from(mockedEndpointsSet));
  return () => mockListeners.delete(listener);
}

function recordMockedEndpoint(endpoint) {
  if (!mockedEndpointsSet.has(endpoint)) {
    mockedEndpointsSet.add(endpoint);
    const list = Array.from(mockedEndpointsSet);
    mockListeners.forEach((fn) => fn(list));
  }
}

export function getMockedEndpoints() {
  return Array.from(mockedEndpointsSet);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const user = getStoredUser();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (user?.role) {
    config.headers['X-User-Role'] = user.role;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthLogin = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthLogin && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message === 'Network Error' || !error?.response) {
    return `Unable to reach server at ${API_BASE_URL}. Check backend connection and retry.`;
  }
  return error?.message || fallback;
}

async function with404Fallback(endpointLabel, requestFn, mockFn) {
  try {
    const response = await requestFn();
    return response.data;
  } catch (error) {
    if (MOCKS_ENABLED && error?.response?.status === 404 && typeof mockFn === 'function') {
      recordMockedEndpoint(endpointLabel);
      return await mockFn();
    }
    throw error;
  }
}

export const authApi = {
  login: (credentials) =>
    with404Fallback(
      '/auth/login',
      () => apiClient.post('/auth/login', credentials),
      () => mockHandlers.login(credentials)
    ),
  register: (payload) =>
    with404Fallback(
      '/auth/register',
      () => apiClient.post('/auth/register', payload),
      () => mockHandlers.register(payload)
    ),
  me: () =>
    with404Fallback(
      '/auth/me',
      () => apiClient.get('/auth/me'),
      () => mockHandlers.me(getStoredUser())
    ),
};

export const roomsApi = {
  list: (params) =>
    with404Fallback(
      '/rooms',
      () => apiClient.get('/rooms', { params }),
      () => mockHandlers.getRooms(params)
    ),
  create: (payload) =>
    with404Fallback(
      '/rooms',
      () => apiClient.post('/rooms', payload),
      () => mockHandlers.createRoom(payload)
    ),
  update: (id, payload) =>
    with404Fallback(
      `/rooms/${id}`,
      () => apiClient.patch(`/rooms/${id}`, payload),
      () => mockHandlers.updateRoom(id, payload)
    ),
  remove: (id) =>
    with404Fallback(
      `/rooms/${id}`,
      () => apiClient.delete(`/rooms/${id}`),
      () => mockHandlers.deleteRoom(id)
    ),
};

export const bookingsApi = {
  list: (params) =>
    with404Fallback(
      '/bookings',
      () => apiClient.get('/bookings', { params }),
      () => mockHandlers.getBookings(params, getStoredUser())
    ),
  create: (payload) =>
    with404Fallback(
      '/bookings',
      () => apiClient.post('/bookings', payload),
      () => mockHandlers.createBooking(payload, getStoredUser())
    ),
  cancel: (id) =>
    with404Fallback(
      `/bookings/${id}/cancel`,
      () => apiClient.patch(`/bookings/${id}/cancel`),
      () => mockHandlers.cancelBooking(id)
    ),
};

export const ticketsApi = {
  list: (params) =>
    with404Fallback(
      '/tickets',
      () => apiClient.get('/tickets', { params }),
      () => mockHandlers.getTickets(params)
    ),
  create: (formData) =>
    with404Fallback(
      '/tickets',
      () =>
        apiClient.post('/tickets', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        }),
      () => mockHandlers.createTicket(formData, getStoredUser())
    ),
  update: (id, payload) =>
    with404Fallback(
      `/tickets/${id}`,
      () => apiClient.patch(`/tickets/${id}`, payload),
      () => mockHandlers.updateTicket(id, payload, getStoredUser())
    ),
};

export const usersApi = {
  list: (params) =>
    with404Fallback(
      '/users',
      () => apiClient.get('/users', { params }),
      () => mockHandlers.getUsers(params)
    ),
  createStaff: (payload) =>
    apiClient.post('/users', payload).then((response) => response.data),
};

export const notificationsApi = {
  list: () => apiClient.get('/notifications').then((response) => response.data),
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((response) => response.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then((response) => response.data),
};

export const dashboardApi = {
  summary: () =>
    with404Fallback(
      '/dashboard/summary',
      () => apiClient.get('/dashboard/summary'),
      () => mockHandlers.getDashboardSummary()
    ),
  analytics: () =>
    with404Fallback(
      '/analytics',
      () => apiClient.get('/analytics'),
      () => mockHandlers.getAnalytics()
    ),
};

export const exportApi = {
  bookingsCsv: () =>
    with404Fallback(
      '/export/bookings.csv',
      () => apiClient.get('/export/bookings.csv', { responseType: 'blob' }),
      () => null
    ),
  ticketsCsv: () =>
    with404Fallback(
      '/export/tickets.csv',
      () => apiClient.get('/export/tickets.csv', { responseType: 'blob' }),
      () => null
    ),
};
