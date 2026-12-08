# SwiftParcel Courier Booking & Tracking System

Full-stack courier booking, hub management, and parcel tracking platform built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **React (Vite)**.

---

## Run Instructions

### 1. MongoDB Seed
Ensure MongoDB is running locally on `127.0.0.1:27017`, then seed the hub data:
```bash
cd backend && npm run seed
```

### 2. Backend
```bash
cd backend && npm install && cp .env.example .env && npm start
```
The API server listens on `http://localhost:5000`.

### 3. Frontend
```bash
cd frontend && npm install && cp .env.example .env && npm run dev
```
The React app runs on `http://localhost:5173`.

---

## Task 3: Richardson Maturity Model Analysis

**Level Achieved:** **Level 2 (HTTP Verbs & Status Codes)**

**Justification:**
- **Resource-oriented URIs:** Endpoints are modeled around nouns (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`, `/api/v1/parcels/:id/status`) rather than RPC-style action verbs in a single endpoint.
- **Standard HTTP Verbs:** Operations map to semantic HTTP methods — `GET` for reading hubs and customer parcels, `POST` for registering/logging in and booking parcels, and `PATCH` for partial state transitions (toggling hub operational status, cancelling a booked parcel, advancing parcel delivery status).
- **Meaningful HTTP Status Codes:** Responses consistently use standard status codes: `200` (OK), `201` (Created), `400` (Validation / Bad Transition), `401` (Missing/Invalid JWT), `403` (Role/Ownership Forbidden), `404` (Resource/Route Not Found), `409` (Duplicate Email/Key), and `500` (Internal Server Error).
- **Why not Level 3:** Responses return clean JSON payloads without hypermedia link controls (`_links` / HATEOAS) guiding subsequent client state transitions.

---

## Task 2: Lazy Loading Bundle-Size Comparison

`AgentPanel` was split out of the initial customer bundle using `React.lazy()` and `<Suspense>` so customers do not download agent-only code on initial page load.

| Build Variant | Main Bundle | Lazy Chunk |
| :--- | :--- | :--- |
| **Before `React.lazy`** | `271.95 kB` (`index-BgAdJ3L9.js`) | None (no separate chunk) |
| **After `React.lazy`** | `276.09 kB` (`index-CXt1t5dZ.js`) | `5.21 kB` (`AgentPanel-dULCA7xm.js`) |

---

## Task 5(b): `X-Cache` Response Time Benchmark (`GET /api/v1/hubs`)

Measured across 3 runs comparing an uncached database read (`X-Cache: MISS`) against an in-memory `node-cache` hit (`X-Cache: HIT`):

| Run | `X-Cache: MISS` | `X-Cache: HIT` |
| :--- | :--- | :--- |
| **Run 1** | `12.90 ms` | `10.45 ms` |
| **Run 2** | `10.64 ms` | `8.71 ms` |
| **Run 3** | `14.01 ms` | `10.87 ms` |
| **Average** | **`12.52 ms`** | **`10.01 ms`** |

**Interpretation:**
In-memory RAM cache hits (`X-Cache: HIT`) bypass MongoDB TCP round-trips, query execution, and BSON-to-JSON deserialization, reducing response latency by ~20% on average (`10.01 ms` vs `12.52 ms`) and offloading read pressure from the database.

---

## Task 5(d): Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 independent Node.js instances behind a load balancer introduces two architectural limitations with the current single-process primitives:

1. **Per-Process `node-cache` Stale Reads:**
   - Each Express instance maintains its own isolated in-memory `NodeCache` (`hubs:all`).
   - When an agent sends `PATCH /api/v1/hubs/:id` to Instance A, only Instance A executes `cache.del('hubs:all')`. Instances B and C continue serving stale hub availability from their local caches until their 60-second TTL expires, potentially allowing customers to book parcels at a non-operational hub.
   - **Recommendation:** Replace per-process `node-cache` with a centralized **Redis** cluster so cache reads, writes, and invalidations (`DEL hubs:all`) are shared atomically across all 3 instances.

2. **In-Process `EventEmitter` Notification Isolation & Durability:**
   - `parcelEvents` (`EventEmitter`) is scoped to a single Node.js process's memory. Listeners only fire on the instance that handled `POST /api/v1/parcels`, cannot distribute notification work across instances, and will lose in-flight 2-second notification tasks if that process restarts or crashes.
   - **Recommendation:** Replace the in-process `EventEmitter` with a durable message broker / job queue such as **BullMQ** (backed by Redis), **RabbitMQ**, or **Apache Kafka**, enabling persistent, retryable, and horizontally scalable background notification workers.
