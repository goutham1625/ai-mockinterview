import { query } from '../config/db.js';

function mapInterview(row) {
  if (!row) return null;
  return {
    _id: row.id,
    user: row.user_id,
    category: row.category,
    difficulty: row.difficulty,
    status: row.status,
    source: row.source,
    durationSeconds: row.duration_seconds,
    questions: row.questions,
    answers: row.answers,
    overallScore: row.overall_score,
    recommendations: row.recommendations,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

const columns = `id, user_id, category, difficulty, status, source, duration_seconds, questions, answers,
  overall_score, recommendations, completed_at, created_at, updated_at`;

export async function create({ userId, category, difficulty, source, questions }) {
  const answers = questions.map((question) => ({ question, answer: '', followUps: [], feedback: null }));
  const result = await query(
    `INSERT INTO interviews (user_id, category, difficulty, source, questions, answers)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb) RETURNING ${columns}`,
    [userId, category, difficulty, source, questions, JSON.stringify(answers)]
  );
  return mapInterview(result.rows[0]);
}

export async function findByIdAndUser(id, userId) {
  const result = await query(`SELECT ${columns} FROM interviews WHERE id = $1 AND user_id = $2`, [id, userId]);
  return mapInterview(result.rows[0]);
}

export async function update(interview) {
  const result = await query(
    `UPDATE interviews SET answers = $3::jsonb, recommendations = $4, overall_score = $5,
      duration_seconds = $6, status = $7, completed_at = $8, updated_at = NOW()
     WHERE id = $1 AND user_id = $2 RETURNING ${columns}`,
    [interview._id, interview.user, JSON.stringify(interview.answers), interview.recommendations,
      interview.overallScore, interview.durationSeconds, interview.status, interview.completedAt]
  );
  return mapInterview(result.rows[0]);
}

export async function listByUser(userId, { completedOnly = false } = {}) {
  const statusClause = completedOnly ? " AND status = 'completed'" : '';
  const result = await query(`SELECT ${columns} FROM interviews WHERE user_id = $1${statusClause} ORDER BY created_at ASC`, [userId]);
  return result.rows.map(mapInterview);
}

export async function count() {
  const result = await query('SELECT COUNT(*)::int AS count FROM interviews');
  return result.rows[0].count;
}

export async function adminSummary() {
  const [totals, categories] = await Promise.all([
    query(`SELECT COUNT(*)::int AS interviews,
      COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
      ROUND(AVG(overall_score) FILTER (WHERE status = 'completed'))::int AS average_score
      FROM interviews`),
    query(`SELECT category, COUNT(*)::int AS count, ROUND(AVG(overall_score))::int AS average_score
      FROM interviews GROUP BY category ORDER BY count DESC`)
  ]);
  return { ...totals.rows[0], categoryStats: categories.rows };
}

export async function leaderboardRows(limit = 20) {
  const result = await query(
    `SELECT u.id AS "_id", u.name, ROUND(AVG(i.overall_score))::int AS "averageScore", COUNT(*)::int AS interviews
     FROM interviews i JOIN users u ON u.id = i.user_id
     WHERE i.status = 'completed' GROUP BY u.id, u.name
     ORDER BY AVG(i.overall_score) DESC, COUNT(*) DESC LIMIT $1`,
    [limit]
  );
  return result.rows;
}
