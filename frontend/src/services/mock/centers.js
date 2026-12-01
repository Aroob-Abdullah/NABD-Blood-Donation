import { AppError, ERROR_CODES } from '../../utils/errors'
import { delay, load } from './db'
import { centerDTO, findCenter, requireStaff } from './helpers'

const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()

export const centerService = {
  /** UC-06 Search Donation Centers by name or city (FR-10, FR-11, FR-12) */
  async searchCenters(query = '') {
    await delay()
    const db = load()
    const q = norm(query)
    return db.centers
      .filter((c) => !q || [c.nameAr, c.nameEn, c.cityAr, c.cityEn].some((v) => norm(v).includes(q)))
      .map((c) => centerDTO(db, c))
  },

  async getCenter(centerId) {
    await delay()
    const db = load()
    const c = findCenter(db, centerId)
    if (!c) throw new AppError(ERROR_CODES.NOT_FOUND)
    return centerDTO(db, c)
  },

  /** Centers managed by the logged-in staff member's blood bank */
  async listMyBankCenters() {
    await delay()
    const staff = requireStaff()
    const db = load()
    return db.centers.filter((c) => c.bankId === staff.bankId).map((c) => centerDTO(db, c))
  },
}
