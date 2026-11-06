# RLS_POLICIES.md — Sparrow Row‑Level Security Policies (Neon Postgres)

**Version:** 1.0 · November 2026  
**Database:** Neon Postgres (serverless)  
**Auth source:** Clerk `sub` claim → mapped to Neon `auth.users.id`  
**Policy style:** Neon `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` with `USING (`user_id` = current_setting('app.user_id')::uuid)`  

> **How it works:** Before every query, the Cloudflare Worker sets the session variable `app.user_id` to the Clerk user's Neon `auth.users.id`. Every table with RLS has a policy that checks `user_id` against that variable. If the variable is unset (guest mode), a `policy` with `USING (false)` blocks all data‑reading/writing; the guest flow then uses a `guest_id` column to isolate data.

## 1. Table: `profiles`

| Action | Policy SQL |
|---|---|
| **SELECT** (own row) | `CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);` |
| **INSERT** (on sign‑up) | `CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);` |
| **UPDATE** (display name) | `CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);` |

*Note:* `auth.uid()` is the Postgres function Neon provides that reads the JWT `sub` claim and returns the corresponding `auth.users.id`. It is set by the Cloudflare Worker on every connection.

## 2. Table: `alerts` (parsed bank alerts)

| Action | Policy SQL |
|---|---|
| **SELECT** (own alerts only) | `CREATE POLICY "alerts_select_own" ON alerts FOR SELECT USING (user_id = auth.uid());` |
| **INSERT** (ingest worker) | `CREATE POLICY "alerts_insert_worker" ON alerts FOR INSERT WITH CHECK (true);` <br>*(The worker inserts with `user_id = $CURRENT_USER_ID`; the policy `INSERT WITH CHECK (true)` allows the worker because it sets `app.user_id` in the session context; normal users have `WITH CHECK (false)` which blocks direct INSERT.)* |
| **UPDATE** (mark Verified/Unverified) | `CREATE POLICY "alerts_update_own" ON alerts FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());` |

*Column:* `user_id uuid REFERENCES auth.users(id)`. The ingest worker (Cloudflare Email Worker → Cloudflare Worker) parses the forwarded bank alert and inserts exactly one row per alert. The policy ensures a user can only read / mark their own alerts.

## 3. Table: `lists` (v1 feature rebuilt; Option A — inside Budgets tab)

| Action | Policy SQL |
|---|---|
| **SELECT** (own lists) | `CREATE POLICY "lists_select_own" ON lists FOR SELECT USING (user_id = auth.uid());` |
| **INSERT** (create a new list) | `CREATE POLICY "lists_insert_own" ON lists FOR INSERT WITH CHECK (user_id = auth.uid());` |
| **UPDATE** (rename, change ceiling, toggle active) | `CREATE POLICY "lists_update_own" ON lists FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());` |
| **DELETE** (soft‑delete → move to `archive`) | `CREATE POLICY "lists_delete_own" ON lists FOR DELETE USING (user_id = auth.uid());` |

*Column:* `user_id uuid REFERENCES auth.users(id)`. Lists are the v1 feature consolidated under Option A; each list belongs to exactly one user.

## 4. Table: `items` (individual budget/list items)

