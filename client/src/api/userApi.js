// Wraps user search and organization endpoints.
import apiClient from './axios'

export const searchUsers = async (query) => (await apiClient.get('/users/search', { params: { q: query } })).data
export const getOrganizations = async () => (await apiClient.get('/organizations')).data
export const createOrganization = async (details) => (await apiClient.post('/organizations', details)).data
export const updateOrganization = async (id, details) => (await apiClient.put(`/organizations/${id}`, details)).data
