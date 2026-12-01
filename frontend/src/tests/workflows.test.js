/**
 * Integration scenarios from the NABD Testing Document (section 6, ITC-02 … ITC-05)
 * plus the main business rules of booking, stock and time slots.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  appointmentService,
  authService,
  historyService,
  notificationService,
  requestService,
  slotService,
  stockService,
} from '../services/mock'
import { setLatency, load } from '../services/mock/db'
import { ERROR_CODES } from '../utils/errors'
import { addDays, todayISO } from '../utils/format'

const codeOf = async (promise) => {
  try {
    await promise
    return null
  } catch (e) {
    return e.code
  }
}

const asStaff = () => authService.login('staff@nabd.sa', 'Staff@123')
const asDonor = () => authService.login('donor@nabd.sa', 'Donor@123')

/** A future slot with room, on a day the demo donor has no appointment yet */
async function freeSlot(centerId = 1) {
  const { upcoming } = await appointmentService.listMyAppointments()
  const busyDays = new Set(upcoming.map((a) => a.slot.date))
  const slots = await appointmentService.listAvailableSlots(centerId)
  return slots.find((s) => s.remaining > 0 && !busyDays.has(s.date) && s.date > todayISO())
}

beforeEach(async () => {
  setLatency(0)
  await authService.resetDemoData()
})

describe('ITC-02: blood request creation and donor notification (FR-20, FR-25, FR-26)', () => {
  it('saves the request as ACTIVE and notifies donors with the same blood type and region', async () => {
    await asStaff()
    const result = await requestService.createRequest({ requiredBloodType: 'A+', quantity: 3, urgencyLevel: 'URGENT', centerId: 1 })
    expect(result.request.status).toBe('ACTIVE')
    // demo data: two A+ donors live in Riyadh (donor@nabd.sa, lama@example.com); khalid (A+) lives in Makkah
    expect(result.matchedDonors).toBe(2)
    expect(result.delivered + result.failed).toBe(2)

    const db = load()
    const sentTo = db.notifications.filter((n) => n.requestId === result.request.requestId).map((n) => n.donorId)
    expect(sentTo.sort()).toEqual(['u-donor-1', 'u-donor-3'])
    expect(sentTo).not.toContain('u-donor-5')
  })

  it('rejects a request with missing fields (UC-11 alternative flow 1)', async () => {
    await asStaff()
    expect(await codeOf(requestService.createRequest({ requiredBloodType: '', quantity: '', urgencyLevel: 'URGENT', centerId: 1 }))).toBe(
      ERROR_CODES.VALIDATION,
    )
  })

  it('staff cannot create requests for another bank’s center', async () => {
    await asStaff()
    expect(await codeOf(requestService.createRequest({ requiredBloodType: 'A+', quantity: 1, urgencyLevel: 'NORMAL', centerId: 3 }))).toBe(
      ERROR_CODES.NOT_AUTHORIZED,
    )
  })

  it('closed requests cannot be updated (FR-21)', async () => {
    await asStaff()
    await requestService.closeRequest(1044)
    expect(await codeOf(requestService.updateRequest(1044, { requiredBloodType: 'B+', quantity: 2, urgencyLevel: 'NORMAL', centerId: 1 }))).toBe(
      ERROR_CODES.REQUEST_CLOSED,
    )
  })
})

describe('ITC-03: appointment booking (FR-13, FR-14)', () => {
  it('books a slot, increases its booking count and sends a confirmation', async () => {
    await asDonor()
    const slot = await freeSlot()
    const appt = await appointmentService.bookAppointment({ slotId: slot.slotId })
    expect(appt.status).toBe('SCHEDULED')
    const after = (await appointmentService.listAvailableSlots(1)).find((s) => s.slotId === slot.slotId)
    expect(after.currentBookings).toBe(slot.currentBookings + 1)
    const notes = await notificationService.listMine()
    expect(notes.some((n) => n.type === 'CONFIRMATION' && n.appointmentId === appt.appointmentId)).toBe(true)
  })

  it('does not allow booking a full slot', async () => {
    await asDonor()
    const full = (await appointmentService.listAvailableSlots(1)).find((s) => s.remaining === 0)
    expect(full).toBeTruthy()
    expect(await codeOf(appointmentService.bookAppointment({ slotId: full.slotId }))).toBe(ERROR_CODES.SLOT_FULL)
  })

  it('does not allow two appointments on the same day', async () => {
    await asDonor()
    const slot = await freeSlot()
    await appointmentService.bookAppointment({ slotId: slot.slotId })
    const other = (await appointmentService.listAvailableSlots(2)).find((s) => s.date === slot.date && s.remaining > 0)
    expect(await codeOf(appointmentService.bookAppointment({ slotId: other.slotId }))).toBe(ERROR_CODES.ALREADY_BOOKED)
  })

  it('cancelling frees the place and notifies the donor (FR-16, FR-27)', async () => {
    await asDonor()
    const slot = await freeSlot()
    const appt = await appointmentService.bookAppointment({ slotId: slot.slotId })
    await appointmentService.cancelAppointment(appt.appointmentId)
    const after = (await appointmentService.listAvailableSlots(1)).find((s) => s.slotId === slot.slotId)
    expect(after.currentBookings).toBe(slot.currentBookings)
    const notes = await notificationService.listMine()
    expect(notes.some((n) => n.type === 'CANCELLATION' && n.appointmentId === appt.appointmentId)).toBe(true)
  })
})

