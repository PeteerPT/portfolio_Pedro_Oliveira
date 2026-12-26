CREATE SCHEMA IF NOT EXISTS po95;

CREATE TABLE IF NOT EXISTS po95.contact_attempt (
  actor text NOT NULL CHECK (actor ~ '^[0-9a-f]{64}$'),
  created bigint NOT NULL CHECK (created > 0)
);
CREATE INDEX IF NOT EXISTS contact_actor_time ON po95.contact_attempt(actor,created);
CREATE INDEX IF NOT EXISTS contact_time ON po95.contact_attempt(created);
-- Additive changes. Existing reservations remain part of the 24-hour total.
ALTER TABLE po95.contact_attempt ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'message'
  CHECK (kind IN ('message','verify'));
ALTER TABLE po95.contact_attempt ADD COLUMN IF NOT EXISTS identity_key text
  CHECK (identity_key ~ '^[0-9a-f]{64}$');
ALTER TABLE po95.contact_attempt ADD COLUMN IF NOT EXISTS fingerprint text
  CHECK (fingerprint ~ '^[0-9a-f]{64}$');
CREATE TABLE IF NOT EXISTS po95.contact_code (
  challenge text PRIMARY KEY CHECK (challenge ~ '^[0-9a-f]{32}$'),
  actor text NOT NULL CHECK (actor ~ '^[0-9a-f]{64}$'),
  mailbox text NOT NULL CHECK (mailbox ~ '^[0-9a-f]{64}$'),
  proof text NOT NULL CHECK (proof ~ '^[0-9a-f]{64}$'),
  expires bigint NOT NULL CHECK (expires > 0),
  tries integer NOT NULL CHECK (tries BETWEEN 0 AND 5)
);
CREATE TABLE IF NOT EXISTS po95.snake_origin (
  actor text NOT NULL CHECK (actor ~ '^[0-9a-f]{64}$'),
  bucket bigint NOT NULL,
  attempts integer NOT NULL CHECK (attempts BETWEEN 1 AND 8),
  PRIMARY KEY(actor,bucket)
);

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
