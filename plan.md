# TODO Web Application — Implementation Plan

## Overview

A full-stack TODO application structured as a **pnpm monorepo** with a **NestJS** (TypeScript) backend backed by **Prisma + PostgreSQL**, and a **Next.js + Tailwind CSS + shadcn/ui** frontend. The entire stack is deployed to **Render** via a single `render.yaml` Infrastructure-as-Code Blueprint.

### Features

- Display a list of all tasks
- Add a new task / remove a task
- Search for tasks by title
- Mark a task as done / undone
- Filter tasks by status: All / Done / Undone
- Assign priority to tasks (1–10)
- Sort tasks by priority (ascending / descending)

---

## Architecture

```
junior_full_stack_test/
├── package.json              # Root — pnpm workspace config
├── pnpm-workspace.yaml       # Declares workspace packages
├── render.yaml               # Render Blueprint (IaC)
├── .env.example              # Documented env vars for local dev
├── backend/                  # NestJS server
│   ├── src/
│   │   ├── main.ts           # Bootstrap, CORS, ValidationPipe
│   │   ├── app.module.ts     # Root module (imports PrismaModule + TasksModule)
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   └── tasks/
│   │       ├── tasks.module.ts
│   │       ├── tasks.controller.ts
│   │       ├── tasks.service.ts
│   │       └── dto/
│   │           ├── create-task.dto.ts
│   │           ├── update-task.dto.ts
│   │           └── query-tasks.dto.ts
│   ├── prisma/
│   │   ├── schema.prisma     # Prisma schema (PostgreSQL)
│   │   └── seed.ts           # Seed script for demo data
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
├── frontend/                 # Next.js app
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── task-list.tsx
│   │   │   ├── task-item.tsx
│   │   │   ├── add-task-form.tsx
│   │   │   ├── search-bar.tsx
│   │   │   ├── filter-tabs.tsx
│   │   │   └── sort-controls.tsx
│   │   └── lib/
│   │       ├── api.ts
│   │       ├── types.ts
│   │       └── utils.ts
│   ├── components/ui/        # shadcn/ui generated components
│   ├── package.json
│   └── next.config.ts
└── plan.md
```

---

## Environment Variables

All environment variables required by the application are listed below. For local development, copy `.env.example` to `.env` in the respective directory and fill in values.

### Backend (`backend/.env`)

| Variable        | Description                                           | Example (local)                                       |
|-----------------|-------------------------------------------------------|-------------------------------------------------------|
| `DATABASE_URL`  | PostgreSQL connection string used by Prisma            | `postgresql://postgres:postgres@localhost:5432/todo_db` |
| `PORT`          | Port the NestJS server listens on                      | `8000`                                                 |
| `CORS_ORIGIN`   | Allowed origin for CORS (frontend URL)                 | `http://localhost:3000`                                |

### Frontend (`frontend/.env.local`)

| Variable              | Description                                    | Example (local)              |
|-----------------------|------------------------------------------------|------------------------------|
| `NEXT_PUBLIC_API_URL` | Base URL of the NestJS backend API             | `http://localhost:8000/api`  |

> **Note:** In production on Render, these variables are set automatically via `render.yaml` (see Phase 4).

---

## Phase 0 — Monorepo Setup

### Step 0.1: Initialise the root workspace

1. Create a root `package.json`:
   ```json
   {
     "name": "todo-monorepo",
     "private": true,
     "scripts": {
       "dev:backend": "pnpm --filter backend dev",
       "dev:frontend": "pnpm --filter frontend dev",
       "dev": "pnpm --filter backend dev & pnpm --filter frontend dev",
       "build:backend": "pnpm --filter backend build",
       "build:frontend": "pnpm --filter frontend build",
       "build": "pnpm build:backend && pnpm build:frontend",
       "db:migrate": "pnpm --filter backend prisma:migrate",
       "db:seed": "pnpm --filter backend prisma:seed"
     }
   }
   ```

2. Create `pnpm-workspace.yaml`:
   ```yaml
   packages:
     - "frontend"
     - "backend"
   ```

3. Create `.env.example` at the root documenting all variables (see table above).

4. Run `pnpm install` from the project root after both sub-projects are scaffolded (end of Phase 2).

---

