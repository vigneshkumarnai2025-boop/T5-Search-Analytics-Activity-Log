import ActivityLog from '../models/ActivityLog.js';
import Application from '../models/Application.js';
import Submission from '../models/Submission.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, parsePagination } from '../utils/pagination.js';

export const listActivities = asyncHandler(async (req, res) => {
  const { page, limit, skip, buildMeta } = parsePagination(req.query, 15, 100);
  const filter = {};

  if (req.query.action) filter.action = req.query.action;
  if (req.query.entityType) filter.entityType = req.query.entityType;
  if (req.query.actorRole) filter.actorRole = req.query.actorRole;

  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) {
      const fromDate = new Date(req.query.from);
      if (!Number.isNaN(fromDate.getTime())) filter.createdAt.$gte = fromDate;
    }
    if (req.query.to) {
      const toDate = new Date(req.query.to);
      if (!Number.isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = toDate;
      }
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ summary: regex }, { action: regex }];
  }

  const [activities, total] = await Promise.all([
    ActivityLog.find(filter)
      .populate('actor', 'fullName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ActivityLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { activities },
    meta: buildMeta(total),
  });
});

export const getMyActivities = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const [app, tasks, submissions] = await Promise.all([
    Application.findOne({ intern: userId }).select('_id').lean(),
    Task.find({ assignedTo: userId }).select('_id').lean(),
    Submission.find({ intern: userId }).select('_id').lean(),
  ]);

  const entityIds = [
    userId,
    ...(app ? [app._id] : []),
    ...tasks.map((t) => t._id),
    ...submissions.map((s) => s._id),
  ];

  const activities = await ActivityLog.find({
    $or: [{ actor: userId }, { entityId: { $in: entityIds } }],
  })
    .populate('actor', 'fullName role')
    .sort({ createdAt: -1 })
    .limit(limit);

  res.status(200).json({
    success: true,
    data: { activities },
  });
});