describe('ITC-04: appointment status and donation history (FR-24, FR-17)', () => {
  it('only COMPLETED adds a donation record', async () => {
    await asStaff()
    const today = await appointmentService.listBankAppointments(todayISO())
    const [a, b] = today.filter((x) => x.status === 'SCHEDULED')

    await appointmentService.updateAppointmentStatus(a.appointmentId, 'COMPLETED')
    await appointmentService.updateAppointmentStatus(b.appointmentId, 'NO_SHOW')

    const db = load()
    expect(db.records.some((r) => r.appointmentId === a.appointmentId)).toBe(true)
    expect(db.records.some((r) => r.appointmentId === b.appointmentId)).toBe(false)
    expect(await codeOf(appointmentService.updateAppointmentStatus(a.appointmentId, 'DEFERRED'))).toBe(ERROR_CODES.INVALID_STATUS_CHANGE)
  })

  it('the completed donation appears in the donor history', async () => {
    await asStaff()
    const [first] = (await appointmentService.listBankAppointments(todayISO())).filter((x) => x.status === 'SCHEDULED')
    await appointmentService.updateAppointmentStatus(first.appointmentId, 'COMPLETED')
    await authService.logout()
    await authService.login('faisal@example.com', 'Donor@123')
    const history = await historyService.listMyDonations()
    expect(history[0].donationDate).toBe(todayISO())
  })

  it('future appointments cannot get an outcome yet', async () => {
    await asStaff()
    const tomorrow = await appointmentService.listBankAppointments(addDays(todayISO(), 1))
    if (tomorrow.length) {
      expect(await codeOf(appointmentService.updateAppointmentStatus(tomorrow[0].appointmentId, 'COMPLETED'))).toBe(
        ERROR_CODES.APPOINTMENT_IN_FUTURE,
      )
    }
  })
})

describe('ITC-05: viewing matching blood requests (FR-07)', () => {
  it('returns only active requests with exactly the donor blood type (any region)', async () => {
    await asDonor()
    const list = await requestService.listMatchingRequests()
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((r) => r.requiredBloodType === 'A+' && r.status === 'ACTIVE')).toBe(true)
    // request #1045 (A+) is in Jeddah: still visible, region only applies to notifications
    expect(list.map((r) => r.requestId)).toContain(1045)
  })
})

describe('Blood stock and time slots (FR-18, FR-19, FR-28)', () => {
  it('adds and reduces units, and never goes below zero', async () => {
    await asStaff()
    const before = (await stockService.listStock()).find((s) => s.bloodType === 'O-').availableUnits
    await stockService.updateStock({ bloodType: 'O-', operation: 'ADD', units: 5 })
    const row = await stockService.updateStock({ bloodType: 'O-', operation: 'REDUCE', units: 2 })
    expect(row.availableUnits).toBe(before + 3)
    expect(await codeOf(stockService.updateStock({ bloodType: 'O-', operation: 'REDUCE', units: 999 }))).toBe(ERROR_CODES.INSUFFICIENT_STOCK)
  })

  it('creates a slot and refuses to delete a slot with bookings', async () => {
    await asStaff()
    const date = addDays(todayISO(), 20)
    const slot = await slotService.saveSlot({ centerId: 1, date, startTime: '12:00', endTime: '13:00', maxDonors: 5 })
    expect(slot).toMatchObject({ date, maxDonors: 5, remaining: 5 })
    await slotService.deleteSlot(slot.slotId)

    const booked = (await slotService.listBankSlots()).find((s) => s.currentBookings > 0 && s.date > todayISO())
    expect(await codeOf(slotService.deleteSlot(booked.slotId))).toBe(ERROR_CODES.SLOT_HAS_BOOKINGS)
  })

  it('donors cannot use staff functions (RBAC, NFR-07)', async () => {
    await asDonor()
    expect(await codeOf(stockService.listStock())).toBe(ERROR_CODES.NOT_AUTHORIZED)
  })
})
