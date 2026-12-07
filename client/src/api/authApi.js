// Wraps authentication and profile endpoints.
import apiClient from './axios'

export const login = async (credentials) => (await apiClient.post('/auth/login', credentials)).data
export const register = async (details) => (await apiClient.post('/auth/register', details)).data
export const getCurrentUser = async () => (await apiClient.get('/auth/me')).data
export const updateProfile = async (details) => (await apiClient.put('/auth/profile', details)).data
export const changePassword = async (details) => (await apiClient.put('/auth/change-password', details)).data
export const logout = async () => (await apiClient.post('/auth/logout')).data
