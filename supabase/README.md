# Supabase database

Everything is in **one file**: `nabd_database.sql`.

1. Supabase Dashboard → **SQL Editor** → **New query**
2. Paste the whole file → **Run**
3. You should see: `NABD demo accounts created: staff@nabd.sa / Staff@123 and donor@nabd.sa / Donor@123`

The script can be run again at any time. It recreates the tables and demo data, and keeps the
profiles of donors who registered from the app.

## Tables (from the SDD class diagram)

| Table | Class | Notes |
|---|---|---|
| `profiles` | User (abstract) | one row per Supabase Auth account, `role` = DONOR / BLOOD_BANK_STAFF |
| `donors` | Donor | full name, phone (05XXXXXXXX), blood type, region |
| `blood_bank_staff` | BloodBankStaff | works at one blood bank |
| `blood_banks` | BloodBank | |
| `donation_centers` | DonationCenter | name / address / city in Arabic and English, hours, contact, lat/lng, region |
| `blood_stock` | BloodStock | one row per bank × blood type, never below 0 |
| `appointment_slots` | AppointmentSlot | `current_bookings` can never exceed `max_donors` |
| `donation_requests` | DonationRequest | ACTIVE → CLOSED |
| `donation_appointments` | DonationAppointment | SCHEDULED → CANCELLED / COMPLETED / NO_SHOW / DEFERRED |
| `donation_records` | DonationRecord | created only for COMPLETED appointments |
| `notifications` | Notification | type, delivery status (DELIVERED / FAILED), read flag |

## Functions the app calls (`supabase.rpc(...)`)

`book_appointment`, `cancel_appointment`, `update_appointment_status`, `create_donation_request`,
`update_donation_request`, `close_donation_request`, `count_matching_donors`, `save_appointment_slot`,
`delete_appointment_slot`, `update_blood_stock`, `send_due_reminders`, `staff_dashboard_stats`.

## Adding a staff member (staff cannot self-register)

Option A — in the SQL editor:
```sql
select public.create_staff_account('new.staff@nabd.sa', 'StrongPass1', 'Full Name', 1);  -- 1 = bank_id
```
Option B — Dashboard → Authentication → Add user (auto confirm), then:
```sql
select public.promote_to_staff('new.staff@nabd.sa', 1, 'Full Name');
```

## Scheduler (24-hour reminders)

The script schedules `send_due_reminders()` every 10 minutes with **pg_cron**.
If you see the notice "pg_cron not available", enable it from Database → Extensions → `pg_cron`
and run the script again. The app also calls this function whenever a donor opens it.
