/**
 * Input validation shared by the pages (instant feedback) and the services
 * (FR-02: validate before saving). Each function returns an object of
 * { fieldName: 'errors.<key>' }. An empty object means the input is valid.
 */
import { BLOOD_TYPES, REGIONS, URGENCY_LEVELS, STOCK_OPERATION, OUTCOME_STATUSES } from './constants'

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Saudi mobile number: 05XXXXXXXX (10 digits)
export const PHONE_RE = /^05\d{8}$/
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const isBlank = (v) => v === undefined || v === null || String(v).trim() === ''

export function normalizePhone(value) {
  return String(value ?? '')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s-]/g, '')
}

export function validateFullName(value) {
  if (isBlank(value)) return 'errors.required'
  if (String(value).trim().length < 3) return 'errors.fullNameShort'
  return null
}

export function validateEmail(value) {
  if (isBlank(value)) return 'errors.required'
  if (!EMAIL_RE.test(String(value).trim())) return 'errors.invalidEmail'
  return null
}

export function validatePhone(value) {
  if (isBlank(value)) return 'errors.required'
  if (!PHONE_RE.test(normalizePhone(value))) return 'errors.invalidPhone'
  return null
}

export function validatePassword(value) {
  if (isBlank(value)) return 'errors.required'
  const v = String(value)
  if (v.length < 8) return 'errors.passwordShort'
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'errors.passwordWeak'
  return null
}

function collect(entries) {
  const out = {}
  for (const [field, error] of entries) if (error) out[field] = error
  return out
}

/** FR-01 / FR-02 */
export function validateRegistration(data = {}) {
  return collect([
    ['fullName', validateFullName(data.fullName)],
    ['phoneNumber', validatePhone(data.phoneNumber)],
    ['email', validateEmail(data.email)],
    ['password', validatePassword(data.password)],
    ['bloodType', isBlank(data.bloodType) ? 'errors.required' : !BLOOD_TYPES.includes(data.bloodType) ? 'errors.invalidValue' : null],
    ['region', isBlank(data.region) ? 'errors.required' : !REGIONS.includes(data.region) ? 'errors.invalidValue' : null],
  ])
}

/** FR-03 */
export function validateLogin(data = {}) {
  return collect([
    ['email', validateEmail(data.email)],
    ['password', isBlank(data.password) ? 'errors.required' : null],
  ])
}

/** FR-05 */
export function validateProfile(data = {}) {
  return collect([
    ['fullName', validateFullName(data.fullName)],
    ['phoneNumber', validatePhone(data.phoneNumber)],
    ['email', validateEmail(data.email)],
    ['region', isBlank(data.region) ? 'errors.required' : !REGIONS.includes(data.region) ? 'errors.invalidValue' : null],
  ])
}

const positiveInt = (v, max = 1000) => {
  if (isBlank(v)) return 'errors.required'
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) return 'errors.positiveNumber'
  if (n > max) return 'errors.tooLarge'
  return null
}

/** FR-20 / FR-21 */
export function validateDonationRequest(data = {}) {
  return collect([
    ['requiredBloodType', isBlank(data.requiredBloodType) ? 'errors.required' : !BLOOD_TYPES.includes(data.requiredBloodType) ? 'errors.invalidValue' : null],
    ['quantity', positiveInt(data.quantity, 500)],
    ['urgencyLevel', isBlank(data.urgencyLevel) ? 'errors.required' : !URGENCY_LEVELS.includes(data.urgencyLevel) ? 'errors.invalidValue' : null],
    ['centerId', isBlank(data.centerId) ? 'errors.required' : null],
  ])
}

/** FR-19 */
export function validateStockUpdate(data = {}) {
  return collect([
    ['bloodType', isBlank(data.bloodType) ? 'errors.required' : !BLOOD_TYPES.includes(data.bloodType) ? 'errors.invalidValue' : null],
    ['operation', isBlank(data.operation) ? 'errors.required' : !Object.values(STOCK_OPERATION).includes(data.operation) ? 'errors.invalidValue' : null],
    ['units', positiveInt(data.units, 10000)],
  ])
}

/** FR-28 */
export function validateSlot(data = {}, today) {
  const errors = collect([
    ['centerId', isBlank(data.centerId) ? 'errors.required' : null],
    ['date', isBlank(data.date) ? 'errors.required' : !DATE_RE.test(data.date) ? 'errors.invalidValue' : null],
    ['startTime', isBlank(data.startTime) ? 'errors.required' : !TIME_RE.test(data.startTime) ? 'errors.invalidValue' : null],
    ['endTime', isBlank(data.endTime) ? 'errors.required' : !TIME_RE.test(data.endTime) ? 'errors.invalidValue' : null],
    ['maxDonors', positiveInt(data.maxDonors, 200)],
  ])
  if (!errors.date && today && data.date < today) errors.date = 'errors.dateInPast'
  if (!errors.startTime && !errors.endTime && data.endTime <= data.startTime) errors.endTime = 'errors.endBeforeStart'
  return errors
}

/** FR-24 */
export function validateOutcomeStatus(status) {
  return OUTCOME_STATUSES.includes(status) ? {} : { status: 'errors.required' }
}
