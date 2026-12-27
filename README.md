# DockSync — Warehouse Dock Slot Booking & Appointment System

A full-stack TypeScript web application that replaces phone calls and spreadsheets with a shared live dock schedule for warehouses and transport carriers.

- **Course:** T32026_cs4010 — Application Development Lab
- **Student:** Jayesh Bansal (`24f1001895`)
- **Stack:** React, TypeScript, Vite, Tailwind CSS, Axios, Node.js, Express, TypeORM, PostgreSQL, Redis, Zod, Multer, JWT, bcrypt

---

## Project Structure

```text
DockSync/
├── client/                         # React + Vite + TypeScript Frontend
│   ├── index.html                  # HTML entry point & fonts
│   ├── vite.config.ts              # Vite config & /api + /uploads proxy
│   └── src/
│       ├── api/                    # Axios HTTP client & endpoint modules
│       │   ├── http.ts             # JWT request & 401 response interceptors
│       │   ├── auth.api.ts
│       │   ├── slots.api.ts
│       │   ├── bookings.api.ts
│       │   └── admin.api.ts
│       ├── components/             # Reusable UI components
│       │   ├── Layout.tsx          # Sticky navbar & responsive drawer
│       │   ├── ProtectedRoute.tsx  # Role-gated route wrapper
│       │   ├── StatusState.tsx     # Loading & empty state views
│       │   └── AlertBanner.tsx     # Dismissible inline error/success banners
│       ├── context/                # Global state
│       │   └── AuthContext.tsx     # Session restore, login, register, logout
│       ├── pages/                  # Route-level screens
│       │   ├── HomePage.tsx        # Product overview & interactive usage guide
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── UnauthorizedPage.tsx
│       │   ├── admin/              # Platform Admin dashboards & management
│       │   ├── manager/            # Dock Manager calendar, slots & approvals
│       │   └── carrier/            # Carrier dashboard, slot search & POD
│       ├── types/
│       │   └── domain.ts           # Shared frontend enums & interfaces
│       ├── utils/
│       │   └── labels.ts           # Human-readable labels & date formatting
│       ├── App.tsx                 # React Router route tree
│       ├── main.tsx                # React mount entry point
│       └── index.css               # Tailwind CSS v4 & utility theme styles
│
├── server/                         # Express + TypeORM + PostgreSQL Backend
│   ├── .env.example                # Environment variable template
│   └── src/
│       ├── config/
│       │   ├── data-source.ts      # TypeORM PostgreSQL configuration
│       │   └── redis.ts            # Optional Redis availability cache
│       ├── entities/               # Database models (6 entities)
│       │   ├── User.ts
│       │   ├── Facility.ts
│       │   ├── CarrierCompany.ts
│       │   ├── DockSlot.ts
│       │   ├── Booking.ts
│       │   └── Review.ts
│       ├── migrations/
│       │   └── 1700000000000-InitialSchema.ts
│       ├── controllers/            # Express route handlers
│       ├── services/               # Business logic & transactions
│       ├── routes/                 # API route definitions
│       ├── middleware/             # JWT auth, RBAC, Zod, Multer, errors
│       ├── validators/             # Zod request schemas
│       ├── utils/                  # HttpError & JWT helpers
│       ├── types/                  # Enums & Express request augmentation
│       ├── app.ts                  # Express setup, CORS, static uploads
│       └── index.ts                # Server entry point
│
├── docs/                           # Generated architecture map & graph
│   ├── docksync-architecture.png
│   ├── docksync-architecture.svg
│   ├── docksync-map.html           # Interactive CodeXRay explorer
│   └── docksync-graph.json
├── tools/code-xray/                # Zero-dependency open-source import visualizer
├── FINAL_REPORT.md                 # Complete evaluator project report & ER diagram
├── ai_usage.md                     # AI usage quantification & declaration
└── README.md
```

---

## Quick Start

### 1. Configure environment & database
```bash
createdb docksync
cp server/.env.example server/.env
# Update DATABASE_URL in server/.env to match your local PostgreSQL user
```

*(Optional: install and start Redis so `REDIS_URL=redis://localhost:6379` enables slot-search caching. The API runs gracefully without Redis if omitted.)*

### 2. Run database migrations
```bash
cd server
npx tsx -e "
import { AppDataSource } from './src/config/data-source';
AppDataSource.initialize().then(async () => {
  await AppDataSource.runMigrations();
  console.log('Migrations complete');
  await AppDataSource.destroy();
});
"
cd ..
```

### 3. Start backend & frontend
```bash
# Terminal 1 — API (default port 5001)
npm run dev:server

# Terminal 2 — React app (http://localhost:5173)
npm run dev:client
```

### 4. Typecheck & build
```bash
npm run typecheck
npm run build:server
npm run build:client
```

### 5. Explore the codebase graph (CodeXRay)
Open `docs/docksync-map.html` in a browser, or regenerate it:
```bash
node --experimental-strip-types tools/code-xray/src/cli.ts . docs
```
