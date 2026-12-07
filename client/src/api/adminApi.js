// Wraps administrator-only resource endpoints.
import apiClient from './axios'

export const getAdminOverview = async () => (await apiClient.get('/admin/overview')).data
export const getAdminUsers = async (params = {}) => (await apiClient.get('/admin/users', { params })).data
export const createAdminUser = async (details) => (await apiClient.post('/admin/users', details)).data
export const updateAdminUser = async (id, details) => (await apiClient.put(`/admin/users/${id}`, details)).data
export const deleteAdminUser = async (id) => (await apiClient.delete(`/admin/users/${id}`)).data
export const getAdminHandovers = async (params = {}) => (await apiClient.get('/admin/handovers', { params })).data
export const deleteAdminHandover = async (id) => (await apiClient.delete(`/admin/handovers/${id}`)).data
export const getAdminActivities = async (params = {}) => (await apiClient.get('/admin/activities', { params })).data
