// HabitFlow API – runs on Cloudflare Workers.
// Requests to /api/* come here; everything else is served from ./dist (the Vue app).

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
const error = (message, status = 400) => json({ error: message }, status)

const FREQUENCIES = ['daily', 'weekdays', 'weekly']
const ICONS = ['drop', 'book', 'steps', 'dumbbell', 'moon', 'leaf']
const SESSION_DAYS = 30
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

// ---------- crypto helpers (Web Crypto, built into Workers) ----------
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const randomHex = (bytes) => toHex(crypto.getRandomValues(new Uint8Array(bytes)))

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const salt = Uint8Array.from(saltHex.match(/../g).map((h) => parseInt(h, 16)))
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256)
  return toHex(bits)
}

const sha256 = async (text) => toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

// Constant-time string compare so password checks don't leak timing info.
function safeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// ---------- auth ----------
async function createSession(env, userId) {
  const token = randomHex(32)
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString()
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(await sha256(token), userId, expires)
    .run()
  return token
}

async function getUser(request, env) {
  const header = request.headers.get('Authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return null
  return env.DB.prepare(
    `SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(await sha256(token), new Date().toISOString())
    .first()
}

async function readBody(request) {
  try {
    return await request.json()
  } catch {
    return {}
  }
}

async function signup(request, env) {
  const { name = '', email = '', password = '' } = await readBody(request)
  const cleanEmail = String(email).trim().toLowerCase()
  if (!String(name).trim()) return error('Please enter your name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return error('Please enter a valid email.')
  if (String(password).length < 8) return error('Password must be at least 8 characters.')

  const exists = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(cleanEmail).first()
  if (exists) return error('An account with that email already exists.', 409)

  const salt = randomHex(16)
  const hash = await hashPassword(password, salt)
  const { meta } = await env.DB.prepare('INSERT INTO users (name, email, password_hash, salt) VALUES (?, ?, ?, ?)')
    .bind(String(name).trim().slice(0, 60), cleanEmail, hash, salt)
    .run()
  const user = { id: meta.last_row_id, name: String(name).trim(), email: cleanEmail }
  return json({ token: await createSession(env, user.id), user }, 201)
}

async function login(request, env) {
  const { email = '', password = '' } = await readBody(request)
  const row = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(String(email).trim().toLowerCase()).first()
  if (!row || !safeEqual(await hashPassword(String(password), row.salt), row.password_hash)) {
    return error('Wrong email or password.', 401)
  }
  const user = { id: row.id, name: row.name, email: row.email }
  return json({ token: await createSession(env, user.id), user })
}

async function logout(request, env) {
  const header = request.headers.get('Authorization') || ''
  if (header.startsWith('Bearer ')) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(header.slice(7))).run()
  }
  return json({ ok: true })
}

// ---------- habits ----------
async function listHabits(env, user) {
  const { results: habits } = await env.DB.prepare(
    'SELECT id, name, note, frequency, icon, created_at AS createdAt FROM habits WHERE user_id = ? ORDER BY id',
  ).bind(user.id).all()
  const { results: checks } = await env.DB.prepare(
    'SELECT c.habit_id, c.day FROM checkins c JOIN habits h ON h.id = c.habit_id WHERE h.user_id = ?',
  ).bind(user.id).all()
  const byHabit = {}
  for (const c of checks) (byHabit[c.habit_id] ||= []).push(c.day)
  return habits.map((h) => ({ ...h, completions: byHabit[h.id] || [] }))
}

function validateHabit(body) {
  const name = String(body.name ?? '').trim()
  if (!name) return { err: 'Habit name is required.' }
  if (name.length > 40) return { err: 'Habit name must be 40 characters or less.' }
  return {
    name,
    note: String(body.note ?? '').trim().slice(0, 40),
    frequency: FREQUENCIES.includes(body.frequency) ? body.frequency : 'daily',
    icon: ICONS.includes(body.icon) ? body.icon : 'leaf',
  }
}

async function ownHabit(env, user, id) {
  return env.DB.prepare('SELECT id FROM habits WHERE id = ? AND user_id = ?').bind(id, user.id).first()
}

async function createHabit(request, env, user) {
  const body = await readBody(request)
  const h = validateHabit(body)
  if (h.err) return error(h.err)
  const day = DAY_RE.test(body.today) ? body.today : new Date().toISOString().slice(0, 10)
  const { meta } = await env.DB.prepare(
    'INSERT INTO habits (user_id, name, note, frequency, icon, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).bind(user.id, h.name, h.note, h.frequency, h.icon, day).run()
  return json({ id: meta.last_row_id, ...h, createdAt: day, completions: [] }, 201)
}

async function updateHabit(request, env, user, id) {
  if (!(await ownHabit(env, user, id))) return error('Habit not found.', 404)
  const h = validateHabit(await readBody(request))
  if (h.err) return error(h.err)
  await env.DB.prepare('UPDATE habits SET name = ?, note = ?, frequency = ?, icon = ? WHERE id = ?')
    .bind(h.name, h.note, h.frequency, h.icon, id).run()
  return json({ id, ...h })
}

async function deleteHabit(env, user, id) {
  if (!(await ownHabit(env, user, id))) return error('Habit not found.', 404)
  await env.DB.batch([
    env.DB.prepare('DELETE FROM checkins WHERE habit_id = ?').bind(id),
    env.DB.prepare('DELETE FROM habits WHERE id = ?').bind(id),
  ])
  return json({ ok: true })
}

async function setCheckin(env, user, id, day, done) {
  if (!DAY_RE.test(day)) return error('Invalid date.')
  if (!(await ownHabit(env, user, id))) return error('Habit not found.', 404)
  const sql = done
    ? 'INSERT OR IGNORE INTO checkins (habit_id, day) VALUES (?, ?)'
    : 'DELETE FROM checkins WHERE habit_id = ? AND day = ?'
  await env.DB.prepare(sql).bind(id, day).run()
  return json({ ok: true })
}

// Creates 3 example habits with some past check-ins so a new user can see how it works.
async function loadSample(request, env, user) {
  const { today } = await readBody(request)
  if (!DAY_RE.test(today)) return error('Invalid date.')
  const base = new Date(today + 'T12:00:00Z')
  const back = (n) => new Date(base.getTime() - n * 864e5).toISOString().slice(0, 10)
  const samples = [
    { name: 'Drink water', note: '8 glasses', icon: 'drop', days: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 12] },
    { name: 'Read 10 pages', note: 'A little time to unwind', icon: 'book', days: [1, 2, 3, 4, 6, 7, 8] },
    { name: 'Take a walk', note: '20 minutes', icon: 'steps', days: [0, 1, 2, 3, 4, 5, 8, 9] },
  ]
  for (const s of samples) {
    const { meta } = await env.DB.prepare(
      'INSERT INTO habits (user_id, name, note, frequency, icon, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).bind(user.id, s.name, s.note, 'daily', s.icon, back(14)).run()
    await env.DB.batch(
      s.days.map((d) => env.DB.prepare('INSERT OR IGNORE INTO checkins (habit_id, day) VALUES (?, ?)').bind(meta.last_row_id, back(d))),
    )
  }
  return json(await listHabits(env, user), 201)
}

// ---------- quote of the day (ZenQuotes, proxied here to avoid browser CORS) ----------
const FALLBACK_QUOTES = [
  { q: 'Small daily improvements over time lead to stunning results.', a: 'Robin Sharma' },
  { q: 'We are what we repeatedly do.', a: 'Will Durant' },
  { q: 'It does not matter how slowly you go as long as you do not stop.', a: 'Confucius' },
]

async function quote(ctx) {
  const cache = caches.default
  const key = new Request('https://habitflow-cache/quote-' + new Date().toISOString().slice(0, 10))
  const hit = await cache.match(key)
  if (hit) return hit
  let data
  try {
    const res = await fetch('https://zenquotes.io/api/today', { cf: { cacheTtl: 3600 } })
    const [first] = await res.json()
    if (!first?.q || /too many requests/i.test(first.q)) throw new Error('bad quote')
    data = { q: first.q, a: first.a }
  } catch {
    data = FALLBACK_QUOTES[new Date().getUTCDate() % FALLBACK_QUOTES.length]
  }
  const response = new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
  })
  ctx.waitUntil(cache.put(key, response.clone()))
  return response
}

// ---------- router ----------
async function handleApi(request, env, ctx) {
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/+$/, '')
  const method = request.method

  if (path === '/api/auth/signup' && method === 'POST') return signup(request, env)
  if (path === '/api/auth/login' && method === 'POST') return login(request, env)
  if (path === '/api/auth/logout' && method === 'POST') return logout(request, env)
  if (path === '/api/quote' && method === 'GET') return quote(ctx)

  const user = await getUser(request, env)
  if (!user) return error('Please log in.', 401)

  if (path === '/api/me' && method === 'GET') return json({ user })
  if (path === '/api/habits' && method === 'GET') return json(await listHabits(env, user))
  if (path === '/api/habits' && method === 'POST') return createHabit(request, env, user)
  if (path === '/api/habits/sample' && method === 'POST') return loadSample(request, env, user)

  let m = path.match(/^\/api\/habits\/(\d+)$/)
  if (m && method === 'PUT') return updateHabit(request, env, user, Number(m[1]))
  if (m && method === 'DELETE') return deleteHabit(env, user, Number(m[1]))

  m = path.match(/^\/api\/habits\/(\d+)\/checkins\/(\d{4}-\d{2}-\d{2})$/)
  if (m && method === 'PUT') return setCheckin(env, user, Number(m[1]), m[2], true)
  if (m && method === 'DELETE') return setCheckin(env, user, Number(m[1]), m[2], false)

  return error('Not found.', 404)
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, ctx)
      } catch (err) {
        console.error(err)
        return error('Something went wrong on the server.', 500)
      }
    }
    return env.ASSETS.fetch(request)
  },
}
