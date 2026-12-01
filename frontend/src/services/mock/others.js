import { AppError, ERROR_CODES, assertValid } from '../../utils/errors'
import { APPOINTMENT_STATUS, BLOOD_TYPES, DELIVERY_STATUS, LOW_STOCK_THRESHOLD, REQUEST_STATUS, STOCK_OPERATION } from '../../utils/constants'
import { validateStockUpdate } from '../../utils/validators'
import { toISODate, todayISO } from '../../utils/format'
import { delay, load, mutate, onDataChange } from './db'
import { findCenter, findSlot, notificationDTO, recordDTO, requireDonor, requireStaff, remindIfDue } from './helpers'

export const historyService = {
  /** UC-08 View donation history (FR-17) */
  async listMyDonations() {
    await delay()
    const user = requireDonor()
    const db = load()
    return db.records
      .filter((r) => r.donorId === user.id)
      .sort((a, b) => (a.donationDate < b.donationDate ? 1 : -1))
      .map((r) => recordDTO(db, r))
  },
}

export const stockService = {
  /** UC-09 View blood stock (FR-18) */
  async listStock() {
    await delay()
    const staff = requireStaff()
    const db = load()
    return BLOOD_TYPES.map((bt) => {
      const row = db.stock.find((s) => s.bankId === staff.bankId && s.bloodType === bt)
      return { bloodType: bt, availableUnits: row?.availableUnits ?? 0, lastUpdated: row?.lastUpdated ?? null }
    })
  },

  /** UC-10 Update blood stock levels (FR-19) */
  async updateStock(input) {
    await delay()
    const staff = requireStaff()
    const data = { ...input, units: Number(input.units) }
    assertValid(validateStockUpdate(data))
    return mutate((db) => {
      let row = db.stock.find((s) => s.bankId === staff.bankId && s.bloodType === data.bloodType)
      if (!row) {
        row = { bankId: staff.bankId, bloodType: data.bloodType, availableUnits: 0, lastUpdated: null }
        db.stock.push(row)
      }
      if (data.operation === STOCK_OPERATION.REDUCE && data.units > row.availableUnits) {
        throw new AppError(ERROR_CODES.INSUFFICIENT_STOCK)
      }
      row.availableUnits += data.operation === STOCK_OPERATION.ADD ? data.units : -data.units
      row.lastUpdated = new Date().toISOString()
      return { bloodType: row.bloodType, availableUnits: row.availableUnits, lastUpdated: row.lastUpdated }
    })
  },
}

export const notificationService = {
  async listMine() {
    await delay()
    const user = requireDonor()
    remindIfDue()
    const db = load()
    return db.notifications
      .filter((n) => n.donorId === user.id && n.deliveryStatus === DELIVERY_STATUS.DELIVERED)
      .sort((a, b) => (a.sentAt < b.sentAt ? 1 : -1))
      .map((n) => notificationDTO(db, n))
  },

  async unreadCount() {
    const user = requireDonor()
    const db = load()
    return db.notifications.filter((n) => n.donorId === user.id && !n.isRead && n.deliveryStatus === DELIVERY_STATUS.DELIVERED).length
  },

  async markAllRead() {
    const user = requireDonor()
    mutate((db) => {
      db.notifications.forEach((n) => {
        if (n.donorId === user.id) n.isRead = true
      })
    })
  },

  /** UC-17 / FR-26: notifications sent for this bank and their delivery status */
  async listBankNotifications() {
    await delay()
    const staff = requireStaff()
    const db = load()
    return db.notifications
      .filter((n) => n.bankId === staff.bankId)
      .sort((a, b) => (a.sentAt < b.sentAt ? 1 : -1))
      .map((n) => notificationDTO(db, n, { withDonor: true }))
  },

  /** Scheduler (UC-18). Returns how many reminders were sent. */
  async processReminders() {
    return remindIfDue()
  },

  /** Called whenever data changes (this tab or another tab). Returns an unsubscribe function. */
  subscribe(callback) {
    const off = onDataChange(callback)
    const timer = setInterval(callback, 30000)
    return () => {
      off()
      clearInterval(timer)
    }
  },
}

export const dashboardService = {
  /** Staff dashboard cards */
  async staffStats() {
    await delay()
    const staff = requireStaff()
    const db = load()
    const today = todayISO()
    const stock = db.stock.filter((s) => s.bankId === staff.bankId)
    const bankCenter = (centerId) => findCenter(db, centerId)?.bankId === staff.bankId
    const todays = db.appointments.filter((a) => {
      const s = findSlot(db, a.slotId)
      return s.date === today && bankCenter(s.centerId) && a.status !== APPOINTMENT_STATUS.CANCELLED
    })
    const notesToday = db.notifications.filter((n) => n.bankId === staff.bankId && toISODate(new Date(n.sentAt)) === today)
    return {
      totalUnits: stock.reduce((sum, s) => sum + s.availableUnits, 0),
      lowStockTypes: stock.filter((s) => s.availableUnits < LOW_STOCK_THRESHOLD).length,
      activeRequests: db.requests.filter((r) => r.status === REQUEST_STATUS.ACTIVE && bankCenter(r.centerId)).length,
      todayAppointments: todays.length,
      todayPending: todays.filter((a) => a.status === APPOINTMENT_STATUS.SCHEDULED).length,
      notificationsToday: notesToday.length,
      failedToday: notesToday.filter((n) => n.deliveryStatus === DELIVERY_STATUS.FAILED).length,
    }
  },
}
