// Searches active users for handover successor and task assignee pickers.
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const searchFields = '_id name email designation';

exports.searchUsers = asyncHandler(async (req, res) => {
  const query = (req.query.q || '').trim();
  if (!query) {
    return res.json({ success: true, data: [] });
  }

  const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(safeQuery, 'i');
  const criteria = {
    isActive: true,
    $or: [{ name: match }, { email: match }],
  };
  const organizationId = req.user.organization && req.user.organization._id
    ? req.user.organization._id
    : req.user.organization;
  const sameOrganization = organizationId
    ? await User.find({ ...criteria, organization: organizationId })
      .select(searchFields).sort({ name: 1 }).limit(10).lean()
    : [];
  const remaining = 10 - sameOrganization.length;

  if (remaining > 0) {
    const excludedIds = sameOrganization.map((user) => user._id);
    const otherUsers = await User.find({
      ...criteria,
      ...(organizationId ? { organization: { $ne: organizationId } } : {}),
      _id: { $nin: excludedIds },
    }).select(searchFields).sort({ name: 1 }).limit(remaining).lean();
    sameOrganization.push(...otherUsers);
  }

  return res.json({ success: true, data: sameOrganization });
});
