// Wraps handover listing, lifecycle, completeness, and activity endpoints.
import apiClient from './axios'

export const getHandovers = async (params = {}) => (await apiClient.get('/handovers', { params })).data
export const getHandover = async (id) => (await apiClient.get(`/handovers/${id}`)).data
export const createHandover = async (details) => (await apiClient.post('/handovers', details)).data
export const updateHandover = async (id, details) => (await apiClient.put(`/handovers/${id}`, details)).data
export const deleteHandover = async (id) => (await apiClient.delete(`/handovers/${id}`)).data
export const submitHandover = async (id) => (await apiClient.post(`/handovers/${id}/submit`)).data
export const reviewHandover = async (id, details) => (await apiClient.post(`/handovers/${id}/review`, details)).data
export const completeHandover = async (id) => (await apiClient.post(`/handovers/${id}/complete`)).data
export const getHandoverCompleteness = async (id) => (await apiClient.get(`/handovers/${id}/completeness`)).data
export const getHandoverActivities = async (id) => (await apiClient.get(`/handovers/${id}/activities`)).data
