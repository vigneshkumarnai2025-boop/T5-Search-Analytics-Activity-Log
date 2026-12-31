import { Router } from 'express';
import {
  changePassword,
  getMe,
  login,
  register,
  updateMe,
} from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);

router.get('/me', verifyToken, getMe);
router.patch('/me', verifyToken, validate(updateProfileSchema), updateMe);
router.patch(
  '/change-password',
  verifyToken,
  validate(changePasswordSchema),
  changePassword
);

export default router;
