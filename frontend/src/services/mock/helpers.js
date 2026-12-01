/**
 * Shared helpers for the mock services:
 *  - permission checks (same rules as the RLS policies in Supabase)
 *  - converting raw rows into the objects the pages use (DTOs)
 *  - the notification sender and the 24-hour reminder scheduler
 */
import { AppError, ERROR_CODES } from '../../utils/errors'
import { ROLES, NOTIFICATION_TYPE, DELIVERY_STATUS, APPOINTMENT_STATUS, REMINDER_HOURS_BEFORE } from '../../utils/constants'
import { slotDateTime } from '../../utils/format'
import { getSessionUserId, load, nextId, save } from './db'

// ---------- permissions ----------
export function currentUserRow(db = load()) {
  const id = getSessionUserId()
  if (!id) return null
  return db.users.find((u) => u.id === id) ?? null
}

export function requireUser(role) {
  const db = load()
  const user = currentUserRow(db)
  if (!user) throw new AppError(ERROR_CODES.NOT_AUTHENTICATED)
  if (role && user.role !== role) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
  return user
}

export function requireDonor() {
  return requireUser(ROLES.DONOR)
}

/** Returns the staff row (with bankId) of the logged-in staff member. */
export function requireStaff() {
  const user = requireUser(ROLES.STAFF)
  const staff = load().staff.find((s) => s.userId === user.id)
  if (!staff) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
  return staff
}

// ---------- lookups ----------
export const findCenter = (db, id) => db.centers.find((c) => c.centerId === Number(id))
export const findBank = (db, id) => db.bloodBanks.find((b) => b.bankId === Number(id))
export const findSlot = (db, id) => db.slots.find((s) => s.slotId === Number(id))
export const findDonor = (db, id) => db.donors.find((d) => d.userId === id)

export function isFutureSlot(slot, now = new Date()) {
  return slotDateTime(slot.date, slot.startTime) > now
}

// ---------- DTOs (same shape as services/supabase/mappers.js) ----------
export function userDTO(db, userRow) {
  if (!userRow) return null
  const base = { id: userRow.id, email: userRow.email, role: userRow.role }
  if (userRow.role === ROLES.DONOR) {
    const d = findDonor(db, userRow.id) ?? {}
    return { ...base, fullName: d.fullName, phoneNumber: d.phoneNumber, bloodType: d.bloodType, region: d.region }
  }
  const s = db.staff.find((x) => x.userId === userRow.id) ?? {}
  const bank = findBank(db, s.bankId) ?? {}
  return { ...base, fullName: s.fullName, bankId: s.bankId, bankNameAr: bank.nameAr, bankNameEn: bank.nameEn }
}

export function centerDTO(db, c) {
  if (!c) return null
  const bank = findBank(db, c.bankId) ?? {}
  return { ...c, bankNameAr: bank.nameAr, bankNameEn: bank.nameEn }
}

export function requestDTO(db, r) {
  if (!r) return null
  return {
    requestId: r.requestId,
    requiredBloodType: r.requiredBloodType,
    quantity: r.quantity,
    urgencyLevel: r.urgencyLevel,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    closedAt: r.closedAt,
    center: centerDTO(db, findCenter(db, r.centerId)),
  }
}

export function slotDTO(db, s, { withCenter = false } = {}) {
  const dto = {
    slotId: s.slotId,
    centerId: s.centerId,
    date: s.date,
    startTime: s.startTime,
    endTime: s.endTime,
    maxDonors: s.maxDonors,
    currentBookings: s.currentBookings,
    remaining: Math.max(0, s.maxDonors - s.currentBookings),
  }
  if (withCenter) dto.center = centerDTO(db, findCenter(db, s.centerId))
  return dto
}

