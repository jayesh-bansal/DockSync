# AI Usage Declaration — DockSync

**Student Name:** Jayesh Bansal  
**Student ID:** 24f1001895  
**Course / Term:** T32026_cs4010 — Application Development Lab  
**Project:** DockSync — Warehouse Dock Slot Booking & Appointment System  
**Tools / Models Used:** Google Antigravity (Gemini Hydrogen & Gemini Helium)

---

## 1. AI Usage Quantification Table

The involvement percentages below are estimates of AI assistance within each area. They describe assistance with advanced implementation and debugging; they do not mean that AI independently planned, assembled, or tested the project. Weight values follow the supplied App Dev Lab AI Usage Quantification Guidelines.

### Frontend (React + TypeScript — Guideline Weight: 40%)

| Component / Module | DockSync Path | Guideline Weight (%) | AI Involvement (%) | Weighted AI (%) | Summary of AI Assistance |
| --- | --- | :---: | :---: | :---: | --- |
| Components | `client/src/components/` | 10 | 80% | 8.0 | Assisted implementation and refinement of `Layout`, `ProtectedRoute`, `StatusState`, and dismissible `AlertBanner` components. |
| Pages | `client/src/pages/` | 15 | 50% | 7.5 | Assisted advanced page logic and UI refinement for Home, Login, Register, Unauthorized, Admin, Manager, and Carrier pages. |
| Services / API Layer | `client/src/api/` | 5 | 50% | 2.5 | Assisted Axios client (`http.ts`), interceptors, and typed API modules. |
| Context / Hooks | `client/src/context/` | 5 | 70% | 3.5 | Assisted `AuthContext` session restore, login, registration, and logout logic. |
| Main Setup | `client/src/App.tsx`, `client/src/main.tsx` | 5 | 50% | 2.5 | Assisted React Router role-gated route logic and application bootstrap. |
| **Frontend Subtotal** | | **40** | | **24.0** | |

### Backend (Express + TypeORM + PostgreSQL — Guideline Weight: 50%)

| Component / Module | DockSync Path | Guideline Weight (%) | AI Involvement (%) | Weighted AI (%) | Summary of AI Assistance |
| --- | --- | :---: | :---: | :---: | --- |
| Entities | `server/src/entities/` | 10 | 50% | 5.0 | Assisted entity implementation for `User`, `Facility`, `CarrierCompany`, `DockSlot`, `Booking`, and `Review`, based on the project requirements. |
| Controllers | `server/src/controllers/` | 15 | 70% | 10.5 | Assisted advanced REST handler implementation for auth, slots, bookings, reviews, admin, and dashboards. |
| Services | `server/src/services/` | 10 | 70% | 7.0 | Assisted business rules, transaction locking, overlap checks, reliability scoring, dashboard aggregates, and related bug fixes. |
| Routes | `server/src/routes/` | 5 | 50% | 2.5 | Assisted Express router and middleware chaining implementation. |
| Middlewares | `server/src/middleware/` | 5 | 80% | 4.0 | Assisted JWT authentication, database-reverified RBAC, Zod validation, Multer upload filters, and error handling. |
| Utils | `server/src/utils/` | 5 | 50% | 2.5 | Assisted `HttpError` and JWT signing/verification helpers. |
| **Backend Subtotal** | | **50** | | **31.5** | |

### Infrastructure / Optional (Guideline Heading: 10%*)

| Component / Module | DockSync Path | Guideline Weight (%) | AI Involvement (%) | Weighted AI (%) | Summary of AI Assistance |
| --- | --- | :---: | :---: | :---: | --- |
| Database Config & Migration | `server/src/config/data-source.ts`, `server/src/migrations/` | 6 | 40% | 2.4 | Assisted TypeORM `DataSource` configuration and initial schema migration. |
| Redis Config | `server/src/config/redis.ts` | 4 | 30% | 1.2 | Assisted optional Redis cache client and invalidation helpers. |
| App & Server Setup | `server/src/app.ts`, `server/src/index.ts` | 4 | 30% | 1.2 | Assisted Express app configuration, CORS, static uploads, and server bootstrap. |
| **Infrastructure Subtotal** | | **14** | | **4.8** | |


---

## 2. Calculation Summary

Using the guideline formula (`Guideline Weight × AI Involvement %`):

- **Frontend:** `8 + 7.5 + 2.5 + 3.5 + 2.5 = 24.0` weighted points
- **Backend:** `5 + 10.5 + 7 + 2.5 + 4 + 2.5 = 31.5` weighted points
- **Infrastructure / Optional:** `2.4 + 1.2 + 1.2 = 4.8` weighted points
- **Total:** `24.0 + 31.5 + 4.8 = 60.3` weighted points out of 104 listed weight points
- **Normalized estimate:** `60.3 / 100 ≈ 60.3%`

---

## 3. Student-Driven and AI-Assisted Work

- **Student-driven work:**
  - Created and organized the project files and folders, and established the initial project structure.
  - Defined the problem statement, user roles, requirements, entity schema, concurrency design, indexing strategy, and initial project confirmation report.
  - Set architectural constraints, including TypeScript across both tiers, a layered Express pipeline, a React and Tailwind SPA, PostgreSQL with TypeORM, and Redis.
  - Ran the final project testing and reviewed the application behavior. Testing feedback included missing slot photos in search, incomplete out-date display, missing per-dock admin usage, missing review reporting UI, missing edit forms, blocking error states, missing carrier contact details and booking filters, form button alignment, and landing-page copy.
  - Reviewed AI-assisted changes and directed follow-up corrections based on observed results.
- **AI-assisted work:**
  - Helped write advanced implementation code across the frontend, backend, and infrastructure areas listed in the tables.
  - Helped diagnose and fix bugs, refine UI behavior, and implement features based on the requirements and feedback provided by the student.
  - Assisted with documentation, including `README.md` and `FINAL_REPORT.pdf`.

---

## 4. Declaration Statement

> I, **Jayesh Bansal (24f1001895)**, declare that I used **Google Antigravity (Gemini Hydrogen and Gemini Helium)** to assist with advanced code writing, implementation refinement, and bug fixes in the DockSync frontend, backend, and infrastructure. I created and organized the project files and folders, defined the project requirements and design, conducted final testing, and reviewed the resulting behavior and changes. Based on the estimates in this declaration and the listed guideline weights, AI assistance is approximately 60.3 points out of 100.
