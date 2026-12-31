import { Router } from 'express';
import {
  createMentor,
  deleteMentor,
  getMentorById,
  getMyMentor,
  listMentors,
  updateMentor,
} from '../controllers/mentorController.js';
import { authorizeRoles, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  createMentorSchema,
  updateMentorSchema,
} from '../validators/mentorValidator.js';

const router = Router();

router.use(verifyToken);

// Intern route (MUST stay above /:id)
router.get('/my-mentor', authorizeRoles('intern'), getMyMentor);

// Admin routes
router.get('/', authorizeRoles('admin'), listMentors);
router.get(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  getMentorById
);
router.post(
  '/',
  authorizeRoles('admin'),
  validate(createMentorSchema),
  createMentor
);
router.patch(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  validate(updateMentorSchema),
  updateMentor
);
router.delete(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  deleteMentor
);

export default router;
