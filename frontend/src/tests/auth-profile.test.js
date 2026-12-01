/**
 * Functional test cases from the NABD Testing Document (section 5.1), automated
 * against the mock services (same rules as the Supabase database functions).
 */
import { beforeEach, describe, expect, it } from 'vitest'
import { authService, profileService } from '../services/mock'
import { setLatency } from '../services/mock/db'
import { ERROR_CODES } from '../utils/errors'

const SARA = {
  fullName: 'Sara Mohammed',
  phoneNumber: '0501234567',
  email: 'sara@gmail.com',
  password: 'Secure123',
  bloodType: 'A+',
  region: 'RIYADH',
}

const codeOf = async (promise) => {
  try {
    await promise
    return null
  } catch (e) {
    return e.code
  }
}

beforeEach(async () => {
  setLatency(0)
  await authService.resetDemoData()
})

describe('Account management (FR-01 … FR-05)', () => {
  it('TC-01: a new donor can register with all required information', async () => {
    await expect(authService.register(SARA)).resolves.toEqual({ needsEmailConfirmation: false })
    const user = await authService.login('sara@gmail.com', 'Secure123')
    expect(user).toMatchObject({ role: 'DONOR', fullName: 'Sara Mohammed', bloodType: 'A+', region: 'RIYADH' })
  })

  it('TC-02: registration is rejected when a mandatory field is blank', async () => {
    let error
    try {
      await authService.register({ ...SARA, email: 'sara2@gmail.com', password: '' })
    } catch (e) {
      error = e
    }
    expect(error.code).toBe(ERROR_CODES.VALIDATION)
    expect(error.details.fields.password).toBe('errors.required')
  })

  it('TC-03: registration is rejected for an email that is already registered', async () => {
    await authService.register(SARA)
    const code = await codeOf(
      authService.register({ fullName: 'Noura Ali', phoneNumber: '0555555555', email: 'sara@gmail.com', password: 'Secure456', bloodType: 'O+', region: 'MAKKAH' }),
    )
    expect(code).toBe(ERROR_CODES.EMAIL_EXISTS)
  })

  it('TC-04: a registered donor logs in with donor access', async () => {
    await authService.register(SARA)
    const user = await authService.login('sara@gmail.com', 'Secure123')
    expect(user.role).toBe('DONOR')
  })

  it('TC-05: login is rejected with a wrong password', async () => {
    await authService.register(SARA)
    expect(await codeOf(authService.login('sara@gmail.com', 'Wrong456'))).toBe(ERROR_CODES.INVALID_CREDENTIALS)
    expect(await authService.getCurrentUser()).toBeNull()
  })

  it('TC-06: staff log in with an account created in advance', async () => {
    const user = await authService.login('staff@nabd.sa', 'Staff@123', { staffOnly: true })
    expect(user).toMatchObject({ role: 'BLOOD_BANK_STAFF', bankId: 1 })
  })

  it('TC-06b: a donor account cannot use the staff login', async () => {
    expect(await codeOf(authService.login('donor@nabd.sa', 'Donor@123', { staffOnly: true }))).toBe(ERROR_CODES.NOT_STAFF_ACCOUNT)
  })

  it('TC-07a / TC-07b: logout ends the session', async () => {
    await authService.login('staff@nabd.sa', 'Staff@123')
    await authService.logout()
    expect(await authService.getCurrentUser()).toBeNull()
  })

  it('TC-08: a logged-in donor can view their profile', async () => {
    await authService.register(SARA)
    await authService.login('sara@gmail.com', 'Secure123')
    expect(await authService.getCurrentUser()).toMatchObject({
      fullName: 'Sara Mohammed',
      bloodType: 'A+',
      region: 'RIYADH',
      phoneNumber: '0501234567',
      email: 'sara@gmail.com',
    })
  })

  it('TC-09: profile changes (phone, region) are saved and kept after logging in again', async () => {
    await authService.register(SARA)
    await authService.login('sara@gmail.com', 'Secure123')
    await profileService.updateMyProfile({ fullName: 'Sara Mohammed', phoneNumber: '0509876543', email: 'sara@gmail.com', region: 'MAKKAH' })
    await authService.logout()
    const user = await authService.login('sara@gmail.com', 'Secure123')
    expect(user).toMatchObject({ phoneNumber: '0509876543', region: 'MAKKAH' })
  })

  it('TC-10: profile update with an empty full name is rejected and old data is kept', async () => {
    await authService.register(SARA)
    await authService.login('sara@gmail.com', 'Secure123')
    const code = await codeOf(profileService.updateMyProfile({ fullName: '', phoneNumber: '0501234567', email: 'sara@gmail.com', region: 'RIYADH' }))
    expect(code).toBe(ERROR_CODES.VALIDATION)
    expect((await authService.getCurrentUser()).fullName).toBe('Sara Mohammed')
  })
})
