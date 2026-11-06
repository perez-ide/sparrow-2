-- Sparrow v2 — Neon Postgres Schema
-- Ported from v1 Supabase schema (supabase-schema.sql + supabase-collab-schema.sql)
-- Adapted for Clerk auth (sub → auth.users.id) and Neon RLS patterns
-- RLS policies are defined in RLS_POLICIES.md; run those after this schema.
--
-- Cloudflare Worker sets app.user_id at connection start (see RLS_POLICIES.md §9).
-- All tables use: USING (user_id = auth.uid()) where user_id references auth.users(id).

-- ------------------------------------------------------
-- 0. Auth Schema & Helper Function (Neon Postgres Compatibility)
-- ------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE IF NOT EXISTS auth.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE OR REPLACE FUNCTION auth.uid()
RETURNS UUID AS $$
  SELECT NULLIF(current_setting('app.user_id', true), '')::UUID;
$$ LANGUAGE sql STABLE;

-- ------------------------------------------------------
-- 1. profiles
-- ------------------------------------------------------
-- Neon does not have auth.users triggers; profiles are created on sign-in
-- from Clerk. The `id` column stores the Neon auth.users.id (UUID).
--
DROP TABLE IF EXISTS profiles CASCADE;
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ------------------------------------------------------
-- 2. alerts (parsed bank alerts)
-- ------------------------------------------------------
-- One row per bank alert received via forwarded email.
-- RLS: users can only SELECT/UPDATE their own alerts.
--
DROP TABLE IF EXISTS alerts CASCADE;
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  forwarding_hash TEXT NOT NULL, -- salted hash of the forwarding address
  reference TEXT NOT NULL UNIQUE, -- dedup key: {last4_account}_{yyyyMMddHHmm}_{sender_hash}
  bank_name TEXT NOT NULL, -- e.g. GTBank, Zenith, Access
  amount_kobo INTEGER NOT NULL, -- absolute kobo (positive for debit, negative for credit)
  description TEXT NOT NULL, -- free-text bank narrative
  category TEXT NOT NULL DEFAULT 'catSlate', -- one of the 5 canonical tokens
  status TEXT DEFAULT 'Unverified' CHECK (status IN ('Unverified','Verified','Ignored')),
  created_at TIMESTAMPTZ DEFAULT now(),
  verified_at TIMESTAMPTZ,
  -- Adoption / health fields (PRD A23)
  resolved BOOLEAN DEFAULT false,
  -- ingestion metadata
  ingest_method TEXT DEFAULT 'email_forward', -- 'email_forward' | 'manual_entry'
  raw_email_id TEXT, -- Resend message ID for traceability
  CONSTRAINT no_negative_kobo CHECK (amount_kobo >= -999999999 AND amount_kobo <= 999999999)
);

-- Index for user-scoped alert lookups
CREATE INDEX IF NOT EXISTS alerts_user_id_idx ON alerts(user_id);
CREATE INDEX IF NOT EXISTS alerts_reference_idx ON alerts(reference);

-- ------------------------------------------------------
-- 3. lists (Option A: inside Budgets tab, 5-bottom-tab structure)
-- ------------------------------------------------------
-- Each list belongs to one user. Category colour is one of the 5 canonical tokens.
-- parent_id enables nested sub-lists (depth handled by app logic; sub_lists table
-- is the dedicated nesting table). is_archived flag; on DELETE → trigger moves
-- data to `archive`.
--
DROP TABLE IF EXISTS lists CASCADE;
CREATE TABLE lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  accent_color TEXT NOT NULL DEFAULT 'catSlate', -- one of: catGreen, catOchre, catTeal, catSlate, catClay
  budget_ceiling_kobo INTEGER DEFAULT 0, -- ceiling in kobo (0 = no ceiling)
  depth INTEGER DEFAULT 0, -- nesting depth (app-enforced; DB stores 0/1/2)
  parent_id UUID REFERENCES lists(id) ON DELETE CASCADE, -- self-referencing for sub-lists
  is_archived BOOLEAN DEFAULT false,
  rollover_amount_kobo INTEGER DEFAULT 0,
  period_start DATE DEFAULT (date_trunc('month', now())::date), -- e.g. first of current month
  period_status TEXT DEFAULT 'active' CHECK (period_status IN ('active','paused','completed')),
  feature_overrides JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for user-scoped list lookups (used by RLS and app queries)
