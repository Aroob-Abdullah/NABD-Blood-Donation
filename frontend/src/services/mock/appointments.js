import { AppError, ERROR_CODES, assertValid } from '../../utils/errors'
import { APPOINTMENT_STATUS, NOTIFICATION_TYPE, OUTCOME_STATUSES } from '../../utils/constants'
import { validateSlot } from '../../utils/validators'
import { slotDateTime, todayISO } from '../../utils/format'
import { delay, load, mutate, nextId } from './db'
import {
  appointmentDTO,
  findCenter,
  findSlot,
  isFutureSlot,
  requireDonor,
  requireStaff,
  sendNotification,
  slotDTO,
  runDueReminders,
} from './helpers'

const bySlotTime = (db) => (a, b) => {
  const sa = findSlot(db, a.slotId)
  const sb = findSlot(db, b.slotId)
  return `${sa.date}${sa.startTime}`.localeCompare(`${sb.date}${sb.startTime}`)
}

function staffSlot(db, staff, slotId) {
  const s = findSlot(db, slotId)
  if (!s) throw new AppError(ERROR_CODES.NOT_FOUND)
  if (findCenter(db, s.centerId)?.bankId !== staff.bankId) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
  return s
}

export const appointmentService = {
  /** UC-07 step 4: future time slots of a center (full ones are returned with remaining = 0) */
  async listAvailableSlots(centerId) {
    await delay()
    requireDonor()
    const db = load()
    const now = new Date()
    return db.slots
      .filter((s) => s.centerId === Number(centerId) && isFutureSlot(s, now))
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
      .map((s) => slotDTO(db, s))
  },

  /** UC-07 Book Donation Appointment (FR-13, FR-14) + confirmation notification (FR-27) */
  async bookAppointment({ slotId, requestId = null }) {
    await delay()
    const user = requireDonor()
    return mutate((db) => {
      const slot = findSlot(db, slotId)
      if (!slot) throw new AppError(ERROR_CODES.NOT_FOUND)
      if (!isFutureSlot(slot)) throw new AppError(ERROR_CODES.SLOT_IN_PAST)
      if (slot.currentBookings >= slot.maxDonors) throw new AppError(ERROR_CODES.SLOT_FULL)
      const sameDay = db.appointments.some(
        (a) => a.donorId === user.id && a.status === APPOINTMENT_STATUS.SCHEDULED && findSlot(db, a.slotId).date === slot.date,
      )
      if (sameDay) throw new AppError(ERROR_CODES.ALREADY_BOOKED)

      const linkedRequest = requestId ? db.requests.find((r) => r.requestId === Number(requestId)) : null
      const appt = {
        appointmentId: nextId(db, 'appointment'),
        donorId: user.id,
        slotId: slot.slotId,
        requestId: linkedRequest ? linkedRequest.requestId : null,
        bookingDate: new Date().toISOString(),
        status: APPOINTMENT_STATUS.SCHEDULED,
        statusUpdatedAt: null,
        reminderSentAt: null,
      }
      slot.currentBookings += 1
      db.appointments.push(appt)
      sendNotification(db, { donorId: user.id, type: NOTIFICATION_TYPE.CONFIRMATION, appointment: appt })
      runDueReminders(db)
      return appointmentDTO(db, appt)
    })
  },

  /** UC-07a View upcoming appointments (FR-15) */
  async listMyAppointments() {
    await delay()
    const user = requireDonor()
    const db = load()
    const now = new Date()
    const mine = db.appointments.filter((a) => a.donorId === user.id).sort(bySlotTime(db))
    const upcoming = mine.filter((a) => a.status === APPOINTMENT_STATUS.SCHEDULED && isFutureSlot(findSlot(db, a.slotId), now))
    const previous = mine.filter((a) => !upcoming.includes(a)).reverse()
    return {
      upcoming: upcoming.map((a) => appointmentDTO(db, a)),
      previous: previous.map((a) => appointmentDTO(db, a)),
    }
  },

  /** UC-07b Cancel appointment (FR-16) + cancellation notification (FR-27) */
  async cancelAppointment(appointmentId) {
    await delay()
    const user = requireDonor()
    mutate((db) => {
      const a = db.appointments.find((x) => x.appointmentId === Number(appointmentId))
      if (!a || a.donorId !== user.id) throw new AppError(ERROR_CODES.NOT_FOUND)
      const slot = findSlot(db, a.slotId)
      if (a.status !== APPOINTMENT_STATUS.SCHEDULED || !isFutureSlot(slot)) throw new AppError(ERROR_CODES.INVALID_STATUS_CHANGE)
      a.status = APPOINTMENT_STATUS.CANCELLED
      a.statusUpdatedAt = new Date().toISOString()
      slot.currentBookings = Math.max(0, slot.currentBookings - 1)
      sendNotification(db, { donorId: user.id, type: NOTIFICATION_TYPE.CANCELLATION, appointment: a })
    })
  },

  /** UC-14 View scheduled appointments of a day (FR-23) */
  async listBankAppointments(date) {
    await delay()
    const staff = requireStaff()
    const db = load()
    return db.appointments
      .filter((a) => {
        const s = findSlot(db, a.slotId)
        return s.date === date && findCenter(db, s.centerId)?.bankId === staff.bankId && a.status !== APPOINTMENT_STATUS.CANCELLED
      })
      .sort(bySlotTime(db))
      .map((a) => appointmentDTO(db, a, { withDonor: true }))
  },

  /** UC-15 Update appointment status (FR-24). Only COMPLETED adds a donation record. */
  async updateAppointmentStatus(appointmentId, status) {
    await delay()
    const staff = requireStaff()
    if (!OUTCOME_STATUSES.includes(status)) throw new AppError(ERROR_CODES.INVALID_STATUS_CHANGE)
    return mutate((db) => {
      const a = db.appointments.find((x) => x.appointmentId === Number(appointmentId))
      if (!a) throw new AppError(ERROR_CODES.NOT_FOUND)
      const slot = staffSlot(db, staff, a.slotId)
      if (a.status !== APPOINTMENT_STATUS.SCHEDULED) throw new AppError(ERROR_CODES.INVALID_STATUS_CHANGE)
      if (slot.date > todayISO()) throw new AppError(ERROR_CODES.APPOINTMENT_IN_FUTURE)
      a.status = status
      a.statusUpdatedAt = new Date().toISOString()
      if (status === APPOINTMENT_STATUS.COMPLETED) {
        const donor = db.donors.find((d) => d.userId === a.donorId)
        db.records.push({
          donationId: nextId(db, 'record'),
          donorId: a.donorId,
          appointmentId: a.appointmentId,
          centerId: slot.centerId,
          donationDate: slot.date,
          bloodType: donor?.bloodType,
        })
      }
      return appointmentDTO(db, a, { withDonor: true })
    })
  },
}

