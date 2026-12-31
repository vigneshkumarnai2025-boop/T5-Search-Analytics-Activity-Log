import { Router } from 'express';
import {
  getMyActivities,
  listActivities,
} from '../controllers/activityController.js';
import { authorizeRoles, verifyToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken);

router.get('/me', authorizeRoles('intern'), getMyActivities);
router.get('/', authorizeRoles('admin'), listActivities);

export default router;
