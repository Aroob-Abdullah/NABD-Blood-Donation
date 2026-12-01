/**
 * Demo data used in mock mode (VITE_USE_MOCK=true).
 * The same records are inserted by the seed section of supabase/nabd_database.sql,
 * so the app looks the same before and after connecting the real database.
 *
 * Dates are relative to "today" so the demo never goes out of date.
 *
 * Demo accounts:
 *   Staff  staff@nabd.sa        / Staff@123   (Central Blood Bank - Riyadh)
 *   Staff  staff.jeddah@nabd.sa / Staff@123   (Regional Blood Bank - Jeddah)
 *   Staff  staff.east@nabd.sa   / Staff@123   (Eastern Province Blood Bank)
 *   Donor  donor@nabd.sa        / Donor@123   (A+, Riyadh)
 */
import { addDays, toISODate } from '../utils/format'

export const DEMO_PASSWORDS = { staff: 'Staff@123', donor: 'Donor@123' }

export const BLOOD_BANKS = [
  { bankId: 1, nameAr: 'بنك الدم المركزي - الرياض', nameEn: 'Central Blood Bank - Riyadh' },
  { bankId: 2, nameAr: 'بنك الدم الإقليمي - جدة', nameEn: 'Regional Blood Bank - Jeddah' },
  { bankId: 3, nameAr: 'بنك الدم - المنطقة الشرقية', nameEn: 'Eastern Province Blood Bank' },
]

export const DONATION_CENTERS = [
  {
    centerId: 1, bankId: 1, region: 'RIYADH',
    nameAr: 'مركز التبرع بالدم - العليا', nameEn: 'Blood Donation Center - Olaya',
    addressAr: 'طريق الملك فهد، حي العليا', addressEn: 'King Fahd Rd, Al Olaya',
    cityAr: 'الرياض', cityEn: 'Riyadh',
    workingHours: '08:00 - 20:00', contactInfo: '011 000 0101',
    latitude: 24.6963, longitude: 46.6852,
  },
  {
    centerId: 2, bankId: 1, region: 'RIYADH',
    nameAr: 'مركز التبرع بالدم - الملز', nameEn: 'Blood Donation Center - Al Malaz',
    addressAr: 'شارع الستين، حي الملز', addressEn: 'Al Sitteen St, Al Malaz',
    cityAr: 'الرياض', cityEn: 'Riyadh',
    workingHours: '08:00 - 22:00', contactInfo: '011 000 0102',
    latitude: 24.6648, longitude: 46.7317,
  },
  {
    centerId: 3, bankId: 2, region: 'MAKKAH',
    nameAr: 'مركز التبرع بالدم - الروضة', nameEn: 'Blood Donation Center - Al Rawdah',
    addressAr: 'شارع الأمير سلطان، حي الروضة', addressEn: 'Prince Sultan St, Al Rawdah',
    cityAr: 'جدة', cityEn: 'Jeddah',
    workingHours: '09:00 - 21:00', contactInfo: '012 000 0201',
    latitude: 21.5655, longitude: 39.1531,
  },
  {
    centerId: 4, bankId: 2, region: 'MAKKAH',
    nameAr: 'مركز التبرع بالدم - العزيزية', nameEn: 'Blood Donation Center - Al Aziziyah',
    addressAr: 'الطريق الدائري الثالث، حي العزيزية', addressEn: 'Third Ring Rd, Al Aziziyah',
    cityAr: 'مكة المكرمة', cityEn: 'Makkah',
    workingHours: '08:00 - 16:00', contactInfo: '012 000 0202',
    latitude: 21.4036, longitude: 39.8590,
  },
  {
    centerId: 5, bankId: 3, region: 'EASTERN',
    nameAr: 'مركز التبرع بالدم - الدمام', nameEn: 'Blood Donation Center - Dammam',
    addressAr: 'طريق الملك سعود، حي الفيصلية', addressEn: 'King Saud Rd, Al Faisaliyah',
    cityAr: 'الدمام', cityEn: 'Dammam',
    workingHours: '08:00 - 20:00', contactInfo: '013 000 0301',
    latitude: 26.4207, longitude: 50.0888,
  },
  {
    centerId: 6, bankId: 3, region: 'EASTERN',
    nameAr: 'مركز التبرع بالدم - الخبر', nameEn: 'Blood Donation Center - Al Khobar',
    addressAr: 'طريق الأمير تركي، حي الكورنيش', addressEn: 'Prince Turki Rd, Corniche',
    cityAr: 'الخبر', cityEn: 'Al Khobar',
    workingHours: '09:00 - 21:00', contactInfo: '013 000 0302',
    latitude: 26.2950, longitude: 50.2180,
  },
]

