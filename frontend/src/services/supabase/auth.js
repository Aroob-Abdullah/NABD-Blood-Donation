import { AppError, ERROR_CODES, assertValid, toAppError } from '../../utils/errors'
import { ROLES } from '../../utils/constants'
import { validateRegistration, validateLogin, validateProfile, validatePassword, normalizePhone } from '../../utils/validators'
import { db, unwrap, currentUserId } from './client'
import { toUser } from './mappers'

const PROFILE_SELECT =
  'user_id, email, role, donor:donors(full_name, phone_number, blood_type, region), staff:blood_bank_staff(full_name, bank_id, bank:blood_banks(name_ar, name_en))'

// While signing up, Supabase briefly logs the new user in. We sign out right away so the
// donor sees the success message and then logs in (UC-01), and ignore those auth events.
let registering = false

async function loadUser(userId) {
  const row = unwrap(await db().from('profiles').select(PROFILE_SELECT).eq('user_id', userId).maybeSingle())
  return toUser(row)
}

async function signUp(data) {
  const res = await db().auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      // read by the database trigger handle_new_user() to create the donors row
      data: {
        full_name: data.fullName.trim(),
        phone_number: data.phoneNumber,
        blood_type: data.bloodType,
        region: data.region,
      },
      emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
    },
  })
  if (res.error) throw toAppError(res.error)
  // When "Confirm email" is ON, Supabase hides duplicates by returning a user without identities
  if (res.data.user && res.data.user.identities?.length === 0) throw new AppError(ERROR_CODES.EMAIL_EXISTS)
  if (res.data.session) await db().auth.signOut()
  return { needsEmailConfirmation: !res.data.session }
}

export const authService = {
  /** UC-01 Register Account (FR-01, FR-02). Only donors can self-register. */
  async register(input) {
    const data = { ...input, email: String(input.email ?? '').trim().toLowerCase(), phoneNumber: normalizePhone(input.phoneNumber) }
    assertValid(validateRegistration(data))
    registering = true
    try {
      return await signUp(data)
    } finally {
      registering = false
    }
  },

  /** UC-02 Log In (FR-03) */
  async login(email, password, { staffOnly = false } = {}) {
    assertValid(validateLogin({ email, password }))
    const res = await db().auth.signInWithPassword({ email: String(email).trim().toLowerCase(), password })
    if (res.error) throw toAppError(res.error)
    const user = await loadUser(res.data.user.id)
    if (!user || (staffOnly && user.role !== ROLES.STAFF)) {
      await db().auth.signOut()
      throw new AppError(user ? ERROR_CODES.NOT_STAFF_ACCOUNT : ERROR_CODES.NOT_FOUND)
    }
    // scheduler fallback: send any due 24-hour reminders
    db().rpc('send_due_reminders').then(() => {}, () => {})
    return user
  },

  /** UC-03 Log Out (FR-04) */
  async logout() {
    await db().auth.signOut()
  },

  async getCurrentUser() {
    const { data } = await db().auth.getSession()
    const id = data?.session?.user?.id
    if (!id) return null
    return loadUser(id)
  },

  onAuthChange(callback) {
    // Supabase recommends not calling other Supabase methods inside this callback directly
    const { data } = db().auth.onAuthStateChange((event) => {
      if (registering) return
      setTimeout(() => callback(event), 0)
    })
    return () => data.subscription.unsubscribe()
  },

  /** Forgot password: Supabase emails a link that opens /reset-password */
  async requestPasswordReset(email) {
    assertValid(validateLogin({ email, password: 'x' }))
    const { error } = await db().auth.resetPasswordForEmail(String(email).trim().toLowerCase(), {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined,
    })
    if (error) throw toAppError(error)
    return { sent: true }
  },

  /** Set a new password (the reset link logs the user in with a recovery session) */
  async updatePassword(newPassword) {
    const err = validatePassword(newPassword)
    if (err) throw new AppError(ERROR_CODES.VALIDATION, { fields: { password: err } })
    const { error } = await db().auth.updateUser({ password: newPassword })
    if (error) throw toAppError(error)
  },

  /** Mock mode only */
  async resetDemoData() {},
}

export const profileService = {
  /** UC-04 Update profile (FR-05). Email changes go through Supabase Auth (confirmation email). */
  async updateMyProfile(input) {
    const userId = await currentUserId()
    const data = { ...input, email: String(input.email ?? '').trim().toLowerCase(), phoneNumber: normalizePhone(input.phoneNumber) }
    assertValid(validateProfile(data))

    unwrap(
      await db()
        .from('donors')
        .update({ full_name: data.fullName.trim(), phone_number: data.phoneNumber, region: data.region })
        .eq('user_id', userId),
    )

    let emailChangePending = false
    const current = await loadUser(userId)
    if (data.email !== current.email) {
      const res = await db().auth.updateUser({ email: data.email })
      if (res.error) throw toAppError(res.error)
      emailChangePending = res.data.user?.email !== data.email
    }
    return { user: await loadUser(userId), emailChangePending }
  },
}