CREATE INDEX IF NOT EXISTS lists_user_id_idx ON lists(user_id);
-- Self-referencing index for sub-list expansion
CREATE INDEX IF NOT EXISTS lists_parent_id_idx ON lists(parent_id);
-- helps when filtering by active non-archived lists
CREATE INDEX IF NOT EXISTS lists_is_archived_idx ON lists(is_archived);

-- ------------------------------------------------------
-- 4. sub_lists (two-level deep nesting)
-- ------------------------------------------------------
-- Dedicated nesting table; each row belongs to a parent list.
-- accent_color is one of the 5 canonical category tokens.
--
DROP TABLE IF EXISTS sub_lists CASCADE;
CREATE TABLE sub_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  accent_color TEXT NOT NULL DEFAULT 'catSlate', -- catGreen | catOchre | catTeal | catSlate | catClay
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for parent-list lookups (RLS uses: parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()))
CREATE INDEX IF NOT EXISTS sub_lists_parent_list_id_idx ON sub_lists(parent_list_id);

-- ------------------------------------------------------
-- 5. items (individual budget/list items)
-- ------------------------------------------------------
-- Items roll up within a list or sub-list. RLS filters by list ownership.
--
DROP TABLE IF EXISTS items CASCADE;
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  quantity INTEGER DEFAULT 1,
  unit_price_kobo INTEGER DEFAULT 0, -- price per unit in kobo
  checked BOOLEAN DEFAULT false,
  item_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for item queries
CREATE INDEX IF NOT EXISTS items_list_id_idx ON items(list_id);
CREATE INDEX IF NOT EXISTS items_user_id_idx ON items(user_id);
CREATE INDEX IF NOT EXISTS items_checked_idx ON items(checked);

-- ------------------------------------------------------
-- 6. archive (soft-delete snapshot)
-- ------------------------------------------------------
-- Populated by PostgreSQL trigger on lists.DELETE (copies list + items snapshot).
-- RLS: users can only SELECT their own archived data.
--
DROP TABLE IF EXISTS archive CASCADE;
CREATE TABLE archive (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID REFERENCES lists(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  list_name TEXT NOT NULL,
  accent_color TEXT NOT NULL DEFAULT 'catSlate',
  is_archived BOOLEAN DEFAULT true,
  archived_at TIMESTAMPTZ DEFAULT now(),
  items_snapshot JSONB DEFAULT '[]', -- frozen snapshot of items at delete time
  total_spent_kobo INTEGER DEFAULT 0,
  ceiling_kobo INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for user-scoped archive lookups
CREATE INDEX IF NOT EXISTS archive_user_id_idx ON archive(user_id);
CREATE INDEX IF NOT EXISTS archive_list_id_idx ON archive(list_id);

-- ------------------------------------------------------
-- 7. triggers: auto-updateupdated_at on core tables
-- ------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- profiles
DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- lists
DROP TRIGGER IF EXISTS lists_updated_at ON lists;
CREATE TRIGGER lists_updated_at
  BEFORE UPDATE ON lists
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- items
DROP TRIGGER IF EXISTS items_updated_at ON items;
CREATE TRIGGER items_updated_at
  BEFORE UPDATE ON items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- archive (on insert only; updated_at not needed but keep symmetry)
DROP TRIGGER IF EXISTS archive_updated_at ON archive;
CREATE TRIGGER archive_updated_at
  BEFORE UPDATE ON archive
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ------------------------------------------------------
-- 8. RLS ENABLE on all tables
-- ------------------------------------------------------
-- Run these after the schema is loaded. Policies are in RLS_POLICIES.md §§1‑8.
--
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_lists ENABLE ROW LEVEL SECURITY;
-- Note: budgets are represented via `lists` + `sub_lists` + `items` (no separate `budgets` table).
ALTER TABLE archive ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------
-- 9. Helpful comment block
-- ------------------------------------------------------
-- Next steps:
-- 1. Run this file in the Neon SQL Editor: psql "$NEON_DATABASE_URL" < neon-schema.sql
-- 2. Run the RLS policies from RLS_POLICIES.md §§1‑8
-- 3. Set the app.user_id session var in your Cloudflare Worker before any query:
--      SET app.user_id = '${clerkUser.neonId}';
-- 4. Seed test data or run the migration script (next section).
-- ------------------------------------------------------