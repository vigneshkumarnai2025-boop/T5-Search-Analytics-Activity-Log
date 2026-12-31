import Application from '../models/Application.js';
import Mentor from '../models/Mentor.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/logActivity.js';
import { escapeRegex, parsePagination } from '../utils/pagination.js';

const POPULATE_FIELDS = [
  { path: 'intern', select: 'fullName email phone isActive createdAt' },
  { path: 'assignedMentor', select: 'name email domain title company maxInterns isActive' },
  { path: 'reviewedBy', select: 'fullName email' },
];

export const createApplication = asyncHandler(async (req, res) => {
  const existing = await Application.findOne({ intern: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already submitted an internship application.');
  }

  const application = await Application.create({
    ...req.body,
    intern: req.user._id,
    status: 'pending',
    assignedMentor: null,
  });

  await application.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'intern',
    action: 'APPLICATION_SUBMITTED',
    entityType: 'Application',
    entityId: application._id,
    summary: `${req.user.fullName} submitted an application for ${application.domain}`,
    metadata: { domain: application.domain },
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    data: { application },
  });
});

export const getMyApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ intern: req.user._id }).populate(
    POPULATE_FIELDS
  );

  res.status(200).json({
    success: true,
    data: { application: application || null },
  });
});

export const updateMyApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ intern: req.user._id });
  if (!application) {
    throw new ApiError(404, 'No application found for your account.');
  }
  if (application.status !== 'pending') {
    throw new ApiError(
      400,
      `Applications can only be edited while pending (current status: ${application.status}).`
    );
  }

  const allowedFields = [
    'domain',
    'college',
    'degree',
    'graduationYear',
    'skills',
    'githubUrl',
    'portfolioUrl',
    'statementOfPurpose',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      application[field] = req.body[field];
    }
  }

  await application.save();
  await application.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'intern',
    action: 'APPLICATION_UPDATED',
    entityType: 'Application',
    entityId: application._id,
    summary: `${req.user.fullName} updated their pending application`,
    metadata: { domain: application.domain },
  });

  res.status(200).json({
    success: true,
    message: 'Application updated successfully.',
    data: { application },
  });
});

export const listApplications = asyncHandler(async (req, res) => {
  const { page, limit, skip, buildMeta } = parsePagination(req.query);
  const filter = {};

  if (req.query.domain) filter.domain = req.query.domain;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.hasMentor === 'true') filter.assignedMentor = { $ne: null };
  if (req.query.hasMentor === 'false') filter.assignedMentor = null;

  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    const matchedUsers = await User.find({
      role: 'intern',
      $or: [{ fullName: regex }, { email: regex }],
    })
      .select('_id')
      .lean();

    filter.$or = [
      { college: regex },
      { degree: regex },
      { domain: regex },
      { skills: regex },
      { intern: { $in: matchedUsers.map((u) => u._id) } },
    ];
  }

  const allowedSorts = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    domain: { domain: 1, createdAt: -1 },
    status: { status: 1, createdAt: -1 },
  };
  const sort = allowedSorts[req.query.sort] || allowedSorts.newest;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate(POPULATE_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { applications },
    meta: buildMeta(total),
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate(
    POPULATE_FIELDS
  );
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  res.status(200).json({
    success: true,
    data: { application },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const application = await Application.findById(req.params.id).populate(
    'intern',
    'fullName email'
  );
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  const previousStatus = application.status;
  application.status = status;
  if (adminNotes !== undefined) application.adminNotes = adminNotes;
  application.reviewedBy = req.user._id;
  application.reviewedAt = new Date();

  // If rejected, release mentor assignment cleanly
  if (status === 'rejected' && application.assignedMentor) {
    application.assignedMentor = null;
  }

  await application.save();
  await application.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'APPLICATION_STATUS_UPDATED',
    entityType: 'Application',
    entityId: application._id,
    summary: `Marked ${application.intern?.fullName || 'intern'}'s application as ${status.replace('_', ' ')}`,
    metadata: { from: previousStatus, to: status, domain: application.domain },
  });

  res.status(200).json({
    success: true,
    message: `Application status updated to ${status.replace('_', ' ')}.`,
    data: { application },
  });
});

export const allocateMentor = asyncHandler(async (req, res) => {
  const { mentorId } = req.body;
  const application = await Application.findById(req.params.id).populate(
    'intern',
    'fullName email'
  );
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  // Unassign flow
  if (mentorId === null) {
    const previousMentorId = application.assignedMentor;
    application.assignedMentor = null;
    await application.save();
    await application.populate(POPULATE_FIELDS);

    if (previousMentorId) {
      await logActivity({
        actor: req.user._id,
        actorRole: 'admin',
        action: 'MENTOR_UNASSIGNED',
        entityType: 'Application',
        entityId: application._id,
        summary: `Unassigned mentor from ${application.intern?.fullName || 'intern'}`,
        metadata: { previousMentorId },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Mentor unassigned successfully.',
      data: { application },
    });
  }

  if (application.status !== 'approved') {
    throw new ApiError(
      400,
      'Only approved applications can be allocated a mentor.'
    );
  }

  const mentor = await Mentor.findById(mentorId);
  if (!mentor) {
    throw new ApiError(404, 'Mentor not found.');
  }
  if (!mentor.isActive) {
    throw new ApiError(400, 'Cannot assign an inactive mentor.');
  }
  if (mentor.domain !== application.domain) {
    throw new ApiError(
      400,
      `Mentor domain (${mentor.domain}) does not match application domain (${application.domain}).`
    );
  }

  // Check capacity excluding this application if already assigned to same mentor
  const assignedCount = await Application.countDocuments({
    assignedMentor: mentor._id,
    _id: { $ne: application._id },
  });
  if (assignedCount >= mentor.maxInterns) {
    throw new ApiError(
      400,
      `${mentor.name} has reached maximum capacity (${mentor.maxInterns} interns).`
    );
  }

  application.assignedMentor = mentor._id;
  await application.save();
  await application.populate(POPULATE_FIELDS);

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'MENTOR_ALLOCATED',
    entityType: 'Application',
    entityId: application._id,
    summary: `Allocated mentor ${mentor.name} to ${application.intern?.fullName || 'intern'}`,
    metadata: { mentorId: mentor._id, mentorName: mentor.name, domain: mentor.domain },
  });

  res.status(200).json({
    success: true,
    message: `Mentor ${mentor.name} allocated successfully.`,
    data: { application },
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id).populate(
    'intern',
    'fullName email'
  );
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'APPLICATION_DELETED',
    entityType: 'Application',
    entityId: application._id,
    summary: `Deleted application for ${application.intern?.fullName || 'intern'} (${application.domain})`,
  });

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully.',
  });
});
