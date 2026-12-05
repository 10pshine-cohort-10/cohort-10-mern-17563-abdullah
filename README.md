# Notes App

A full-stack Notes application built for the **10Pearls SHINE Internship Program** — Cohort 10 (MERN Stack).

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express 5
- **Database:** MySQL

## Project Structure

```
cohort-10-mern-17563-abdullah/
├── backend/
│   ├── config/          # MySQL connection pool (db.js)
│   ├── controllers/     # Route handlers
│   ├── database/        # SQL schema (schema.sql)
│   ├── middleware/      # Express middleware
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helper utilities
│   ├── .env.example     # Environment variables template
│   ├── server.js        # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── services/    # Axios API client (api.js)
│   │   ├── context/     # React context
│   │   ├── hooks/       # Custom hooks
│   │   └── App.jsx
│   └── package.json
├── .gitignore
└── README.md
```

## Setup

### Prerequisites
- Node.js (v18+)
- MySQL (8.0+)

### 1. Database
Run `backend/database/schema.sql` in MySQL to create the `notes_app` database and tables (`users`, `notes`):
```bash
mysql -u root -p < backend/database/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env   # Update .env with your MySQL credentials
npm install
npm run dev            # Runs on http://localhost:3000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev            # Runs on http://localhost:5173
```

## Current Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |

## Author

**Abdullah Ashraf** — 10Pearls SHINE Cohort 10
