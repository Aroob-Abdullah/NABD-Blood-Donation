/**
 * Supabase implementation of the application services.
 * Same function names, parameters and return shapes as services/mock/*.
 * Business rules run inside the database functions (supabase/nabd_database.sql, section 5),
 * and Row Level Security decides which rows each role can read (section 6).
 */
import { AppError, ERROR_CODES, assertValid } from '../../utils/errors'
import { BLOOD_TYPES, DELIVERY_STATUS, NOTIFICATION_TYPE, REQUEST_STATUS, APPOINTMENT_STATUS } from '../../utils/constants'
import { validateDonationRequest, validateSlot, validateStockUpdate } from '../../utils/validators'
import { slotDateTime, todayISO } from '../../utils/format'
import { db, unwrap, rpc, currentUserId } from './client'
import { authService } from './auth'
import {
  APPOINTMENT_SELECT,
  CENTER_SELECT,
  REQUEST_SELECT,
  toAppointment,
  toCenter,
  toNotification,
  toRecord,
  toRequest,
  toSlot,
} from './mappers'

const normalize = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()

const URGENCY_ORDER = { URGENT: 0, MEDIUM: 1, NORMAL: 2 }
const byUrgencyThenNewest = (a, b) => URGENCY_ORDER[a.urgencyLevel] - URGENCY_ORDER[b.urgencyLevel] || (a.createdAt < b.createdAt ? 1 : -1)

async function me() {
  const user = await authService.getCurrentUser()
  if (!user) throw new AppError(ERROR_CODES.NOT_AUTHENTICATED)
  return user
}

// ---------------------------------------------------------------- centers
export const centerService = {
  /** UC-06 (FR-10, FR-11): search by name or city */
  async searchCenters(query = '') {
    const rows = unwrap(await db().from('donation_centers').select(CENTER_SELECT).order('center_id'))
    const q = normalize(query)
    return rows
      .map(toCenter)
      .filter((c) => !q || [c.nameAr, c.nameEn, c.cityAr, c.cityEn].some((v) => normalize(v).includes(q)))
  },

  async getCenter(centerId) {
    const row = unwrap(await db().from('donation_centers').select(CENTER_SELECT).eq('center_id', centerId).maybeSingle())
    if (!row) throw new AppError(ERROR_CODES.NOT_FOUND)
    return toCenter(row)
  },

  async listMyBankCenters() {
    const user = await me()
    if (!user.bankId) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
    const rows = unwrap(await db().from('donation_centers').select(CENTER_SELECT).eq('bank_id', user.bankId).order('center_id'))
    return rows.map(toCenter)
  },
}

// ---------------------------------------------------------------- requests
export const requestService = {
  /** FR-06 */
  async listActiveRequests() {
    const rows = unwrap(await db().from('donation_requests').select(REQUEST_SELECT).eq('status', REQUEST_STATUS.ACTIVE))
    return rows.map(toRequest).sort(byUrgencyThenNewest)
  },

  /** FR-07: exact blood type match */
  async listMatchingRequests() {
    const user = await me()
    const rows = unwrap(
      await db()
        .from('donation_requests')
        .select(REQUEST_SELECT)
        .eq('status', REQUEST_STATUS.ACTIVE)
        .eq('required_blood_type', user.bloodType),
    )
    return rows.map(toRequest).sort(byUrgencyThenNewest)
  },

  /** FR-09 */
  async getRequest(requestId) {
    const row = unwrap(await db().from('donation_requests').select(REQUEST_SELECT).eq('request_id', requestId).maybeSingle())
    if (!row) throw new AppError(ERROR_CODES.NOT_FOUND)
    return toRequest(row)
  },

  /** FR-22 (RLS returns only the staff member's bank) */
  async listBankRequests(status = REQUEST_STATUS.ACTIVE) {
    const rows = unwrap(
      await db().from('donation_requests').select(REQUEST_SELECT).eq('status', status).order('created_at', { ascending: false }),
    )
    return rows.map(toRequest)
  },

  async countMatchingDonors(bloodType, centerId) {
    return rpc('count_matching_donors', { p_blood_type: bloodType, p_center_id: Number(centerId) })
  },

  /** FR-20 + FR-25 + FR-26 in one database transaction */
  async createRequest(input) {
    assertValid(validateDonationRequest(input))
    const res = await rpc('create_donation_request', {
      p_blood_type: input.requiredBloodType,
      p_quantity: Number(input.quantity),
      p_urgency: input.urgencyLevel,
      p_center_id: Number(input.centerId),
    })
    return {
      request: await requestService.getRequest(res.request_id),
      matchedDonors: res.matched,
      delivered: res.delivered,
      failed: res.failed,
    }
  },

  /** FR-21 */
  async updateRequest(requestId, input) {
    assertValid(validateDonationRequest(input))
    await rpc('update_donation_request', {
      p_request_id: Number(requestId),
      p_blood_type: input.requiredBloodType,
      p_quantity: Number(input.quantity),
      p_urgency: input.urgencyLevel,
      p_center_id: Number(input.centerId),
    })
    return requestService.getRequest(requestId)
  },

  async closeRequest(requestId) {
    await rpc('close_donation_request', { p_request_id: Number(requestId) })
    return requestService.getRequest(requestId)
  },

  async getRequestNotificationStats(requestId) {
    const rows = unwrap(
      await db().from('notifications').select('delivery_status').eq('request_id', requestId).eq('type', NOTIFICATION_TYPE.MATCHING),
    )
    return {
      delivered: rows.filter((r) => r.delivery_status === DELIVERY_STATUS.DELIVERED).length,
      failed: rows.filter((r) => r.delivery_status === DELIVERY_STATUS.FAILED).length,
    }
  },
}

