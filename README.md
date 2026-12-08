# MediSlot — Clinic Appointment Booking System

Full-stack MERN web platform for clinic appointment booking, status tracking, in-memory doctor caching, and asynchronous background reminders.

## Project Structure

- `/frontend` — React + Vite client application
- `/backend` — Node.js + Express + MongoDB REST API (added in Tasks 3–5)

## How to Run

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Backend
```bash
cd backend
cp .env.example .env
# Update MONGO_URI with your MongoDB Atlas connection string
npm install
npm run dev
```

---

## Task 3: Richardson Maturity Model

Our REST API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.
It exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) using semantic HTTP methods (`GET`, `POST`, `PATCH`) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links in responses.

---

## Task 2: Lazy Loading Bundle Size Evidence

`DoctorPanel` is loaded on demand with `React.lazy` and `Suspense` so patients never download doctor-only UI code on initial page load.

| Build Variant | Main JS Bundle | Gzipped | Separate DoctorPanel Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `277.97 kB` (`index-D9cr0wEP.js`) | `87.75 kB` | None (bundled inside main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `278.09 kB` (`index-De3t5viq.js`) | `87.93 kB` | `1.26 kB` (`DoctorPanel-kZRTgWJJ.js`, gzip `0.60 kB`) |

> Note: Vite's small async chunk-loader runtime (~1.3 kB) is added to the entry bundle when code-splitting is first introduced, while `DoctorPanel` (`1.26 kB`) is extracted into its own separate chunk that downloads only when `/doctor` is opened.
