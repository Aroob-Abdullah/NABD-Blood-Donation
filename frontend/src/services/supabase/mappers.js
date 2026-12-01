/**
 * Convert database rows (snake_case) into the objects the pages use (camelCase).
 * The shapes are identical to the ones built by services/mock/helpers.js.
 */
import { shortTime } from '../../utils/format'

// PostgREST returns a one-to-one embed as an object, some versions as a one-item array
const one = (v) => (Array.isArray(v) ? v[0] ?? null : v ?? null)

export const CENTER_SELECT =
  'center_id, bank_id, region, name_ar, name_en, address_ar, address_en, city_ar, city_en, working_hours, contact_info, latitude, longitude, bank:blood_banks(name_ar, name_en)'

export const REQUEST_SELECT = `request_id, required_blood_type, quantity, urgency_level, status, created_at, updated_at, closed_at, center:donation_centers(${CENTER_SELECT})`

export const APPOINTMENT_SELECT = `appointment_id, status, booking_date, request_id, status_updated_at, slot:appointment_slots(slot_id, slot_date, start_time, end_time, center:donation_centers(${CENTER_SELECT}))`

export function toCenter(row) {
  if (!row) return null
  const bank = one(row.bank) ?? {}
  return {
    centerId: row.center_id,
    bankId: row.bank_id,
    region: row.region,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    addressAr: row.address_ar,
    addressEn: row.address_en,
    cityAr: row.city_ar,
    cityEn: row.city_en,
    workingHours: row.working_hours,
    contactInfo: row.contact_info,
    latitude: row.latitude,
    longitude: row.longitude,
    bankNameAr: bank.name_ar,
    bankNameEn: bank.name_en,
  }
}

export function toRequest(row) {
  if (!row) return null
  return {
    requestId: row.request_id,
    requiredBloodType: row.required_blood_type,
    quantity: row.quantity,
    urgencyLevel: row.urgency_level,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    closedAt: row.closed_at,
    center: toCenter(one(row.center)),
  }
}

export function toSlot(row, { withCenter = false } = {}) {
  const dto = {
    slotId: row.slot_id,
    centerId: row.center_id,
    date: row.slot_date,
    startTime: shortTime(row.start_time),
    endTime: shortTime(row.end_time),
    maxDonors: row.max_donors,
    currentBookings: row.current_bookings,
    remaining: Math.max(0, row.max_donors - row.current_bookings),
  }
  if (withCenter) dto.center = toCenter(one(row.center))
  return dto
}

export function toAppointment(row, { bloodType, withDonor = false } = {}) {
  const slot = one(row.slot)
  const donor = one(row.donor)
  const dto = {
    appointmentId: row.appointment_id,
    status: row.status,
    bookingDate: row.booking_date,
    requestId: row.request_id,
    statusUpdatedAt: row.status_updated_at,
    slot: { slotId: slot.slot_id, date: slot.slot_date, startTime: shortTime(slot.start_time), endTime: shortTime(slot.end_time) },
    center: toCenter(one(slot.center)),
    bloodType: donor?.blood_type ?? bloodType,
  }
  if (withDonor) {
    dto.donor = { id: row.donor_id, fullName: donor?.full_name ?? '—', phoneNumber: donor?.phone_number ?? '', bloodType: donor?.blood_type }
  }
  return dto
}

export function toRecord(row) {
  return {
    donationId: row.donation_id,
    appointmentId: row.appointment_id,
    donationDate: row.donation_date,
    bloodType: row.blood_type,
    center: toCenter(one(row.center)),
  }
}

export function toNotification(row, { withDonor = false } = {}) {
  const dto = {
    notificationId: row.notification_id,
    type: row.type,
    message: row.message,
    data: row.data ?? {},
    sentAt: row.sent_at,
    deliveryStatus: row.delivery_status,
    isRead: row.is_read,
    requestId: row.request_id,
    appointmentId: row.appointment_id,
  }
  if (withDonor) dto.donorName = one(row.donor)?.full_name ?? '—'
  return dto
}

export function toUser(row) {
  if (!row) return null
  const base = { id: row.user_id, email: row.email, role: row.role }
  const donor = one(row.donor)
  const staff = one(row.staff)
  if (row.role === 'DONOR') {
    return { ...base, fullName: donor?.full_name, phoneNumber: donor?.phone_number, bloodType: donor?.blood_type, region: donor?.region }
  }
  const bank = one(staff?.bank) ?? {}
  return { ...base, fullName: staff?.full_name, bankId: staff?.bank_id, bankNameAr: bank.name_ar, bankNameEn: bank.name_en }
}
