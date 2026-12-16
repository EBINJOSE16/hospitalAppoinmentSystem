# HealthCare: Hospital Appointment System

A full-stack (MERN) web app for booking doctor appointments. Patients find a doctor, pick a free time
and book. Doctors manage their own schedule, leave and visits. Admins run the hospital from one panel.

**Stack:** MongoDB Atlas · Express 5 · React 19 (Vite) · Node.js · Redux Toolkit · React-Bootstrap

## Live demo

**[healthcare-hospital-kotd.onrender.com](https://healthcare-hospital-kotd.onrender.com)** · runs on Render's free plan, so the first visit after a quiet spell can take about a minute to wake up.

![Home page](docs/screenshots/home.jpg)

---

## Test logins

Log in on the **[live demo](#live-demo)**, or at **http://localhost:5173/login** when you run it yourself (see [Run it locally](#run-it-locally)).

| Role | Email | Password | What to check |
|---|---|---|---|
| **Super Admin** | admin@hospital.local | *private (owner only)* | Approves new admins and manages admins. Shown in the screenshots below. |
| **Admin** | priya.admin@hospital.local | `G4gsUAxxSQo6` | Admin Panel; making someone an admin sends a request to the Super Admin |
| **Doctor · Admin** | rahul.varma@hospital.local | `G4gsUAxxSQo6` | Both **My Schedule** and **Admin Panel** (Dr. Rahul Varma, Cardiology) |
| **Doctor · Admin** | vivek.iyer@hospital.local | `G4gsUAxxSQo6` | Both **My Schedule** and **Admin Panel** (Dr. Vivek Iyer, Pediatrics) |
| **Doctor** | arjun.menon@hospital.local | `G4gsUAxxSQo6` | My Schedule (Dr. Arjun Menon, General Medicine) |
| **Patient** | rohan@example.com | `G4gsUAxxSQo6` | Has an appointment with Dr. Rahul Varma |
| **Patient** | aisha@example.com | `G4gsUAxxSQo6` | Has an appointment with Dr. Vivek Iyer |
| **Patient** | vishnu@example.com | `G4gsUAxxSQo6` | New patient, no bookings |
| **Patient** | neha@example.com | `G4gsUAxxSQo6` | New patient, no bookings |

> These are shared demo accounts with sample data, so anyone may have changed things before you. The Super Admin login is kept private.

### A quick tour

1. **Patient** (neha@example.com): book Dr. Vivek Iyer for tomorrow with a note, then reschedule it from **My Appointments**.
2. **Doctor** (rahul.varma@hospital.local): open **My Schedule**, press **Complete** on Rohan's visit and add notes and a prescription.
3. **Patient** (rohan@example.com): in **My Appointments**, open **Consultation** to read them, then **Rate doctor**.
4. **Admin** (priya.admin@hospital.local): try to make a patient an admin. It becomes a request in **Approvals**.
5. **Admin** (priya.admin@hospital.local): see the statuses in **Appointments**, the review in **Reviews**, and click any name to open their profile.

---

## Features

### Patients
- Browse doctors by department, see each doctor's profile, rating and reviews.
- Book in four steps: doctor → date → free time → optional note, with a confirmation popup.
- See the doctor's working days and leave before picking a date.
- **My Appointments:** reschedule, cancel (with a reason), read the consultation notes and prescription, rate the doctor (1–5 stars and a comment).

### Doctors
- **My Schedule:** today's and upcoming visits, past visits that need an update, and the history.
- Mark a visit **Complete** (with consultation notes and a prescription), **No-show**, or **Cancel** it.
- Set their own working days and hourly time slots.
- Mark **leave**. Patients who try to book that day are told the doctor is on leave.
- See their average rating and reviews.

### Admins
- **Admin Panel** with tabs for Users, Doctors, Admins, Approvals, Appointments and Reviews.
- Add users and doctors, change roles, make accounts active or inactive, delete records.
- Click any name to open a **profile popup**: account, doctor details, schedule and appointments.
- Move appointments to another date or time, see who cancelled and why, see doctors on leave.
- Remove reviews.
- **Doctor · Admin:** a senior doctor can get admin access and stay a doctor
  (pick **Admin** for a doctor and keep **"Keep as doctor too"** on).

### Super Admin
- Only the super admin can make someone an admin. Other admins send a request, and it waits in **Approvals**.
- Manages the other admins: edit their email or password, make them inactive, remove admin access.

### Built-in rules
- **No double booking:** a unique database index lets only one live appointment per doctor, date and time,
  even when two people book at the same moment.
- Appointment status: **Booked → Completed / No-show / Cancelled**.
- No booking in the past, on a doctor's day off or leave, or in a time slot that has already started.
- A doctor can't book themselves. Reviews are allowed once per completed visit.
- Login lasts 7 days (httpOnly cookie). An expired or deactivated account is sent back to the login page.

---

## Screenshots

| | |
|---|---|
| **Find a doctor**<br>![Doctors](docs/screenshots/doctors.jpg) | **Book an appointment**<br>![Booking](docs/screenshots/booking.jpg) |
| **My Appointments (patient)**<br>![My appointments](docs/screenshots/my-appointments.jpg) | **My Schedule (doctor)**<br>![Doctor schedule](docs/screenshots/doctor-schedule.jpg) |
| **Appointment times and leave (doctor)**<br>![Times and leave](docs/screenshots/doctor-times-leave.jpg) | **Admin Panel (super admin)**<br>![Admin panel](docs/screenshots/admin-panel.jpg) |
| **Profile popup (admin)**<br>![Profile](docs/screenshots/admin-profile.jpg) | |

---

## Run it locally

You need **Node.js 18+** and a **MongoDB** database (a free MongoDB Atlas cluster works).

### 1. Backend

```bash
cd backend
npm install
```

Copy `backend/config/config.env.example` to `backend/config/config.env` and fill it in:

- your MongoDB details (`MONGO_USER`, `MONGO_PASSWORD`, `MONGO_CLUSTER`, `MONGO_DB`, or one `DB_URI`)
- a long random `JWT_SECRET_KEY`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the super admin
- `SAMPLE_USER_PASSWORD` for the sample doctors and patients

To get the exact test logins above, use `admin@hospital.local` as `ADMIN_EMAIL`, and the passwords from the table.

Then add the data and start the server:

```bash
npm run seed           # creates the super admin
npm run seed:sample    # 14 doctors, 4 patients, 2 doctor logins, 1 admin, 2 appointments
npm run seed:photos    # doctor photos
npm run migrate        # appointment statuses, the double-booking index and ratings
npm run dev            # API on http://localhost:5000
```

In a new seed, Dr. Rahul Varma and Dr. Vivek Iyer are plain doctors. To make one a **Doctor · Admin**, log in as the super admin,
open **Admin Panel → Doctors**, set their role to **Admin** and keep **"Keep as doctor too"** on.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev            # app on http://localhost:5173
```

---

## Deploy on Render (free)

One Render **Web Service** runs the API and serves the built React app, so the whole site is one link.

1. In MongoDB Atlas, open **Network Access** and allow `0.0.0.0/0` (Render's addresses change).
2. On [render.com](https://render.com), create a **Web Service** from this GitHub repository:
   - **Root directory:** leave empty
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
   - **Instance type:** Free
3. Add these **environment variables** (same values as your `config.env`):
   `NODE_ENV=production`, `JWT_SECRET_KEY`, `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_CLUSTER`, `MONGO_DB` (or one `DB_URI`),
   and optionally `SESSION_DAYS`.
4. Deploy. Render gives you a link like `https://your-app.onrender.com`.

Photos uploaded on the live site are lost when Render restarts the free service. The sample doctors use online photos, so they always show.

## Project structure

```
backend/
  config/        database connection, config.env (not in git)
  controllers/   users, doctors, appointments, reviews
  middlewares/   login check and role checks
  models/        User, Doctor, Appointment, Review, RoleRequest
  routes/        /api/user, /api/doctors, /api/appointments, /api/reviews
  seed/          sample data, photos, migration
  utils/         availability (working days, slots, leave)
frontend/src/
  admin/         Admin Panel and profile popup
  components/    header, doctor cards, schedule editor, stars, route guards
  pages/         booking, my appointments, doctor dashboard, doctor profile
  constants/     slots, statuses, roles
```

## Main API routes

| Method | Route | Who |
|---|---|---|
| POST | `/api/user/login`, `/api/user/register` | everyone |
| GET | `/api/doctors`, `/api/doctors/:id` | everyone |
| GET | `/api/appointments/booked-slots?doctorId=&date=` | everyone |
| POST | `/api/appointments` | logged in |
| PATCH | `/api/appointments/:id/reschedule` | the patient |
| PATCH | `/api/appointments/:id/status` | patient (cancel), doctor or admin |
| PUT | `/api/appointments/:id/consultation` | the appointment's doctor |
| GET/PUT | `/api/doctors/me/schedule`, POST/DELETE `/api/doctors/me/leaves` | doctor |
| POST/PUT/DELETE | `/api/reviews` | the patient (admins can delete) |
| GET | `/api/appointments`, `/api/user/alluser`, `/api/reviews` | admin |
| PUT | `/api/user/change-role/:userId` | admin (making admins needs the super admin) |
