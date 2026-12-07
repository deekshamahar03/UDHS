// Centralizes shared lifecycle, role, priority, and category labels.
export const ROLES = ['admin', 'manager', 'member']
export const HANDOVER_STATUSES = ['draft', 'pending', 'accepted', 'rejected', 'completed']
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed']
export const PRIORITIES = ['low', 'medium', 'high']
export const DOCUMENT_CATEGORIES = ['General', 'Process', 'Technical', 'Contacts', 'Training', 'Other']

export const HANDOVER_STATUS_STYLES = {
  draft: 'bg-slate-100 text-slate-700',
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-700',
  completed: 'bg-emerald-100 text-emerald-800',
}

export const TASK_STATUS_STYLES = {
  Pending: 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-800',
  Completed: 'bg-emerald-100 text-emerald-800',
}

export const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-red-100 text-red-700',
}

export const SCORE_LEVEL_STYLES = {
  poor: 'bg-red-100 text-red-700',
  fair: 'bg-amber-100 text-amber-800',
  good: 'bg-blue-100 text-blue-800',
  excellent: 'bg-emerald-100 text-emerald-800',
}
