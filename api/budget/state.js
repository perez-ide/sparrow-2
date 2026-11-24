const {
  isDatabaseConfigured,
  getSql,
  ensureBudgetTables,
  getSessionUser,
  clearSessionCookie,
  parseJsonBody,
  sendJson,
} = require('../_lib/db')

function isValidBudgetState(raw) {
  return Boolean(
    raw &&
      typeof raw === 'object' &&
      raw.version === 1 &&
      Array.isArray(raw.lists) &&
      Array.isArray(raw.history)
  )
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  if (!isDatabaseConfigured()) {
    return sendJson(res, 503, {
      error:
        'Cloud database not configured yet. Add NEON_DATABASE_URL in Vercel Environment Variables.',
    })
  }

  const session = getSessionUser(req)
  if (!session) {
    return sendJson(res, 401, { error: 'Sign in required.' })
  }

  try {
    await ensureBudgetTables()
    const sql = getSql()

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT state_json, revision, updated_at
        FROM budget_states
        WHERE user_id = ${session.id}
        LIMIT 1
      `

      if (!rows || rows.length === 0) {
        const users = await sql`
          SELECT id FROM budget_users WHERE id = ${session.id} LIMIT 1
        `
        if (!users || users.length === 0) {
          clearSessionCookie(res)
          return sendJson(res, 401, { error: 'Session expired. Please sign in again.' })
        }

        return sendJson(res, 200, {
          state: { version: 1, lists: [], history: [] },
          revision: 0,
          updatedAt: null,
        })
      }

      const rawState = rows[0].state_json
      const state = isValidBudgetState(rawState)
        ? rawState
        : { version: 1, lists: [], history: [] }

      return sendJson(res, 200, {
        state,
        revision: Number(rows[0].revision || 1),
        updatedAt: rows[0].updated_at || null,
      })
    }

    if (req.method === 'PUT') {
      let body = {}
      try {
        body = await parseJsonBody(req)
      } catch (err) {
        return sendJson(res, 400, { error: err.message || 'Invalid JSON body.' })
      }

      if (!isValidBudgetState(body.state)) {
        return sendJson(res, 400, { error: 'Invalid budget state payload.' })
      }

      const cleanPayload = JSON.stringify({
        version: 1,
        lists: body.state.lists,
        history: body.state.history,
      })

      const upserted = await sql`
        INSERT INTO budget_states (user_id, state_json, revision, updated_at)
        VALUES (${session.id}, ${cleanPayload}::jsonb, 1, now())
        ON CONFLICT (user_id) DO UPDATE
        SET state_json = EXCLUDED.state_json,
            revision = budget_states.revision + 1,
            updated_at = now()
        RETURNING revision, updated_at
      `

      return sendJson(res, 200, {
        revision: Number(upserted[0].revision),
        updatedAt: upserted[0].updated_at,
      })
    }

    return sendJson(res, 405, { error: 'Method not allowed.' })
  } catch (err) {
    if (err && err.code === '23503') {
      clearSessionCookie(res)
      return sendJson(res, 401, { error: 'Session expired. Please sign in again.' })
    }
    console.error('Budget state sync error:', err && err.message ? err.message : err)
    return sendJson(res, 500, {
      error: 'Unable to sync budget lists right now. Please try again.',
    })
  }
}
