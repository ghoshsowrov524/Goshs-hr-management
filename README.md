# Gosh's HR Management System

A full-stack Human Resources & People Operations platform branded for **Gosh's**, featuring an object-oriented TypeScript/Express/PostgreSQL REST API and a vibrant React + Vite + Tailwind CSS web portal.

---

## Project Overview & Tech Stack

**Gosh's HR Management System** streamlines core HR operations—secure HR authentication, employee directory management with profile photo uploads, daily check-in tracking with automatic upsertion, and monthly punctuality analytics.

### Backend (`backend/`)
- **Runtime & Language:** Node.js + TypeScript (`strict` mode, OOP layered architecture: `Routes -> Controllers -> Services -> Repositories`)
- **Web Framework:** Express.js with CORS and centralized error handling (`AppError` + normalized JSON error envelopes)
- **Database & Query Builder:** PostgreSQL + Knex.js (migrations, seeds, singleton connection pool `min: 2, max: 10`)
- **Request Validation:** Joi schemas validating `body`, `query`, and `params` with field-level error reporting
- **Authentication & Security:** JWT (`jsonwebtoken`) Bearer token authentication + `bcrypt` password hashing
- **File Uploads:** Multer disk storage for employee profile photos (`JPEG`, `PNG`, `WebP` up to `2MB`), served statically at `/uploads`
- **Code Quality:** ESLint (`@typescript-eslint`) and Prettier

### Frontend (`frontend/`)
- **Framework & Tooling:** React 18 + Vite
- **Styling & Icons:** Tailwind CSS + `lucide-react` + custom geometric SVG `<BrandLogo />`
- **Routing & HTTP:** React Router v6 (`ProtectedRoute` + `AuthContext`) + Axios with automatic `Authorization: Bearer <token>` injection and `401` redirect handling
- **Key Features:**
  - Glassmorphism login screen with one-click demo credentials
  - People Hub dashboard with live KPI cards (Total Employees, Present Today, Late Arrivals Today)
  - Debounced employee search, pagination, photo avatars, Add/Edit modal with live image preview, and soft-delete confirmation
  - Daily attendance check-in form (`HH:mm:ss`) with date-range/employee filters and `On Time` / `Late (> 09:45)` status badges
  - Monthly attendance report with visual punctuality progress bars

---

## Folder Architecture

```text
HR-Management/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .eslintrc.json
│   ├── .gitignore
│   ├── .prettierrc
│   ├── knexfile.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── uploads/
│   │   └── .gitkeep
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       │   ├── database.ts
│       │   ├── env.ts
│       │   └── multer.ts
│       ├── controllers/
│       │   ├── attendance.controller.ts
│       │   ├── auth.controller.ts
│       │   └── employee.controller.ts
│       ├── database/
│       │   ├── migrations/
│       │   └── seeds/
│       ├── middlewares/
│       │   ├── auth.middleware.ts
│       │   ├── error.middleware.ts
│       │   └── validation.middleware.ts
│       ├── repositories/
│       │   ├── attendance.repository.ts
│       │   ├── auth.repository.ts
│       │   └── employee.repository.ts
│       ├── routes/
│       │   ├── attendance.routes.ts
│       │   ├── auth.routes.ts
│       │   ├── employee.routes.ts
│       │   └── report.routes.ts
│       ├── services/
│       │   ├── attendance.service.ts
│       │   ├── auth.service.ts
│       │   └── employee.service.ts
│       └── types/
│           └── index.ts
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── BrandLogo.jsx
        │   ├── Layout.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── Attendance.jsx
        │   ├── Dashboard.jsx
        │   ├── Employees.jsx
        │   ├── Login.jsx
        │   └── Reports.jsx
        └── services/
            └── api.js
```

---

## Local Setup Guide

### Prerequisites
- **Node.js** v18+ and **npm**
- **PostgreSQL** v14+ running locally

### 1. Create the PostgreSQL Database
Create the database named `hr-management` (matching `DB_NAME` in `backend/.env.example`):

```sql
CREATE DATABASE "hr-management";
```

Or via CLI:
```bash
createdb hr-management
```

### 2. Configure Environment Variables

