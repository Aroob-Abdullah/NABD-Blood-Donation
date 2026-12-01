# Services contract

Pages import services **only** from `src/services/index.js`.
`mock/` and `supabase/` export the same functions with the same inputs and outputs, so switching
`VITE_USE_MOCK` in `.env` changes the data source without touching any page.

Every function is `async`. Errors are thrown as `AppError` with a `code` from `utils/errors.js`
(e.g. `SLOT_FULL`, `REQUEST_CLOSED`, `VALIDATION` with `details.fields`).
The SQL functions raise the same codes (`raise exception 'SLOT_FULL'`).

## Objects returned

```js
User         { id, email, role: 'DONOR'|'BLOOD_BANK_STAFF', fullName,
               phoneNumber, bloodType, region,            // donors
               bankId, bankNameAr, bankNameEn }           // staff
Center       { centerId, bankId, region, nameAr, nameEn, addressAr, addressEn, cityAr, cityEn,
               workingHours, contactInfo, latitude, longitude, bankNameAr, bankNameEn }
Request      { requestId, requiredBloodType, quantity, urgencyLevel, status, createdAt, updatedAt, closedAt, center: Center }
Slot         { slotId, centerId, date: 'YYYY-MM-DD', startTime: 'HH:MM', endTime, maxDonors, currentBookings, remaining, center? }
Appointment  { appointmentId, status, bookingDate, requestId, statusUpdatedAt,
               slot: { slotId, date, startTime, endTime }, center: Center, bloodType,
               donor?: { id, fullName, phoneNumber, bloodType } }   // donor only in staff lists
Record       { donationId, appointmentId, donationDate, bloodType, center: Center }
Notification { notificationId, type, message, data: { bloodType, centerAr, centerEn, date, time, requestId },
               sentAt, deliveryStatus, isRead, requestId, appointmentId, donorName? }
Stock        { bloodType, availableUnits, lastUpdated }
```

## Functions

| Service | Function | Who | FR / UC | Supabase |
|---|---|---|---|---|
| authService | `register({fullName, phoneNumber, email, password, bloodType, region})` → `{needsEmailConfirmation}` | guest | FR-01/02, UC-01 | `auth.signUp` + trigger `handle_new_user` |
| | `login(email, password, {staffOnly})` → `User` | guest | FR-03 | `auth.signInWithPassword` |
| | `logout()` | all | FR-04 | `auth.signOut` |
| | `getCurrentUser()` → `User \| null` | all | | `profiles` + `donors` / `blood_bank_staff` |
| | `onAuthChange(cb)` → `unsubscribe` | all | | `auth.onAuthStateChange` |
| profileService | `updateMyProfile({fullName, phoneNumber, email, region})` → `{user, emailChangePending}` | donor | FR-05 | `donors` update (+ `auth.updateUser` for email) |
| centerService | `searchCenters(query)` → `Center[]` | all | FR-10/11 | `donation_centers` |
| | `getCenter(id)` / `listMyBankCenters()` | all / staff | | |
| requestService | `listActiveRequests()` → `Request[]` | donor | FR-06 | `donation_requests` |
| | `listMatchingRequests()` → `Request[]` | donor | FR-07 | |
| | `getRequest(id)` → `Request` | both | FR-09 | |
| | `listBankRequests(status)` → `Request[]` | staff | FR-22 | RLS limits to the bank |
| | `countMatchingDonors(bloodType, centerId)` → `number` | staff | FR-25 | rpc `count_matching_donors` |
| | `createRequest({requiredBloodType, quantity, urgencyLevel, centerId})` → `{request, matchedDonors, delivered, failed}` | staff | FR-20/25/26 | rpc `create_donation_request` |
| | `updateRequest(id, sameFields)` / `closeRequest(id)` → `Request` | staff | FR-21 | rpc `update_donation_request` / `close_donation_request` |
| | `getRequestNotificationStats(id)` → `{delivered, failed}` | staff | FR-26 | `notifications` |
| appointmentService | `listAvailableSlots(centerId)` → `Slot[]` | donor | FR-13 | `appointment_slots` |
| | `bookAppointment({slotId, requestId})` → `Appointment` | donor | FR-13/14/27 | rpc `book_appointment` |
| | `listMyAppointments()` → `{upcoming, previous}` | donor | FR-15 | `donation_appointments` |
| | `cancelAppointment(id)` | donor | FR-16/27 | rpc `cancel_appointment` |
| | `listBankAppointments(date)` → `Appointment[]` (with donor) | staff | FR-23 | |
| | `updateAppointmentStatus(id, 'COMPLETED'\|'NO_SHOW'\|'DEFERRED')` → `Appointment` | staff | FR-24 | rpc `update_appointment_status` |
| slotService | `listBankSlots({fromDate})` → `Slot[]` (with center) | staff | FR-28 | |
| | `saveSlot({slotId?, centerId, date, startTime, endTime, maxDonors})` → `Slot` | staff | FR-28 | rpc `save_appointment_slot` |
| | `deleteSlot(id)` | staff | FR-28 | rpc `delete_appointment_slot` |
| historyService | `listMyDonations()` → `Record[]` | donor | FR-17 | `donation_records` |
| stockService | `listStock()` → `Stock[]` (8 blood types) | staff | FR-18 | `blood_stock` |
| | `updateStock({bloodType, operation: 'ADD'\|'REDUCE', units})` → `Stock` | staff | FR-19 | rpc `update_blood_stock` |
| notificationService | `listMine()`, `unreadCount()`, `markAllRead()` | donor | FR-26/27 | `notifications` |
| | `listBankNotifications()` → `Notification[]` (with donorName) | staff | FR-26 | |
| | `processReminders()` → `number` | all | FR-27 | rpc `send_due_reminders` |
| | `subscribe(cb)` → `unsubscribe` | donor | NFR-04 | Supabase Realtime |
| dashboardService | `staffStats()` → `{totalUnits, lowStockTypes, activeRequests, todayAppointments, todayPending, notificationsToday, failedToday}` | staff | | rpc `staff_dashboard_stats` |
