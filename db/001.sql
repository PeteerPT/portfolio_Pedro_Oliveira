CREATE SCHEMA IF NOT EXISTS po95;

CREATE TABLE IF NOT EXISTS po95.contact_attempt (
  actor text NOT NULL CHECK (actor ~ '^[0-9a-f]{64}$'),
  created bigint NOT NULL CHECK (created > 0)
);
CREATE INDEX IF NOT EXISTS contact_actor_time ON po95.contact_attempt(actor,created);
CREATE INDEX IF NOT EXISTS contact_time ON po95.contact_attempt(created);

CREATE TABLE IF NOT EXISTS po95.snake_best (
  player text PRIMARY KEY CHECK (player ~ '^[0-9a-f]{64}$'),
  nick text NOT NULL CHECK (char_length(nick) <= 16),
  score integer NOT NULL CHECK (score BETWEEN 10 AND 3150 AND score % 10 = 0),
  updated bigint NOT NULL CHECK (updated > 0)
);
CREATE INDEX IF NOT EXISTS snake_rank ON po95.snake_best(score DESC,updated ASC,player ASC);
CREATE TABLE IF NOT EXISTS po95.snake_quota (
  bucket bigint PRIMARY KEY,
  attempts integer NOT NULL CHECK (attempts BETWEEN 1 AND 30)
);
