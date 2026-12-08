# MediSlot — Clinic Appointment Booking System

Full-stack MERN web platform for clinic appointment booking, status tracking, in-memory doctor caching, and asynchronous background reminders.

## Project Structure

- `/frontend` — React + Vite client application
- `/backend` — Node.js + Express + MongoDB REST API

## How to Run

### Backend
```bash
cd backend
cp .env.example .env
# Update MONGO_URI with your MongoDB Atlas connection string
npm install
npm run seed   # Seeds 4 doctors (1 unavailable) + 4 doctor login accounts
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Task 2: Lazy Loading Bundle Size Evidence

`DoctorPanel` is loaded on demand with `React.lazy` and `Suspense` so patients never download doctor-only UI code on initial page load.

| Build Variant | Main JS Bundle | Gzipped | Separate DoctorPanel Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `277.97 kB` (`index-D9cr0wEP.js`) | `87.75 kB` | None (bundled inside main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `278.09 kB` (`index-De3t5viq.js`) | `87.93 kB` | `1.26 kB` (`DoctorPanel-kZRTgWJJ.js`, gzip `0.60 kB`) |

> Note: Vite's small async chunk-loader runtime (~1.3 kB) is added to the entry bundle when code-splitting is first introduced, while `DoctorPanel` (`1.26 kB`) is extracted into its own separate chunk that downloads only when `/doctor` is opened.

---

## Task 3: Richardson Maturity Model

Our REST API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.
It exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) using semantic HTTP methods (`GET`, `POST`, `PATCH`) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links in responses.

---

## Task 5: Caching Response-Time Evidence (`GET /api/v1/doctors`)

Measured against MongoDB Atlas with a 60-second `node-cache` TTL (`X-Cache: MISS` vs `X-Cache: HIT`):

| Request # | Cache MISS (MongoDB) | Cache HIT (`node-cache`) |
| --- | --- | --- |
| 1 | `187.80 ms` | `8.78 ms` |
| 2 | `187.24 ms` | `4.33 ms` |
| 3 | `104.27 ms` | `4.67 ms` |
| **Average** | **`159.77 ms`** | **`5.93 ms`** |

Serving `GET /api/v1/doctors` from in-memory `node-cache` eliminates the MongoDB Atlas network round-trip and query execution, cutting average response time from `159.77 ms` down to `5.93 ms` (~27x faster).

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks all three in-process mechanisms because each instance has isolated memory and independent execution: `node-cache` becomes inconsistent across instances (invalidating on Instance 1 leaves stale doctor availability on Instances 2 and 3), the in-process `EventEmitter` only notifies listeners inside the originating instance and loses pending reminders if that instance crashes, and the `findOne` + `create` slot-clash check suffers from a race condition where two concurrent requests on different instances both pass the check and double-book the same slot. To preserve **stateless service design** (no shared state stored in local Node process memory), replace `node-cache` with a shared external **Redis** cache, replace the local `EventEmitter` with a durable message broker/queue such as **BullMQ (Redis) or RabbitMQ**, and enforce slot uniqueness atomically in MongoDB using a **unique partial compound index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'`) or a database transaction.
