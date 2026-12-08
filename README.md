# MediSlot — Clinic Appointment Booking System (Set B)

**Course:** ITUE301: Advanced Web Development Frameworks  
**Repository:** `itue301-exam-24dcs135-C`  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) + JWT + bcrypt + node-cache + Node.js `EventEmitter`

---

## Project Folder Structure

```text
itue301-exam-24dcs135-C/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   ├── db.js
│   │   └── cache.js
│   ├── controllers/
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   └── routes/
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── BookAppointmentPage.jsx
            ├── DoctorPanel.jsx
            ├── LoginPage.jsx
            └── MyAppointmentsPage.jsx
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Ensure MongoDB Server is running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas connection string).
2. Create `backend/.env` using `.env.example` as reference:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=replace_with_a_strong_secret_key
   ```
3. Seed sample doctors (including 1 unavailable doctor) and the doctor login account (`doctor@medislot.com` / `Doctor@123`):
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   *(Alternatively, register a user via `POST /api/v1/auth/register` and update `role: "doctor"` directly in MongoDB Compass or `mongosh`.)*

### 2. Backend Run Steps
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API runs at `http://localhost:5000/api/v1`.

### 3. Frontend Run Steps
1. Create `frontend/.env` using `.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. To create a production build:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`) before and after loading `DoctorPanel` with `React.lazy` + `Suspense`:

| Build Mode | Main JS Bundle | Gzip Size | Separate `DoctorPanel` Chunk |
|---|---|---|---|
| **Before** (eager import of `DoctorPanel`) | `dist/assets/index-mmm3DSut.js` (`258.88 kB`) | `87.00 kB` | None (bundled into main JS) |
| **After** (`React.lazy` + `Suspense`) | `dist/assets/index--mTwQ0Bd.js` (`261.60 kB`) | `87.92 kB` | `dist/assets/DoctorPanel-DLzLIur4.js` (`1.42 kB`, `0.45 kB` gzip) |

*Note:* Adding code splitting introduces Vite's dynamic-import preload helper (~0.9 kB) into the entry bundle, while extracting `DoctorPanel` into its own chunk (`DoctorPanel-DLzLIur4.js`) that downloads only when `/doctor` is opened.

---

## Task 3: Richardson Maturity Model Level

**Level 2 (Resources + HTTP Verbs + Status Codes).**  
MediSlot exposes distinct noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`), maps operations to proper HTTP verbs (`GET`, `POST`, `PATCH`), and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 5(b): `GET /api/v1/doctors` Cache Response-Time Measurements

Measured across 3 `X-Cache: MISS` requests (fresh DB query after cache start/invalidation) and 3 `X-Cache: HIT` requests (served from `node-cache`, 60s TTL):

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | `15.92 ms` | `5.39 ms` |
| 2 | `5.22 ms` | `2.88 ms` |
| 3 | `3.81 ms` | `1.49 ms` |
| **Average** | **`8.32 ms`** | **`3.25 ms`** |

**Interpretation:** Cache HITs (`3.25 ms` average) are over 2.5× faster than cache MISSes (`8.32 ms` average) because `node-cache` returns the serialized doctor list directly from process memory without executing a MongoDB query round-trip.

---

## Task 5(d): Multi-Instance Scaling Analysis

Running 3 Express instances behind a load balancer breaks three stateful in-process assumptions: `node-cache` invalidation on one instance leaves stale doctor availability on the other two, the in-process `EventEmitter` ties the 2-second reminder job to the request's Node process with no durability or cross-instance distribution, and concurrent bookings for the same doctor/slot hitting different instances can both pass `findOne()` before either writes (race condition). To make the API tier truly **stateless**, replace `node-cache` with a shared **Redis** cache, replace `EventEmitter` with a durable message queue (**BullMQ/Redis** or **RabbitMQ**), and enforce slot uniqueness in MongoDB using a partial unique compound index on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status !== 'cancelled'` (or atomic transactions).