export function appointmentDTO(db, a, { withDonor = false } = {}) {
  const slot = findSlot(db, a.slotId)
  const donor = findDonor(db, a.donorId)
  const dto = {
    appointmentId: a.appointmentId,
    status: a.status,
    bookingDate: a.bookingDate,
    requestId: a.requestId,
    statusUpdatedAt: a.statusUpdatedAt,
    slot: { slotId: slot.slotId, date: slot.date, startTime: slot.startTime, endTime: slot.endTime },
    center: centerDTO(db, findCenter(db, slot.centerId)),
    bloodType: donor?.bloodType,
  }
  if (withDonor) dto.donor = { id: a.donorId, fullName: donor?.fullName, phoneNumber: donor?.phoneNumber, bloodType: donor?.bloodType }
  return dto
}

export function recordDTO(db, r) {
  return {
    donationId: r.donationId,
    appointmentId: r.appointmentId,
    donationDate: r.donationDate,
    bloodType: r.bloodType,
    center: centerDTO(db, findCenter(db, r.centerId)),
  }
}

export function notificationDTO(db, n, { withDonor = false } = {}) {
  const dto = {
    notificationId: n.notificationId,
    type: n.type,
    message: n.message,
    data: n.data ?? {},
    sentAt: n.sentAt,
    deliveryStatus: n.deliveryStatus,
    isRead: n.isRead,
    requestId: n.requestId,
    appointmentId: n.appointmentId,
  }
  if (withDonor) dto.donorName = findDonor(db, n.donorId)?.fullName ?? '—'
  return dto
}

// ---------- notification & alert service ----------
/**
 * Sends one notification (inserts it into the donor's inbox) and records its delivery status.
 * If sending fails, the status is FAILED and the caller continues with the next donor (UC-11 alt. flow 2).
 */
export function sendNotification(db, { donorId, type, bankId, request = null, appointment = null }) {
  const slot = appointment ? findSlot(db, appointment.slotId) : null
  const center = findCenter(db, request ? request.centerId : slot?.centerId)
  const donor = findDonor(db, donorId)
  const row = {
    notificationId: nextId(db, 'notification'),
    donorId,
    bankId: bankId ?? center?.bankId ?? null,
    type,
    message: '',
    data: {
      bloodType: request ? request.requiredBloodType : donor?.bloodType,
      centerAr: center?.nameAr,
      centerEn: center?.nameEn,
      date: slot?.date ?? null,
      time: slot?.startTime ?? null,
      requestId: request?.requestId ?? null,
    },
    sentAt: new Date().toISOString(),
    deliveryStatus: DELIVERY_STATUS.DELIVERED,
    requestId: request?.requestId ?? null,
    appointmentId: appointment?.appointmentId ?? null,
    isRead: false,
  }
  try {
    if (!donor) throw new Error('donor not found')
    db.notifications.push(row)
  } catch {
    row.deliveryStatus = DELIVERY_STATUS.FAILED
    db.notifications.push(row)
  }
  return row
}

/**
 * Scheduler (UC-18 / FR-27): sends a REMINDER for every scheduled appointment that starts
 * within the next 24 hours and has not been reminded yet. In Supabase this runs with pg_cron.
 */
export function runDueReminders(db, now = new Date()) {
  let sent = 0
  const limit = now.getTime() + REMINDER_HOURS_BEFORE * 3600 * 1000
  for (const a of db.appointments) {
    if (a.status !== APPOINTMENT_STATUS.SCHEDULED || a.reminderSentAt) continue
    const slot = findSlot(db, a.slotId)
    const start = slotDateTime(slot.date, slot.startTime).getTime()
    if (start > now.getTime() && start <= limit) {
      sendNotification(db, { donorId: a.donorId, type: NOTIFICATION_TYPE.REMINDER, appointment: a })
      a.reminderSentAt = now.toISOString()
      sent++
    }
  }
  return sent
}

/** Runs the reminder scheduler and saves only when something was sent (avoids refresh loops). */
export function remindIfDue() {
  const db = load()
  const sent = runDueReminders(db)
  if (sent > 0) save()
  return sent
}
