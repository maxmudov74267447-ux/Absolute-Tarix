CREATE INDEX IF NOT EXISTS attempts_by_user ON attempts(user_id,created_at DESC,id DESC);
