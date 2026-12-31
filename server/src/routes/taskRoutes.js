import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getMyTasks,
  getTaskById,
  listTasks,
  updateMyTaskStatus,
  updateTask,
} from '../controllers/taskController.js';
import { authorizeRoles, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  createTaskSchema,
  updateMyTaskStatusSchema,
  updateTaskSchema,
} from '../validators/taskValidator.js';

const router = Router();

router.use(verifyToken);

// Intern route (MUST stay above /:id)
router.get('/my', authorizeRoles('intern'), getMyTasks);

// Admin routes
router.get('/', authorizeRoles('admin'), listTasks);
router.post('/', authorizeRoles('admin'), validate(createTaskSchema), createTask);

// Shared detail route (controller enforces ownership for interns)
router.get(
  '/:id',
  authorizeRoles('intern', 'admin'),
  validate(idParamSchema, 'params'),
  getTaskById
);

// Intern limited status transition
router.patch(
  '/:id/status',
  authorizeRoles('intern'),
  validate(idParamSchema, 'params'),
  validate(updateMyTaskStatusSchema),
  updateMyTaskStatus
);

// Admin mutations
router.patch(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  validate(updateTaskSchema),
  updateTask
);
router.delete(
  '/:id',
  authorizeRoles('admin'),
  validate(idParamSchema, 'params'),
  deleteTask
);

export default router;
