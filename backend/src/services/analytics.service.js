import { listByUser } from '../models/Interview.js';

const skillKeys = ['clarity', 'technicalDepth', 'relevance', 'communication', 'confidence'];

export async function getUserAnalytics(userId) {
  const interviews = await listByUser(userId, { completedOnly: true });
  const total = interviews.length;
  const averageScore = total ? Math.round(interviews.reduce((sum, item) => sum + item.overallScore, 0) / total) : 0;
  const skillTotals = Object.fromEntries(skillKeys.map((key) => [key, []]));

  interviews.forEach((interview) => {
    interview.answers.forEach((answer) => {
      skillKeys.forEach((key) => skillTotals[key].push(answer.feedback?.[key] || 0));
    });
  });

  const skillAverages = Object.fromEntries(
    skillKeys.map((key) => {
      const values = skillTotals[key];
      return [key, values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0];
    })
  );
  const sortedSkills = Object.entries(skillAverages).sort((a, b) => b[1] - a[1]);

  const byCategory = interviews.reduce((acc, item) => {
    acc[item.category] ||= [];
    acc[item.category].push(item.overallScore);
    return acc;
  }, {});

  return {
    totalInterviews: total,
    averageScore,
    strongestSkill: sortedSkills[0]?.[0] || 'N/A',
    weakestSkill: sortedSkills.at(-1)?.[0] || 'N/A',
    skillAverages,
    scoreTrend: interviews.map((item) => ({ date: item.createdAt, score: item.overallScore })),
    categoryPerformance: Object.entries(byCategory).map(([category, scores]) => ({
      category,
      score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    })),
    interviewFrequency: Object.values(interviews.reduce((days, item) => {
      const date = new Date(item.createdAt).toISOString().slice(0, 10);
      days[date] ||= { date, count: 0 };
      days[date].count += 1;
      return days;
    }, {})),
    recentHistory: interviews.slice(-8).reverse()
  };
}
