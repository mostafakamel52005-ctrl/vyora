import { clearStores } from './store2.js'
/* ============================================================
   Data layer.
   Two implementations behind one async API:
     - cloud: Supabase auth + Postgres (real accounts, syncs across devices)
     - local: the device itself (localStorage), for running with zero setup
   The UI never knows which one it is talking to.
   ============================================================ */
import { createClient } from '@supabase/supabase-js'

const cfg = (typeof window !== 'undefined' && window.APP_CONFIG) || {}
export const cloudEnabled = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey)
export const mode = cloudEnabled ? 'cloud' : 'local'

let sb = null
if (cloudEnabled) {
  sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  })
}

/* ---------------- helpers ---------------- */
const LS = {
  users: 'pulse.users',
  session: 'pulse.session',
  data: 'pulse.data'
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

async function sha256(text) {
  // crypto.subtle needs https / localhost. Fall back to a simple digest elsewhere.
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pulse::' + text))
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  } catch {
    let h = 5381
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0
    return 'x' + Math.abs(h).toString(16) + text.length
  }
}

function uid() {
  return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
function rowId() {
  return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function fail(code) {
  throw new Error(code)
}

/* ============================================================
   LOCAL BACKEND
   ============================================================ */
const local = {
  async getUser() {
    const s = read(LS.session, null)
    if (!s) return null
    return { id: s.id, email: s.email }
  },

  async signUp(email, password) {
    const users = read(LS.users, {})
    if (users[email]) fail('userExists')
    const user = { id: uid(), email, hash: await sha256(password), created: Date.now() }
    users[email] = user
    write(LS.users, users)
    write(LS.session, { id: user.id, email: user.email })
    const data = read(LS.data, {})
    if (!data[user.id]) {
      data[user.id] = { profile: null, days: {}, foods: [], workouts: [] }
      write(LS.data, data)
    }
    return { user: { id: user.id, email: user.email }, needsConfirm: false }
  },

  async signIn(email, password) {
    const users = read(LS.users, {})
    const u = users[email]
    if (!u) fail('wrongCreds')
    const h = await sha256(password)
    if (h !== u.hash) fail('wrongCreds')
    write(LS.session, { id: u.id, email: u.email })
    return { id: u.id, email: u.email }
  },

  async signOut() {
    localStorage.removeItem(LS.session)
  },

  store() {
    const s = read(LS.session, null)
    if (!s) fail('wrongCreds')
    const all = read(LS.data, {})
    const data = all[s.id] || { profile: null, days: {}, foods: [], workouts: [] }
    if (!data.days) data.days = {}
    if (!data.foods) data.foods = []
    if (!data.workouts) data.workouts = []
    return {
      id: s.id,
      data,
      save: () => {
        all[s.id] = data
        write(LS.data, all)
      }
    }
  },

  async loadAll() {
    const { data } = this.store()
    return {
      profile: data.profile,
      days: Object.values(data.days || {}),
      foods: data.foods || [],
      workouts: data.workouts || []
    }
  },

  async saveProfile(profile) {
    const s = this.store()
    s.data.profile = { ...(s.data.profile || {}), ...profile }
    s.save()
    return s.data.profile
  },

  async saveDay(day) {
    const s = this.store()
    s.data.days[day.date] = { ...(s.data.days[day.date] || {}), ...day }
    s.save()
    return s.data.days[day.date]
  },

  async addFood(food) {
    const s = this.store()
    const row = { id: rowId(), created_at: new Date().toISOString(), ...food }
    s.data.foods.push(row)
    s.save()
    return row
  },

  async deleteFood(id) {
    const s = this.store()
    s.data.foods = s.data.foods.filter((f) => f.id !== id)
    s.save()
  },

  async addWorkout(w) {
    const s = this.store()
    const row = { id: rowId(), created_at: new Date().toISOString(), ...w }
    s.data.workouts.push(row)
    s.save()
    return row
  },

  async deleteWorkout(id) {
    const s = this.store()
    s.data.workouts = s.data.workouts.filter((x) => x.id !== id)
    s.save()
  }
}

/* ============================================================
   CLOUD BACKEND (Supabase)
   ============================================================ */
function mapAuthError(message = '') {
  const m = message.toLowerCase()
  if (m.includes('invalid login')) return 'wrongCreds'
  if (m.includes('already registered') || m.includes('already been registered')) return 'userExists'
  if (m.includes('password should be')) return 'passwordShort'
  if (m.includes('unable to validate email') || m.includes('invalid email')) return 'invalidEmail'
  if (m.includes('fetch') || m.includes('network')) return 'network'
  return 'generic'
}

const cloud = {
  async getUser() {
    const { data } = await sb.auth.getUser()
    return data?.user ? { id: data.user.id, email: data.user.email } : null
  },

  async signUp(email, password) {
    const { data, error } = await sb.auth.signUp({ email, password })
    if (error) fail(mapAuthError(error.message))
    if (!data.session) return { user: null, needsConfirm: true }
    return { user: { id: data.user.id, email: data.user.email }, needsConfirm: false }
  },

  async signIn(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password })
    if (error) fail(mapAuthError(error.message))
    return { id: data.user.id, email: data.user.email }
  },

  async signOut() {
    await sb.auth.signOut()
  },

  async uid() {
    const { data } = await sb.auth.getUser()
    if (!data?.user) fail('wrongCreds')
    return data.user.id
  },

  async loadAll() {
    const id = await this.uid()
    const [p, d, f, w] = await Promise.all([
      sb.from('profiles').select('*').eq('id', id).maybeSingle(),
      sb.from('days').select('*').eq('user_id', id).order('date', { ascending: false }).limit(400),
      sb.from('foods').select('*').eq('user_id', id).order('created_at', { ascending: false }).limit(2000),
      sb.from('workouts').select('*').eq('user_id', id).order('created_at', { ascending: false }).limit(1000)
    ])
    for (const r of [p, d, f, w]) if (r.error) throw new Error('network')
    return {
      profile: p.data ? stripProfile(p.data) : null,
      days: d.data || [],
      foods: f.data || [],
      workouts: w.data || []
    }
  },

  async saveProfile(profile) {
    const id = await this.uid()
    const row = { id, ...profile, updated_at: new Date().toISOString() }
    const { data, error } = await sb.from('profiles').upsert(row).select().maybeSingle()
    if (error) throw new Error('network')
    return stripProfile(data || row)
  },

  async saveDay(day) {
    const id = await this.uid()
    const row = { user_id: id, ...day }
    const { data, error } = await sb
      .from('days')
      .upsert(row, { onConflict: 'user_id,date' })
      .select()
      .maybeSingle()
    if (error) throw new Error('network')
    return data || row
  },

  async addFood(food) {
    const id = await this.uid()
    const { data, error } = await sb
      .from('foods')
      .insert({ user_id: id, ...food })
      .select()
      .maybeSingle()
    if (error) throw new Error('network')
    return data
  },

  async deleteFood(foodId) {
    const { error } = await sb.from('foods').delete().eq('id', foodId)
    if (error) throw new Error('network')
  },

  async addWorkout(w) {
    const id = await this.uid()
    const { data, error } = await sb
      .from('workouts')
      .insert({ user_id: id, ...w })
      .select()
      .maybeSingle()
    if (error) throw new Error('network')
    return data
  },

  async deleteWorkout(workoutId) {
    const { error } = await sb.from('workouts').delete().eq('id', workoutId)
    if (error) throw new Error('network')
  }
}

