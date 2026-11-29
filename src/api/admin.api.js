import api from './axios';

// Get Admin platform statistics
export const getAdminStats = async () => {
  const res = await api.get('/api/admin/stats');
  return res.data;
};

// Agents
export const getAdminAgents = async (params = {}) => {
  const res = await api.get('/api/admin/agents', { params });
  return res.data;
};

export const createAdminAgent = async (data) => {
  const isFormData = data instanceof FormData;
  const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
  const res = await api.post('/api/admin/agents', data, config);
  return res.data;
};

export const updateAgentStatus = async (id, status) => {
  const res = await api.put(`/api/admin/agents/${id}/status`, { status });
  return res.data;
};

export const updateAgentProfile = async (id, data) => {
  const isFormData = data instanceof FormData;
  const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
  const res = await api.put(`/api/admin/agents/${id}`, data, config);
  return res.data;
};

export const deleteAdminAgent = async (id) => {
  const res = await api.delete(`/api/admin/agents/${id}`);
  return res.data;
};

// Users
export const getAdminUsers = async (params = {}) => {
  const res = await api.get('/api/admin/users', { params });
  return res.data;
};

export const updateAdminUser = async (id, data) => {
  const res = await api.put(`/api/admin/users/${id}`, data);
  return res.data;
};

export const deleteAdminUser = async (id) => {
  const res = await api.delete(`/api/admin/users/${id}`);
  return res.data;
};

// Password Change
export const changeAdminPassword = async (data) => {
  const res = await api.put('/api/admin/password', data);
  return res.data;
};

// Admin Profile & Photo Update
export const updateAdminProfile = async (data) => {
  const isFormData = data instanceof FormData;
  const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
  const res = await api.put('/api/admin/profile', data, config);
  return res.data;
};

// Site Settings & Basic Details Management
export const getAdminSettings = async () => {
  const res = await api.get('/api/admin/settings');
  return res.data;
};

export const updateAdminSettings = async (data) => {
  const res = await api.put('/api/admin/settings', data);
  return res.data;
};

// Properties Moderation
export const getAdminProperties = async (params = {}) => {
  const res = await api.get('/api/admin/properties', { params });
  return res.data;
};

export const togglePropertyFeatured = async (id) => {
  const res = await api.put(`/api/admin/properties/${id}/featured`);
  return res.data;
};

export const deletePropertyAdmin = async (id) => {
  const res = await api.delete(`/api/admin/properties/${id}`);
  return res.data;
};

// Inquiries & Contact Messages
export const getAdminInquiries = async (params = {}) => {
  const res = await api.get('/api/inquiries', { params });
  return res.data;
};

export const updateInquiryStatus = async (id, status) => {
  const res = await api.put(`/api/inquiries/${id}`, { status });
  return res.data;
};

export const deleteInquiry = async (id) => {
  const res = await api.delete(`/api/inquiries/${id}`);
  return res.data;
};

