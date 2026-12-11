import * as Interview from '../models/Interview.js';
import * as User from '../models/User.js';
import { getUserAnalytics } from '../services/analytics.service.js';
import { evaluateAnswer, generateQuestions } from '../services/openai.service.js';
import { extractResumeText } from '../services/resume.service.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const startInterview = asyncHandler(async (req, res) => {
  const { category, difficulty, count = 5, useResume = false } = req.body;
  const categories = ['HR', 'Technical', 'Behavioral', 'Data Science', 'Machine Learning', 'Software Engineering'];
  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
  if (!categories.includes(category)) throw new ApiError(400, 'Choose a valid interview category');
  if (!difficulties.includes(difficulty)) throw new ApiError(400, 'Choose a valid difficulty level');
  if (useResume && !req.user.resumeText) throw new ApiError(400, 'Upload a resume before enabling resume-based questions');
  if (!Number.isInteger(Number(count)) || Number(count) < 1 || Number(count) > 10) throw new ApiError(400, 'Question count must be between 1 and 10');
  const resumeText = useResume ? req.user.resumeText : '';
  const questions = await generateQuestions({ category, difficulty, resumeText, count: Number(count) });
  const interview = await Interview.create({
    userId: req.user.id,
    category,
    difficulty,
    source: useResume ? 'resume' : 'standard',
    questions,
    answers: questions.map((question) => ({ question }))
  });
  res.status(201).json({ interview });
});

export const submitAnswer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { questionIndex, answer } = req.body;
  const interview = await Interview.findByIdAndUser(id, req.user.id);
  if (!interview) throw new ApiError(404, 'Interview not found');
  if (interview.status !== 'in-progress') throw new ApiError(409, 'This interview has already been completed');
  if (!interview.answers[questionIndex]) throw new ApiError(400, 'Invalid question index');
  if (typeof answer !== 'string' || !answer.trim() || answer.length > 12000) throw new ApiError(400, 'Answer must be between 1 and 12000 characters');

  const started = Date.now();
  const result = await evaluateAnswer({
    category: interview.category,
    difficulty: interview.difficulty,
    question: interview.answers[questionIndex].question,
    answer
  });

  interview.answers[questionIndex] = {
    ...interview.answers[questionIndex],
    answer,
    feedback: result,
    followUps: result.followUps || [],
    latencyMs: Date.now() - started,
    answeredAt: new Date()
  };
  interview.recommendations = Array.from(new Set([...(interview.recommendations || []), ...(result.recommendations || [])]));
  await Interview.update(interview);

  res.json({ feedback: result, latencyMs: interview.answers[questionIndex].latencyMs, followUps: result.followUps || [] });
});

export const completeInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findByIdAndUser(req.params.id, req.user.id);
  if (!interview) throw new ApiError(404, 'Interview not found');
  if (interview.status !== 'in-progress') throw new ApiError(409, 'This interview has already been completed');
  if (interview.answers.some((item) => !item.feedback?.overallScore)) throw new ApiError(400, 'Answer every question before completing the interview');
  const scored = interview.answers.filter((item) => item.feedback?.overallScore);
  interview.overallScore = scored.length ? Math.round(scored.reduce((sum, item) => sum + item.feedback.overallScore, 0) / scored.length) : 0;
  interview.durationSeconds = req.body.durationSeconds || interview.durationSeconds;
  interview.status = 'completed';
  interview.completedAt = new Date();
  const saved = await Interview.update(interview);
  res.json({ interview: saved });
});

export const listInterviews = asyncHandler(async (req, res) => {
  const interviews = (await Interview.listByUser(req.user.id)).slice(-50).reverse();
  res.json({ interviews });
});

export const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findByIdAndUser(req.params.id, req.user.id);
  if (!interview) throw new ApiError(404, 'Interview not found');
  res.json({ interview });
});

export const uploadResume = asyncHandler(async (req, res) => {
  const resumeText = await extractResumeText(req.file);
  if (!resumeText.trim()) throw new ApiError(400, 'Could not extract resume text');
  await User.updateResume(req.user.id, resumeText.slice(0, 20000));
  res.json({ message: 'Resume uploaded', preview: resumeText.slice(0, 600) });
});

export const myAnalytics = asyncHandler(async (req, res) => {
  res.json(await getUserAnalytics(req.user.id));
});
