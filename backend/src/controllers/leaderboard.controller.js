import { leaderboardRows } from '../models/Interview.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const leaderboard = asyncHandler(async (_req, res) => {
  res.json({ leaderboard: await leaderboardRows(20) });
});
