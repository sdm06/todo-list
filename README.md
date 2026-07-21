# TaskVerse Monorepo

TaskVerse is a full-stack TODO application built using a **pnpm monorepo** workspace architecture. It features a NestJS backend powered by Prisma and PostgreSQL, and a Next.js frontend styled with Tailwind CSS and shadcn/ui. The entire project is configured for seamless deployment to Render via Infrastructure-as-Code.

---

## Architecture Overview

```
junior_full_stack_test/
├── package.json              # Root package config (monorepo scripts)
├── pnpm-workspace.yaml       # Declares workspace workspaces
├── render.yaml               # Render Infrastructure-as-Code Blueprint
├── .gitignore                # Global gitignore exclusions
├── .env.example              # Documented template environment variables
├── backend/                  # NestJS server + Prisma ORM
│   ├── src/
│   │   ├── main.ts           # REST API Bootstrap, CORS, Validation
│   │   ├── app.module.ts     # Main module
│   │   ├── prisma/           # Global PrismaService instance wrapper
│   │   └── tasks/            # Tasks resource (controller, service, DTOs, tests)
│   └── prisma/
│       ├── schema.prisma     # Prisma database schemas
│       ├── seed.ts           # PostgreSQL seeding script
│       └── migrations/       # Database SQL migrations
└── frontend/                 # Next.js Application
    ├── src/
    │   ├── app/              # Next.js App Router (layout, page)
    │   ├── components/       # Custom React Client components (forms, search, tabs)
    │   │   └── ui/           # shadcn/ui styled primitives
    │   └── lib/              # API hooks and type files
    └── next.config.ts        # Next.js config
```

---

## Environment Variables

Copy the template from the root `.env.example` to create local `.env` files.

### Backend (`backend/.env`)
*   `DATABASE_URL`: Connection string for PostgreSQL (e.g. `postgresql://user:password@localhost:5432/todo_db`).
*   `PORT`: Port for the API server (defaults to `8000`).
*   `CORS_ORIGIN`: Allowed origin for CORS (defaults to `http://localhost:3000`).

### Frontend (`frontend/.env.local`)
*   `NEXT_PUBLIC_API_URL`: Root endpoint of the backend API (defaults to `http://localhost:8000/api`).

---

## Getting Started

### Prerequisites
*   Node.js v22+
*   pnpm v10+
*   Running PostgreSQL Database

### Installation & Database Setup
1.  Install workspace dependencies from the root directory:
    ```bash
    pnpm install
    ```
2.  Deploy database tables and schemas using Prisma:
    ```bash
    pnpm db:migrate
    ```
3.  Populate database with demo data:
    ```bash
    pnpm db:seed
    ```

### Running Locally
Run both dev servers concurrently (NextJS on port `3000` & NestJS on port `8000`):
```bash
pnpm dev
```

### Running Tests
Execute unit tests for the backend (using mocks):
```bash
pnpm --filter backend test
```

### Building for Production
Build all workspace packages:
```bash
pnpm build
```

---

## Production Deployment

Deployment is automated using the [render.yaml](render.yaml) Blueprint:
1.  Push the monorepo workspace to GitHub.
2.  Create a **New Blueprint Instance** in the Render Dashboard.
3.  Connect the repository; Render will automatically provision:
    -   A managed PostgreSQL Database instance
    -   A Node.js Web Service for the NestJS API Backend
    -   A Node.js Web Service for the Next.js Frontend
4.  All cross-service references (like matching connection ports and CORS variables) are injected automatically at deployment time.