export const slotService = {
  /** UC-19 Manage appointment slots (FR-28): upcoming slots of the staff member's bank */
  async listBankSlots({ fromDate = todayISO() } = {}) {
    await delay()
    const staff = requireStaff()
    const db = load()
    return db.slots
      .filter((s) => s.date >= fromDate && findCenter(db, s.centerId)?.bankId === staff.bankId)
      .sort((a, b) => `${a.date}${a.startTime}${a.centerId}`.localeCompare(`${b.date}${b.startTime}${b.centerId}`))
      .map((s) => slotDTO(db, s, { withCenter: true }))
  },

  /** Create (no slotId) or edit (with slotId) a time slot */
  async saveSlot(input) {
    await delay()
    const staff = requireStaff()
    const data = { ...input, centerId: Number(input.centerId) || '', maxDonors: Number(input.maxDonors) }
    assertValid(validateSlot(data, todayISO()))
    if (slotDateTime(data.date, data.startTime) <= new Date()) throw new AppError(ERROR_CODES.SLOT_IN_PAST)
    return mutate((db) => {
      const center = findCenter(db, data.centerId)
      if (!center || center.bankId !== staff.bankId) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
      if (input.slotId) {
        const s = staffSlot(db, staff, input.slotId)
        if (data.maxDonors < s.currentBookings) throw new AppError(ERROR_CODES.CAPACITY_BELOW_BOOKINGS)
        if (s.currentBookings > 0 && (s.date !== data.date || s.startTime !== data.startTime || s.centerId !== data.centerId))
          throw new AppError(ERROR_CODES.SLOT_HAS_BOOKINGS)
        Object.assign(s, { centerId: data.centerId, date: data.date, startTime: data.startTime, endTime: data.endTime, maxDonors: data.maxDonors })
        return slotDTO(db, s, { withCenter: true })
      }
      const s = {
        slotId: nextId(db, 'slot'),
        centerId: data.centerId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        maxDonors: data.maxDonors,
        currentBookings: 0,
      }
      db.slots.push(s)
      return slotDTO(db, s, { withCenter: true })
    })
  },

  async deleteSlot(slotId) {
    await delay()
    const staff = requireStaff()
    mutate((db) => {
      const s = staffSlot(db, staff, slotId)
      if (s.currentBookings > 0) throw new AppError(ERROR_CODES.SLOT_HAS_BOOKINGS)
      if (db.appointments.some((a) => a.slotId === s.slotId)) throw new AppError(ERROR_CODES.SLOT_HAS_BOOKINGS)
      db.slots = db.slots.filter((x) => x.slotId !== s.slotId)
    })
  },
}
