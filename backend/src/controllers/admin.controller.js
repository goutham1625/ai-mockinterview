import * as Interview from '../models/Interview.js';
import * as User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const adminStats = asyncHandler(async (_req, res) => {
  const [users, summary] = await Promise.all([User.count(), Interview.adminSummary()]);
  res.json({
    users,
    interviews: summary.interviews,
    completed: summary.completed,
    averageScore: summary.average_score || 0,
    categoryStats: summary.categoryStats
  });
});

export const listUsers = asyncHandler(async (_req, res) => {
  res.json({ users: await User.listRecent(100) });
});