## Phase 1 — Backend (NestJS + Prisma + PostgreSQL)

### Step 1.1: Scaffold the NestJS project

1. Run `npx -y @nestjs/cli@latest --help` to confirm available flags.
2. Scaffold the project:
   ```bash
   npx -y @nestjs/cli@latest new backend --package-manager pnpm --skip-git --strict
   ```
3. Install runtime dependencies:
   ```bash
   cd backend
   pnpm add class-validator class-transformer @prisma/client
   ```
4. Install dev dependencies:
   ```bash
   pnpm add -D prisma ts-node
   ```

### Step 1.2: Provision Prisma with PostgreSQL

1. Initialise Prisma:
   ```bash
   cd backend
   npx prisma init --datasource-provider postgresql
   ```
   This creates `prisma/schema.prisma` and a `.env` file.

2. Set `DATABASE_URL` in `backend/.env`:
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_db"
   ```

3. Define the `Task` model in `prisma/schema.prisma`:
   ```prisma
   generator client {
     provider = "prisma-client-js"
   }

   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }

   model Task {
     id        String   @id @default(uuid())
     title     String   @db.VarChar(200)
     priority  Int      @default(5)
     done      Boolean  @default(false)
     createdAt DateTime @default(now())
     updatedAt DateTime @updatedAt
   }
   ```

4. Run the initial migration:
   ```bash
   npx prisma migrate dev --name init
   ```

5. Create a seed script at `prisma/seed.ts`:
   ```typescript
   import { PrismaClient } from '@prisma/client';

   const prisma = new PrismaClient();

   async function main() {
     await prisma.task.createMany({
       data: [
         { title: 'Buy groceries', priority: 3, done: false },
         { title: 'Write documentation', priority: 7, done: true },
         { title: 'Fix login bug', priority: 9, done: false },
       ],
     });
     console.log('Seeded 3 tasks.');
   }

   main()
     .catch((e) => { console.error(e); process.exit(1); })
     .finally(() => prisma.$disconnect());
   ```

6. Add Prisma scripts to `backend/package.json`:
   ```json
   {
     "prisma": { "seed": "ts-node prisma/seed.ts" },
     "scripts": {
       "prisma:migrate": "prisma migrate deploy",
       "prisma:seed": "prisma db seed",
       "prisma:generate": "prisma generate"
     }
   }
   ```

7. Run the seed: `pnpm prisma:seed`

### Step 1.3: Create Prisma module (`src/prisma/`)

#### `src/prisma/prisma.service.ts`
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

#### `src/prisma/prisma.module.ts`
```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### Step 1.4: Enable CORS and global validation (`src/main.ts`)

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for the Next.js frontend
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  });

  // Global validation pipe — auto-validates DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Global prefix so all routes start with /api
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 8000;
  await app.listen(port);
  console.log(`Backend running on port ${port}`);
}
bootstrap();
```

### Step 1.5: Create DTOs with validation (`src/tasks/dto/`)

#### `create-task.dto.ts`
```typescript
import { IsString, IsInt, Min, Max, MinLength, MaxLength, IsOptional } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  priority?: number = 5;
}
```

#### `update-task.dto.ts`
```typescript
import { IsString, IsInt, IsBoolean, IsOptional, Min, Max, MinLength, MaxLength } from 'class-validator';

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  priority?: number;

  @IsOptional()
  @IsBoolean()
  done?: boolean;
}
```

#### `query-tasks.dto.ts`
```typescript
import { IsOptional, IsString, IsIn } from 'class-validator';

export class QueryTasksDto {
  @IsOptional()
  @IsIn(['all', 'done', 'undone'])
  status?: string = 'all';

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['priority'])
  sort_by?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: string = 'asc';
}
```

### Step 1.6: Implement the Tasks service (`src/tasks/tasks.service.ts`)

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryTasksDto) {
    const where: Prisma.TaskWhereInput = {};

    // Filter by status
    if (query.status === 'done') {
      where.done = true;
    } else if (query.status === 'undone') {
      where.done = false;
    }

    // Search by title (case-insensitive)
    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' };
    }

    // Sort
    const orderBy: Prisma.TaskOrderByWithRelationInput | undefined =
      query.sort_by === 'priority'
        ? { priority: query.order === 'desc' ? 'desc' : 'asc' }
        : { createdAt: 'desc' };

    return this.prisma.task.findMany({ where, orderBy });
  }

  async create(dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        priority: dto.priority ?? 5,
      },
    });
  }

  async update(id: string, dto: UpdateTaskDto) {
    try {
      return await this.prisma.task.update({
        where: { id },
        data: dto,
      });
    } catch {
      throw new NotFoundException(`Task with id "${id}" not found`);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.task.delete({ where: { id } });
    } catch {
      throw new NotFoundException(`Task with id "${id}" not found`);
    }
  }
}
```

