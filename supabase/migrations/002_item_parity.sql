-- Migration 002: Complete Item Schema Parity (v1 -> v2)
-- Non-destructive additive migration adding all extended Sankalp Item fields
-- (priority, tasks, goals, habits, checklists, focus metrics, and note metadata).
-- Safe to run multiple times (idempotent ADD COLUMN IF NOT EXISTS).
-- DO NOT run automatically without project owner approval in Supabase SQL Editor.

ALTER TABLE items ADD COLUMN IF NOT EXISTS priority text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS completed_at bigint;
ALTER TABLE items ADD COLUMN IF NOT EXISTS parent_id text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS is_favorite boolean DEFAULT false;
ALTER TABLE items ADD COLUMN IF NOT EXISTS notebook_id text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS raw_body text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS thumbnail_url text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS has_audio boolean;
ALTER TABLE items ADD COLUMN IF NOT EXISTS audio_duration text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS is_locked boolean;
ALTER TABLE items ADD COLUMN IF NOT EXISTS drawing_data text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS author_name text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS author_avatar text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS checklists jsonb;
ALTER TABLE items ADD COLUMN IF NOT EXISTS quote_author text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS quote_doodle boolean;
ALTER TABLE items ADD COLUMN IF NOT EXISTS scheduled_start text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS resistance_reason text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS micro_starter text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS subtasks_list jsonb;
ALTER TABLE items ADD COLUMN IF NOT EXISTS habit_anchor text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS habit_history jsonb;
ALTER TABLE items ADD COLUMN IF NOT EXISTS habit_streak integer;
ALTER TABLE items ADD COLUMN IF NOT EXISTS elastic_minimum text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS elastic_days jsonb;
ALTER TABLE items ADD COLUMN IF NOT EXISTS target_date bigint;
ALTER TABLE items ADD COLUMN IF NOT EXISTS is_mvp_pruned boolean;
ALTER TABLE items ADD COLUMN IF NOT EXISTS energy_rating integer;
ALTER TABLE items ADD COLUMN IF NOT EXISTS mood_sentiment text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS postponed_count integer;
ALTER TABLE items ADD COLUMN IF NOT EXISTS actual_minutes integer;
ALTER TABLE items ADD COLUMN IF NOT EXISTS estimation_multiplier double precision;
ALTER TABLE items ADD COLUMN IF NOT EXISTS breakdown_batch_id text;
ALTER TABLE items ADD COLUMN IF NOT EXISTS ai_reviewed boolean;

CREATE INDEX IF NOT EXISTS idx_items_user_updated_cursor
  ON items (user_id, updated_at, id);
