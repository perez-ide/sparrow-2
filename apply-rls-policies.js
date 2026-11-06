// Apply Neon RLS policies from RLS_POLICIES.md
// This script runs against Neon Postgres to set up row-level security

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
});

async function applyRLSPolicies() {
  const client = await pool.connect();
  
  try {
    console.log('=== Applying Sparrow v2 RLS Policies ===\n');
    
    // 1. Enable RLS on all tables
    console.log('1. Enabling RLS on all tables...');
    await client.query(`
      ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
      ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
      ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
      ALTER TABLE items ENABLE ROW LEVEL SECURITY;
      ALTER TABLE sub_lists ENABLE ROW LEVEL SECURITY;
      ALTER TABLE archive ENABLE ROW LEVEL SECURITY;
    `);
    console.log('   ✅ RLS enabled on all tables\n');
    
    // 2. Profiles policies
    console.log('2. Creating profiles policies...');
    await client.query(`
      CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
      CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
      CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
    `);
    console.log('   ✅ Profiles policies created\n');
    
    // 3. Alerts policies
    console.log('3. Creating alerts policies...');
    await client.query(`
      CREATE POLICY "alerts_select_own" ON alerts FOR SELECT USING (user_id = auth.uid());
      CREATE POLICY "alerts_insert_worker" ON alerts FOR INSERT WITH CHECK (true);
      CREATE POLICY "alerts_update_own" ON alerts FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
    `);
    console.log('   ✅ Alerts policies created\n');
    
    // 4. Lists policies
    console.log('4. Creating lists policies...');
    await client.query(`
      CREATE POLICY "lists_select_own" ON lists FOR SELECT USING (user_id = auth.uid());
      CREATE POLICY "lists_insert_own" ON lists FOR INSERT WITH CHECK (user_id = auth.uid());
      CREATE POLICY "lists_update_own" ON lists FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
      CREATE POLICY "lists_delete_own" ON lists FOR DELETE USING (user_id = auth.uid());
    `);
    console.log('   ✅ Lists policies created\n');
    
    // 5. Items policies
    console.log('5. Creating items policies...');
    await client.query(`
      CREATE POLICY "items_select_own" ON items FOR SELECT USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
      CREATE POLICY "items_insert_own" ON items FOR INSERT WITH CHECK (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
      CREATE POLICY "items_update_own" ON items FOR UPDATE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
      CREATE POLICY "items_delete_own" ON items FOR DELETE USING (list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
    `);
    console.log('   ✅ Items policies created\n');
    
    // 6. Sub_lists policies
    console.log('6. Creating sub_lists policies...');
    await client.query(`
      CREATE POLICY "sub_lists_select_own" ON sub_lists FOR SELECT USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
      CREATE POLICY "sub_lists_insert_own" ON sub_lists FOR INSERT WITH CHECK (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
      CREATE POLICY "sub_lists_update_own" ON sub_lists FOR UPDATE USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
      CREATE POLICY "sub_lists_delete_own" ON sub_lists FOR DELETE USING (parent_list_id IN (SELECT id FROM lists WHERE user_id = auth.uid()));
    `);
    console.log('   ✅ Sub_lists policies created\n');
    
    // 7. Archive policies
    console.log('7. Creating archive policies...');
    await client.query(`
      CREATE POLICY "archive_select_own" ON archive FOR SELECT USING (user_id = auth.uid());
      CREATE POLICY "archive_insert_on_delete" ON archive FOR INSERT WITH CHECK (true);
      CREATE POLICY "archive_update_own" ON archive FOR UPDATE USING (user_id = auth.uid());
    `);
    console.log('   ✅ Archive policies created\n');
    
    console.log('=== All RLS Policies Applied Successfully ===');
    console.log('\nNext: Set app.user_id session var in Cloudflare Worker:');
    console.log('  SET app.user_id = \${clerkUser.neonId};');
    console.log('Before every database-connected request.');
    
  } catch (err) {
    console.error('❌ Error applying RLS policies:', err);
  } finally {
    await client.release();
    await pool.end();
  }
}

applyRLSPolicies();
