import Application from '../models/Application.js';
import Mentor from '../models/Mentor.js';
import Submission from '../models/Submission.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/logActivity.js';
import { escapeRegex, parsePagination } from '../utils/pagination.js';

const POPULATE_FIELDS = [
  { path: 'assignedTo', select: 'fullName email' },
  { path: 'mentor', select: 'name email domain title' },
  { path: 'createdBy', select: 'fullName email' },
];

export const getMyTasks = asyncHandler(async (req, res) => {
  const filter = { assignedTo: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [tasks, submissions, allCounts] = await Promise.all([
    Task.find(filter).populate(POPULATE_FIELDS).sort({ dueDate: 1, createdAt: -1 }),
    Submission.find({ intern: req.user._id }),
    Task.aggregate([
      { $match: { assignedTo: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const submissionByTask = new Map(submissions.map((s) => [s.task.toString(), s]));
  const enrichedTasks = tasks.map((t) => ({
    ...t.toJSON(),
    submission: submissionByTask.get(t._id.toString()) || null,
  }));

  const statusCounts = allCounts.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});
  const totalTasks = Object.values(statusCounts).reduce((a, b) => a + b, 0);
  const completedTasks = statusCounts.approved || 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      tasks: enrichedTasks,
      summary: {
        totalTasks,
        completedTasks,
        progressPercent,
        statusCounts,
      },
    },
  });
});

export const listTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip, buildMeta } = parsePagination(req.query);
  const filter = {};

  if (req.query.domain) filter.domain = req.query.domain;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    const matchedInterns = await User.find({
      role: 'intern',
      $or: [{ fullName: regex }, { email: regex }],
    })
      .select('_id')
      .lean();

    filter.$or = [
      { title: regex },
      { description: regex },
      { domain: regex },
      { assignedTo: { $in: matchedInterns.map((u) => u._id) } },
    ];
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate(POPULATE_FIELDS)
      .sort({ dueDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { tasks },
    meta: buildMeta(total),
  });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate(POPULATE_FIELDS);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  // Ownership check: interns may only view their own tasks
  if (
    req.user.role === 'intern' &&
    task.assignedTo._id.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You do not have permission to view this task.');
  }

  const submission = await Submission.findOne({
    task: task._id,
    intern: task.assignedTo._id,
  }).populate('reviewedBy', 'fullName email');

  res.status(200).json({
    success: true,
    data: { task, submission: submission || null },
  });
});

export const createTask = asyncHandler(async (req, res) => {
  const intern = await User.findById(req.body.assignedTo);
  if (!intern || intern.role !== 'intern') {
    throw new ApiError(404, 'Assigned intern account not found.');
  }

  const application = await Application.findOne({ intern: intern._id });
  if (!application || application.status !== 'approved') {
    throw new ApiError(
      400,
      'Tasks can only be assigned to interns with an approved application.'
    );
  }

  let mentorId = req.body.mentor !== undefined ? req.body.mentor : application.assignedMentor;
  if (mentorId) {
    const mentor = await Mentor.findById(mentorId);
    if (!mentor) {
      throw new ApiError(404, 'Specified mentor not found.');
    }
  }

  const task = await Task.create({
    ...req.body,
    mentor: mentorId || null,
    createdBy: req.user._id,
    status: 'pending',
  });

  await task.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'TASK_CREATED',
    entityType: 'Task',
    entityId: task._id,
    summary: `Assigned task "${task.title}" to ${intern.fullName}`,
    metadata: { domain: task.domain, priority: task.priority, assignedTo: intern._id },
  });

  res.status(201).json({
    success: true,
    message: 'Task created and assigned successfully.',
    data: { task },
  });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  if (req.body.assignedTo && req.body.assignedTo !== task.assignedTo.toString()) {
    const intern = await User.findById(req.body.assignedTo);
    if (!intern || intern.role !== 'intern') {
      throw new ApiError(404, 'Assigned intern account not found.');
    }
    const application = await Application.findOne({ intern: intern._id });
    if (!application || application.status !== 'approved') {
      throw new ApiError(400, 'Tasks can only be assigned to approved interns.');
    }
  }

  if (req.body.mentor) {
    const mentor = await Mentor.findById(req.body.mentor);
    if (!mentor) {
      throw new ApiError(404, 'Specified mentor not found.');
    }
  }

  Object.assign(task, req.body);
  await task.save();
  await task.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'TASK_UPDATED',
    entityType: 'Task',
    entityId: task._id,
    summary: `Updated task "${task.title}"`,
    metadata: { status: task.status, priority: task.priority },
  });

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    data: { task },
  });
});

export const updateMyTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  if (task.assignedTo.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only update your own assigned tasks.');
  }
  if (!['pending', 'revision_requested'].includes(task.status)) {
    throw new ApiError(
      400,
      `Cannot move task from "${task.status}" to "in_progress".`
    );
  }

  task.status = req.body.status;
  await task.save();
  await task.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'intern',
    action: 'TASK_STATUS_UPDATED',
    entityType: 'Task',
    entityId: task._id,
    summary: `${req.user.fullName} started working on "${task.title}"`,
    metadata: { to: task.status },
  });

  res.status(200).json({
    success: true,
    message: 'Task marked as in progress.',
    data: { task },
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  await Submission.deleteMany({ task: task._id });

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'TASK_DELETED',
    entityType: 'Task',
    entityId: task._id,
    summary: `Deleted task "${task.title}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Task and associated submissions deleted successfully.',
  });
});
