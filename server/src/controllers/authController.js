import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';
import { logActivity } from '../utils/logActivity.js';

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  // Security invariant: public signup ALWAYS creates an intern account.
  // Admin accounts can only be provisioned via `npm run seed:admin`.
  const user = await User.create({
    fullName,
    email,
    password,
    phone,
    role: 'intern',
  });

  const token = generateToken(user);

  await logActivity({
    actor: user._id,
    actorRole: 'intern',
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    summary: `${user.fullName} registered a new intern account`,
    metadata: { email: user.email },
  });

  res.status(201).json({
    success: true,
    message: 'Intern account created successfully.',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toJSON(),
    },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.fullName !== undefined) updates.fullName = req.body.fullName;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: {
      user: user.toJSON(),
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.', [
      { field: 'currentPassword', message: 'Current password is incorrect' },
    ]);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
