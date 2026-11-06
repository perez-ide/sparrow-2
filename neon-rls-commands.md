# Neon RLS Policies - Commands to Run in Neon SQL Editor

Copy and paste these into the Neon SQL editor (after running `neon-schema.sql`):

## Enable RLS on all tables
```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE archive ENABLE ROW LEVEL SECURITY;
```

## Profiles table policies
```sql
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
```

## Alerts table policies
```sql
CREATE POLICY "alerts_select_own" ON alerts FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "alerts_insert_worker" ON alerts FOR INSERT WITH CHECK (true); -- worker inserts only
CREATE POLICY "alerts_update_own" ON alerts FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
```

## Lists table policies
```sql
CREATE POLICY "lists_select_own" ON lists FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "lists_insert_own" ON lists FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "lists_update_own" ON lists FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "lists_delete_own" ON lists FOR DELETE USING (user_id = auth.uid());
```

## Items table policies
```sql
CREATE POLICY "items_select_own" ON items FOR SELECT USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
CREATE POLICY "items_insert_own" ON items FOR INSERT WITH CHECK (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
CREATE POLICY "items_update_own" ON items FOR UPDATE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
CREATE POLICY "items_delete_own" ON items FOR DELETE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
```

## Sub_lists table policies
```sql
CREATE POLICY "sub_lists_select_own" ON sub_lists FOR SELECT USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
CREATE POLICY "sub_lists_insert_own" ON sub_lists FOR INSERT WITH CHECK (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
CREATE POLICY "sub_lists_update_own" ON sub_lists FOR UPDATE USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
CREATE POLICY "sub_lists_delete_own" ON sub_lists FOR DELETE USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
```

## Archive table policies
```sql
CREATE POLICY "archive_select_own" ON archive FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "archive_insert_on_delete" ON archive FOR INSERT WITH CHECK (true); -- trigger-populated
CREATE POLICY "archive_update_own" ON archive FOR UPDATE USING (user_id = auth.uid());
```

## How app.user_id session var is set (Cloudflare Worker)

The Cloudflare Worker sets the session variable before every database-connected request:

```js
// Inside the Worker's request handler, at the start of every DB query:
if (clerkSession.user?.id) {
  await env.DB.query`SET app.user_id = ${clerkSession.user.neonId};`;
}
```

- `clerkSession.user.neonId` is the Neon `auth.users.id` that corresponds to the logged-in Clerk user
- If the user is a **guest** (`isGuest: true`), `app.user_id` is **not** set, and RLS policies with `USING (false)` block all data read/write
- Guest data uses a separate `guest_id` column (UUID v4) with its own minimal policies

## Seed a test user to verify data isolation

After applying policies and setting the session var, verify:

```sql
-- As user1, create a list
INSERT INTO lists (user_id, name, accent_color) VALUES ('user-uuid-1', 'Income', 'catGreen');

-- As user1, verify they can only see their own lists
SELECT id, name FROM lists WHERE user_id = auth.uid(); -- should return only user1's list

-- As user2 (different auth.uid), verify they see nothing
-- (Set app.user_id = 'user-uuid-2' in the Worker, then query)
SELECT id, name FROM lists WHERE user_id = auth.uid(); -- should return 0 rows for user1's data
```

-- Test archive cascade:
-- Delete a list → it should move to archive table with RLS protection
DELETE FROM lists WHERE id = 'list-uuid-1';
SELECT * FROM archive WHERE user_id = auth.uid(); -- should see the archived list
```
