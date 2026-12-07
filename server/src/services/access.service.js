// Centralizes handover visibility, editing, review, and completion permissions.
function sameId(first, second) {
  return Boolean(first && second && String(first) === String(second));
}

function managesOrganization(user, handover) {
  return user.role === 'manager' && sameId(user.organization, handover.organization);
}

function canView(user, handover) {
  return user.role === 'admin'
    || sameId(user._id, handover.createdBy)
    || sameId(user._id, handover.successor && handover.successor.user)
    || managesOrganization(user, handover);
}

function canEdit(user, handover) {
  if (user.role === 'admin' || managesOrganization(user, handover)) {
    return true;
  }
  return sameId(user._id, handover.createdBy)
    && ['draft', 'rejected'].includes(handover.status);
}

function canDelete(user, handover) {
  if (user.role === 'admin' || managesOrganization(user, handover)) {
    return true;
  }
  return sameId(user._id, handover.createdBy) && handover.status === 'draft';
}

function canReview(user, handover) {
  return user.role === 'admin' || sameId(user._id, handover.successor && handover.successor.user);
}

function canComplete(user, handover) {
  return user.role === 'admin'
    || sameId(user._id, handover.createdBy)
    || managesOrganization(user, handover);
}

function canManageTasks(user, handover) {
  return user.role === 'admin'
    || sameId(user._id, handover.createdBy)
    || managesOrganization(user, handover);
}

module.exports = {
  canView,
  canEdit,
  canDelete,
  canReview,
  canComplete,
  canManageTasks,
};
