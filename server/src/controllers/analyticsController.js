import Application from '../models/Application.js';
import Mentor from '../models/Mentor.js';
import Submission from '../models/Submission.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import {
  APPLICATION_STATUSES,
  DOMAINS,
  SUBMISSION_STATUSES,
  TASK_STATUSES,
} from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getInternAnalytics = asyncHandler(async (req, res) => {
  const internId = req.user._id;

  const [application, taskStats, scoreStats] = await Promise.all([
    Application.findOne({ intern: internId }).populate('assignedMentor', 'name title domain'),
    Task.aggregate([
      { $match: { assignedTo: internId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      {
        $match: {
          intern: internId,
          score: { $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          avgScore: { $avg: '$score' },
          gradedCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  const countMap = new Map(taskStats.map((row) => [row._id, row.count]));
  const taskBreakdown = TASK_STATUSES.map((status) => ({
    status,
    count: countMap.get(status) || 0,
  }));

  const totalTasks = taskBreakdown.reduce((sum, item) => sum + item.count, 0);
  const completedTasks = countMap.get('approved') || 0;
  const completionPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const avgScore = scoreStats[0]?.avgScore
    ? Math.round(scoreStats[0].avgScore * 10) / 10
    : null;

  res.status(200).json({
    success: true,
    data: {
      kpis: {
        applicationStatus: application?.status || null,
        domain: application?.domain || null,
        mentorName: application?.assignedMentor?.name || null,
        totalTasks,
        completedTasks,
        completionPercent,
        avgScore,
        gradedCount: scoreStats[0]?.gradedCount || 0,
      },
      taskBreakdown,
    },
  });
});

export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalInterns,
    totalApplications,
    activeMentors,
    totalTasks,
    completedTasks,
    pendingSubmissions,
    appStatusAgg,
    appDomainAgg,
    subStatusAgg,
    avgScoreAgg,
    monthlyAgg,
    mentors,
    mentorLoadAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'intern' }),
    Application.countDocuments(),
    Mentor.countDocuments({ isActive: true }),
    Task.countDocuments(),
    Task.countDocuments({ status: 'approved' }),
    Submission.countDocuments({ status: 'submitted' }),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: '$domain', count: { $sum: 1 } } }]),
    Submission.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Submission.aggregate([
      { $match: { score: { $ne: null } } },
      { $group: { _id: null, avgScore: { $avg: '$score' } } },
    ]),
    Application.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Mentor.find({ isActive: true })
      .select('name domain maxInterns')
      .sort({ name: 1 })
      .lean(),
    Application.aggregate([
      { $match: { assignedMentor: { $ne: null } } },
      { $group: { _id: '$assignedMentor', count: { $sum: 1 } } },
    ]),
  ]);

  const appStatusMap = new Map(appStatusAgg.map((r) => [r._id, r.count]));
  const applicationsByStatus = APPLICATION_STATUSES.map((status) => ({
    status,
    count: appStatusMap.get(status) || 0,
  }));

  const appDomainMap = new Map(appDomainAgg.map((r) => [r._id, r.count]));
  const applicationsByDomain = DOMAINS.map((domain) => ({
    domain,
    shortDomain: domain.replace(' & ', '/').split(' ')[0],
    count: appDomainMap.get(domain) || 0,
  }));

  const subStatusMap = new Map(subStatusAgg.map((r) => [r._id, r.count]));
  const submissionsByStatus = SUBMISSION_STATUSES.map((status) => ({
    status,
    count: subStatusMap.get(status) || 0,
  }));

  // Build continuous 6-month series
  const monthlyMap = new Map(
    monthlyAgg.map((r) => [`${r._id.year}-${r._id.month}`, r.count])
  );
  const monthlyApplications = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    monthlyApplications.push({
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      count: monthlyMap.get(key) || 0,
    });
  }

  const mentorLoadMap = new Map(
    mentorLoadAgg.map((r) => [r._id.toString(), r.count])
  );
  const mentorUtilization = mentors.slice(0, 8).map((m) => {
    const assigned = mentorLoadMap.get(m._id.toString()) || 0;
    return {
      name: m.name.split(' ')[0],
      fullName: m.name,
      domain: m.domain,
      assigned,
      capacity: m.maxInterns,
    };
  });

  res.status(200).json({
    success: true,
    data: {
      kpis: {
        totalInterns,
        totalApplications,
        approvedApplications: appStatusMap.get('approved') || 0,
        pendingApplications: appStatusMap.get('pending') || 0,
        activeMentors,
        totalTasks,
        completedTasks,
        pendingSubmissions,
        avgReviewScore: avgScoreAgg[0]?.avgScore
          ? Math.round(avgScoreAgg[0].avgScore * 10) / 10
          : null,
      },
      applicationsByStatus,
      applicationsByDomain,
      submissionsByStatus,
      monthlyApplications,
      mentorUtilization,
    },
  });
});
