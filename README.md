# MediSlot - Clinic Appointment Booking (ITUE301 Set B)

Rajvi Thacker | D25DCS157 | Batch C

MediSlot is a multi-speciality clinic booking platform. Patients book in-clinic or video visits (video costs 20% less), track each visit step by step and cancel if plans change. Doctors manage the day's queue and their availability. Admins see a clinic overview.

**Stack:** React (Vite) + React Router, Express.js, MongoDB + Mongoose, JWT, bcrypt (bcryptjs), node-cache, Node EventEmitter.

## Run steps

**1. Backend**
```
cd backend
npm install
copy .env.example .env      (Mac/Linux: cp .env.example .env)
npm run seed                (adds 6 doctors + demo logins)
npm start                   (http://localhost:5000)
```

**2. Frontend**
```
cd frontend
npm install
copy .env.example .env
npm run dev                 (http://localhost:5173)
```

**Demo logins** (password `password123`): `patient@medislot.com`, `doctor@medislot.com`, `admin@medislot.com`. New patients can register on the login page.

## Environment variables
| File | Variables |
|---|---|
| backend/.env | `MONGO_URI`, `JWT_SECRET`, `PORT` |
| frontend/.env | `VITE_API_URL` |

## API (all under `/api/v1`)
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | public | Register (role is always patient, password hashed with bcrypt) |
| POST | /auth/login | public | Login, returns JWT (`id`, `role`, expires in 1h) |
| GET | /doctors | public | List doctors with fees (cached 60 s, `X-Cache` header) |
| PATCH | /doctors/:id | doctor | Toggle `isAvailable`, clears the cache |
| POST | /appointments | patient | Book (400 invalid/unavailable, 409 slot clash, fee set by server) |
| GET | /appointments/my | patient | Own appointments, newest first, doctor populated |
| PATCH | /appointments/:id/cancel | owner | Cancel (only when booked, 403 for non-owner) |
| PATCH | /appointments/:id/status | doctor | Move to next status only (booked → checked-in → in-consultation → completed) |
| GET | /appointments/booked-slots | logged in | Extra: taken slots for a doctor and date (greyed out in UI) |
| GET | /appointments/queue | doctor, admin | Extra: all appointments for a date (doctor queue) |
| GET | /admin/stats | admin | Extra: clinic totals |

Status codes used: 200, 201, 400, 401, 403, 404, 409, 500. Errors are always `{ success: false, message }` with no stack trace.

## Richardson Maturity Model
**Level 2.** The API uses resource-based URLs (`/doctors`, `/appointments/:id`) and the correct HTTP verbs (GET, POST, PATCH) with meaningful status codes (201, 400, 401, 403, 404, 409).
It is not Level 3 because responses do not include hypermedia links (HATEOAS) to the next possible actions.

## Performance evidence

**Bundle size (npm run build)**
| Build | Main JS bundle | Separate chunks |
|---|---|---|
| Before lazy loading | 315.65 kB (97.94 kB gzip) | none |
| After lazy loading | 310.68 kB (97.57 kB gzip) | DoctorPanel 4.51 kB, AdminPanel 2.73 kB |

The DoctorPanel code is now downloaded only when a doctor opens `/doctor`.

**Cache timing: GET /api/v1/doctors (Postman)**
| Run | X-Cache: MISS (ms) | X-Cache: HIT (ms) |
|---|---|---|
| 1 | 14 | 2 |
| 2 | 12 | 1 |
| 3 | 16 | 2 |
| Average | 14.0 | 1.7 |

HIT responses are about eight times faster because the list comes from server memory and skips the MongoDB query.

## Background reminder (EventEmitter)
After an appointment is saved, the API sends 201 and then emits `appointment-booked`. `listeners/reminderListener.js` simulates a 2-second SMS and logs `[REMINDER] start` and `[REMINDER] done`. The requestLogger line for `POST /api/v1/appointments` prints before `[REMINDER] done`, which proves the response did not wait.

## Scaling analysis (3 instances behind a load balancer)
- **node-cache** lives inside one process, so each instance has its own copy. A PATCH on instance A clears only A's cache while B and C keep serving old data. Fix: a shared cache such as Redis.
- **EventEmitter** events stay in the instance that emitted them and are lost if that process crashes. Fix: a message queue (RabbitMQ, BullMQ on Redis) with separate workers.
- **Slot clash check** reads, then writes. Two instances can both see the slot as free and both save. Fix: a partial unique index on `{ doctorId, date, timeSlot }` for non-cancelled appointments, so MongoDB rejects the duplicate.
- The goal is stateless servers: shared state lives in the database, cache and queue, so any instance can serve any request.
