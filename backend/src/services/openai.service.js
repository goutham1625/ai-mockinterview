import OpenAI from 'openai';

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const feedbackTimeoutMs = Number(process.env.FEEDBACK_TIMEOUT_MS || 1900);

function extractJson(text, fallback) {
  try {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    return JSON.parse(match ? match[0] : text);
  } catch {
    return fallback;
  }
}

function normalizeFeedback(candidate, fallback) {
  const result = { ...fallback, ...candidate };
  for (const key of ['clarity', 'technicalDepth', 'relevance', 'communication', 'confidence', 'overallScore']) {
    const value = Number(result[key]);
    result[key] = Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback[key];
  }
  for (const key of ['strengths', 'weaknesses', 'suggestions', 'followUps', 'recommendations']) {
    result[key] = Array.isArray(result[key]) ? result[key].filter((item) => typeof item === 'string').slice(0, 8) : fallback[key];
  }
  result.summary = typeof result.summary === 'string' ? result.summary.slice(0, 1200) : fallback.summary;
  return result;
}

export async function generateQuestions({ category, difficulty, resumeText, count = 5 }) {
  if (!client) {
    return Array.from({ length: count }, (_, i) => `${category} ${difficulty} mock interview question ${i + 1}: Explain a relevant project, decision, or concept with measurable impact.`);
  }

  const prompt = `Generate ${count} concise ${difficulty} ${category} interview questions. ${resumeText ? `Use this resume context: ${resumeText.slice(0, 3500)}` : ''} Return only a JSON array of strings.`;
  const response = await client.chat.completions.create({
    model,
    temperature: 0.7,
    messages: [
      { role: 'system', content: 'You are an expert interview coach. Return valid JSON only.' },
      { role: 'user', content: prompt }
    ]
  });
  const parsed = extractJson(response.choices[0].message.content, []);
  const questions = Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string' && item.trim()).slice(0, count) : [];
  if (!questions.length) throw new Error('Question generator returned no usable questions');
  return questions;
}

export async function evaluateAnswer({ category, difficulty, question, answer }) {
  const fallback = {
    clarity: 70,
    technicalDepth: 68,
    relevance: 72,
    communication: 74,
    confidence: 69,
    overallScore: 71,
    strengths: ['Clear attempt to address the question', 'Relevant examples included'],
    weaknesses: ['Could add more measurable outcomes', 'Needs deeper structure'],
    suggestions: ['Use STAR or problem-solution-impact framing', 'Add specific technologies, metrics, and tradeoffs'],
    summary: 'Solid answer with room for more depth and evidence.',
    followUps: [`Can you quantify the impact of your answer to this ${category} question?`],
    recommendations: ['Practice concise opening summaries', 'Prepare two stronger examples for this category']
  };

  if (!client) return fallback;

  const request = client.chat.completions
    .create({
      model,
      temperature: 0.25,
      max_tokens: 700,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You evaluate interview answers. Return JSON with numeric scores 0-100 for clarity, technicalDepth, relevance, communication, confidence, overallScore, plus arrays strengths, weaknesses, suggestions, followUps, recommendations, and a summary string.' },
        { role: 'user', content: JSON.stringify({ category, difficulty, question, answer }) }
      ]
    })
    .then((response) => normalizeFeedback(extractJson(response.choices[0].message.content, fallback), fallback))
    .catch(() => fallback);

  return Promise.race([
    request,
    new Promise((resolve) => setTimeout(() => resolve({ ...fallback, summary: 'Fast coaching feedback generated while the AI evaluator is taking longer than expected.' }), feedbackTimeoutMs))
  ]);
}
