import { Router } from 'express';
import {
  getAdminAnalytics,
  getInternAnalytics,
} from '../controllers/analyticsController.js';
import { authorizeRoles, verifyToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken);

router.get('/intern', authorizeRoles('intern'), getInternAnalytics);
router.get('/admin', authorizeRoles('admin'), getAdminAnalytics);

export default router;
