/**
 * Checks that database rows from Supabase are converted to the same shapes the mock services return,
 * and that the shared validators follow FR-02.
 */
import { describe, expect, it } from 'vitest'
import { toAppointment, toNotification, toRequest, toSlot, toUser } from '../services/supabase/mappers'
import { validateRegistration, validateSlot, normalizePhone } from '../utils/validators'
import { toAppError } from '../utils/errors'

const centerRow = {
  center_id: 1, bank_id: 1, region: 'RIYADH', name_ar: 'مركز', name_en: 'Center', address_ar: 'عنوان', address_en: 'Address',
  city_ar: 'الرياض', city_en: 'Riyadh', working_hours: '08:00 - 20:00', contact_info: '011', latitude: 24.7, longitude: 46.7,
  bank: { name_ar: 'بنك', name_en: 'Bank' },
}

describe('Supabase row mappers', () => {
  it('maps a request with its center and bank', () => {
    const r = toRequest({ request_id: 1042, required_blood_type: 'A+', quantity: 4, urgency_level: 'URGENT', status: 'ACTIVE', created_at: 'x', center: centerRow })
    expect(r).toMatchObject({ requestId: 1042, requiredBloodType: 'A+', center: { centerId: 1, nameEn: 'Center', bankNameEn: 'Bank' } })
  })

  it('maps a slot and trims seconds from times', () => {
    expect(toSlot({ slot_id: 5, center_id: 1, slot_date: '2026-12-01', start_time: '09:00:00', end_time: '10:00:00', max_donors: 4, current_bookings: 4 })).toEqual({
      slotId: 5, centerId: 1, date: '2026-12-01', startTime: '09:00', endTime: '10:00', maxDonors: 4, currentBookings: 4, remaining: 0,
    })
  })

  it('maps a staff appointment with the donor (object or one-item array embed)', () => {
    const row = {
      appointment_id: 9, status: 'SCHEDULED', donor_id: 'u1',
      slot: [{ slot_id: 5, slot_date: '2026-12-01', start_time: '09:00:00', end_time: '10:00:00', center: centerRow }],
      donor: { full_name: 'Reem', phone_number: '0551112233', blood_type: 'A+' },
    }
    expect(toAppointment(row, { withDonor: true })).toMatchObject({ appointmentId: 9, bloodType: 'A+', donor: { fullName: 'Reem' }, slot: { startTime: '09:00' } })
  })

  it('maps users for both roles', () => {
    expect(toUser({ user_id: 'u1', email: 'a@b.co', role: 'DONOR', donor: { full_name: 'Reem', blood_type: 'A+', region: 'RIYADH' } })).toMatchObject({ fullName: 'Reem', bloodType: 'A+' })
    expect(toUser({ user_id: 'u2', email: 's@b.co', role: 'BLOOD_BANK_STAFF', staff: { full_name: 'Mohammed', bank_id: 1, bank: { name_en: 'Bank' } } })).toMatchObject({ bankId: 1, bankNameEn: 'Bank' })
  })

  it('maps notifications with the donor name for staff', () => {
    expect(toNotification({ notification_id: 1, type: 'MATCHING', delivery_status: 'FAILED', donor: { full_name: 'Lama' } }, { withDonor: true })).toMatchObject({ donorName: 'Lama', deliveryStatus: 'FAILED' })
  })

  it('turns SQL exception messages into app error codes', () => {
    expect(toAppError({ message: 'SLOT_FULL' }).code).toBe('SLOT_FULL')
    expect(toAppError({ message: 'SLOT_HAS_BOOKINGS' }).code).toBe('SLOT_HAS_BOOKINGS')
    expect(toAppError({ message: 'Invalid login credentials' }).code).toBe('INVALID_CREDENTIALS')
    expect(toAppError({ message: 'permission denied for table donors' }).code).toBe('NOT_AUTHORIZED')
  })
})

describe('Validators (FR-02)', () => {
  it('accepts the TC-01 data', () => {
    expect(validateRegistration({ fullName: 'Sara Mohammed', phoneNumber: '0501234567', email: 'sara@gmail.com', password: 'Secure123', bloodType: 'A+', region: 'RIYADH' })).toEqual({})
  })
  it('flags invalid phone, email and weak password', () => {
    const e = validateRegistration({ fullName: 'Sa', phoneNumber: '12345', email: 'nope', password: 'abc', bloodType: 'X', region: '' })
    expect(e).toMatchObject({ fullName: 'errors.fullNameShort', phoneNumber: 'errors.invalidPhone', email: 'errors.invalidEmail', password: 'errors.passwordShort', bloodType: 'errors.invalidValue', region: 'errors.required' })
  })
  it('normalizes Arabic digits in phone numbers', () => {
    expect(normalizePhone('٠٥٠١٢٣٤٥٦٧')).toBe('0501234567')
  })
  it('rejects a slot that ends before it starts', () => {
    expect(validateSlot({ centerId: 1, date: '2030-01-01', startTime: '10:00', endTime: '09:00', maxDonors: 3 }, '2026-01-01').endTime).toBe('errors.endBeforeStart')
  })
})
