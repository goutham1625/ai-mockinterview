import * as User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/tokens.js';
import validator from 'validator';

const sanitizeUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 80 ||
      typeof email !== 'string' || !validator.isEmail(email) ||
      typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw new ApiError(400, 'Provide a name (max 80 characters), valid email, and password (8-128 characters)');
  }
  const exists = await User.findByEmail(email);
  if (exists) throw new ApiError(409, 'Email already registered');
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') throw new ApiError(400, 'Email and password are required');
  const user = await User.findByEmail(email, { includePassword: true });
  if (!user || !(await User.comparePassword(user, password))) throw new ApiError(401, 'Invalid credentials');
  await User.updateLastLogin(user.id);
  res.json({ token: signToken(user), user: sanitizeUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});
