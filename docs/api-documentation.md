# BlanketRun REST API Documentation

Base URL (Local Dev): `http://localhost:4000` (proxied at `/api` from Vite dev server `http://localhost:5173`)  
Base URL (SAM Local): `http://127.0.0.1:3000`

Protected routes require header: `Authorization: Bearer <jwt-token>`

## Health & Public
- `GET /health` — Service health and active storage mode (`local-file-adapter` | `dynamodb-local` | `aws-dynamodb`)
- `GET /public/overview` — Aggregated platform counts
- `POST /public/contact` — Record contact inquiry

## Authentication & Users
- `POST /auth/register` — Register `donor`, `volunteer`, or `ngo` (with `ngoDetails`)
- `POST /auth/login` — Authenticate and receive JWT + user profile
- `GET /auth/me` — Fetch authenticated session user + NGO profile
- `GET /users/profile` — Fetch current user profile
- `PUT /users/profile` — Update `name`, `phone`, `address`

## Donations
- `POST /donations` — Donor creates donation (`Pending`)
- `GET /donations` — Role-scoped donation list
- `GET /donations/my` — Donor's own donations
- `GET /donations/:id` — Donation details + timestamped `activities`
- `PUT /donations/:id` — Donor updates details while `Pending`
- `PATCH /donations/:id/status` — Role-validated status transitions (`Pending -> Approved -> Assigned -> ... -> Completed` or `Cancelled`)

## NGOs
- `POST /ngos/register` — Create NGO profile for an `ngo` user
- `GET /ngos` — Public list of NGOs with verification status
- `GET /ngos/matches` — Authenticated NGO-only ranked rule-based matching recommendations (`score` 0–100, `matchReasons`, `incompatibleCriteria`)
- `GET /ngos/:id` — NGO profile and need requests
- `POST /ngos/requests` — NGO creates winter supply request
- `GET /ngos/requests` — List requests (`?mine=true` for authenticated NGO)
- `PATCH /ngos/requests/:id` — Update request fulfillment/status

## Volunteers
- `GET /volunteers/tasks` — Returns `{ availableTasks, myTasks }`
- `GET /volunteers/directory` — NGO/Admin list of registered volunteers
- `POST /volunteers/tasks/:id/accept` — Volunteer claims an `Available` task
- `PATCH /volunteers/tasks/:id/status` — Volunteer updates `Pickup Scheduled`, `Picked Up`, `Out for Delivery`, `Delivered`

## Admin (Admin Role Required)
- `GET /admin/dashboard` — Platform KPIs, pending NGOs, tasks, and Recharts analytics
- `GET /admin/users` — List all sanitized user accounts
- `PATCH /admin/ngos/:id/verify` — Set NGO `Verified`, `Rejected`, or `Pending Verification`
- `GET /admin/donations` — Platform-wide donation listing

## Notifications
- `GET /notifications` — Authenticated user's notifications
- `PATCH /notifications/read-all` — Mark all notifications as read
