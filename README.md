# Construction Work Log (Журнал работ)

Web application for foremen to track work performed on a construction site each day. Includes a list of work entries (with date / work type / volume + unit / executor), date filtering and sorting, create / edit / delete, and a predefined work-types reference.

## Stack

| Layer    | Tech                                     | Why |
|----------|------------------------------------------|-----|
| Frontend | React 18 + TypeScript + Vite             | Required by the spec; Vite gives a fast build and clean TS support. |
| Backend  | Node.js + Express + TypeScript           | Lightweight HTTP + JSON layer that's quick to read and modify. |
| ORM      | Prisma 5                                 | Type-safe DB access, simple schema definition, automatic client generation. |
| Database | PostgreSQL 16                            | Solid relational store — work types and entries form a clear foreign-key relationship. |
| Serving  | Nginx (frontend container)               | Serves the built SPA and reverse-proxies `/api/*` to the backend. |
| Orchestr.| docker-compose                           | One-command boot of db + backend + frontend. |

The frontend talks to the backend through `/api/*`. In Docker, nginx proxies that to the backend container; in local Vite dev mode, Vite's dev-server proxy handles it.

## Project structure

```
construction-worklog/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma     # WorkType + WorkEntry models
│   │   └── seed.ts           # Predefined work types
│   └── src/
│       ├── index.ts          # Express app bootstrap
│       ├── prisma.ts         # Prisma client singleton
│       └── routes/
│           ├── workTypes.ts  # GET /api/work-types
│           └── workEntries.ts# CRUD for /api/work-entries
└── frontend/
    ├── Dockerfile            # Multi-stage: build -> nginx
    ├── nginx.conf            # SPA + /api reverse proxy
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api.ts
        ├── types.ts
        ├── styles.css
        └── components/
            ├── WorkEntryTable.tsx
            ├── WorkEntryForm.tsx
            └── FilterBar.tsx
```

## Quick start (Docker)

Prerequisite: Docker Desktop (or any Docker engine + docker compose plugin).

From the project root:

```bash
docker compose up --build
```

(or `docker-compose up --build` for the legacy CLI)

Wait until the logs show `Backend listening on port 4000` and nginx is ready. Then open:

- **Frontend (UI):** http://localhost:3000
- **Backend API:** http://localhost:4000/api/health

Stop everything with `Ctrl+C`, then `docker compose down`. Use `docker compose down -v` to also drop the database volume.

### What happens on boot

1. `db` (Postgres) starts and runs its healthcheck.
2. `backend` waits for `db` to be healthy, then:
   - runs `prisma db push` to create the schema in the DB,
   - runs `prisma/seed.ts` to upsert the predefined work types,
   - starts the Express server on port `4000`.
3. `frontend` serves the built React SPA via nginx on port `80` (mapped to host `3000`) and reverse-proxies `/api/*` to the backend.

## API

Base URL: `/api`

| Method | Path                  | Body                                                | Description |
|--------|-----------------------|-----------------------------------------------------|-------------|
| GET    | `/work-types`         | —                                                   | List predefined work types. |
| GET    | `/work-entries`       | query: `from`, `to`, `sort` (`asc` / `desc`)        | List entries, optionally filtered by date range. |
| POST   | `/work-entries`       | `{ date, workTypeId, volume, executor }`            | Create entry. Validates all required fields. |
| PUT    | `/work-entries/:id`   | `{ date, workTypeId, volume, executor }`            | Update entry. |
| DELETE | `/work-entries/:id`   | —                                                   | Delete entry. |
| GET    | `/health`             | —                                                   | Healthcheck. |

`date` is ISO `YYYY-MM-DD`. `volume` must be a positive number. `executor` must be non-empty. `workTypeId` must reference an existing work type.

## Features covered

Required:

- [x] Entry list (date / work type / volume + unit / executor)
- [x] Sort by date (newest / oldest first)
- [x] Filter by date range (from / to)
- [x] Add entry with required-field validation
- [x] Persistence in PostgreSQL
- [x] Delete entry (with confirmation)

Optional:

- [x] Edit existing entry
- [x] Predefined work-types reference (Postgres table, seeded from `prisma/seed.ts` — no free-text entry)

## Local development (without Docker)

Useful if you want hot reload. You still need a Postgres instance.

```bash
# 1. Start just the database
docker compose up db

# 2. Backend (in another terminal)
cd backend
npm install
export DATABASE_URL="postgresql://worklog:worklog@localhost:5432/worklog?schema=public"
npx prisma db push
npx tsx prisma/seed.ts
npm run dev   # http://localhost:4000

# 3. Frontend (in another terminal)
cd frontend
npm install
npm run dev   # http://localhost:5173 (Vite proxies /api -> :4000)
```

On Windows PowerShell, use `$env:DATABASE_URL = "..."` instead of `export`.

## Notes

- The backend uses `prisma db push` rather than versioned migrations. Fine for a test task; for production you would switch to `prisma migrate dev` / `prisma migrate deploy` with checked-in migration files.
- The predefined work-types list lives in [`backend/prisma/seed.ts`](backend/prisma/seed.ts) and is upserted on every backend start, so editing the list there + restarting is enough to update it.
- All UI labels and validation messages are in Russian, matching the task brief.
