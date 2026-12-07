// Provides safe date and text formatting shared by application pages.
import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns'

export function formatDate(value, pattern = 'MMM d, yyyy') {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : new Date(value)
  return isValid(date) ? format(date, pattern) : '—'
}

export function formatRelativeDate(value) {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : new Date(value)
  return isValid(date) ? formatDistanceToNow(date, { addSuffix: true }) : '—'
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error.response?.data?.message || fallback
}
