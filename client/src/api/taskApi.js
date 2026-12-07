// Wraps task list and mutation endpoints.
import apiClient from './axios'

export const getMyTasks = async (params = {}) => (await apiClient.get('/tasks/my', { params })).data
export const getHandoverTasks = async (handoverId, params = {}) =>
  (await apiClient.get(`/handovers/${handoverId}/tasks`, { params })).data
export const createTask = async (handoverId, details) =>
  (await apiClient.post(`/handovers/${handoverId}/tasks`, details)).data
export const updateTask = async (id, details) => (await apiClient.put(`/tasks/${id}`, details)).data
export const deleteTask = async (id) => (await apiClient.delete(`/tasks/${id}`)).data
