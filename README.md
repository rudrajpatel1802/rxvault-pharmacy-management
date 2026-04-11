# 💊 RxVault — Pharmacy Prescription Management System

A full-stack pharmacy prescription management system with a sleek dark UI built with React + Express.js.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn

---

### 1. Backend Setup

```bash
cd backend
npm install
npm start
```

Backend API runs at: **http://localhost:5000**

---

### 2. Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm start
```

Frontend runs at: **http://localhost:3000**

---

## ✨ Features

| Module | Features |
|--------|----------|
| **Dashboard** | Stats cards, revenue chart, category pie chart, low-stock alerts, recent prescriptions |
| **Patients** | Add/Edit/Delete, blood group, search, profile avatars |
| **Doctors** | Card-based layout, specialization badges, license management |
| **Medicines** | Inventory with stock bars, expiry tracking, low-stock alerts, category filter |
| **Prescriptions** | Multi-medicine Rx, dispense workflow, status tracking, view/print modal |

## 🛠 Tech Stack

**Frontend:** React 18, React Router v6, Recharts, Lucide Icons, React Hot Toast  
**Backend:** Node.js, Express.js, UUID (in-memory data)  
**Design:** Custom dark theme, CSS variables, Google Fonts (Sora + JetBrains Mono)

## 📁 Project Structure

```
pharmacy-system/
├── backend/
│   ├── server.js          # Express API with all routes
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js         # App shell with sidebar + routing
│   │   ├── App.css        # Global dark theme styles
│   │   ├── index.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Patients.js
│   │   │   ├── Doctors.js
│   │   │   ├── Medicines.js
│   │   │   └── Prescriptions.js
│   │   └── utils/
│   │       └── api.js     # Axios API client
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/stats` | Dashboard statistics |
| GET/POST | `/api/patients` | List / Create patients |
| GET/PUT/DELETE | `/api/patients/:id` | Get / Update / Delete patient |
| GET/POST | `/api/doctors` | List / Create doctors |
| GET/POST | `/api/medicines` | List / Create medicines |
| GET/POST | `/api/prescriptions` | List / Create prescriptions |
| PATCH | `/api/prescriptions/:id/status` | Dispense or cancel prescription |

---

> **Note:** This uses in-memory storage. Data resets on server restart. For production, integrate MongoDB or PostgreSQL.

