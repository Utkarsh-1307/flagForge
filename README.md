# Flag Forge — Multi-Tenant Feature Flag Management System

A production-quality feature flag management platform supporting multiple organizations, built as a technical assessment submission.

---

## Architecture Decisions

### Backend

**Layered Architecture (Controller → Service → Model)**
Each layer has a single responsibility. Controllers handle HTTP concerns (parse request, call service, send response). Services contain all business logic. Models own the schema and DB interactions. This makes each unit independently testable and swappable.

**Super Admin outside the database**
The Super Admin is not persisted to MongoDB. Credentials are loaded from `.env` and compared at login time. This eliminates a whole class of privilege-escalation bugs (e.g., a compromised admin account cannot be modified via the API) and keeps the auth surface minimal.

**Organization ID from JWT, never from the request body**
All feature flag CRUD endpoints extract `organizationId` from `req.user` (populated by the JWT middleware). This prevents an Org Admin from creating or reading flags belonging to a different organization — even if they fabricate the body.

**Public `/feature-check` endpoint**
The end-user feature check does not require authentication by design. Feature flag lookups are read-only and contain no sensitive data — only a boolean. Adding auth here would require distributing credentials to every client that needs to check a flag, which defeats the purpose.

**Centralized Zod validation middleware**
A single `validate(schema)` factory wraps every route that accepts a body. Validation errors are normalized to `{ field, message }` objects before reaching the controller. This keeps controllers clean and ensures consistent error shapes across the API.

**Compound index on FeatureFlag `{ featureKey, organizationId }`**
Enforces uniqueness at the database level (not just application level) and makes the `/feature-check` lookup O(log n). A duplicate key error (code 11000) is caught by the error handler and returns a 409.

### Frontend

**Three separate Vite apps**
Each role has its own application with its own port, dependency set, and deployment target. This is the correct approach for multi-tenant systems — you never want Super Admin UI bundled with End User UI.

**Axios instance with interceptors**
Each app has a single configured axios instance. The request interceptor attaches the JWT automatically. The response interceptor handles 401s globally (clears storage, redirects to login) — no per-request error handling needed for auth failures.

**`AuthGuard` component checks both token and role**
Checking only for a token is insufficient. An Org Admin with a valid token should not be able to access the Super Admin portal by navigating to `/organizations`. The guard validates both presence and role before rendering children.

**No external UI library**
Plain CSS with custom properties. Interview context: demonstrates CSS competency, zero dependency risk, and produces a lighter bundle. The design is minimal but clean and consistent across all three apps.

---

## Folder Structure

```
Flag-Forge/
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                          # Express setup, route mounting, error handler
│       ├── config/
│       │   ├── constants.js                # Role enum
│       │   └── db.js                       # Mongoose connection
│       ├── models/
│       │   ├── Organization.js
│       │   ├── User.js
│       │   └── FeatureFlag.js
│       ├── middleware/
│       │   ├── auth.js                     # authenticate + authorize
│       │   ├── validate.js                 # Zod schema middleware factory
│       │   └── errorHandler.js             # Centralized error handler
│       ├── validators/
│       │   ├── auth.validator.js
│       │   ├── organization.validator.js
│       │   └── featureFlag.validator.js
│       ├── services/
│       │   ├── auth.service.js
│       │   ├── organization.service.js
│       │   └── featureFlag.service.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── organization.controller.js
│       │   └── featureFlag.controller.js
│       └── routes/
│           ├── auth.routes.js
│           ├── organization.routes.js
│           └── featureFlag.routes.js
│
├── super-admin-app/                        # Port 5173
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/client.js
│       ├── guards/AuthGuard.jsx
│       ├── components/Navbar.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Organizations.jsx
│           └── CreateOrganization.jsx
│
├── org-admin-app/                          # Port 5174
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/client.js
│       ├── guards/AuthGuard.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── FlagCard.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Signup.jsx
│           ├── Dashboard.jsx
│           └── FeatureFlags.jsx
│
└── end-user-app/                           # Port 5175
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/client.js
        └── pages/CheckFeature.jsx
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB running locally (or a connection string to Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env      # then edit .env with your values
npm install
npm run dev               # starts on http://localhost:5000
```

### 2. Super Admin App

```bash
cd super-admin-app
cp .env.example .env
npm install
npm run dev               # starts on http://localhost:5173
```

### 3. Org Admin App

```bash
cd org-admin-app
cp .env.example .env
npm install
npm run dev               # starts on http://localhost:5174
```

### 4. End User App

```bash
cd end-user-app
cp .env.example .env
npm install
npm run dev               # starts on http://localhost:5175
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the API server listens on | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/flag-forge` |
| `JWT_SECRET` | Secret used to sign JWTs | (long random string) |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `SUPER_ADMIN_EMAIL` | Super Admin login email | `superadmin@flagforge.com` |
| `SUPER_ADMIN_PASSWORD` | Super Admin login password | `SuperAdmin@123` |

### Frontend apps (`*/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend base URL | `http://localhost:5000` |

---

## API Documentation

All endpoints return JSON. Authenticated endpoints require `Authorization: Bearer <token>`.

Error responses follow the shape:
```json
{ "success": false, "message": "..." }
```
Validation errors return:
```json
{ "success": false, "errors": [{ "field": "email", "message": "Invalid email address" }] }
```

---

### POST /auth/signup

Register a new Org Admin or End User.

**Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@acme.com",
  "password": "secret123",
  "role": "ORG_ADMIN",
  "organizationId": "<org_id>"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "user": { "id": "...", "name": "Jane Smith", "email": "jane@acme.com", "role": "ORG_ADMIN", "organizationId": "..." }
  }
}
```

---

### POST /auth/login

Login for any role (Super Admin, Org Admin, End User).

**Body:**
```json
{ "email": "jane@acme.com", "password": "secret123" }
```

**Response 200:**
```json
{
  "success": true,
  "data": { "token": "<jwt>", "user": { ... } }
}
```

---

### POST /organizations `[SUPER_ADMIN]`

Create a new organization.

**Body:**
```json
{ "name": "Acme Corp" }
```

**Response 201:**
```json
{ "success": true, "data": { "_id": "...", "name": "Acme Corp", "createdAt": "..." } }
```

---

### GET /organizations `[SUPER_ADMIN]`

List all organizations, newest first.

**Response 200:**
```json
{ "success": true, "data": [{ "_id": "...", "name": "Acme Corp", "createdAt": "..." }] }
```

---

### POST /feature-flags `[ORG_ADMIN]`

Create a feature flag scoped to the authenticated admin's organization.

**Body:**
```json
{ "featureKey": "new_checkout_flow", "enabled": false }
```

**Response 201:**
```json
{ "success": true, "data": { "_id": "...", "featureKey": "new_checkout_flow", "enabled": false, "organizationId": "...", "createdAt": "...", "updatedAt": "..." } }
```

---

### GET /feature-flags `[ORG_ADMIN]`

List all flags for the authenticated admin's organization.

**Response 200:**
```json
{ "success": true, "data": [ ... ] }
```

---

### PUT /feature-flags/:id `[ORG_ADMIN]`

Update a feature flag (featureKey and/or enabled).

**Body:**
```json
{ "featureKey": "updated_key" }
```

**Response 200:**
```json
{ "success": true, "data": { ... } }
```

---

### DELETE /feature-flags/:id `[ORG_ADMIN]`

Delete a feature flag.

**Response 200:**
```json
{ "success": true, "message": "Feature flag deleted successfully" }
```

---

### PATCH /feature-flags/:id/toggle `[ORG_ADMIN]`

Toggle a feature flag's `enabled` state.

**Response 200:**
```json
{ "success": true, "data": { "_id": "...", "enabled": true, ... } }
```

---

### POST /feature-check `[Public]`

Check whether a feature is enabled for a given organization.

**Body:**
```json
{ "organizationId": "<org_id>", "featureKey": "new_checkout_flow" }
```

**Response 200:**
```json
{ "enabled": true }
```

Note: Returns `{ "enabled": false }` if the key does not exist — not a 404. This is intentional; callers should not need to distinguish "flag disabled" from "flag not found."

---

## Assumptions Made

1. **End Users do not need to authenticate.** The spec says End Users can "enter feature key and check whether feature is enabled." No login or session is described, so the check is public.

2. **Signup is only for ORG_ADMIN and END_USER roles.** The Super Admin is a static env credential and cannot be created via API. Signup validation rejects `SUPER_ADMIN` as a role.

3. **Feature keys are org-scoped, case-insensitive, and stored lowercase.** `New_Checkout_Flow` and `new_checkout_flow` are treated as the same key within an org. This avoids duplicate-key bugs caused by case differences.

4. **`PUT /feature-flags/:id` updates featureKey and/or enabled.** The spec says "Update feature flags" without specifying which fields. Both are updatable, individually or together.

5. **`/feature-check` returns `{ enabled: false }` for unknown flags.** Rather than 404, which would leak information about which flags exist.

---

## Tradeoffs Made

| Decision | Tradeoff |
|---|---|
| No refresh tokens | Simpler auth flow; tokens expire after 7 days. Production systems should add refresh token rotation. |
| No Redis / caching for feature check | Simpler architecture. For high-traffic systems, `/feature-check` results should be cached at the edge or in Redis. |
| Plain CSS, no UI library | Less visual polish; zero bundle overhead and no dependency churn. |
| Local state only, no global state manager | Simpler code; adequate for this scale. Would add React Context or Zustand at larger scope. |
| Three separate Vite apps, no monorepo tooling | Easy to set up for assessment; shared code is duplicated (CSS variables, axios client). Production would use a monorepo (Turborepo/Nx) with shared packages. |
| bcrypt salt rounds = 12 | Secure without being slow on average hardware. Production might raise to 13–14 and profile. |

---

## Future Improvements

- **Refresh token rotation** — short-lived access tokens + long-lived refresh tokens stored in httpOnly cookies.
- **Rate limiting** — apply `express-rate-limit` to `/auth/login` and `/feature-check` to prevent brute force and abuse.
- **Edge caching for `/feature-check`** — the response is deterministic per `(organizationId, featureKey)`. Cache at CDN or Redis with invalidation on toggle.
- **Audit log** — record every flag create/update/delete/toggle with timestamp and actor for compliance.
- **Percentage rollouts** — extend `FeatureFlag` with a `rolloutPercentage` field; hash `userId` to deterministically include/exclude users.
- **SDK** — publish a thin JS/Python client that wraps `/feature-check` with local caching and polling.
- **Monorepo** — migrate to Turborepo with a shared `ui` and `api-client` package to eliminate code duplication across the three frontends.
- **Tests** — add Jest + Supertest integration tests for the API and Vitest + React Testing Library for frontend components.
- **Docker Compose** — containerize backend + MongoDB for one-command local startup.
