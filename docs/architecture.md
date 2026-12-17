# BlanketRun Architecture

## Overview
BlanketRun is a four-role winter relief coordination platform built on a decoupled React frontend and AWS SAM serverless Node.js backend.

## High-Level Flow
1. **Frontend (React + Vite + Tailwind CSS + Recharts)**
   - Public pages (`/`, `/about`, `/how-it-works`, `/categories`, `/ngos`, `/contact`, `/login`, `/register`)
   - Role-protected workspaces under `/donor/*`, `/ngo/*`, `/volunteer/*`, and `/admin/*`
   - Communicates exclusively via REST JSON API (`src/services/api.js`) with JWT Bearer tokens.

2. **Backend (Node.js 22 AWS Lambda + API Gateway HTTP API)**
   - Entrypoint: `backend/src/handlers/apiLambda.js` (compatible with API Gateway v1/v2 events and wrapped by `backend/src/localServer.js` for local HTTP execution).
   - Middleware: JWT verification (`scrypt` password hashing + HS256 JWT) and strict role-based access control (`authMiddleware.js`).
   - Services: Business logic and state-machine enforcement (`authService`, `donationService`, `ngoService`, `volunteerService`, `adminService`, `notificationService`).

3. **Data & Storage Abstraction**
   - `DATA_PROVIDER=local`: Uses `backend/src/repositories/localStore.js` (local JSON file store under `backend/.local-data/`), requiring zero paid AWS services.
   - `DATA_PROVIDER=dynamodb`: Uses `backend/src/repositories/dynamoStore.js` (`@aws-sdk/lib-dynamodb`) against DynamoDB Local (`DYNAMODB_ENDPOINT=http://localhost:8000`) or AWS DynamoDB tables provisioned by `backend/template.yaml`.
   - `s3Storage.js`: Persists validated images (<= 2 MB, JPG/PNG/WEBP) to Amazon S3 when `S3_BUCKET` is configured, falling back to safe local persistence in local mode.

## DynamoDB Data Model
All access patterns avoid relational joins by using direct primary keys and Global Secondary Indexes:
- `BlanketRunUsers` (`PK: userId`, `GSI: email-index`)
- `BlanketRunNGOs` (`PK: ngoId`, `GSI: userId-index`)
- `BlanketRunDonations` (`PK: donationId`, `GSI: donorId-index`)
- `BlanketRunNGORequests` (`PK: requestId`)
- `BlanketRunVolunteerTasks` (`PK: taskId`, `GSI: donationId-index`)
- `BlanketRunDonationActivity` (`PK: activityId`, `GSI: donationId-index`)
- `BlanketRunNotifications` (`PK: notificationId`, `GSI: userId-index`)
- `BlanketRunContactInquiries` (`PK: inquiryId`)
