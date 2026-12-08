# 💊 RxVault – Pharmacy Prescription Management System

A full-stack pharmacy management application built with **React 18** and **Node.js/Express.js**. RxVault provides an organized platform for managing patients, doctors, medicine inventory, and prescriptions through a modern dark-themed dashboard.

## 🚀 Overview

RxVault is designed to simplify everyday pharmacy management operations by bringing essential workflows together in one application.

It provides dedicated modules for patient records, doctor information, medicine inventory, and prescription processing, along with a dashboard for monitoring pharmacy activity.

## ✨ Key Features

### 📊 Dashboard
- Overview statistics and summary cards
- Revenue chart and medicine category chart
- Low-stock alerts
- Recent prescriptions

### 👥 Patient Management
- Add, edit, and delete patient records
- Patient information and blood group details
- Search functionality
- Profile avatars

### 👨‍⚕️ Doctor Management
- Doctor information displayed in a card-based layout
- Specialization details
- Medical license management

### 💊 Medicine Inventory
- Medicine inventory management
- Stock-level indicators
- Expiry tracking
- Low-stock alerts
- Category filtering

### 📋 Prescription Management
- Create prescriptions with multiple medicines
- Dispense and cancel prescription workflows
- Prescription status tracking
- View and print prescription details

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Charts | Recharts |
| Icons | Lucide Icons |
| Notifications | React Hot Toast |
| Unique IDs | UUID |
| Styling | Custom CSS, CSS Variables |
| Fonts | Google Fonts – Sora and JetBrains Mono |

## ⚙️ Getting Started

### Prerequisites

- Node.js 16 or later
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/rudrajpatel1802/rxvault-pharmacy-management.git
```

### 2. Navigate to the Project

```bash
cd rxvault-pharmacy-management
```

### 3. Install Dependencies

Install the dependencies in the backend and frontend directories:

```bash
cd backend
npm install
```

For the frontend, open another terminal:

```bash
cd frontend
npm install
```

### 4. Start the Backend

```bash
npm start
```

Backend API:

`http://localhost:5000`

### 5. Start the Frontend

In a separate terminal:

```bash
npm start
```

Frontend:

`http://localhost:3000`

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stats` | Dashboard statistics |
| GET, POST | `/api/patients` | List and create patients |
| GET, PUT, DELETE | `/api/patients/:id` | Manage individual patients |
| GET, POST | `/api/doctors` | List and create doctors |
| GET, POST | `/api/medicines` | List and create medicines |
| GET, POST | `/api/prescriptions` | List and create prescriptions |
| PATCH | `/api/prescriptions/:id/status` | Update prescription status |

## 📁 Project Structure

```text
rxvault-pharmacy-management/
│
├── backend/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Patients.js
│   │   │   ├── Doctors.js
│   │   │   ├── Medicines.js
│   │   │   └── Prescriptions.js
│   │   └── utils/
│   │       └── api.js
│   └── package.json
│
└── README.md
```

## ⚠️ Data Storage Note

The current backend uses in-memory storage. This means application data resets when the backend server restarts.

Persistent database integration, such as MongoDB or PostgreSQL, would be a future enhancement.

## 🔮 Future Enhancements

- Database integration for persistent storage
- User authentication and role-based access
- Advanced inventory reports
- Improved analytics and reporting
- Secure backup and recovery

## 👨‍💻 Author

**Rudra Patel**

[GitHub Profile](https://github.com/rudrajpatel1802)

---

*RxVault – Simplifying Pharmacy Management.*
