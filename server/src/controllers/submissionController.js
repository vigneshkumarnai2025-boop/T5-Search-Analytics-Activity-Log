import Submission from '../models/Submission.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/logActivity.js';
import { escapeRegex, parsePagination } from '../utils/pagination.js';

const POPULATE_FIELDS = [
  { path: 'task', select: 'title domain priority dueDate status maxScore' },
  { path: 'intern', select: 'fullName email' },
  { path: 'reviewedBy', select: 'fullName email' },
];

export const createOrResubmit = asyncHandler(async (req, res) => {
  const { taskId, repoUrl, liveUrl, notes } = req.body;

  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  if (task.assignedTo.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only submit work for tasks assigned to you.');
  }
  if (task.status === 'approved') {
    throw new ApiError(400, 'This task is already approved and cannot be resubmitted.');
  }

  let submission = await Submission.findOne({ task: task._id, intern: req.user._id });
  let isResubmission = false;

  if (submission) {
    isResubmission = true;
    submission.repoUrl = repoUrl;
    submission.liveUrl = liveUrl;
    submission.notes = notes;
    submission.status = 'submitted';
    submission.submittedAt = new Date();
    submission.revision += 1;
    await submission.save();
  } else {
    submission = await Submission.create({
      task: task._id,
      intern: req.user._id,
      repoUrl,
      liveUrl,
      notes,
      status: 'submitted',
      submittedAt: new Date(),
      revision: 1,
    });
  }

  task.status = 'submitted';
  await task.save();

  await submission.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'intern',
    action: isResubmission ? 'SUBMISSION_RESUBMITTED' : 'SUBMISSION_CREATED',
    entityType: 'Submission',
    entityId: submission._id,
    summary: `${req.user.fullName} ${isResubmission ? 'resubmitted' : 'submitted'} work for "${task.title}" (rev ${submission.revision})`,
    metadata: { taskId: task._id, revision: submission.revision },
  });

  res.status(isResubmission ? 200 : 201).json({
    success: true,
    message: isResubmission
      ? 'Submission updated and sent for review.'
      : 'Work submitted successfully.',
    data: { submission },
  });
});

export const getMySubmissions = asyncHandler(async (req, res) => {
  const filter = { intern: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const submissions = await Submission.find(filter)
    .populate(POPULATE_FIELDS)
    .sort({ submittedAt: -1 });

  res.status(200).json({
    success: true,
    data: { submissions },
  });
});

export const listSubmissions = asyncHandler(async (req, res) => {
  const { page, limit, skip, buildMeta } = parsePagination(req.query);
  const filter = {};

  if (req.query.status) filter.status = req.query.status;

  if (req.query.domain) {
    const domainTasks = await Task.find({ domain: req.query.domain })
      .select('_id')
      .lean();
    filter.task = { $in: domainTasks.map((t) => t._id) };
  }

  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    const [matchedUsers, matchedTasks] = await Promise.all([
      User.find({
        role: 'intern',
        $or: [{ fullName: regex }, { email: regex }],
      })
        .select('_id')
        .lean(),
      Task.find({ title: regex }).select('_id').lean(),
    ]);

    filter.$or = [
      { repoUrl: regex },
      { notes: regex },
      { intern: { $in: matchedUsers.map((u) => u._id) } },
      { task: { $in: matchedTasks.map((t) => t._id) } },
    ];
  }

  const [submissions, total] = await Promise.all([
    Submission.find(filter)
      .populate(POPULATE_FIELDS)
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit),
    Submission.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { submissions },
    meta: buildMeta(total),
  });
});

export const getSubmissionById = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id).populate(POPULATE_FIELDS);
  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  if (
    req.user.role === 'intern' &&
    submission.intern._id.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You do not have permission to view this submission.');
  }

  res.status(200).json({
    success: true,
    data: { submission },
  });
});

export const reviewSubmission = asyncHandler(async (req, res) => {
  const { status, score, feedback } = req.body;
  const submission = await Submission.findById(req.params.id).populate([
    { path: 'task', select: 'title maxScore status' },
    { path: 'intern', select: 'fullName email' },
  ]);

  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  if (score !== undefined && score !== null && submission.task?.maxScore) {
    if (score > submission.task.maxScore) {
      throw new ApiError(
        400,
        `Score cannot exceed the task maximum score (${submission.task.maxScore}).`
      );
    }
  }

  submission.status = status;
  if (score !== undefined) submission.score = score;
  if (feedback !== undefined) submission.feedback = feedback;
  submission.reviewedBy = req.user._id;
  submission.reviewedAt = new Date();
  await submission.save();

  // Keep parent Task status in sync with review decision
  if (status === 'approved' || status === 'revision_requested') {
    await Task.findByIdAndUpdate(submission.task._id, { status });
  }

  await submission.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'SUBMISSION_REVIEWED',
    entityType: 'Submission',
    entityId: submission._id,
    summary: `Reviewed "${submission.task?.title || 'task'}" for ${submission.intern?.fullName || 'intern'} (${status.replace('_', ' ')})`,
    metadata: { status, score: submission.score },
  });

  res.status(200).json({
    success: true,
    message: 'Submission review saved successfully.',
    data: { submission },
  });
});

export const deleteSubmission = asyncHandler(async (req, res) => {
  const submission = await Submission.findByIdAndDelete(req.params.id);
  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  // Revert task back to in_progress if it was awaiting review on this submission
  await Task.findOneAndUpdate(
    { _id: submission.task, status: 'submitted' },
    { status: 'in_progress' }
  );

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'SUBMISSION_DELETED',
    entityType: 'Submission',
    entityId: submission._id,
    summary: 'Deleted a task submission',
  });

  res.status(200).json({
    success: true,
    message: 'Submission deleted successfully.',
  });
});
