# NABD | نبض — Blood Donation Platform

> *Where every drop finds its pulse.*
> CSC 343 – Systems Analysis & Design · King Saud University · Group 1

NABD is a web platform that connects blood donors with blood banks.
Donors see the blood requests that match their blood type, find donation centers on a map, book appointments and track their donation history.
Blood bank staff manage blood stock, publish blood requests (matching donors are notified automatically), manage available time slots and record appointment outcomes.

The whole interface is available in **Arabic (RTL)** and **English**.

---

## Features

**Donor**
- Create an account, sign in, reset a forgotten password
- Home with blood requests, matching requests, appointments, donation centers and donation history
- Blood requests with urgency levels, plus a dedicated list of requests that match the donor's blood type
- Donation centers: search, list and map views, directions
- Book an appointment (center → date → time), view upcoming appointments, cancel
- Notifications: matching requests, booking confirmations, cancellations, 24-hour reminders
- Profile: view and edit personal information, change language

**Blood bank staff**
- Dashboard with blood stock, active requests, today's appointments and notifications
- Blood stock per blood type, add / reduce units
- Create, edit and close blood requests (matching donors in the center's region are notified)
- Donor appointments per day and appointment status updates (completed / deferred / not done)
- Manage available time slots (add, edit, delete)
- Notification delivery status

## Tech stack

| Layer | Technology |
|---|---|
| Presentation | React 19 + Vite, Tailwind CSS 4, React Router, Leaflet (OpenStreetMap) |
| Application | `frontend/src/services` — one API with two implementations: **mock** (in the browser) and **Supabase** |
| Data | Supabase (PostgreSQL, Auth, Row Level Security, Realtime, pg_cron) |

## Project structure

```
NABD/
├── supabase/
│   ├── nabd_database.sql      # the whole database in one script (tables, RLS, functions, demo data)
│   └── README.md              # tables, functions and how to add staff accounts
├── frontend/
│   ├── .env.example           # copy to .env (mock mode or Supabase keys)
│   └── src/
│       ├── app/               # routes + role guards
│       ├── pages/             # auth/, donor/, staff/ screens
│       ├── components/        # ui/, layout/, donor/, staff/
│       ├── services/          # the only place that talks to data (mock/ and supabase/)
│       ├── i18n/              # Arabic and English texts
│       ├── mocks/seed.js      # demo data used in mock mode
│       ├── utils/             # validators, constants, error codes, formatting
│       └── tests/             # automated tests (Vitest)
└── package.json               # shortcuts: npm run setup / dev / test / build
```

## Getting started

Requirements: [Node.js](https://nodejs.org) 20 or newer.

```bash
npm run setup        # install the frontend packages (first time only)
npm run dev          # start the app at http://localhost:5173
npm test             # run the automated tests
```

> On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd` instead (for example `npm.cmd run dev`).

Without a `.env` file the app runs in **mock mode**: demo data is stored in the browser, no database needed.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Blood bank staff (Riyadh) | `staff@nabd.sa` | `Staff@123` |
| Blood bank staff (Jeddah) | `staff.jeddah@nabd.sa` | `Staff@123` |
| Blood bank staff (Eastern) | `staff.east@nabd.sa` | `Staff@123` |
| Donor (A+, Riyadh) | `donor@nabd.sa` | `Donor@123` |

Tip: open the staff portal in one tab and the donor app in another, then create an **A+** request at the Olaya center — the donor receives the notification.

## Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste the whole `supabase/nabd_database.sql` file and press **Run**.
   You should see `NABD demo accounts created`. If you see a `pg_cron not available` notice, enable `pg_cron` from **Database → Extensions** and run the script again.
3. **Authentication → Sign In / Providers → Email**: turn off **Confirm email** while testing.
4. **Authentication → URL Configuration**: set **Site URL** to `http://localhost:5173` and add `http://localhost:5173/reset-password` to **Redirect URLs**.
5. **Project Settings → API**: copy the **Project URL** and the **anon public key** (Publishable key).
6. Copy `frontend/.env.example` to `frontend/.env` and fill it in:

   ```env
   VITE_USE_MOCK=false
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

7. Restart `npm run dev` and sign in with a demo account.

`.env` is ignored by git. Never put the `service_role` key in the frontend.

## Business rules

The important rules run inside the database as PostgreSQL functions, so they cannot be bypassed from the browser:

- A full or past time slot cannot be booked, and a donor cannot book two appointments on the same day
- New requests notify donors with the **same blood type** in the **same region** as the donation center, and every notification's delivery status is logged
- Closed requests cannot be edited
- Only **completed** appointments are added to the donor's donation history
- Blood stock never goes below zero
- A time slot with bookings cannot be deleted, and its capacity cannot drop below its bookings
- Reminders are sent 24 hours before each appointment (pg_cron)

Access control uses **Row Level Security**: donors see only their own data and staff see only their own blood bank's data.

## Team

Dalia Alsuwailem · Aroob Alosaili · Raneem Alsunaydi · Rana AlOtaibi · Jodie Alboush · Sarah Allwaimi
