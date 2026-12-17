# BlanketRun — Smart Winter Donation & Distribution Platform

> **"Spread Warmth. Share Hope."**

BlanketRun connects individuals donating winter essentials with verified NGOs, shelters, and local pickup volunteers through a transparent, role-based, end-to-end distribution workflow.

---

## 1. Problem Statement
Every winter, households have unused blankets, coats, sweaters, and warm clothing, while shelters and outreach groups face urgent cold-weather shortages. Without structured coordination, donors lack visibility into where items are needed, NGOs struggle to track incoming supplies, and last-mile pickups remain fragmented.

## 2. Solution
BlanketRun provides dedicated portals for four roles:
- **Donors:** List winter essentials, choose doorstep pickup or drop-off, browse NGO needs, and follow every delivery step.
- **NGOs / Shelters:** Publish prioritized winter supply requests, accept or decline incoming pledges, assign volunteers, and confirm receipt.
- **Volunteers:** Claim open pickup tasks, view pickup & shelter addresses, and update transit statuses in real time.
- **Administrators:** Verify NGO accounts before they handle donations, oversee users and deliveries, and inspect platform analytics.

## 3. Key Features
- **Complete 15-Step Donation Lifecycle:** `Pending → Approved → Assigned → Pickup Scheduled → Picked Up → Out for Delivery → Delivered → Completed` with strict state-transition validation and timestamped `DonationActivity` history.
- **NGO Verification Enforcement:** Newly registered NGOs begin as `Pending Verification` and cannot accept donations until explicitly verified by an Admin.
- **In-App Notifications:** Automatic status notifications for donors, NGOs, and volunteers.
- **Admin Analytics (Recharts):** Live charts for donations by category, status distribution, monthly volume, NGO request fulfillment, and volunteer activity.
- **Serverless-First Backend:** Single AWS Lambda + API Gateway handler (`backend/src/handlers/apiLambda.js`) runnable locally via Node.js HTTP wrapper, AWS SAM Local (`sam local start-api`), and DynamoDB / DynamoDB Local.

## 4. Technology Stack
- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide React, Recharts
- **Backend:** Node.js 22, AWS Lambda, Amazon API Gateway (HTTP API), AWS SAM
- **Database & Storage:** Amazon DynamoDB (`@aws-sdk/lib-dynamodb`) with local file repository adapter fallback (`localStore.js`), Amazon S3 (`s3Storage.js`) when configured

## 5. Design System
- **Forest Green:** `#123D32`
- **Warm Cream:** `#F5EEDC`
- **Warm Gold:** `#D69B55`
- **Charcoal:** `#26332E` | **Soft Green:** `#E5EEE8` | **Light Gray:** `#F5F6F4`
- **Typography:** `Poppins` (headings) & `Inter` (body)

## 6. Architecture & AWS Integration
See [docs/architecture.md](docs/architecture.md) and [docs/api-documentation.md](docs/api-documentation.md).
- **AWS SAM Template:** [backend/template.yaml](backend/template.yaml) defines `BlanketRunHttpApi`, `BlanketRunApiFunction`, 8 DynamoDB tables with GSIs, and `DonationImagesBucket` (S3).
- **Local vs. Cloud Separation:** Local development runs with `DATA_PROVIDER=local` by default (zero AWS account or billing required). Setting `DATA_PROVIDER=dynamodb` (optionally with `DYNAMODB_ENDPOINT=http://localhost:8000` for DynamoDB Local) switches seamlessly to DynamoDB.

## 7. Local Setup Instructions

### Prerequisites
- Node.js 20+ (tested on Node.js 24)
- Optional for SAM/DynamoDB local emulation: Docker & AWS SAM CLI

### Step 1: Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### Step 2: Seed Local Development Data (Optional)
```bash
cd backend
npm run seed
```
This creates local test accounts (password: `BlanketRun#2026`):
- Admin: `admin@blanketrun.local`
- Donor: `donor@blanketrun.local`
- Verified NGO: `ngo@blanketrun.local`
- Pending NGO: `pending-ngo@blanketrun.local`
- Volunteer: `volunteer@blanketrun.local`

### Step 3: Run Backend & Frontend Locally
Terminal 1 (Backend API on port `4000`):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend Vite dev server on port `5173`):
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

## 8. Running With AWS SAM Local & DynamoDB Local (Optional)
1. Start DynamoDB Local via Docker:
   ```bash
   docker run -d -p 8000:8000 --name blanketrun-ddb amazon/dynamodb-local
   ```
2. Create tables in DynamoDB Local:
   ```bash
   cd backend
   DYNAMODB_ENDPOINT=http://localhost:8000 node src/scripts/createDynamoTables.js
   ```
3. Build and run SAM Local:
   ```bash
   cd backend
   sam build
   sam local start-api --port 3000
   ```
4. Point frontend `VITE_API_BASE_URL=http://127.0.0.1:3000` in `frontend/.env` when testing against SAM Local.

> **Important:** Nothing is deployed to AWS automatically. Only deploy to an approved AWS sandbox using `sam deploy --guided` when authorized.

## 9. Environment Variables
See [.env.example](.env.example). Never commit `.env` files, JWT secrets, or AWS credentials.

## 10. Testing
Run backend end-to-end workflow tests:
```bash
cd backend
npm test
```
Build frontend production bundle:
```bash
cd frontend
npm run build
```

## 11. Demo Video & Screenshots
- Demo Video Link: *Pending recording after local demo walkthrough*
- Screenshots: *Capture from local run on `http://localhost:5173`*

## 12. Team & Future Improvements
- **Future Improvements:** Interactive map routing for multi-stop volunteer runs, push notifications, and automated cold-weather alert triggers.
- **License:** MIT ([LICENSE](LICENSE))
