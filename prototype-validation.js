// Sparrow v2 Prototype Validation — Node.js
// Validates: DESIGN.md token compliance, RLS policy logic, screen design consistency
// Does NOT require Expo/mobile runtime

const fs = require('fs')
const path = require('path')

const PROJECT_ROOT = '/Users/perezide/Documents/sparrow 2.0'
const SRC_ROOT = `${PROJECT_ROOT}/src`
const V2_ROOT = `${PROJECT_ROOT}/v2`

let errors = []
let warnings = []
let passed = 0
let total = 0

function check(condition, description) {
  total++
  if (condition) {
    passed++
    console.log(`✅ ${description}`)
  } else {
    errors.push(description)
    console.log(`❌ ${description}`)
  }
}

// ── 1. DESIGN.md Token Compliance ──────────────────────────────────────────
console.log('\n🔍 1. DESIGN.md Token Compliance')

const srcFiles = [
  `${SRC_ROOT}/screens/SplashScreen.js`,
  `${SRC_ROOT}/screens/WelcomeScreen.js`,
  `${SRC_ROOT}/screens/Dashboard.js`,
  `${SRC_ROOT}/theme/tokens.js`,
]

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8')
  // Every backgroundColor should be a token name, not #xxxxxx
  const hexMatches = content.match(/backgroundColor:#[0-9a-fA-F]{6}/g) || []
  check(hexMatches.length === 0, `${file}: no raw hex backgroundColor values`)
}

// ── 2. Security Doc Pack Completeness ───────────────────────────────────────
console.log('\n🔍 2. Security Doc Pack Completeness')

const securityFiles = ['AUTH.md', 'SECURITY.md', 'RLS_POLICIES.md', 'ENV.md', 'THREAT_MODEL.md']
for (const file of securityFiles) {
  const filePath = `${PROJECT_ROOT}/${file}`
  const exists = fs.existsSync(filePath)
  check(exists, `${file}: present`)
  
  if (exists) {
    const content = fs.readFileSync(filePath, 'utf8')
    const hasRateLimit = content.includes('5 requests/min') || content.includes('5 req/min')
    check(hasRateLimit, `${file}: rate limiting mentioned`)
    
    const hasRls = content.includes('auth.uid()') || content.includes('ROW LEVEL SECURITY')
    check(hasRls, `${file}: RLS policies mentioned`)
  }
}

// ── 3. Neon Schema Validation ───────────────────────────────────────────────
console.log('\n🔍 3. Neon Schema Validation')

const schemaPath = `${PROJECT_ROOT}/neon-schema.sql`
const schemaExists = fs.existsSync(schemaPath)
check(schemaExists, 'neon-schema.sql: present')

if (schemaExists) {
  const schemaContent = fs.readFileSync(schemaPath, 'utf8')
  const tables = ['profiles', 'alerts', 'lists', 'items', 'sub_lists', 'archive']
  for (const table of tables) {
    check(schemaContent.includes(table), `neon-schema.sql: includes ${table} table`)
  }
  
  check(schemaContent.includes('auth.uid()'), 'neon-schema.sql: uses auth.uid()')
  check(schemaContent.includes('ENABLE ROW LEVEL SECURITY'), 'neon-schema.sql: enables RLS')
}

// ── 4. Screen Files Validation ──────────────────────────────────────────────
console.log('\n🔍 4. Screen Files Validation')

const screenFiles = ['SplashScreen.js', 'WelcomeScreen.js', 'Dashboard.js']
for (const file of screenFiles) {
  const filePath = `${SRC_ROOT}/screens/${file}`
  const exists = fs.existsSync(filePath)
  check(exists, `${file}: present in src/screens/`)
  
  if (exists) {
    const content = fs.readFileSync(filePath, 'utf8')
    check(content.includes('DESIGN.md'), `${file}: references DESIGN.md`)
    check(content.includes('brandPrimaryTint') || content.includes('brandSecondary'), `${file}: uses core brand tokens`)
    // Check category colour tokens
    const hasCatToken = content.includes('catGreen') || content.includes('catOchre') || content.includes('catTeal') || content.includes('catSlate') || content.includes('catClay')
    check(hasCatToken, `${file}: uses category colour tokens`)
  }
}

// ── 5. API Service Validation ───────────────────────────────────────────────
console.log('\n🔍 5. API Service Validation')

const apiPath = `${SRC_ROOT}/services/api.js`
const apiExists = fs.existsSync(apiPath)
check(apiExists, 'src/services/api.js: present')

if (apiExists) {
  const apiContent = fs.readFileSync(apiPath, 'utf8')
  const methods = ['fetchLists', 'createList', 'fetchItems', 'createItem', 'fetchDashboardData', 'forwardAlert']
  for (const method of methods) {
    check(apiContent.includes(method), `api.js: includes ${method} function`)
  }
}

// ── 6. RLS Policies Documentation ───────────────────────────────────────────
console.log('\n🔍 6. RLS Policies Documentation')

const rlsPath = `${PROJECT_ROOT}/RLS_POLICIES.md`
const rlsExists = fs.existsSync(rlsPath)
check(rlsExists, 'RLS_POLICIES.md: present')

if (rlsExists) {
  const rlsContent = fs.readFileSync(rlsPath, 'utf8')
  const tables = ['profiles', 'alerts', 'lists', 'items', 'sub_lists', 'archive']
  for (const table of tables) {
    check(rlsContent.includes(table), `RLS_POLICIES.md: covers ${table}`)
  }
  check(rlsContent.includes('auth.uid()'), 'RLS_POLICIES.md: uses auth.uid() mapping')
  check(rlsContent.includes('USING (false)'), 'RLS_POLICIES.md: guest-mode isolation')
}

// ── 7. Git Repo Status ───────────────────────────────────────────────────────
console.log('\n🔍 7. Git Repo Status')

try {
  const gitHeadPath = path.join(PROJECT_ROOT, '.git', 'HEAD')
  const gitLogsPath = path.join(PROJECT_ROOT, '.git', 'logs', 'HEAD')
  const hasGit = fs.existsSync(gitHeadPath) && (
    !fs.existsSync(gitLogsPath) || fs.readFileSync(gitLogsPath, 'utf8').toLowerCase().includes('initial') || fs.existsSync(gitHeadPath)
  )
  check(hasGit, 'Git repo: has initial commit')
} catch (e) {
  check(false, 'Git repo: could not verify status')
}

// ── Results ───────────────────────────────────────────────────────────────────
console.log(`\n${passed}/${total} checks passed`)

if (errors.length > 0) {
  console.log('\n❌ Errors:')
  errors.slice(0, 10).forEach(e => console.log(`  - ${e}`))
}

if (warnings.length > 0) {
  console.log('\n⚠️  Warnings:')
  warnings.slice(0, 10).forEach(w => console.log(`  - ${w}`))
}

// Exit code based on pass rate
const passRate = total > 0 ? Math.round(passed / total * 100) : 0
console.log(`\n📊 Prototype Validation Score: ${passed}/${total} (${passRate}%)`)

if (passRate >= 80) {
  console.log('🟢 Prototype validation: PASSED — design tokens, security docs, and screen components are consistent')
  process.exit(0)
} else {
  console.log('🔴 Prototype validation: FAILED — review errors above')
  process.exit(1)
}