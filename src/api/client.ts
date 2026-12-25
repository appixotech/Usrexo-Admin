const BASE = import.meta.env.VITE_API_BASE_URL || 'https://usrexo-backend.onrender.com/api/v1/admin';
const TOKEN_KEY = 'usrexo_admin_token';
const ADMIN_KEY = 'usrexo_admin_profile';

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
  adminPermissions: string[];
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredAdmin(): AdminProfile | null {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(token: string, admin: AdminProfile) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    },
  });
  if (res.status === 401) {
    clearAdminSession();
    throw new Error('Session expired. Please sign in again.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${res.status})`);
  }
  return res.json();
}

export const adminApi = {
  login: (email: string, password: string) =>
    apiRequest<{ accessToken: string; admin: AdminProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  dashboard: () => apiRequest<any>('/dashboard'),
  users: (q = '') => apiRequest<any[]>(`/users${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  updateUser: (id: string, body: any) => apiRequest(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  products: (status = '') => apiRequest<any[]>(`/products${status ? `?status=${status}` : ''}`),
  moderateProduct: (id: string, body: any) => apiRequest(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  categories: () => apiRequest<any[]>('/categories'),
  createCategory: (body: any) => apiRequest('/categories', { method: 'POST', body: JSON.stringify(body) }),
  updateCategory: (id: string, body: any) => apiRequest(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  bookings: (status = '') => apiRequest<any[]>(`/bookings${status ? `?status=${status}` : ''}`),
  overrideBookingStatus: (id: string, status: string, note?: string) =>
    apiRequest(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, note }) }),
  payments: () => apiRequest<any[]>('/payments'),
  updatePayment: (id: string, status: string, depositStatus: string) =>
    apiRequest(`/payments/${id}`, { method: 'PATCH', body: JSON.stringify({ status, depositStatus }) }),
  payouts: () => apiRequest<any[]>('/payouts'),
  updatePayout: (id: string, status: string, utrRef?: string) =>
    apiRequest(`/payouts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, ...(utrRef !== undefined ? { utrRef } : {}) }),
    }),
  reports: () => apiRequest<any[]>('/reports'),
  resolveReport: (id: string, body: any) => apiRequest(`/reports/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  reviews: () => apiRequest<any[]>('/reviews'),
  flagReview: (id: string, flagged: boolean) => apiRequest(`/reviews/${id}`, { method: 'PATCH', body: JSON.stringify({ flagged }) }),
  deleteReview: (id: string) => apiRequest(`/reviews/${id}`, { method: 'DELETE' }),
  banners: () => apiRequest<any[]>('/banners'),
  createBanner: (body: any) => apiRequest('/banners', { method: 'POST', body: JSON.stringify(body) }),
  updateBanner: (id: string, body: any) => apiRequest(`/banners/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteBanner: (id: string) => apiRequest(`/banners/${id}`, { method: 'DELETE' }),
  settings: () => apiRequest<any>('/settings'),
  updateSettings: (body: any) => apiRequest('/settings', { method: 'PATCH', body: JSON.stringify(body) }),
  admins: () => apiRequest<any[]>('/admins'),
  updateAdminPermissions: (id: string, permissions: string[]) =>
    apiRequest(`/admins/${id}/permissions`, { method: 'PATCH', body: JSON.stringify({ permissions }) }),
  auditLogs: () => apiRequest<any[]>('/audit-logs'),
};
