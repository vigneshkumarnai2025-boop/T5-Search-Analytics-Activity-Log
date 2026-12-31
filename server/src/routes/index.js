import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import mentorRoutes from './mentorRoutes.js';
import taskRoutes from './taskRoutes.js';
import submissionRoutes from './submissionRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import activityRoutes from './activityRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const dbState = dbStates[mongoose.connection.readyState] || 'unknown';

  res.status(200).json({
    success: true,
    message: 'Megthiran Internship Portal API is running.',
    data: {
      status: 'ok',
      database: dbState,
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);
router.use('/mentors', mentorRoutes);
router.use('/tasks', taskRoutes);
router.use('/submissions', submissionRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/activities', activityRoutes);

export default router;
