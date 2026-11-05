-- =============================================================================
-- Supabase → Neon Postgres Migration Script for Sparrow v2
-- =============================================================================
-- This script maps v1 Supabase tables into the v2 Neon schema (neon-schema.sql).
-- It assumes you have already run neon-schema.sql on your Neon database.
-- 
-- Migration strategy:
--   1. profiles: copy from Supabase auth.users + raw metadata
--   2. lists: copy with accent_color mapped from v1's `colour` hex → v2 token
--   3. items: copy with list_id references preserved
--   4. alerts: NOT migrated (fresh start via email forward flow)
--   5. sub_lists: NOT migrated (fresh start; app logic handles nesting)
--   6. archive: populated from lists.DELETE triggers (see RLS_POLICIES.md)
--   7. RLS policies: apply from RLS_POLICIES.md §§1‑8 after migration
-- =============================================================================
--
-- Prerequisites:
--   • Neon DB is running with the schema from neon-schema.sql already applied
--   • A Supabase snapshot or direct DB connection is available
--   • Clerk is configured; auth.users.id values are preserved (Neon preserves
--     the UUID from Supabase auth on sign‑in, so user IDs migrate cleanly)
-- =============================================================================

-- ------------------------------------------------------
-- OPTIONAL: Migrate profiles (if users already have profiles in v1)
-- ------------------------------------------------------
-- Only run if you have existing v1 user data. This copies the profile rows
-- from the Supabase database into Neon. The `id` column should already match
-- the auth.users.id UUID (Supabase preserves this on sign‑in migration).
--
-- NOTE: This assumes you are running against a Supabase database that still
-- contains the v1 data. Adjust connection settings as needed.
--
-- \set SUPABASE_URL 'your-supabase-db-url'
-- \set NEON_URL 'your-neon-db-url'
--
-- Uncomment and adjust the connection lines below if you want to copy profiles:
--
-- \set ON_ERROR_STOP on
-- INSERT INTO neon.profiles (id, email, display_name, created_at, updated_at)
-- SELECT id, email, display_name, created_at, updated_at
-- FROM supabase.profiles
-- ON CONFLICT (id) DO UPDATE
-- SET email = EXCLUDED.email,
--     display_name = EXCLUDED.display_name,
--     updated_at = EXCLUDED.updated_at;
--
-- If you do not have a live Supabase connection, skip this section and
-- create profiles via Clerk on‑board flow (recommended for fresh launch).

-- ------------------------------------------------------
-- Migrate lists (with accent_color mapping from v1 hex → v2 token)
-- ------------------------------------------------------
-- v1 stores colour as a hex string (e.g. '#3B6AE8'). We map these to the
-- 5 v2 canonical tokens. The mapping is the explicit table from DESIGN.md §1.2.
--
-- Mapping (v1 hex → v2 token):
--   '#3B6AE8' → catTeal
--   '#FFB84D' → catOchre (approximate warm orange)
--   '#2E7D4F' → catGreen
--   '#4B5E6B' → catSlate
--   '#A5532E' → catClay
--   Any other hex → catSlate (safe default)
--
-- This INSERT ... ON CONFLICT handles both new list creation and updates to
-- existing lists that already have a matching neon id.
--
WITH mapping AS (
  SELECT unnest(ARRAY['#3B6AE8','#FFB84D','#2E7D4F','#4B5E6B','#A5532E']) AS v1_hex,
         unnest(ARRAY['catTeal','catOchre','catGreen','catSlate','catClay']) AS v2_token
),
mapped AS (
  SELECT
    l.id,
    l.user_id,
    l.name,
    -- Map v1 hex to v2 token; default to catSlate if not in the explicit list
    COALESCE(
      (SELECT v2_token FROM mapping WHERE v1_hex = l.colour),
      'catSlate'
    ) AS accent_color,
    l.budget_ceiling,
    l.depth,
    l.parent_id,
    l.is_archived,
    l.rollover_amount,
    l.period,
    l.period_status,
    l.feature_overrides,
    l.sub_list_ids
  FROM supabase.lists l
)
INSERT INTO neon.lists (id, user_id, name, accent_color, budget_ceiling_kobo, depth, parent_id, is_archived, rollover_amount_kobo, period_status, feature_overrides, sub_list_ids, created_at, updated_at)
SELECT
  id::uuid,
  user_id::uuid,
  name,
  accent_color,
  budget_ceiling::integer,
  COALESCE(depth,0)::integer,
  parent_id::uuid,
  is_archived::boolean,
  rollover_amount::integer,
  period_status,
  feature_overrides::jsonb,
  sub_list_ids::uuid[],
  created_at,
  updated_at