// ---------------------------------------------------------------- appointments
async function getAppointment(appointmentId, opts) {
  const select = opts?.withDonor ? `${APPOINTMENT_SELECT}, donor_id, donor:donors(full_name, phone_number, blood_type)` : APPOINTMENT_SELECT
  const row = unwrap(await db().from('donation_appointments').select(select).eq('appointment_id', appointmentId).maybeSingle())
  if (!row) throw new AppError(ERROR_CODES.NOT_FOUND)
  return toAppointment(row, opts)
}

export const appointmentService = {
  /** UC-07 step 4: future slots of a center (full ones included, remaining = 0) */
  async listAvailableSlots(centerId) {
    const rows = unwrap(
      await db()
        .from('appointment_slots')
        .select('slot_id, center_id, slot_date, start_time, end_time, max_donors, current_bookings')
        .eq('center_id', centerId)
        .gte('slot_date', todayISO())
        .order('slot_date')
        .order('start_time'),
    )
    const now = new Date()
    return rows.map((r) => toSlot(r)).filter((s) => slotDateTime(s.date, s.startTime) > now)
  },

  /** FR-13, FR-14 (+ confirmation notification) */
  async bookAppointment({ slotId, requestId = null }) {
    const user = await me()
    const id = await rpc('book_appointment', { p_slot_id: Number(slotId), p_request_id: requestId ? Number(requestId) : null })
    return getAppointment(id, { bloodType: user.bloodType })
  },

  /** FR-15 */
  async listMyAppointments() {
    const user = await me()
    const rows = unwrap(await db().from('donation_appointments').select(APPOINTMENT_SELECT).eq('donor_id', user.id))
    const list = rows
      .map((r) => toAppointment(r, { bloodType: user.bloodType }))
      .sort((a, b) => `${a.slot.date}${a.slot.startTime}`.localeCompare(`${b.slot.date}${b.slot.startTime}`))
    const now = new Date()
    const upcoming = list.filter((a) => a.status === APPOINTMENT_STATUS.SCHEDULED && slotDateTime(a.slot.date, a.slot.startTime) > now)
    const previous = list.filter((a) => !upcoming.includes(a)).reverse()
    return { upcoming, previous }
  },

  /** FR-16 (+ cancellation notification) */
  async cancelAppointment(appointmentId) {
    await rpc('cancel_appointment', { p_appointment_id: Number(appointmentId) })
  },

  /** FR-23 */
  async listBankAppointments(date) {
    const rows = unwrap(
      await db()
        .from('donation_appointments')
        .select(
          `appointment_id, status, booking_date, request_id, status_updated_at, donor_id,
           slot:appointment_slots!inner(slot_id, slot_date, start_time, end_time, center:donation_centers(${CENTER_SELECT})),
           donor:donors(full_name, phone_number, blood_type)`,
        )
        .eq('slot.slot_date', date)
        .neq('status', APPOINTMENT_STATUS.CANCELLED),
    )
    return rows
      .map((r) => toAppointment(r, { withDonor: true }))
      .sort((a, b) => a.slot.startTime.localeCompare(b.slot.startTime))
  },

  /** FR-24: only COMPLETED adds a donation record (done in the database) */
  async updateAppointmentStatus(appointmentId, status) {
    await rpc('update_appointment_status', { p_appointment_id: Number(appointmentId), p_status: status })
    return getAppointment(appointmentId, { withDonor: true })
  },
}

