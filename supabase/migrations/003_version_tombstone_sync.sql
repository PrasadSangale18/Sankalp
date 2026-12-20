-- Additive migration for server-authoritative sync & tombstone deletes (I-06, I-07)
-- Do NOT execute without explicit user approval.

ALTER TABLE public.items
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS client_mutation_id TEXT NULL;

CREATE INDEX IF NOT EXISTS idx_items_user_updated_at
  ON public.items (user_id, updated_at);

CREATE INDEX IF NOT EXISTS idx_items_client_mutation_id
  ON public.items (user_id, client_mutation_id)
  WHERE client_mutation_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.upsert_item_versioned(
  p_id TEXT,
  p_payload JSONB,
  p_base_version INTEGER,
  p_client_mutation_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_existing RECORD;
  v_new_version INTEGER;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Idempotency check: if this exact mutation was already applied, return OK
  SELECT * INTO v_existing
  FROM public.items
  WHERE id = p_id AND user_id = v_uid AND client_mutation_id = p_client_mutation_id;

  IF FOUND THEN
    RETURN jsonb_build_object('status', 'ok', 'version', v_existing.version, 'idempotent', true);
  END IF;

  SELECT * INTO v_existing
  FROM public.items
  WHERE id = p_id AND user_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.items (id, user_id, version, client_mutation_id, updated_at)
    VALUES (p_id, v_uid, 1, p_client_mutation_id, NOW());
    RETURN jsonb_build_object('status', 'ok', 'version', 1);
  END IF;

  IF v_existing.version IS DISTINCT FROM p_base_version THEN
    RETURN jsonb_build_object(
      'status', 'conflict',
      'server_version', v_existing.version,
      'server_deleted_at', v_existing.deleted_at
    );
  END IF;

  v_new_version := v_existing.version + 1;
  UPDATE public.items
  SET version = v_new_version,
      client_mutation_id = p_client_mutation_id,
      updated_at = NOW()
  WHERE id = p_id AND user_id = v_uid;

  RETURN jsonb_build_object('status', 'ok', 'version', v_new_version);
END;
$$;