function stripProfile(row) {
  const { id, updated_at, ...rest } = row || {}
  return rest
}

/* ---------------- exported API ---------------- */
export const api = cloudEnabled ? cloud : local

/* Normalises numeric text fields coming from inputs. */
export function cleanProfile(p) {
  const goalKind = p.goal_kind || { cut: 'lose_fat', bulk: 'build_muscle' }[p.goal] || 'maintain'
  const legacy = { lose_fat: 'cut', recomp: 'cut', build_muscle: 'bulk' }[goalKind] || 'maintain'
  return {
    name: String(p.name || '').trim().slice(0, 40),
    dob: p.dob || null,
    sex: p.sex === 'female' ? 'female' : 'male',
    age: Math.max(0, Math.round(Number(p.age) || 0)),
    height_cm: Number(p.height_cm) || 0,
    weight_kg: Number(p.weight_kg) || 0,
    body_fat: p.body_fat === '' || p.body_fat == null ? null : Number(p.body_fat) || 0,
    activity: Number(p.activity) || 1.375,
    goal: legacy,
    goal_kind: goalKind,
    units: p.units === 'imperial' ? 'imperial' : 'metric',
    prefs: p.prefs && typeof p.prefs === 'object' ? p.prefs : {},
    lang: p.lang || 'ar'
  }
}

/* ---- password reset and account deletion ---- */
export async function resetPassword(email) {
  if (!cloudEnabled) fail('localReset')
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
  if (error) fail(mapAuthError(error.message))
}

export async function deleteAccount() {
  if (!cloudEnabled) {
    const s = read(LS.session, null)
    if (!s) return
    const users = read(LS.users, {})
    delete users[s.email]
    write(LS.users, users)
    const data = read(LS.data, {})
    delete data[s.id]
    write(LS.data, data)
    localStorage.removeItem(LS.session)
    clearStores()
    return
  }
  // Cloud: remove all rows (RLS limits this to the signed-in user). Deleting the auth user itself
  // needs a server function with the service key, see docs/architecture.md.
  const id = await cloud.uid()
  for (const t of ['foods', 'workouts', 'days']) await sb.from(t).delete().eq('user_id', id)
  await sb.from('profiles').delete().eq('id', id)
  clearStores()
  await sb.auth.signOut()
}