// ---------------------------------------------------------------- slots
export const slotService = {
  /** FR-28 */
  async listBankSlots({ fromDate = todayISO() } = {}) {
    const user = await me()
    const rows = unwrap(
      await db()
        .from('appointment_slots')
        .select(`slot_id, center_id, slot_date, start_time, end_time, max_donors, current_bookings, center:donation_centers!inner(${CENTER_SELECT})`)
        .eq('center.bank_id', user.bankId)
        .gte('slot_date', fromDate)
        .order('slot_date')
        .order('start_time')
        .order('center_id'),
    )
    return rows.map((r) => toSlot(r, { withCenter: true }))
  },

  async saveSlot(input) {
    assertValid(validateSlot(input, todayISO()))
    const id = await rpc('save_appointment_slot', {
      p_slot_id: input.slotId ? Number(input.slotId) : null,
      p_center_id: Number(input.centerId),
      p_date: input.date,
      p_start: input.startTime,
      p_end: input.endTime,
      p_max: Number(input.maxDonors),
    })
    const row = unwrap(
      await db()
        .from('appointment_slots')
        .select(`slot_id, center_id, slot_date, start_time, end_time, max_donors, current_bookings, center:donation_centers(${CENTER_SELECT})`)
        .eq('slot_id', id)
        .single(),
    )
    return toSlot(row, { withCenter: true })
  },

  async deleteSlot(slotId) {
    await rpc('delete_appointment_slot', { p_slot_id: Number(slotId) })
  },
}

// ---------------------------------------------------------------- history
export const historyService = {
  /** FR-17 */
  async listMyDonations() {
    const userId = await currentUserId()
    const rows = unwrap(
      await db()
        .from('donation_records')
        .select(`donation_id, appointment_id, donation_date, blood_type, center:donation_centers(${CENTER_SELECT})`)
        .eq('donor_id', userId)
        .order('donation_date', { ascending: false }),
    )
    return rows.map(toRecord)
  },
}

// ---------------------------------------------------------------- stock
export const stockService = {
  /** FR-18 (RLS: the staff member's bank only) */
  async listStock() {
    const rows = unwrap(await db().from('blood_stock').select('blood_type, available_units, last_updated'))
    return BLOOD_TYPES.map((bt) => {
      const r = rows.find((x) => x.blood_type === bt)
      return { bloodType: bt, availableUnits: r?.available_units ?? 0, lastUpdated: r?.last_updated ?? null }
    })
  },

  /** FR-19 */
  async updateStock(input) {
    assertValid(validateStockUpdate(input))
    const row = await rpc('update_blood_stock', { p_blood_type: input.bloodType, p_operation: input.operation, p_units: Number(input.units) })
    return { bloodType: row.blood_type, availableUnits: row.available_units, lastUpdated: row.last_updated }
  },
}

// ---------------------------------------------------------------- notifications
export const notificationService = {
  async listMine() {
    const userId = await currentUserId()
    const rows = unwrap(
      await db()
        .from('notifications')
        .select('*')
        .eq('donor_id', userId)
        .eq('delivery_status', DELIVERY_STATUS.DELIVERED)
        .order('sent_at', { ascending: false })
        .limit(100),
    )
    return rows.map((r) => toNotification(r))
  },

  async unreadCount() {
    const userId = await currentUserId()
    const { count, error } = await db()
      .from('notifications')
      .select('notification_id', { count: 'exact', head: true })
      .eq('donor_id', userId)
      .eq('delivery_status', DELIVERY_STATUS.DELIVERED)
      .eq('is_read', false)
    if (error) throw error
    return count ?? 0
  },

  async markAllRead() {
    const userId = await currentUserId()
    unwrap(await db().from('notifications').update({ is_read: true }).eq('donor_id', userId).eq('is_read', false))
  },

  /** FR-26: delivery log for the staff member's bank */
  async listBankNotifications() {
    const user = await me()
    const rows = unwrap(
      await db()
        .from('notifications')
        .select('*, donor:donors(full_name)')
        .eq('bank_id', user.bankId)
        .order('sent_at', { ascending: false })
        .limit(300),
    )
    return rows.map((r) => toNotification(r, { withDonor: true }))
  },

  /** FR-27 scheduler fallback (pg_cron also runs it every 10 minutes) */
  async processReminders() {
    return rpc('send_due_reminders')
  },

  /** NFR-04: Supabase Realtime pushes new notifications to the open app; polling every 30 s as a fallback */
  subscribe(callback) {
    let channel = null
    let stopped = false
    currentUserId()
      .then((uid) => {
        if (stopped) return
        channel = db()
          .channel(`notifications-${uid}-${Math.random().toString(36).slice(2, 8)}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `donor_id=eq.${uid}` }, () => callback())
          .subscribe()
      })
      .catch(() => {})
    const timer = setInterval(callback, 30000)
    return () => {
      stopped = true
      clearInterval(timer)
      if (channel) db().removeChannel(channel)
    }
  },
}

// ---------------------------------------------------------------- dashboard
export const dashboardService = {
  async staffStats() {
    return rpc('staff_dashboard_stats')
  },
}