### Step 1.7: Implement the Tasks controller (`src/tasks/tasks.controller.ts`)

```typescript
import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Query() query: QueryTasksDto) {
    return this.tasksService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
```

**API Endpoints (all prefixed with `/api`):**

| Method   | Path             | Description                        | Query Params                                                    |
|----------|------------------|------------------------------------|-----------------------------------------------------------------|
| `GET`    | `/api/tasks`     | List tasks with filter/sort/search | `status` (all/done/undone), `search`, `sort_by` (priority), `order` (asc/desc) |
| `POST`   | `/api/tasks`     | Create a new task                  | Body: `CreateTaskDto`                                           |
| `PATCH`  | `/api/tasks/:id` | Update a task (title/priority/done)| Body: `UpdateTaskDto`                                           |
| `DELETE` | `/api/tasks/:id` | Delete a task                      | —                                                               |

### Step 1.8: Create the Tasks module (`src/tasks/tasks.module.ts`)

```typescript
import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
```

### Step 1.9: Register modules in AppModule (`src/app.module.ts`)

```typescript
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [PrismaModule, TasksModule],
})
export class AppModule {}
```

> **Note:** Remove the default `AppController` and `AppService` that come with the scaffold — they are not needed.
> Delete `src/app.controller.ts`, `src/app.service.ts`, and `src/app.controller.spec.ts`.

### Step 1.10: Verify backend

1. Ensure PostgreSQL is running locally with a `todo_db` database.
2. Run: `pnpm --filter backend dev` (or `cd backend && pnpm run start:dev`)
3. Test with: `curl http://localhost:8000/api/tasks`
4. Expected: JSON array with 3 seeded tasks from PostgreSQL.

---

## Phase 2 — Frontend (Next.js + shadcn/ui)

### Step 2.1: Scaffold the Next.js project

1. Run `npx -y create-next-app@latest --help` to confirm available flags.
2. Scaffold:
   ```bash
   npx -y create-next-app@latest ./frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --turbopack
   ```

### Step 2.2: Install and initialize shadcn/ui

```bash
cd frontend
npx -y shadcn@latest init -d
```

Then add the required components:

```bash
npx -y shadcn@latest add button input badge checkbox card tabs select
```

### Step 2.3: Define TypeScript types (`src/lib/types.ts`)

```typescript
export interface Task {
  id: string;
  title: string;
  priority: number;  // 1–10
  done: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StatusFilter = "all" | "done" | "undone";
export type SortOrder = "asc" | "desc";
```

### Step 2.4: Create API helper (`src/lib/api.ts`)

Uses `NEXT_PUBLIC_API_URL` so the base URL is configurable per environment:

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function fetchTasks(params: {
  status?: string;
  search?: string;
  sort_by?: string;
  order?: string;
}): Promise<Task[]> { ... }

export async function createTask(data: { title: string; priority: number }): Promise<Task> { ... }

export async function updateTask(id: string, data: Partial<Task>): Promise<Task> { ... }

