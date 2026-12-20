# 🧣 BlanketRun – Smart Winter Donation & Distribution Platform

**Spread Warmth. Share Hope.**

BlanketRun is a smart winter donation and distribution platform that connects donors, NGOs, and volunteers to help winter essentials reach people in need.

Our mission is to make winter donations more organized, transparent, and accessible through a centralized platform.

<p align="center">
  <a href="https://blanket-run-sigma.vercel.app/">Live Frontend Demo</a> •
  <a href="https://github.com/bhoomi-sahu/BlanketRun">GitHub Repository</a>
</p>

---

## 🌍 Problem Statement

During winter, many underprivileged people struggle to access essential items such as blankets, jackets, sweaters, and warm clothing.

Donors, NGOs, and volunteers often face coordination challenges:

- Donors may not know which shelters need specific winter essentials.
- NGOs struggle to coordinate incoming donations with their requirements.
- Volunteers need better coordination for donation pickups and deliveries.
- Tracking donation availability and fulfillment can be difficult.
- Matching available donations with the right NGO requirements requires an organized process.

The challenge is to connect donation collection, shelter requirements, and volunteer coordination through one platform.

## 💡 Our Solution

BlanketRun provides a centralized platform where:

- **Donors** can contribute winter essentials and manage their donations.
- **NGOs** can create winter supply requests and manage fulfillment.
- **Volunteers** can participate in pickup and delivery coordination.
- **Smart Donation Matching** recommends suitable donations to NGOs based on category, quantity, location, and request priority.

Our goal is to reduce coordination gaps and help winter essentials reach people who need them.

## ✨ Key Features

### 👤 Donor Dashboard
- User registration and login.
- Add winter donation details.
- Select donation categories.
- Provide quantity and location information.
- Track donation status.

### 🏢 NGO Dashboard
- NGO registration and profile management.
- Create winter supply requests.
- Specify item category, required quantity, and priority.
- Manage request fulfillment.
- View suitable donation recommendations.

### 🧤 Volunteer Dashboard
- Volunteer registration and login.
- Support donation pickup and delivery coordination.
- Participate in the winter relief workflow.

### 🧠 Smart Donation Matching

One of the key features of BlanketRun is its rule-based Smart Donation Matching system.

It calculates a compatibility score between donations and NGO requests.

**Matching criteria:**

| Criteria | Maximum Score |
|---|---:|
| Item Category | 40 |
| Quantity Availability | 25 |
| Location Compatibility | 20 |
| NGO Request Priority | 15 |
| **Total** | **100** |

The matching system provides:
- Match score and percentage.
- Match tier.
- Reasons behind recommendations.
- Incompatible criteria information.

The system helps NGOs identify relevant available donations.

**Note:** This is a deterministic rule-based matching system, not a machine learning model.

### 🔐 Authentication and Security
- JWT-based authentication.
- Role-based access control.
- Password hashing using scrypt.
- Protected backend API routes.
- Token signature and expiration validation.
- Input validation.

---

## 🔄 How It Works

1. **Donate:** Donors list their unused winter essentials.
2. **Match:** NGOs review suitable donation recommendations.
3. **Coordinate:** Volunteers support the pickup and delivery process.
4. **Deliver:** Winter essentials are coordinated towards shelters and people in need.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| JavaScript | Application programming logic |
| Tailwind CSS | Responsive styling |
| Node.js | Backend runtime |
| Express.js | Backend API and routing |
| JWT | Authentication and authorization |
| Scrypt | Password hashing |
| AWS SDK | AWS service integration packages |
| AWS SAM CLI | Serverless template validation and build |
| Docker | Container runtime for local SAM execution |
| Vite | Frontend development and build tool |

### Storage Architecture

The backend supports a local storage adapter and a DynamoDB adapter.

- Local development currently uses the local-file adapter.
- DynamoDB adapter is available for AWS database integration.

A live AWS database connection is not currently claimed.

---

## 🏗️ Project Structure

```text
BlanketRun/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── handlers/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── scripts/
│   │   └── utils/
│   ├── tests/
│   ├── template.yaml
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- Docker Desktop (for local AWS SAM Lambda execution)

### 1. Clone the Repository

```bash
git clone https://github.com/bhoomi-sahu/BlanketRun.git
cd BlanketRun
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
NODE_ENV=development
PORT=4000
DATA_PROVIDER=local
JWT_SECRET=your_private_random_secret
ALLOWED_ORIGIN=http://localhost:5173
```

Generate a secure JWT secret locally. Never commit your `.env` file or share secret values publicly.

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:4000
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

Open the local URL in your browser.

---

## 🧪 Testing

To run backend tests:

```bash
cd backend
npm test
```

To build the frontend:

```bash
cd frontend
npm run build
```

---

## ☁️ AWS Usage

BlanketRun uses the **AWS Serverless Application Model (AWS SAM) CLI**, an AWS open-source development tool.

AWS SAM CLI was used for:

- Validating the serverless application template.
- Building the serverless application.

The project also contains a serverless architecture and a DynamoDB adapter intended for AWS integration.

**Current development status:** The AWS SAM template validation and build have been completed. Local Lambda execution and live AWS cloud deployment are not yet confirmed.

AWS Lambda, API Gateway, DynamoDB, and S3 are part of the planned serverless architecture; they should not be considered live deployed services.

---

## 🌱 Social Impact

BlanketRun aims to:

- Encourage winter clothing donations.
- Improve coordination between donors and NGOs.
- Help shelters identify suitable available donations.
- Support volunteers in winter relief activities.
- Make the donation process more organized and transparent.

---

## 👥 Team

**Team BlanketRun**

- Bhoomi Sahu – Project development and implementation.
- Bhumi Malviya – Team member.

---

## 🔗 Project Links

- **GitHub:** https://github.com/bhoomi-sahu/BlanketRun
- **Live Frontend:** https://blanket-run-sigma.vercel.app/

---

## ❤️ Our Vision

Every blanket, jacket, and sweater can make a difference.

We believe technology can bring communities together and make winter relief more accessible.

**BlanketRun – Spread Warmth. Share Hope.**

---

*Built for AWS Winter Hacks 2026.*
