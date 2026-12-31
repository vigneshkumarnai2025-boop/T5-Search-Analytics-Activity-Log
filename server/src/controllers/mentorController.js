import Application from '../models/Application.js';
import Mentor from '../models/Mentor.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/logActivity.js';
import { escapeRegex, parsePagination } from '../utils/pagination.js';

async function attachAssignedCounts(mentors) {
  if (!mentors.length) return [];
  const mentorIds = mentors.map((m) => m._id);

  const counts = await Application.aggregate([
    { $match: { assignedMentor: { $in: mentorIds } } },
    { $group: { _id: '$assignedMentor', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  return mentors.map((m) => {
    const obj = typeof m.toJSON === 'function' ? m.toJSON() : { ...m };
    const assignedCount = countMap.get(m._id.toString()) || 0;
    return {
      ...obj,
      assignedCount,
      availableSlots: Math.max(0, obj.maxInterns - assignedCount),
    };
  });
}

export const getMyMentor = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ intern: req.user._id }).populate(
    'assignedMentor'
  );

  res.status(200).json({
    success: true,
    data: {
      mentor: application?.assignedMentor || null,
      applicationStatus: application?.status || null,
    },
  });
});

export const listMentors = asyncHandler(async (req, res) => {
  const { page, limit, skip, buildMeta } = parsePagination(req.query);
  const filter = {};

  if (req.query.domain) filter.domain = req.query.domain;
  if (req.query.isActive === 'true') filter.isActive = true;
  if (req.query.isActive === 'false') filter.isActive = false;

  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { title: regex },
      { company: regex },
      { domain: regex },
    ];
  }

  const [rawMentors, total] = await Promise.all([
    Mentor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Mentor.countDocuments(filter),
  ]);

  const mentors = await attachAssignedCounts(rawMentors);

  res.status(200).json({
    success: true,
    data: { mentors },
    meta: buildMeta(total),
  });
});

export const getMentorById = asyncHandler(async (req, res) => {
  const mentor = await Mentor.findById(req.params.id);
  if (!mentor) {
    throw new ApiError(404, 'Mentor not found.');
  }

  const assignedApplications = await Application.find({
    assignedMentor: mentor._id,
  })
    .populate('intern', 'fullName email phone')
    .select('intern domain status createdAt');

  const obj = mentor.toJSON();
  res.status(200).json({
    success: true,
    data: {
      mentor: {
        ...obj,
        assignedCount: assignedApplications.length,
        availableSlots: Math.max(0, obj.maxInterns - assignedApplications.length),
      },
      assignedInterns: assignedApplications,
    },
  });
});

export const createMentor = asyncHandler(async (req, res) => {
  const existing = await Mentor.findOne({ email: req.body.email });
  if (existing) {
    throw new ApiError(409, 'A mentor with this email already exists.', [
      { field: 'email', message: 'Email is already in use' },
    ]);
  }

  const mentor = await Mentor.create(req.body);

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'MENTOR_CREATED',
    entityType: 'Mentor',
    entityId: mentor._id,
    summary: `Added mentor ${mentor.name} (${mentor.domain})`,
    metadata: { domain: mentor.domain, maxInterns: mentor.maxInterns },
  });

  res.status(201).json({
    success: true,
    message: 'Mentor created successfully.',
    data: {
      mentor: { ...mentor.toJSON(), assignedCount: 0, availableSlots: mentor.maxInterns },
    },
  });
});

export const updateMentor = asyncHandler(async (req, res) => {
  const mentor = await Mentor.findById(req.params.id);
  if (!mentor) {
    throw new ApiError(404, 'Mentor not found.');
  }

  if (req.body.email && req.body.email !== mentor.email) {
    const duplicate = await Mentor.findOne({ email: req.body.email });
    if (duplicate) {
      throw new ApiError(409, 'Another mentor already uses this email.', [
        { field: 'email', message: 'Email is already in use' },
      ]);
    }
  }

  const assignedCount = await Application.countDocuments({
    assignedMentor: mentor._id,
  });

  if (req.body.maxInterns !== undefined && req.body.maxInterns < assignedCount) {
    throw new ApiError(
      400,
      `Cannot reduce capacity below current assigned interns (${assignedCount}).`
    );
  }

  Object.assign(mentor, req.body);
  await mentor.save();

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'MENTOR_UPDATED',
    entityType: 'Mentor',
    entityId: mentor._id,
    summary: `Updated mentor profile for ${mentor.name}`,
    metadata: { domain: mentor.domain, isActive: mentor.isActive },
  });

  res.status(200).json({
    success: true,
    message: 'Mentor updated successfully.',
    data: {
      mentor: {
        ...mentor.toJSON(),
        assignedCount,
        availableSlots: Math.max(0, mentor.maxInterns - assignedCount),
      },
    },
  });
});

export const deleteMentor = asyncHandler(async (req, res) => {
  const mentor = await Mentor.findById(req.params.id);
  if (!mentor) {
    throw new ApiError(404, 'Mentor not found.');
  }

  const assignedCount = await Application.countDocuments({
    assignedMentor: mentor._id,
  });
  if (assignedCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete ${mentor.name} while ${assignedCount} intern(s) are assigned. Unassign them first or deactivate the mentor.`
    );
  }

  await mentor.deleteOne();

  await logActivity({
    actor: req.user._id,
    actorRole: 'admin',
    action: 'MENTOR_DELETED',
    entityType: 'Mentor',
    entityId: mentor._id,
    summary: `Deleted mentor ${mentor.name} (${mentor.domain})`,
  });

  res.status(200).json({
    success: true,
    message: 'Mentor deleted successfully.',
  });
});