export async function deleteTask(id: string): Promise<void> { ... }
```

All functions use `fetch()` with appropriate methods and headers (`Content-Type: application/json`).

### Step 2.5: Build UI components

Each component is a React client component (`"use client"`) using shadcn/ui primitives.

#### 2.5.1 `src/components/add-task-form.tsx`

- shadcn `Input` for task title.
- shadcn `Select` dropdown for priority (1–10).
- shadcn `Button` to submit.
- On submit: call `createTask()`, then trigger a re-fetch of the task list.
- Validate: title must not be empty.

#### 2.5.2 `src/components/search-bar.tsx`

- shadcn `Input` with a search icon.
- Debounced `onChange` (300ms) that updates the search query state in the parent.
- Show a clear button (×) when there is text.

#### 2.5.3 `src/components/filter-tabs.tsx`

- Use shadcn `Tabs` with three values: `All`, `Done`, `Undone`.
- On tab change, update the `status` filter in parent state.

#### 2.5.4 `src/components/sort-controls.tsx`

- A shadcn `Button` that toggles between ascending (↑) and descending (↓) sort order.
- Label: "Priority ↑" or "Priority ↓".

#### 2.5.5 `src/components/task-item.tsx`

- Displays a single task as a shadcn `Card`.
- Contains:
  - shadcn `Checkbox` on the left — toggles `done` status (calls `updateTask`).
  - Task title (with strikethrough styling if done).
  - Priority `Badge` (color-coded: 1–3 green/low, 4–6 yellow/medium, 7–10 red/high).
  - Delete `Button` (trash icon) — calls `deleteTask`.
- Props: `task: Task`, `onUpdate: () => void`, `onDelete: () => void`.

#### 2.5.6 `src/components/task-list.tsx`

- Maps over the task array and renders `<TaskItem>` for each.
- Shows an empty state message when no tasks match.

### Step 2.6: Compose the main page (`src/app/page.tsx`)

This is the main `"use client"` page component. It manages all state and data-fetching:

**State variables:**
```typescript
const [tasks, setTasks] = useState<Task[]>([]);
const [search, setSearch] = useState("");
const [status, setStatus] = useState<StatusFilter>("all");
const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
```

**Data fetching:**
- Use `useEffect` that re-fetches tasks whenever `search`, `status`, or `sortOrder` changes.
- Call `fetchTasks({ status, search, sort_by: "priority", order: sortOrder })`.

**Layout structure:**
```
┌──────────────────────────────────────────┐
│  Header: "TODO App" title                │
├──────────────────────────────────────────┤
│  AddTaskForm                             │
├──────────────────────────────────────────┤
│  SearchBar          │  SortControls      │
├──────────────────────────────────────────┤
│  FilterTabs (All | Done | Undone)        │
├──────────────────────────────────────────┤
│  TaskList                                │
│    TaskItem                              │
│    TaskItem                              │
│    TaskItem                              │
│    ...                                   │
└──────────────────────────────────────────┘
```

### Step 2.7: Styling & polish

- Use Tailwind CSS for layout (flex, grid, spacing, responsive).
- shadcn/ui provides the component styling.
- Add a dark/light theme using shadcn's built-in theme support (via `next-themes`).
- Use `max-w-2xl mx-auto` to center the app content.
- Add subtle transitions on task appear/disappear.
- Make it responsive — single column, works on mobile.

### Step 2.8: Verify frontend

Run: `pnpm --filter frontend dev` (or `cd frontend && pnpm run dev`)

Open: `http://localhost:3000`

Test all features manually:
- [ ] Add a task with title and priority
- [ ] See it appear in the list
- [ ] Toggle done/undone via checkbox
- [ ] Delete a task
- [ ] Search filters the list
- [ ] Filter tabs work (All/Done/Undone)
- [ ] Sort toggles priority order

---

## Phase 3 — Integration & Final Verification

### Step 3.1: Install all workspace dependencies

From the project root:
```bash
pnpm install
```

### Step 3.2: Run both servers

```bash
pnpm dev
```

This runs both `backend` and `frontend` concurrently via the root `dev` script.

### Step 3.3: End-to-end testing checklist

| #  | Test Case                                | Expected Result                          |
|----|------------------------------------------|------------------------------------------|
| 1  | Page loads                               | Seed tasks visible, no console errors    |
| 2  | Add task "Test" with priority 5          | New task appears in list                 |
| 3  | Check the checkbox on a task             | Task shows as done (strikethrough)       |
| 4  | Uncheck the checkbox                     | Task shows as undone                     |
| 5  | Click delete on a task                   | Task removed from list                   |
| 6  | Type in search bar                       | List filters to matching tasks           |
| 7  | Clear search                             | All tasks visible again                  |
| 8  | Click "Done" filter tab                  | Only done tasks shown                    |
| 9  | Click "Undone" filter tab                | Only undone tasks shown                  |
| 10 | Click "All" filter tab                   | All tasks shown                          |
| 11 | Toggle sort order                        | Tasks reorder by priority asc/desc       |
| 12 | Restart backend, reload page             | Data persists from PostgreSQL            |