const STAFF = [
  { id: 'u-staff-1', email: 'staff@nabd.sa', fullName: 'محمد العتيبي', bankId: 1 },
  { id: 'u-staff-2', email: 'staff.jeddah@nabd.sa', fullName: 'أمل الغامدي', bankId: 2 },
  { id: 'u-staff-3', email: 'staff.east@nabd.sa', fullName: 'سعد الدوسري', bankId: 3 },
]

const DONORS = [
  { id: 'u-donor-1', email: 'donor@nabd.sa', fullName: 'ريم العتيبي', phoneNumber: '0551112233', bloodType: 'A+', region: 'RIYADH' },
  { id: 'u-donor-2', email: 'faisal@example.com', fullName: 'فيصل القحطاني', phoneNumber: '0552223344', bloodType: 'O+', region: 'RIYADH' },
  { id: 'u-donor-3', email: 'lama@example.com', fullName: 'لمى الدوسري', phoneNumber: '0553334455', bloodType: 'A+', region: 'RIYADH' },
  { id: 'u-donor-4', email: 'mohammed@example.com', fullName: 'محمد الشهري', phoneNumber: '0554445566', bloodType: 'B+', region: 'RIYADH' },
  { id: 'u-donor-5', email: 'khalid@example.com', fullName: 'خالد الزهراني', phoneNumber: '0555556677', bloodType: 'A+', region: 'MAKKAH' },
  { id: 'u-donor-6', email: 'hind@example.com', fullName: 'هند الشمري', phoneNumber: '0556667788', bloodType: 'A-', region: 'EASTERN' },
  { id: 'u-donor-7', email: 'abdullah@example.com', fullName: 'عبدالله الحربي', phoneNumber: '0557778899', bloodType: 'O-', region: 'MADINAH' },
]

const STOCK = {
  1: { 'A+': 32, 'A-': 14, 'B+': 21, 'B-': 6, 'AB+': 9, 'AB-': 3, 'O+': 48, 'O-': 8 },
  2: { 'A+': 18, 'A-': 11, 'B+': 25, 'B-': 12, 'AB+': 7, 'AB-': 4, 'O+': 40, 'O-': 5 },
  3: { 'A+': 27, 'A-': 9, 'B+': 15, 'B-': 10, 'AB+': 12, 'AB-': 2, 'O+': 36, 'O-': 11 },
}

// Daily time slots per center: [start, end, maxDonors]
const DAILY_SLOTS = [
  ['09:00', '10:00', 4],
  ['10:00', '11:00', 4],
  ['16:00', '17:00', 3],
  ['17:00', '18:00', 3],
]

const minutesAgo = (now, m) => new Date(now.getTime() - m * 60000).toISOString()
const daysAgo = (now, d) => new Date(now.getTime() - d * 86400000).toISOString()

