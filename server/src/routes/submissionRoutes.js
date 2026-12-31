import { Router } from 'express';
import {
  createOrResubmit,
  deleteSubmission,
  getMySubmissions,
  getSubmissionById,
  listSubmissions,
  reviewSubmission,
} from '../controllers/submissionController.js';
import { authorizeRoles, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  createSubmissionSchema,
  reviewSubmissionSchema,
} from '../validators/submissionValidator.js';

const router = Router();

router.use(verifyToken);

// Intern routes (MUST stay above /:id)
router.post(
  '/',
  authorizeRoles('intern'),
  validate(createSubmissionSchema),
  createOrResubmit
);
router.get('/me', authorizeRoles('intern'), getMySubmissions);

// Admin list
router.get('/', authorizeRoles('admin'), listSubmissions);

// Shared detail route (controller enforces ownership for interns)
router.get(
  '/:id',
  authorizeRoles('intern', 'admin'),
  validate(idParamSchema, 'params'),
  getSubmissionById
);

// Admin review & delete
router.patch(
  '/:id/review',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  validate(reviewSubmissionSchema),
  reviewSubmission
);
router.delete(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  deleteSubmission
);

export default router;