**Backend (`backend/.env`):**
```bash
cd backend
cp .env.example .env
```
Default `backend/.env` values:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=hr-management
JWT_SECRET=m360_ict_secret_2026
JWT_EXPIRES_IN=1d
UPLOAD_DIR=uploads
```
> Update `DB_USER`, `DB_PASSWORD`, or `JWT_SECRET` as needed for your local PostgreSQL setup.

**Frontend (`frontend/.env`):**
```bash
cd ../frontend
cp .env.example .env
```
Default `frontend/.env` values:
```env
VITE_API_URL=http://localhost:5000/api
VITE_ASSET_URL=http://localhost:5000
```

### 3. Install Dependencies, Run Migrations & Seed Admin User

**Backend setup:**
```bash
cd backend
npm install
npm run migrate:latest
npm run seed:run
```

**Seeded Default HR Admin Credentials:**
- **Email:** `hr@m360ict.com`
- **Password:** `admin123`

**Frontend setup:**
```bash
cd ../frontend
npm install
```

### 4. Start Both Servers

In terminal 1 (Backend API on `http://localhost:5000`):
```bash
cd backend
npm run dev
```

In terminal 2 (Frontend Portal on `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser and click **Fill Demo Credentials** on the login page to sign in.

### Useful Backend Scripts
- `npm run build` — Compile TypeScript to `dist/`
- `npm run lint` — Run ESLint across `src/**/*.ts`
- `npm run format` — Format code with Prettier
- `npm run migrate:rollback` — Roll back the latest Knex migration batch

---

## Complete REST API Documentation

- **Base URL:** `http://localhost:5000/api` *(all route modules are also mounted directly at `http://localhost:5000`)*
- **Static Assets:** Uploaded employee photos are served at `http://localhost:5000/uploads/<filename>`
- **Authentication Header:** Protected routes require:
  ```http
  Authorization: Bearer <jwt_token>
  ```
- **Standard Error Envelope:**
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": [
      {
        "field": "email",
        "message": "Please provide a valid email address"
      }
    ]
  }
  ```

---

### 1. Authentication

| Method | Endpoint | Auth Required | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | No | **Body (JSON):** `email` (string, required), `password` (string, required) | Authenticates HR user and returns a signed JWT + user profile |

#### Sample Request (`POST /api/auth/login`)
```json
{
  "email": "hr@m360ict.com",
  "password": "admin123"
}
```

#### Sample Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "hr@m360ict.com",
      "name": "HR Admin"
    }
  }
}
```

---

### 2. Employees

| Method | Endpoint | Auth Required | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/employees` | Yes (Bearer) | **Query:** `page` (int ≥ 1, default `1`), `limit` (int `1–100`, default `10`), `search` (string, case-insensitive name match) | Lists active employees with pagination metadata |
| `GET` | `/api/employees/:id` | Yes (Bearer) | **Params:** `id` (positive int) | Retrieves a single active employee by ID |
| `POST` | `/api/employees` | Yes (Bearer) | **Body (`multipart/form-data`):** `name` (string), `age` (int `1–150`), `designation` (string), `hiring_date` (`YYYY-MM-DD`), `date_of_birth` (`YYYY-MM-DD`, alias `dob`), `salary` (number ≥ 0), `photo` (optional image file: JPEG/PNG/WebP, max 2MB) | Creates a new employee record |
| `PUT` | `/api/employees/:id` | Yes (Bearer) | **Params:** `id` (positive int)<br>**Body (`multipart/form-data`):** Any subset of `name`, `age`, `designation`, `hiring_date`, `date_of_birth`, `salary`, `photo` | Updates employee details and replaces previous photo on disk if a new photo is uploaded |
| `DELETE` | `/api/employees/:id` | Yes (Bearer) | **Params:** `id` (positive int) | Soft-deletes the employee by setting `deleted_at` |

#### Sample Response (`GET /api/employees?page=1&limit=10&search=Ayesha`)
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Ayesha Rahman",
      "age": 28,
      "designation": "Software Engineer",
      "hiring_date": "2025-02-01",
      "date_of_birth": "1998-05-14",
      "salary": 65000,
      "photo_path": "/uploads/1733421000000-a1b2c3d4e5f6.jpg",
      "deleted_at": null,
      "created_at": "2026-12-05T10:15:00.000Z",
      "updated_at": "2026-12-05T10:15:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### Sample Response (`GET /api/employees/:id`, `POST /api/employees`, `PUT /api/employees/:id`)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Ayesha Rahman",
    "age": 28,
    "designation": "Software Engineer",
    "hiring_date": "2025-02-01",
    "date_of_birth": "1998-05-14",
    "salary": 65000,
    "photo_path": "/uploads/1733421000000-a1b2c3d4e5f6.jpg",
    "deleted_at": null,
    "created_at": "2026-12-05T10:15:00.000Z",
    "updated_at": "2026-12-05T10:15:00.000Z"
  }
}
```

