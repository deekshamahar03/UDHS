// Wraps notification inbox and read-state endpoints.
import apiClient from './axios'

export const getNotifications = async (params = {}) => (await apiClient.get('/notifications', { params })).data
export const getUnreadNotificationCount = async () => (await apiClient.get('/notifications/unread-count')).data
export const markNotificationRead = async (id) => (await apiClient.put(`/notifications/${id}/read`)).data
export const markAllNotificationsRead = async () => (await apiClient.put('/notifications/read-all')).data
export const deleteNotification = async (id) => (await apiClient.delete(`/notifications/${id}`)).data