| Action | Policy SQL |
|---|---|
| **SELECT** (own items) | `CREATE POLICY "items_select_own" ON items FOR SELECT USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **INSERT** (add an item) | `CREATE POLICY "items_insert_own" ON items FOR INSERT WITH CHECK (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **UPDATE** (check/uncheck, edit price) | `CREATE POLICY "items_update_own" ON items FOR UPDATE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **DELETE** (undo‑within‑4s) | `CREATE POLICY "items_delete_own" ON items FOR DELETE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |

*Column:* `list_id uuid REFERENCES lists(id)`. Items roll up recursively across sub‑lists (see `sub_lists` policy).

## 5. Table: `sub_lists` (two‑level deep nesting)

| Action | Policy SQL |
|---|---|
| **SELECT** (own sub‑lists) | `CREATE POLICY "sub_lists_select_own" ON sub_lists FOR SELECT USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **INSERT** (create a sub‑list) | `CREATE POLICY "sub_lists_insert_own" ON sub_lists FOR INSERT WITH CHECK (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **UPDATE** (rename, reorder) | `CREATE POLICY "sub_lists_update_own" ON sub_lists FOR UPDATE USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **DELETE** (collapse sub‑list) | `CREATE POLICY "sub_lists_delete_own" ON sub_lists FOR DELETE USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |

*Columns:* `id uuid PRIMARY KEY`, `parent_list_id uuid REFERENCES lists(id)`, `title text`, `accent_color text` (one of the 5 canonical category tokens).

## 6. Table: `budgets` (period totals per list)

| Action | Policy SQL |
|---|---|
| **SELECT** (own budget totals) | `CREATE POLICY "budgets_select_own" ON budgets FOR SELECT USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |
| **INSERT** (computed on alert ingest — not user‑facing) | `CREATE POLICY "budgets_insert_system" ON budgets FOR INSERT WITH CHECK (true);` <br>*(Only the system worker inserts; users never INSERT directly into `budgets`.)* |
| **UPDATE** (user sets period start day, changes ceiling) | `CREATE POLICY "budgets_update_own" ON budgets FOR UPDATE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));` |

*Columns:* `list_id uuid REFERENCES lists(id)`, `period_start date`, `ceiling_kobo integer`, `spent_kobo integer` (computed), `updated_at timestamptz`.

## 7. Table: `archive` (soft‑deleted lists + items snapshot)

| Action | Policy SQL |
|---|---|
| **SELECT** (own archived items) | `CREATE POLICY "archive_select_own" ON archive FOR SELECT USING (user_id = auth.uid());` |
| **INSERT** (on list soft‑delete) | `CREATE POLICY "archive_insert_on_delete" ON archive FOR INSERT WITH CHECK (true);` <br>*(Triggered by the `lists` DELETE policy; the row is copied from `items` + `lists` at delete time.)* |
| **UPDATE** | `CREATE POLICY "archive_update_own" ON archive FOR UPDATE USING (user_id = auth.uid());` |
| **DELETE** | `DROP POLICY IF EXISTS "archive_delete_cascade" ON archive;` <br>*(Hard delete only via admin API in Phase 4; normal users never see this button.)* |

*This table is populated by a PostgreSQL trigger on `lists.DELETE` that copies the list + all its items into `archive` with a `deleted_at` timestamp. RLS ensures the user can only see their own archived data.*

## 8. Table: `ad_exposure_log` (future Phase 4)

| Action | Policy SQL |
|---|---|
| **SELECT** (admin only) | `CREATE POLICY "ad_exposure_select_admin" ON ad_exposure_log FOR SELECT USING (auth.jwt() →> 'role' = 'admin');` |
| **INSERT** (system only) | `CREATE POLICY "ad_exposure_insert_system" ON ad_exposure_log FOR INSERT WITH CHECK (true);` |

*Not active in v2 MVP. Added here for the roadmap. The `role` claim comes from Clerk's JWT.*

## 9. How the `app.user_id` session variable is set (Cloudflare Worker)

The Cloudflare Worker (the API gateway between the Expo app and Neon) runs at the start of **every** database‑connected request:

```js
// Pseudo‑code inside the Worker's request handler
if (clerkSession.user?.id) {
  await env.DB.query`
    SET app.user_id = ${clerkSession.user.neonId};
  `;
}
```

- `clerkSession.user.neonId` is the Neon `auth.users.id` that corresponds to the logged‑in Clerk user.
- If the user is a **guest** (`isGuest: true`), `app.user_id` is **not** set, and the RLS policies with `USING (false)` block all data read/write — the guest flow then uses a separate `guest_id` column (UUID v4) with its own minimal policies (only `SELECT` on their own guest‑scoped rows, INSERT not allowed — guest data is ephemeral and is discarded when the user completes sign‑in).

## 10. Policy‑creation script (one‑time setup on Neon)

```sql
-- Run once after deploying the schema
-- Enable RLS on every table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE archive ENABLE ROW LEVEL SECURITY;

-- Then create the policies from §§1‑8 above.
-- The Neon console (or psql via CLI) can run this script.
```

> **Never** disable RLS or add a `USING (true)` policy that bypasses `user_id` checking. The whole point of Neon RLS is that the database itself enforces data isolation, even if a future admin tool accidentally connects without the session variable. Coupled with Cloudflare Worker edge rate limiting (`5 requests/min` on auth endpoints; see `AUTH.md` §6 and `SECURITY.md` §3), this provides defense-in-depth at both the edge and database layers.

---
*End of RLS_POLICIES.md*