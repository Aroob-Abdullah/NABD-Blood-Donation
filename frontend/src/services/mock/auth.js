import { AppError, ERROR_CODES, assertValid } from '../../utils/errors'
import { ROLES } from '../../utils/constants'
import { validateRegistration, validateLogin, validateProfile, validatePassword, normalizePhone } from '../../utils/validators'
import { delay, load, mutate, setSessionUserId, onSessionChange, resetDatabase } from './db'
import { currentUserRow, requireDonor, userDTO, remindIfDue } from './helpers'

const newUserId = () => `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const authService = {
  /** UC-01 Register Account (FR-01, FR-02). Only donors can self-register. */
  async register(input) {
    await delay()
    const data = { ...input, email: String(input.email ?? '').trim().toLowerCase(), phoneNumber: normalizePhone(input.phoneNumber) }
    assertValid(validateRegistration(data))
    mutate((db) => {
      if (db.users.some((u) => u.email === data.email)) throw new AppError(ERROR_CODES.EMAIL_EXISTS)
      const id = newUserId()
      db.users.push({ id, email: data.email, password: data.password, role: ROLES.DONOR, createdAt: new Date().toISOString() })
      db.donors.push({
        userId: id,
        fullName: data.fullName.trim(),
        phoneNumber: data.phoneNumber,
        bloodType: data.bloodType,
        region: data.region,
      })
    })
    // The user is sent to the login page after the success message (UC-01 step 7)
    return { needsEmailConfirmation: false }
  },

  /** UC-02 Log In (FR-03) */
  async login(email, password, { staffOnly = false } = {}) {
    await delay()
    assertValid(validateLogin({ email, password }))
    const db = load()
    const user = db.users.find((u) => u.email === String(email).trim().toLowerCase())
    if (!user || user.password !== password) throw new AppError(ERROR_CODES.INVALID_CREDENTIALS)
    if (staffOnly && user.role !== ROLES.STAFF) throw new AppError(ERROR_CODES.NOT_STAFF_ACCOUNT)
    setSessionUserId(user.id)
    remindIfDue()
    return userDTO(load(), user)
  },

  /** UC-03 Log Out (FR-04) */
  async logout() {
    setSessionUserId(null)
  },

  async getCurrentUser() {
    const db = load()
    return userDTO(db, currentUserRow(db))
  },

  onAuthChange(callback) {
    return onSessionChange(callback)
  },

  /** Forgot password: Supabase emails a reset link; the mock only checks the email format. */
  async requestPasswordReset(email) {
    await delay()
    assertValid(validateLogin({ email, password: 'x' }))
    return { sent: true }
  },

  /** Set a new password for the logged-in user (used by the reset-password page). */
  async updatePassword(newPassword) {
    await delay()
    const err = validatePassword(newPassword)
    if (err) throw new AppError(ERROR_CODES.VALIDATION, { fields: { password: err } })
    const id = currentUserRow()?.id
    if (!id) throw new AppError(ERROR_CODES.NOT_AUTHENTICATED)
    mutate((db) => {
      db.users.find((u) => u.id === id).password = newPassword
    })
  },

  /** Mock only: restore the demo data. */
  async resetDemoData() {
    resetDatabase()
    setSessionUserId(null)
  },
}

export const profileService = {
  /** UC-04 View / Update Profile (FR-05) */
  async updateMyProfile(input) {
    await delay()
    const user = requireDonor()
    const data = { ...input, email: String(input.email ?? '').trim().toLowerCase(), phoneNumber: normalizePhone(input.phoneNumber) }
    assertValid(validateProfile(data))
    const updated = mutate((db) => {
      if (db.users.some((u) => u.email === data.email && u.id !== user.id)) throw new AppError(ERROR_CODES.EMAIL_EXISTS)
      const u = db.users.find((x) => x.id === user.id)
      u.email = data.email
      const d = db.donors.find((x) => x.userId === user.id)
      d.fullName = data.fullName.trim()
      d.phoneNumber = data.phoneNumber
      d.region = data.region
      return userDTO(db, u)
    })
    return { user: updated, emailChangePending: false }
  },
}