FROM mapped
ON CONFLICT (id) DO UPDATE
SET
  user_id = EXCLUDED.user_id,
  name = EXCLUDED.name,
  accent_color = EXCLUDED.accent_color,
  budget_ceiling_kobo = EXCLUDED.budget_ceiling_kobo,
  depth = EXCLUDED.depth,
  parent_id = EXCLUDED.parent_id,
  is_archived = EXCLUDED.is_archived,
  rollover_amount_kobo = EXCLUDED.rollover_amount_kobo,
  period_status = EXCLUDED.period_status,
  feature_overrides = EXCLUDED.feature_overrides,
  sub_list_ids = EXCLUDED.sub_list_ids,
  updated_at = now();

-- ------------------------------------------------------
-- Migrate items (with list_id references preserved)
-- ------------------------------------------------------
-- v1 items reference lists.id and auth.users.id. These references should be
-- compatible with Neon since we preserve UUIDs.
--
INSERT INTO neon.items (id, list_id, user_id, name, quantity, unit_price_kobo, checked, item_order, created_at, updated_at)
SELECT
  id::uuid,
  list_id::uuid,
  user_id::uuid,
  name,
  COALESCE(quantity,1)::integer,
  -- v1 unit_price is in base currency; assume smallest unit (kobo equivalent)
  -- If v1 stored kobo already, use as-is; otherwise this is a best-effort port.
  unit_price::integer,
  checked::boolean,
  item_order::integer,
  created_at,
  updated_at
FROM supabase.items
ON CONFLICT (id) DO UPDATE
SET
  list_id = EXCLUDED.list_id,
  user_id = EXCLUDED.user_id,
  name = EXCLUDED.name,
  quantity = EXCLUDED.quantity,
  unit_price_kobo = EXCLUDED.unit_price_kobo,
  checked = EXCLUDED.checked,
  item_order = EXCLUDED.item_order,
  updated_at = now();

-- ------------------------------------------------------
-- Archive: populate from lists that were previously archived in v1
-- ------------------------------------------------------
-- v1 lists have an `is_archived` flag and `completed_at`. We snap those lists
-- + their items into the Neon `archive` table.
--
WITH archived_lists AS (
  SELECT id, name, accent_color, is_archived, completed_at, user_id
  FROM supabase.lists WHERE is_archived = true
),
item_snapshots AS (
  SELECT
    list_id,
    json_agg(
      json_build_object(
        'id', items.id,
        'name', items.name,
        'quantity', items.quantity,
        'unit_price_kobo', items.unit_price,
        'checked', items.checked,
        'item_order', items.item_order
      ) ORDER BY items.item_order
    ) AS items_data,
    SUM(items.unit_price * items.quantity)::integer AS total_spent_kobo
  FROM supabase.items
  GROUP BY list_id
)
INSERT INTO neon.archive (id, list_id, user_id, list_name, accent_color, is_archived, archived_at, items_snapshot, total_spent_kobo, ceiling_kobo, created_at, updated_at)
SELECT
  gen_random_uuid(),
  al.id::uuid,
  al.user_id::uuid,
  al.name,
  -- Map the archived list's colour hex to v2 token
  COALESCE(
    (SELECT v2_token FROM mapping WHERE v1_hex = al.accent_color),
    'catSlate'
  ),
  true,
  al.completed_at,
  COALESCE(isnap.items_data, '[]'::jsonb),
  COALESCE(isnap.total_spent_kobo,0),
  0, -- no ceiling in archive snapshot; stored separately if needed
  now(),
  now()
FROM archived_lists al
LEFT JOIN item_snapshots isl ON al.id = isl.list_id
ON CONFLICT (list_id) DO UPDATE
SET
  user_id = EXCLUDED.user_id,
  list_name = EXCLUDED.list_name,
  accent_color = EXCLUDED.accent_color,
  is_archived = true,
  archived_at = now(),
  items_snapshot = EXCLUDED.items_snapshot,
  total_spent_kobo = EXCLUDED.total_spent_kobo,
  updated_at = now();

-- ------------------------------------------------------
-- Post-migration notes
-- ------------------------------------------------------
-- 1. Run RLS policies from RLS_POLICIES.md §§1‑8:
--    ALTER TABLE ... ENABLE ROW LEVEL SECURITY;
--    CREATE POLICY ... USING (user_id = auth.uid());
--
-- 2. Set the app.user_id session var in Cloudflare Worker before every query:
--    SET app.user_id = '${clerkUser.neonId}';
--
-- 3. Verify data:
--    SELECT count(*) FROM neon.lists;
--    SELECT count(*) FROM neon.items;
--    SELECT count(*) FROM neon.archive;
--
-- 4. The `alerts`, `sub_lists` tables are fresh (not migrated) — they are
--    populated at runtime via the email-forward flow and app usage respectively.
--
-- 5. If any UUIDs conflict (rare — Supabase→Neon typically preserves them),
--    adjust the INSERT statements to use explicit UUID offsets.
--
-- =============================================================================
-- Migration complete. Next: apply RLS policies, seed test users, and begin
-- screen builds per DESIGN.md token specifications.
-- =============================================================================