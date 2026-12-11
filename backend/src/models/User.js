import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    avatarUrl: row.avatar_url,
    resumeText: row.resume_text,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(row.password_hash ? { passwordHash: row.password_hash } : {})
  };
}

export async function findByEmail(email, { includePassword = false } = {}) {
  const result = await query(
    `SELECT id, name, email, role, avatar_url, resume_text, is_active, last_login_at, created_at, updated_at${includePassword ? ', password_hash' : ''}
     FROM users WHERE email = $1`,
    [email.trim().toLowerCase()]
  );
  return mapUser(result.rows[0]);
}

export async function findById(id) {
  const result = await query(
    'SELECT id, name, email, role, avatar_url, resume_text, is_active, last_login_at, created_at, updated_at FROM users WHERE id = $1',
    [id]
  );
  return mapUser(result.rows[0]);
}

export async function create({ name, email, password, role = 'user' }) {
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, avatar_url, resume_text, is_active, last_login_at, created_at, updated_at`,
    [name.trim(), email.trim().toLowerCase(), passwordHash, role]
  );
  return mapUser(result.rows[0]);
}

export async function comparePassword(user, candidate) {
  return Boolean(user?.passwordHash) && bcrypt.compare(candidate, user.passwordHash);
}

export async function updateLastLogin(id) {
  await query('UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1', [id]);
}

export async function updateResume(id, resumeText) {
  await query('UPDATE users SET resume_text = $2, updated_at = NOW() WHERE id = $1', [id, resumeText]);
}

export async function count() {
  const result = await query('SELECT COUNT(*)::int AS count FROM users');
  return result.rows[0].count;
}

export async function listRecent(limit = 100) {
  const result = await query(
    'SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  return result.rows.map(mapUser);
}

export async function upsertAdmin({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, 'admin', TRUE)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash,
       role = 'admin', is_active = TRUE, updated_at = NOW()
     RETURNING id, name, email, role, is_active`,
    [name, email.trim().toLowerCase(), passwordHash]
  );
  return mapUser(result.rows[0]);
}
