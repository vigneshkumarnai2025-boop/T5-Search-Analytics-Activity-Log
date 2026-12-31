import { Router } from 'express';
import {
  allocateMentor,
  createApplication,
  deleteApplication,
  getApplicationById,
  getMyApplication,
  listApplications,
  updateApplicationStatus,
  updateMyApplication,
} from '../controllers/applicationController.js';
import { authorizeRoles, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  allocateMentorSchema,
  createApplicationSchema,
  updateApplicationStatusSchema,
  updateMyApplicationSchema,
} from '../validators/applicationValidator.js';

const router = Router();

router.use(verifyToken);

// Intern routes (MUST stay above /:id)
router.post(
  '/',
  authorizeRoles('intern'),
  validate(createApplicationSchema),
  createApplication
);
router.get('/me', authorizeRoles('intern'), getMyApplication);
router.patch(
  '/me',
  authorizeRoles('intern'),
  validate(updateMyApplicationSchema),
  updateMyApplication
);

// Admin routes
router.get('/', authorizeRoles('admin'), listApplications);
router.get(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  getApplicationById
);
router.patch(
  '/:id/status',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  validate(updateApplicationStatusSchema),
  updateApplicationStatus
);
router.patch(
  '/:id/mentor',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  validate(allocateMentorSchema),
  allocateMentor
);
router.delete(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  deleteApplication
);

export default router;