---

## Phase 4 — Deployment (Render Blueprint)

### Step 4.1: Create `render.yaml` at the project root

This single file declares the entire infrastructure. Render reads it to provision and connect all services automatically.

```yaml
databases:
  - name: todo-db
    plan: free
    databaseName: todo_db
    user: todo_user

services:
  # ── NestJS Backend ─────────────────────────────────────
  - type: web
    name: todo-backend
    runtime: node
    plan: free
    rootDir: backend
    buildCommand: pnpm install && npx prisma generate && npx prisma migrate deploy && pnpm run build
    startCommand: node dist/main.js
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: todo-db
          property: connectionString
      - key: PORT
        value: "8000"
      - key: CORS_ORIGIN
        fromService:
          type: web
          name: todo-frontend
          property: host
          # Render resolves this to the frontend's public URL

  # ── Next.js Frontend ───────────────────────────────────
  - type: web
    name: todo-frontend
    runtime: node
    plan: free
    rootDir: frontend
    buildCommand: pnpm install && pnpm run build
    startCommand: pnpm run start
    envVars:
      - key: NEXT_PUBLIC_API_URL
        fromService:
          type: web
          name: todo-backend
          property: hostport
          # Resolves to https://todo-backend.onrender.com/api
```

> **Note:** The `fromDatabase` and `fromService` references let Render automatically wire `DATABASE_URL` and cross-service URLs without hardcoding.

### Step 4.2: Prepare production configurations

1. **Backend `package.json`** — ensure these scripts exist:
   ```json
   {
     "scripts": {
       "build": "nest build",
       "start": "node dist/main.js",
       "start:dev": "nest start --watch",
       "prisma:migrate": "prisma migrate deploy",
       "prisma:seed": "prisma db seed",
       "prisma:generate": "prisma generate"
     }
   }
   ```

2. **Frontend `package.json`** — ensure these scripts exist:
   ```json
   {
     "scripts": {
       "build": "next build",
       "start": "next start",
       "dev": "next dev --turbopack"
     }
   }
   ```

3. **Backend CORS** — `main.ts` already reads `CORS_ORIGIN` from env (see Step 1.4).

4. **Frontend API URL** — `api.ts` already reads `NEXT_PUBLIC_API_URL` from env (see Step 2.4).

### Step 4.3: Deploy

1. Push the monorepo to a GitHub repository.
2. In the Render dashboard, click **"New Blueprint Instance"**.
3. Connect the GitHub repo — Render detects `render.yaml` and provisions:
   - A managed PostgreSQL database (`todo-db`)
   - A web service for the backend (`todo-backend`)
   - A web service for the frontend (`todo-frontend`)
4. Environment variables are injected automatically via the Blueprint references.
5. On first deploy, the backend `buildCommand` runs `prisma migrate deploy` to create tables.
6. (Optional) Seed production data via Render Shell: `cd backend && pnpm prisma:seed`.

### Step 4.4: Verify production deployment

| #  | Check                                              | Expected                                      |
|----|----------------------------------------------------|-----------------------------------------------|
| 1  | `https://todo-backend.onrender.com/api/tasks`      | Returns JSON (empty array or seeded data)     |
| 2  | `https://todo-frontend.onrender.com`               | Renders the TODO app UI                       |
| 3  | Add / edit / delete tasks                          | CRUD operations persist across page reloads   |
| 4  | Check Render dashboard → `todo-db`                 | Database shows active connections             |

---

## Key Design Decisions

