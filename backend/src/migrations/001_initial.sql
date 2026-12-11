CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(16) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  avatar_url TEXT,
  resume_text TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(40) NOT NULL CHECK (category IN ('HR', 'Technical', 'Behavioral', 'Data Science', 'Machine Learning', 'Software Engineering')),
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  status VARCHAR(16) NOT NULL DEFAULT 'in-progress' CHECK (status IN ('in-progress', 'completed')),
  source VARCHAR(16) NOT NULL DEFAULT 'standard' CHECK (source IN ('standard', 'resume')),
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  questions TEXT[] NOT NULL,
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  overall_score SMALLINT NOT NULL DEFAULT 0 CHECK (overall_score BETWEEN 0 AND 100),
  recommendations TEXT[] NOT NULL DEFAULT '{}',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS interviews_user_created_idx ON interviews (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS interviews_leaderboard_idx ON interviews (status, overall_score DESC);
