// Wraps document, knowledge-base, and authenticated download endpoints.
import apiClient from './axios'

export const getDocuments = async (params = {}) => (await apiClient.get('/documents', { params })).data
export const getHandoverDocuments = async (handoverId, params = {}) =>
  (await apiClient.get(`/handovers/${handoverId}/documents`, { params })).data
export const createDocument = async (handoverId, payload) =>
  (await apiClient.post(`/handovers/${handoverId}/documents`, payload)).data
export const updateDocument = async (id, details) => (await apiClient.put(`/documents/${id}`, details)).data
export const deleteDocument = async (id) => (await apiClient.delete(`/documents/${id}`)).data
export const downloadDocument = async (id) =>
  (await apiClient.get(`/documents/${id}/download`, { responseType: 'blob' })).data