1. **pnpm Monorepo** — A single repository with workspace-managed `frontend/` and `backend/` packages. Root scripts (`pnpm dev`, `pnpm build`) orchestrate both services. This simplifies CI/CD and keeps shared config (e.g., `render.yaml`, `.env.example`) in one place.
2. **Prisma + PostgreSQL** — Replaces in-memory storage. Tasks are persisted in a relational database. Prisma provides type-safe queries, automatic migrations, and a seed script. The `PrismaModule` is `@Global()` so all feature modules can inject `PrismaService`.
3. **Environment-driven configuration** — CORS origin, database URL, API base URL, and port are all read from environment variables. This makes the same code work in local dev, CI, and production without changes.
4. **Render Blueprint (`render.yaml`)** — Infrastructure as Code. A single declarative file provisions the database and both web services. Cross-service references (`fromDatabase`, `fromService`) eliminate manual env var wiring.
5. **NestJS architecture** — Follows the standard Module → Controller → Service pattern. DTOs with `class-validator` decorators handle input validation automatically via the global `ValidationPipe`.
6. **Server-side filtering/sorting** — All filtering, searching, and sorting happens on the backend via query params. Prisma handles this at the database level for efficiency.
7. **shadcn/ui components** — Used for: Button, Input, Card, Checkbox, Badge, Tabs, Select. Provides consistent, accessible, and polished UI out of the box.
8. **No authentication** — Not required for this scope.
9. **Global `/api` prefix** — Set via `app.setGlobalPrefix('api')` in `main.ts` so all routes are under `/api/tasks`.

---

## File Creation Order (for agent execution)

> **IMPORTANT:** Execute in this exact order to avoid dependency issues.

### Phase 0 — Root (do first)
1. Create root `package.json` (workspace config, scripts)
2. Create `pnpm-workspace.yaml`
3. Create `.env.example`

### Phase 1 — Backend
1. Scaffold: `npx -y @nestjs/cli@latest new backend --package-manager pnpm --skip-git --strict`
2. Install deps: `cd backend && pnpm add class-validator class-transformer @prisma/client && pnpm add -D prisma ts-node`
3. Init Prisma: `npx prisma init --datasource-provider postgresql`
4. Write `prisma/schema.prisma` (Task model)
5. Run migration: `npx prisma migrate dev --name init`
6. Create `prisma/seed.ts`
7. Add Prisma scripts to `package.json`
8. Run seed: `pnpm prisma:seed`
9. Delete unused files: `src/app.controller.ts`, `src/app.service.ts`, `src/app.controller.spec.ts`
10. Create `src/prisma/prisma.service.ts`
11. Create `src/prisma/prisma.module.ts`
12. Create `src/tasks/dto/create-task.dto.ts`
13. Create `src/tasks/dto/update-task.dto.ts`
14. Create `src/tasks/dto/query-tasks.dto.ts`
15. Create `src/tasks/tasks.service.ts` (using PrismaService)
16. Create `src/tasks/tasks.controller.ts`
17. Create `src/tasks/tasks.module.ts`
18. Update `src/app.module.ts` — import `PrismaModule` + `TasksModule`
19. Update `src/main.ts` — CORS from env, ValidationPipe, global prefix, port from env
20. Test: `pnpm run start:dev` then `curl http://localhost:8000/api/tasks`

### Phase 2 — Frontend
1. Run `npx -y create-next-app@latest --help` to check flags
2. Scaffold: `npx -y create-next-app@latest ./frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --turbopack`
3. Create `frontend/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8000/api`
4. Init shadcn: `cd frontend && npx -y shadcn@latest init -d`
5. Add shadcn components: `npx -y shadcn@latest add button input badge checkbox card tabs select`
6. Create `src/lib/types.ts`
7. Create `src/lib/api.ts` (reads `NEXT_PUBLIC_API_URL`)
8. Create `src/components/add-task-form.tsx`
9. Create `src/components/search-bar.tsx`
10. Create `src/components/filter-tabs.tsx`
11. Create `src/components/sort-controls.tsx`
12. Create `src/components/task-item.tsx`
13. Create `src/components/task-list.tsx`
14. Update `src/app/globals.css` (keep shadcn imports, add custom styles)
15. Update `src/app/layout.tsx` (add font, metadata)
16. Create `src/app/page.tsx` (main page composing all components)
17. Test: `pnpm run dev`

### Phase 3 — Integration
1. Run `pnpm install` from root
2. Run `pnpm dev` (both services)
3. Run through the testing checklist

### Phase 4 — Deployment
1. Create `render.yaml` at project root
2. Verify backend and frontend `package.json` have correct `build` and `start` scripts
3. Push to GitHub
4. Create Blueprint Instance on Render
5. Verify production deployment
