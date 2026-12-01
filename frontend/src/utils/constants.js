/**
 * Shared constants. Values match the enums in supabase/nabd_database.sql
 * and the enumerations in the SDD class diagram.
 */

export const ROLES = {
  DONOR: 'DONOR',
  STAFF: 'BLOOD_BANK_STAFF',
}

export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

// The 13 administrative regions of Saudi Arabia (labels live in i18n files)
export const REGIONS = [
  'RIYADH',
  'MAKKAH',
  'MADINAH',
  'EASTERN',
  'QASSIM',
  'ASIR',
  'TABUK',
  'HAIL',
  'NORTHERN_BORDERS',
  'JAZAN',
  'NAJRAN',
  'AL_BAHAH',
  'AL_JAWF',
]

export const URGENCY = {
  NORMAL: 'NORMAL',
  MEDIUM: 'MEDIUM',
  URGENT: 'URGENT',
}
export const URGENCY_LEVELS = [URGENCY.NORMAL, URGENCY.MEDIUM, URGENCY.URGENT]

export const REQUEST_STATUS = {
  ACTIVE: 'ACTIVE',
  CLOSED: 'CLOSED',
}

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'SCHEDULED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
  DEFERRED: 'DEFERRED',
  NO_SHOW: 'NO_SHOW',
}

// Statuses staff can set after the visit (FR-24)
export const OUTCOME_STATUSES = [
  APPOINTMENT_STATUS.COMPLETED,
  APPOINTMENT_STATUS.NO_SHOW,
  APPOINTMENT_STATUS.DEFERRED,
]

export const NOTIFICATION_TYPE = {
  MATCHING: 'MATCHING',
  CONFIRMATION: 'CONFIRMATION',
  CANCELLATION: 'CANCELLATION',
  REMINDER: 'REMINDER',
}

export const DELIVERY_STATUS = {
  DELIVERED: 'DELIVERED',
  FAILED: 'FAILED',
}

export const STOCK_OPERATION = {
  ADD: 'ADD',
  REDUCE: 'REDUCE',
}

// Units below this number are shown as "low" in the stock table
export const LOW_STOCK_THRESHOLD = 10

// Reminder is sent 24 hours before the appointment (FR-27)
export const REMINDER_HOURS_BEFORE = 24
