/**
 * A tiny "database" for mock mode.
 *  - Data lives in localStorage, so it survives page reloads and is shared between tabs
 *    (open the staff portal in one tab and the donor app in another to see notifications arrive).
 *  - The logged-in user is kept in sessionStorage, so each tab can be a different user.
 *  - In unit tests (no browser) everything is kept in memory.
 */
import { buildSeed } from '../../mocks/seed'

const DB_KEY = 'nabd_mock_db_v1'
const SESSION_KEY = 'nabd_mock_session'

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  }
}

const hasWindow = typeof window !== 'undefined'
const local = hasWindow && window.localStorage ? window.localStorage : memoryStorage()
const session = hasWindow && window.sessionStorage ? window.sessionStorage : memoryStorage()

let cache = null
let latency = hasWindow ? 250 : 0

/** Simulated network delay (set to 0 in tests). */
export function setLatency(ms) {
  latency = ms
}

export function delay() {
  if (!latency) return Promise.resolve()
  const ms = latency * (0.6 + Math.random() * 0.8)
  return new Promise((r) => setTimeout(r, ms))
}

export function load() {
  if (cache) return cache
  try {
    const raw = local.getItem(DB_KEY)
    if (raw) {
      cache = JSON.parse(raw)
      return cache
    }
  } catch {
    /* corrupted data -> reseed */
  }
  cache = buildSeed()
  save()
  return cache
}

export function save() {
  local.setItem(DB_KEY, JSON.stringify(cache))
  listeners.forEach((fn) => fn())
}

/** Run a change against the database and persist it. */
export function mutate(fn) {
  const db = load()
  const result = fn(db)
  save()
  return result
}

export function resetDatabase() {
  cache = buildSeed()
  save()
}

export function nextId(db, name) {
  const id = db.seq[name]
  db.seq[name] = id + 1
  return id
}

// ---- session ----
export function getSessionUserId() {
  return session.getItem(SESSION_KEY)
}
export function setSessionUserId(id) {
  if (id) session.setItem(SESSION_KEY, id)
  else session.removeItem(SESSION_KEY)
  authListeners.forEach((fn) => fn())
}

// ---- change listeners (same tab + other tabs) ----
const listeners = new Set()
const authListeners = new Set()

export function onDataChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function onSessionChange(fn) {
  authListeners.add(fn)
  return () => authListeners.delete(fn)
}

if (hasWindow) {
  window.addEventListener('storage', (e) => {
    if (e.key === DB_KEY) {
      cache = null
      listeners.forEach((fn) => fn())
    }
  })
}
