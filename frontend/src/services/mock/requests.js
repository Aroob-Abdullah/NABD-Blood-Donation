import { AppError, ERROR_CODES, assertValid } from '../../utils/errors'
import { REQUEST_STATUS, NOTIFICATION_TYPE, DELIVERY_STATUS, ROLES } from '../../utils/constants'
import { validateDonationRequest } from '../../utils/validators'
import { delay, load, mutate } from './db'
import { findCenter, requestDTO, requireDonor, requireStaff, requireUser, sendNotification } from './helpers'

const byNewest = (a, b) => (a.createdAt < b.createdAt ? 1 : -1)
const URGENCY_ORDER = { URGENT: 0, MEDIUM: 1, NORMAL: 2 }
const byUrgencyThenNewest = (a, b) => URGENCY_ORDER[a.urgencyLevel] - URGENCY_ORDER[b.urgencyLevel] || byNewest(a, b)

/** Donor & Request Matching Engine (FR-25): same blood type AND same region as the center. */
export function findMatchingDonors(db, bloodType, centerId) {
  const center = findCenter(db, centerId)
  if (!center) return []
  return db.donors.filter((d) => d.bloodType === bloodType && d.region === center.region)
}

function staffRequest(db, staff, requestId) {
  const r = db.requests.find((x) => x.requestId === Number(requestId))
  if (!r) throw new AppError(ERROR_CODES.NOT_FOUND)
  if (findCenter(db, r.centerId)?.bankId !== staff.bankId) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
  return r
}

function staffCenter(db, staff, centerId) {
  const c = findCenter(db, centerId)
  if (!c) throw new AppError(ERROR_CODES.VALIDATION, { fields: { centerId: 'errors.invalidValue' } })
  if (c.bankId !== staff.bankId) throw new AppError(ERROR_CODES.NOT_AUTHORIZED)
  return c
}

export const requestService = {
  /** FR-06: all current (active) requests */
  async listActiveRequests() {
    await delay()
    requireDonor()
    const db = load()
    return db.requests
      .filter((r) => r.status === REQUEST_STATUS.ACTIVE)
      .sort(byUrgencyThenNewest)
      .map((r) => requestDTO(db, r))
  },

  /** UC-05 / FR-07: active requests whose blood type is exactly the donor's */
  async listMatchingRequests() {
    await delay()
    const user = requireDonor()
    const db = load()
    const donor = db.donors.find((d) => d.userId === user.id)
    return db.requests
      .filter((r) => r.status === REQUEST_STATUS.ACTIVE && r.requiredBloodType === donor.bloodType)
      .sort(byUrgencyThenNewest)
      .map((r) => requestDTO(db, r))
  },

  /** FR-09 (donor) / UC-13 details (staff) */
  async getRequest(requestId) {
    await delay()
    const user = requireUser()
    const db = load()
    if (user.role === ROLES.STAFF) {
      const staff = requireStaff()
      return requestDTO(db, staffRequest(db, staff, requestId))
    }
    const r = db.requests.find((x) => x.requestId === Number(requestId))
    if (!r) throw new AppError(ERROR_CODES.NOT_FOUND)
    return requestDTO(db, r)
  },

  /** UC-12 / FR-22 */
  async listBankRequests(status = REQUEST_STATUS.ACTIVE) {
    await delay()
    const staff = requireStaff()
    const db = load()
    return db.requests
      .filter((r) => r.status === status && findCenter(db, r.centerId)?.bankId === staff.bankId)
      .sort(byNewest)
      .map((r) => requestDTO(db, r))
  },

  /** UC-16 preview: how many donors would be notified */
  async countMatchingDonors(bloodType, centerId) {
    const staff = requireStaff()
    const db = load()
    staffCenter(db, staff, centerId)
    return findMatchingDonors(db, bloodType, centerId).length
  },

  /** UC-11 Create Blood Donation Request (FR-20) + UC-16 matching (FR-25) + UC-17 notifications (FR-26) */
  async createRequest(input) {
    await delay()
    const staff = requireStaff()
    const data = { ...input, quantity: Number(input.quantity), centerId: Number(input.centerId) || '' }
    assertValid(validateDonationRequest(data))
    return mutate((db) => {
      const center = staffCenter(db, staff, data.centerId)
      const now = new Date().toISOString()
      const request = {
        requestId: db.seq.request++,
        centerId: center.centerId,
        createdBy: staff.userId,
        requiredBloodType: data.requiredBloodType,
        quantity: data.quantity,
        urgencyLevel: data.urgencyLevel,
        status: REQUEST_STATUS.ACTIVE,
        createdAt: now,
        updatedAt: now,
        closedAt: null,
      }
      db.requests.push(request)

      const matches = findMatchingDonors(db, request.requiredBloodType, center.centerId)
      let delivered = 0
      let failed = 0
      for (const donor of matches) {
        const n = sendNotification(db, { donorId: donor.userId, type: NOTIFICATION_TYPE.MATCHING, request, bankId: staff.bankId })
        if (n.deliveryStatus === DELIVERY_STATUS.DELIVERED) delivered++
        else failed++
      }
      return { request: requestDTO(db, request), matchedDonors: matches.length, delivered, failed }
    })
  },

  /** UC-13 Update request (FR-21) */
  async updateRequest(requestId, input) {
    await delay()
    const staff = requireStaff()
    const data = { ...input, quantity: Number(input.quantity), centerId: Number(input.centerId) || '' }
    assertValid(validateDonationRequest(data))
    return mutate((db) => {
      const r = staffRequest(db, staff, requestId)
      if (r.status === REQUEST_STATUS.CLOSED) throw new AppError(ERROR_CODES.REQUEST_CLOSED)
      staffCenter(db, staff, data.centerId)
      Object.assign(r, {
        requiredBloodType: data.requiredBloodType,
        quantity: data.quantity,
        urgencyLevel: data.urgencyLevel,
        centerId: data.centerId,
        updatedAt: new Date().toISOString(),
      })
      return requestDTO(db, r)
    })
  },

  /** UC-13 Close request (FR-21) */
  async closeRequest(requestId) {
    await delay()
    const staff = requireStaff()
    return mutate((db) => {
      const r = staffRequest(db, staff, requestId)
      if (r.status === REQUEST_STATUS.CLOSED) throw new AppError(ERROR_CODES.REQUEST_CLOSED)
      r.status = REQUEST_STATUS.CLOSED
      r.closedAt = r.updatedAt = new Date().toISOString()
      return requestDTO(db, r)
    })
  },

  /** Delivery summary of the MATCHING notifications sent for a request */
  async getRequestNotificationStats(requestId) {
    const staff = requireStaff()
    const db = load()
    staffRequest(db, staff, requestId)
    const list = db.notifications.filter((n) => n.requestId === Number(requestId) && n.type === NOTIFICATION_TYPE.MATCHING)
    return {
      delivered: list.filter((n) => n.deliveryStatus === DELIVERY_STATUS.DELIVERED).length,
      failed: list.filter((n) => n.deliveryStatus === DELIVERY_STATUS.FAILED).length,
    }
  },
}
