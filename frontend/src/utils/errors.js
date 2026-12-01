/**
 * Every service throws AppError with a `code`.
 * Pages translate the code with t(`errors.${code}`).
 * The same codes are raised by the SQL functions in supabase/nabd_database.sql
 * (RAISE EXCEPTION 'SLOT_FULL'), so mock mode and Supabase mode behave the same.
 */
export const ERROR_CODES = {
  VALIDATION: 'VALIDATION',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  NOT_STAFF_ACCOUNT: 'NOT_STAFF_ACCOUNT',
  NOT_AUTHORIZED: 'NOT_AUTHORIZED',
  NOT_AUTHENTICATED: 'NOT_AUTHENTICATED',
  NOT_FOUND: 'NOT_FOUND',
  SLOT_FULL: 'SLOT_FULL',
  SLOT_IN_PAST: 'SLOT_IN_PAST',
  SLOT_HAS_BOOKINGS: 'SLOT_HAS_BOOKINGS',
  CAPACITY_BELOW_BOOKINGS: 'CAPACITY_BELOW_BOOKINGS',
  INVALID_TIME_RANGE: 'INVALID_TIME_RANGE',
  ALREADY_BOOKED: 'ALREADY_BOOKED',
  INVALID_STATUS_CHANGE: 'INVALID_STATUS_CHANGE',
  APPOINTMENT_IN_FUTURE: 'APPOINTMENT_IN_FUTURE',
  REQUEST_CLOSED: 'REQUEST_CLOSED',
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  EMAIL_NOT_CONFIRMED: 'EMAIL_NOT_CONFIRMED',
  NETWORK: 'NETWORK',
  UNKNOWN: 'UNKNOWN',
}

export class AppError extends Error {
  /**
   * @param {string} code one of ERROR_CODES
   * @param {object} [details] e.g. { fields: { email: 'errors.required' } }
   */
  constructor(code, details = {}) {
    super(code)
    this.name = 'AppError'
    this.code = code
    this.details = details
  }
}

/** Throws a VALIDATION error when the validator returned field errors. */
export function assertValid(fieldErrors) {
  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    throw new AppError(ERROR_CODES.VALIDATION, { fields: fieldErrors })
  }
}

// Longest codes first so "SLOT_HAS_BOOKINGS" is not matched as a shorter code by mistake
const CODES_BY_LENGTH = Object.values(ERROR_CODES).sort((a, b) => b.length - a.length)

/** Convert anything thrown into an AppError (used by the Supabase services). */
export function toAppError(err) {
  if (err instanceof AppError) return err
  const msg = String(err?.message ?? err ?? '')
  // Custom codes raised by our SQL functions: RAISE EXCEPTION 'SLOT_FULL'
  const known = CODES_BY_LENGTH.find((c) => msg.includes(c))
  if (known) return new AppError(known)
  if (/invalid login credentials/i.test(msg)) return new AppError(ERROR_CODES.INVALID_CREDENTIALS)
  if (/already registered|already been registered|user already exists/i.test(msg))
    return new AppError(ERROR_CODES.EMAIL_EXISTS)
  if (/email not confirmed/i.test(msg)) return new AppError(ERROR_CODES.EMAIL_NOT_CONFIRMED)
  if (/row-level security|permission denied/i.test(msg)) return new AppError(ERROR_CODES.NOT_AUTHORIZED)
  if (/JWT|not authenticated/i.test(msg)) return new AppError(ERROR_CODES.NOT_AUTHENTICATED)
  if (/failed to fetch|network|load failed/i.test(msg)) return new AppError(ERROR_CODES.NETWORK)
  return new AppError(ERROR_CODES.UNKNOWN, { message: msg })
}
