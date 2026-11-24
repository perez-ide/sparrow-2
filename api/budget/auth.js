const {
  isDatabaseConfigured,
  getSql,
  ensureBudgetTables,
  hashPassword,
  verifyPassword,
  signSessionToken,
  getSessionUser,
  setSessionCookie,
  clearSessionCookie,
  parseJsonBody,
  sendJson,
} = require('../_lib/db')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function sanitizeInitialState(raw) {
  if (
    raw &&
    typeof raw === 'object' &&
    raw.version === 1 &&
    Array.isArray(raw.lists) &&
    Array.isArray(raw.history) &&
    (raw.lists.length > 0 || raw.history.length > 0)
  ) {
    return {
      version: 1,
      lists: raw.lists,
      history: raw.history,
    }
  }
  return { version: 1, lists: [], history: [] }
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  try {
    if (req.method === 'GET') {
      if (!isDatabaseConfigured()) {
        return sendJson(res, 200, {
          authenticated: false,
          configured: false,
          user: null,
        })
      }

      const session = getSessionUser(req)
      if (!session) {
        return sendJson(res, 200, {
          authenticated: false,
          configured: true,
          user: null,
        })
      }

      await ensureBudgetTables()
      const sql = getSql()
      const rows = await sql`
        SELECT id, email
        FROM budget_users
        WHERE id = ${session.id}
        LIMIT 1
      `

      if (!rows || rows.length === 0) {
        clearSessionCookie(res)
        return sendJson(res, 200, {
          authenticated: false,
          configured: true,
          user: null,
        })
      }

      return sendJson(res, 200, {
        authenticated: true,
        configured: true,
        user: { id: rows[0].id, email: rows[0].email },
      })
    }

    if (req.method === 'POST') {
      let body = {}
      try {
        body = await parseJsonBody(req)
      } catch (err) {
        return sendJson(res, 400, { error: err.message || 'Invalid JSON body.' })
      }

      const action = body && body.action
      if (action === 'signout') {
        clearSessionCookie(res)
        return sendJson(res, 200, { ok: true })
      }

      if (!isDatabaseConfigured()) {
        return sendJson(res, 503, {
          error:
            'Cloud database not configured yet. Add NEON_DATABASE_URL in Vercel Environment Variables.',
        })
      }

      if (action !== 'signup' && action !== 'signin') {
        return sendJson(res, 400, { error: 'Unsupported auth action.' })
      }

      const email = String(body.email || '').trim().toLowerCase()
      const password = String(body.password || '')

      if (!EMAIL_RE.test(email)) {
        return sendJson(res, 400, { error: 'Enter a valid email address.' })
      }
      if (password.length < 6 || password.length > 256) {
        return sendJson(res, 400, {
          error: 'Password must be at least 6 characters.',
        })
      }

      await ensureBudgetTables()
      const sql = getSql()

      if (action === 'signup') {
        const passwordHash = hashPassword(password)
        const inserted = await sql`
          INSERT INTO budget_users (email, password_hash)
          VALUES (${email}, ${passwordHash})
          ON CONFLICT (email) DO NOTHING
          RETURNING id, email
        `

        if (!inserted || inserted.length === 0) {
          return sendJson(res, 409, {
            error: 'An account with this email already exists. Sign in instead.',
          })
        }

        const user = { id: inserted[0].id, email: inserted[0].email }
        const initial = sanitizeInitialState(body.initialState)

        await sql`
          INSERT INTO budget_states (user_id, state_json, revision, updated_at)
          VALUES (${user.id}, ${JSON.stringify(initial)}::jsonb, 1, now())
          ON CONFLICT (user_id) DO NOTHING
        `

        const token = signSessionToken(user)
        setSessionCookie(res, token)
        return sendJson(res, 201, { user, token })
      }

      const found = await sql`
        SELECT id, email, password_hash
        FROM budget_users
        WHERE email = ${email}
        LIMIT 1
      `

      if (!found || found.length === 0 || !verifyPassword(password, found[0].password_hash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' })
      }

      const user = { id: found[0].id, email: found[0].email }
      const token = signSessionToken(user)
      setSessionCookie(res, token)
      return sendJson(res, 200, { user, token })
    }

    return sendJson(res, 405, { error: 'Method not allowed.' })
  } catch (err) {
    console.error('Budget auth error:', err && err.message ? err.message : err)
    return sendJson(res, 500, {
      error: 'Unable to complete request. Check database connection and try again.',
    })
  }
}