#### Sample Response (`DELETE /api/employees/:id`)
```json
{
  "success": true,
  "data": null,
  "message": "Employee deleted successfully"
}
```

---

### 3. Attendance

| Method | Endpoint | Auth Required | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/attendance` | Yes (Bearer) | **Query:** `employee_id` (positive int), `date` (`YYYY-MM-DD`), `from` (`YYYY-MM-DD`), `to` (`YYYY-MM-DD`), `page` (int ≥ 1, default `1`), `limit` (int `1–100`, default `10`) | Lists attendance records joined with active employee info, ordered by `date DESC, id DESC` |
| `GET` | `/api/attendance/:id` | Yes (Bearer) | **Params:** `id` (positive int) | Retrieves a single attendance record by ID |
| `POST` | `/api/attendance` | Yes (Bearer) | **Body (JSON):** `employee_id` (positive int, required), `date` (`YYYY-MM-DD`, required), `check_in_time` (`HH:MM` or `HH:MM:SS`, required) | **Daily Upsert:** Inserts a check-in or updates `check_in_time` on conflict of `(employee_id, date)` |
| `PUT` | `/api/attendance/:id` | Yes (Bearer) | **Params:** `id` (positive int)<br>**Body (JSON, min 1 field):** `employee_id`, `date`, `check_in_time` | Updates an existing attendance record by ID |
| `DELETE` | `/api/attendance/:id` | Yes (Bearer) | **Params:** `id` (positive int) | Permanently deletes an attendance record |

#### Sample Request (`POST /api/attendance`)
```json
{
  "employee_id": 1,
  "date": "2026-12-05",
  "check_in_time": "09:30:00"
}
```

#### Sample Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "id": 14,
    "employee_id": 1,
    "date": "2026-12-05",
    "check_in_time": "09:30:00",
    "created_at": "2026-12-05T03:30:00.000Z",
    "updated_at": "2026-12-05T03:30:00.000Z",
    "employee_name": "Ayesha Rahman",
    "designation": "Software Engineer"
  }
}
```

#### Sample Response (`GET /api/attendance?employee_id=1&from=2026-12-01&to=2026-12-31`)
```json
{
  "success": true,
  "data": [
    {
      "id": 14,
      "employee_id": 1,
      "date": "2026-12-05",
      "check_in_time": "09:30:00",
      "created_at": "2026-12-05T03:30:00.000Z",
      "updated_at": "2026-12-05T03:30:00.000Z",
      "employee_name": "Ayesha Rahman",
      "designation": "Software Engineer"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 4. Monthly Attendance Reports

| Method | Endpoint | Auth Required | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/attendance` | Yes (Bearer) | **Query:** `month` (`YYYY-MM`, **required**), `employee_id` (positive int, optional) | Aggregates `days_present` and `times_late` per active employee for the given month |

#### Late Arrival Rule
In [`attendance.repository.ts`](backend/src/repositories/attendance.repository.ts), an attendance entry is counted as late whenever:
```sql
attendance.check_in_time > '09:45:00'
```
- Check-ins at or before `09:45:00` are **On Time**.
- Check-ins strictly after `09:45:00` (e.g., `09:45:01` or `09:46:00`) increment `times_late`.

#### Sample Response (`GET /api/reports/attendance?month=2026-12`)
```json
{
  "success": true,
  "data": [
    {
      "employee_id": 1,
      "name": "Ayesha Rahman",
      "designation": "Software Engineer",
      "days_present": 18,
      "times_late": 2
    },
    {
      "employee_id": 2,
      "name": "Tariq Hasan",
      "designation": "Product Designer",
      "days_present": 20,
      "times_late": 0
    }
  ]
}
```
