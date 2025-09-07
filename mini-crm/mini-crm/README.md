# Mini CRM – Full-Stack Take-Home

Production-ready starter with:
- **Backend:** Node.js + Express + MongoDB (Mongoose), JWT (access + refresh), RBAC, pagination, validation, logging, seeding.
- **Frontend:** Next.js (App Router) + Tailwind + Zustand, protected routes, reusable components, basic pages.

## Quick Start

### 1) Backend
```bash
cd backend
cp .env.example .env
# Fill env values
npm i
npm run dev   # or npm start
# Seed sample data
npm run seed
```

### 2) Frontend
```bash
cd ../frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_BASE (e.g., http://localhost:4000/api)
npm i
npm run dev
```

Login with seeded users (from `backend/src/seed.js`):
- **Admin**: admin@example.com / Admin@123
- **Agent A**: agent1@example.com / Agent@123
- **Agent B**: agent2@example.com / Agent@123