export function buildSeed(now = new Date()) {
  const today = toISODate(now)
  const db = {
    version: 1,
    users: [],
    donors: [],
    staff: [],
    bloodBanks: BLOOD_BANKS.map((b) => ({ ...b })),
    centers: DONATION_CENTERS.map((c) => ({ ...c })),
    stock: [],
    slots: [],
    requests: [],
    appointments: [],
    records: [],
    notifications: [],
    seq: { slot: 1, request: 1048, appointment: 1, record: 1, notification: 1 },
  }

  for (const s of STAFF) {
    db.users.push({ id: s.id, email: s.email, password: DEMO_PASSWORDS.staff, role: 'BLOOD_BANK_STAFF', createdAt: daysAgo(now, 200) })
    db.staff.push({ userId: s.id, fullName: s.fullName, bankId: s.bankId })
  }
  for (const d of DONORS) {
    db.users.push({ id: d.id, email: d.email, password: DEMO_PASSWORDS.donor, role: 'DONOR', createdAt: daysAgo(now, 300) })
    db.donors.push({ userId: d.id, fullName: d.fullName, phoneNumber: d.phoneNumber, bloodType: d.bloodType, region: d.region })
  }

  for (const [bankId, types] of Object.entries(STOCK)) {
    for (const [bloodType, units] of Object.entries(types)) {
      db.stock.push({ bankId: Number(bankId), bloodType, availableUnits: units, lastUpdated: daysAgo(now, 1) })
    }
  }

  // Upcoming slots: today + next 13 days, no Fridays
  const slotIndex = {}
  for (const c of db.centers) {
    for (let d = 0; d < 14; d++) {
      const date = addDays(today, d)
      const weekday = new Date(`${date}T12:00:00`).getDay()
      if (weekday === 5) continue
      for (const [startTime, endTime, maxDonors] of DAILY_SLOTS) {
        const slot = { slotId: db.seq.slot++, centerId: c.centerId, date, startTime, endTime, maxDonors, currentBookings: 0 }
        db.slots.push(slot)
        slotIndex[`${c.centerId}|${date}|${startTime}`] = slot
      }
    }
  }
  const nextWorkingDay = (offset) => {
    let date = addDays(today, offset)
    while (new Date(`${date}T12:00:00`).getDay() === 5) date = addDays(date, 1)
    return date
  }
  const slotAt = (centerId, date, time) => slotIndex[`${centerId}|${date}|${time}`]
  const pastSlot = (centerId, date, startTime, endTime) => {
    const slot = { slotId: db.seq.slot++, centerId, date, startTime, endTime, maxDonors: 4, currentBookings: 0 }
    db.slots.push(slot)
    return slot
  }

  const book = (donorId, slot, status, { requestId = null, bookedDaysAgo = 1 } = {}) => {
    const appt = {
      appointmentId: db.seq.appointment++,
      donorId,
      slotId: slot.slotId,
      requestId,
      bookingDate: daysAgo(now, bookedDaysAgo),
      status,
      statusUpdatedAt: status === 'SCHEDULED' ? null : daysAgo(now, 0),
      reminderSentAt: null,
    }
    if (status !== 'CANCELLED') slot.currentBookings += 1
    db.appointments.push(appt)
    if (status === 'COMPLETED') {
      const donor = db.donors.find((x) => x.userId === donorId)
      db.records.push({
        donationId: db.seq.record++,
        donorId,
        appointmentId: appt.appointmentId,
        centerId: slot.centerId,
        donationDate: slot.date,
        bloodType: donor.bloodType,
      })
    }
    return appt
  }

  // ---- Donation requests ----
  const req = (requestId, centerId, bloodType, quantity, urgency, status, minutes, createdBy) => {
    const r = {
      requestId, centerId, createdBy,
      requiredBloodType: bloodType, quantity, urgencyLevel: urgency, status,
      createdAt: minutesAgo(now, minutes), updatedAt: minutesAgo(now, minutes),
      closedAt: status === 'CLOSED' ? minutesAgo(now, minutes - 600) : null,
    }
    db.requests.push(r)
    return r
  }
  req(1038, 2, 'AB-', 1, 'URGENT', 'CLOSED', 60 * 24 * 9, 'u-staff-1')
  req(1042, 1, 'A+', 4, 'URGENT', 'ACTIVE', 12, 'u-staff-1')
  req(1043, 2, 'O-', 2, 'MEDIUM', 'ACTIVE', 60 * 5, 'u-staff-1')
  req(1044, 1, 'B+', 3, 'NORMAL', 'ACTIVE', 60 * 26, 'u-staff-1')
  req(1045, 3, 'A+', 5, 'MEDIUM', 'ACTIVE', 60 * 8, 'u-staff-2')
  req(1046, 4, 'O+', 6, 'URGENT', 'ACTIVE', 60 * 3, 'u-staff-2')
  req(1047, 5, 'A-', 2, 'NORMAL', 'ACTIVE', 60 * 30, 'u-staff-3')

  // ---- Appointments ----
  const d1 = nextWorkingDay(1)
  const d2 = nextWorkingDay(2)
  const d5 = nextWorkingDay(5)

  // Today at bank 1 (staff dashboard / appointments page)
  const t1 = book('u-donor-2', slotAt(1, today, '09:00') ?? pastSlot(1, today, '09:00', '10:00'), 'SCHEDULED')
  const t2 = book('u-donor-3', slotAt(1, today, '10:00') ?? pastSlot(1, today, '10:00', '11:00'), 'SCHEDULED', { requestId: 1042 })
  const t3 = book('u-donor-4', slotAt(2, today, '16:00') ?? pastSlot(2, today, '16:00', '17:00'), 'SCHEDULED', { requestId: 1044 })

  // A full slot tomorrow (shown greyed out when booking)
  const full = slotAt(1, d1, '10:00')
  if (full) {
    full.maxDonors = 2
    book('u-donor-2', full, 'SCHEDULED')
    book('u-donor-4', full, 'SCHEDULED')
  }

  // Demo donor (donor@nabd.sa): one upcoming + one cancelled
  const upcoming = book('u-donor-1', slotAt(1, d2, '10:00'), 'SCHEDULED', { requestId: 1042, bookedDaysAgo: 0 })
  const cancelled = book('u-donor-1', slotAt(2, d5, '16:00'), 'CANCELLED', { bookedDaysAgo: 2 })

  // History
  const h1 = book('u-donor-1', pastSlot(1, addDays(today, -96), '09:00', '10:00'), 'COMPLETED', { bookedDaysAgo: 100 })
  book('u-donor-1', pastSlot(2, addDays(today, -210), '16:00', '17:00'), 'COMPLETED', { bookedDaysAgo: 215 })
  book('u-donor-2', pastSlot(1, addDays(today, -120), '10:00', '11:00'), 'COMPLETED', { bookedDaysAgo: 125 })
  book('u-donor-3', pastSlot(1, addDays(today, -40), '17:00', '18:00'), 'NO_SHOW', { bookedDaysAgo: 45 })
  book('u-donor-5', pastSlot(3, addDays(today, -30), '09:00', '10:00'), 'DEFERRED', { bookedDaysAgo: 33 })

  // ---- Notifications ----
  const centerOf = (centerId) => db.centers.find((c) => c.centerId === centerId)
  const slotOf = (appt) => db.slots.find((s) => s.slotId === appt.slotId)
  const notify = (donorId, type, sentAt, { request, appt, status = 'DELIVERED', isRead = false, bankId }) => {
    const slot = appt ? slotOf(appt) : null
    const center = centerOf(request ? request.centerId : slot.centerId)
    const donor = db.donors.find((x) => x.userId === donorId)
    db.notifications.push({
      notificationId: db.seq.notification++,
      donorId,
      bankId: bankId ?? center.bankId,
      type,
      message: '',
      data: {
        bloodType: request ? request.requiredBloodType : donor.bloodType,
        centerAr: center.nameAr,
        centerEn: center.nameEn,
        date: slot?.date ?? null,
        time: slot?.startTime ?? null,
        requestId: request?.requestId ?? null,
      },
      sentAt,
      deliveryStatus: status,
      requestId: request?.requestId ?? null,
      appointmentId: appt?.appointmentId ?? null,
      isRead,
    })
  }
  const r = (id) => db.requests.find((x) => x.requestId === id)

  notify('u-donor-1', 'REMINDER', daysAgo(now, 97), { appt: h1, isRead: true })
  notify('u-donor-1', 'CANCELLATION', minutesAgo(now, 180), { appt: cancelled, isRead: true })
  notify('u-donor-1', 'CONFIRMATION', minutesAgo(now, 30), { appt: upcoming })
  notify('u-donor-1', 'MATCHING', minutesAgo(now, 12), { request: r(1042) })
  notify('u-donor-3', 'MATCHING', minutesAgo(now, 12), { request: r(1042), status: 'FAILED' })
  notify('u-donor-4', 'MATCHING', minutesAgo(now, 60 * 26), { request: r(1044), isRead: true })
  notify('u-donor-5', 'MATCHING', minutesAgo(now, 60 * 8), { request: r(1045) })
  notify('u-donor-6', 'MATCHING', minutesAgo(now, 60 * 30), { request: r(1047), status: 'FAILED' })
  notify('u-donor-2', 'CONFIRMATION', daysAgo(now, 1), { appt: t1, isRead: true })
  notify('u-donor-3', 'CONFIRMATION', daysAgo(now, 1), { appt: t2, isRead: true })
  notify('u-donor-4', 'CONFIRMATION', daysAgo(now, 1), { appt: t3, isRead: true })

  return db
}
