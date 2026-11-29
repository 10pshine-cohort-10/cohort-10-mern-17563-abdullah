# 📝 Notes App

A full-stack web application that allows users to create, edit, and delete notes with user authentication, logging, and MySQL integration.

> Built for the **10Pearls SHINE Internship Program** — Cohort 10 (MERN Stack)

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React.js (Vite), React Router, Axios |
| **Backend** | Node.js, Express 5 |
| **Database** | MySQL |
| **Logging** | Pino Logger |
| **Testing** | Mocha/Chai (backend), Jest (frontend) |
| **Code Quality** | SonarQube |
| **Version Control** | Git |

## Project Structure

```
cohort-10-mern-17563-abdullah/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handler logic
│   ├── middleware/       # Auth, error handling
│   ├── migrations/      # SQL migration scripts
│   ├── models/          # Data models
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic layer
│   ├── utils/           # Helper utilities
│   ├── server.js        # App entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page-level components
│   │   ├── services/    # API service calls
│   │   ├── context/     # React context providers
│   │   ├── hooks/       # Custom hooks
│   │   └── App.jsx
│   └── package.json
├── .coderabbit.yaml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js** v18+
- **MySQL** 8.0+
- **npm** or **yarn**

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/cohort-10-mern-17563-abdullah.git
cd cohort-10-mern-17563-abdullah
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env     # Then edit .env with your MySQL credentials
npm install
npm run migrate          # Creates the database tables
npm start                # Starts on http://localhost:3000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev              # Starts on http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/register` | Register user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/notes` | Get all user notes | Yes |
| POST | `/api/notes` | Create a note | Yes |
| GET | `/api/notes/:id` | Get single note | Yes |
| PUT | `/api/notes/:id` | Update a note | Yes |
| DELETE | `/api/notes/:id` | Delete a note | Yes |

## Scripts

### Backend
| Command | Description |
|---------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start dev server with nodemon |
| `npm run migrate` | Run database migrations |
| `npm test` | Run backend tests (Mocha/Chai) |

### Frontend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm test` | Run frontend tests (Jest) |

## Author

**Abdullah Ashraf** — 10Pearls SHINE Cohort 10
