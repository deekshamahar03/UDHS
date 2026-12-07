// Wraps the authenticated dashboard statistics endpoint.
import apiClient from './axios'

export const getDashboardStats = async () => (await apiClient.get('/dashboard/stats')).data
