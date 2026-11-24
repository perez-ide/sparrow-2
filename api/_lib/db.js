const crypto = require('crypto')
const { neon } = require('@neondatabase/serverless')

const SESSION_COOKIE_NAME = 'sparrow_budget_session'
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60

let cachedSql = null
let cachedUrl = null
let tablesReadyPromise = null

function getDatabaseUrl() {
  return (
    process.env.NEON_DATABASE_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim()
}

function isDatabaseConfigured() {
  return Boolean(getDatabaseUrl())
}

function getSql() {
  const url = getDatabaseUrl()
  if (!url) {
    throw new Error('NEON_DATABASE_URL is not configured')
  }
  if (!cachedSql || cachedUrl !== url) {
    cachedSql = neon(url)
    cachedUrl = url
  }
  return cachedSql
}

async function ensureBudgetTables() {
  if (!tablesReadyPromise) {
    tablesReadyPromise = (async () => {
      const sql = getSql()
      await sql`
        CREATE TABLE IF NOT EXISTS budget_users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS budget_states (
          user_id UUID PRIMARY KEY REFERENCES budget_users(id) ON DELETE CASCADE,
          state_json JSONB NOT NULL DEFAULT '{"version":1,"lists":[],"history":[]}'::jsonb,
          revision BIGINT NOT NULL DEFAULT 1,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
    })().catch((err) => {
      tablesReadyPromise = null
      throw err
    })
  }
  return tablesReadyPromise
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false
  }
  const [salt, keyHex] = storedHash.split(':')
  if (!salt || !keyHex) return false
  try {
    const keyBuf = Buffer.from(keyHex, 'hex')
    const derivedBuf = crypto.scryptSync(password, salt, 64)
    if (keyBuf.length !== derivedBuf.length) return false
    return crypto.timingSafeEqual(keyBuf, derivedBuf)
  } catch {
    return false
  }
}

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) {
    return process.env.SESSION_SECRET.trim()
  }
  return crypto
    .createHash('sha256')
    .update(`${getDatabaseUrl()}:sparrow-budget-session-v1`)
    .digest('hex')
}

function toBase64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function fromBase64Url(input) {
  let b64 = String(input).replace(/-/g, '+').replace(/_/g, '/')
  while (b64.length % 4 !== 0) b64 += '='
  return Buffer.from(b64, 'base64').toString('utf8')
}

function signSessionToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encodedPayload = toBase64Url(JSON.stringify(payload))
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
  return `${encodedPayload}.${sig}`
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encodedPayload, providedSig] = parts
  if (!encodedPayload || !providedSig) return null

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encodedPayload)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')

    const a = Buffer.from(providedSig)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null
    }

    const payload = JSON.parse(fromBase64Url(encodedPayload))
    if (!payload || typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
      return null
    }
    if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null
    }
    return { id: payload.sub, email: payload.email }
  } catch {
    return null
  }
}

function parseCookies(req) {
  const header = req.headers && req.headers.cookie
  const cookies = {}
  if (!header || typeof header !== 'string') return cookies
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=')
    if (idx <= 0) return
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val)
      } catch {
        cookies[key] = val
      }
    }
  })
  return cookies
}

function getSessionUser(req) {
  const authHeader =
    req.headers && (req.headers.authorization || req.headers.Authorization)
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim()
    const userFromBearer = verifySessionToken(bearer)
    if (userFromBearer) return userFromBearer
  }

  const cookies = parseCookies(req)
  const cookieToken = cookies[SESSION_COOKIE_NAME]
  if (cookieToken) {
    return verifySessionToken(cookieToken)
  }
  return null
}

function setSessionCookie(res, token) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
  const cookieParts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (isProd) cookieParts.push('Secure')
  res.setHeader('Set-Cookie', cookieParts.join('; '))
}

function clearSessionCookie(res) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
  const cookieParts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ]
  if (isProd) cookieParts.push('Secure')
  res.setHeader('Set-Cookie', cookieParts.join('; '))
}

async function parseJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object') return req.body
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {}
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    const MAX_BYTES = 2 * 1024 * 1024
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BYTES) {
        reject(new Error('Request payload too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim()
      if (!raw) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(data))
}

module.exports = {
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
}
