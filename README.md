# TODO App — React + TypeScript + Supabase

A full-stack TODO application with a React frontend and a local Supabase backend (PostgreSQL, Auth, Realtime, Storage).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Backend / Database | Supabase (local), PostgreSQL |
| Testing | Vitest, React Testing Library |

## Prerequisites

- **Node.js** >= 18
- **Docker Desktop** (required by Supabase local)
- **npm** (comes with Node.js)
- **Supabase CLI** — install globally:

```bash
npm install -g supabase
```

## Project Structure

```
├── src/
│   ├── main.tsx                    # App entry point
│   ├── App.tsx                     # Root component (state & CRUD logic)
│   ├── components/
│   │   ├── TodoForm.tsx            # Add new todo input
│   │   ├── TodoItem.tsx            # Single todo: display, edit, toggle, delete
│   │   └── TodoList.tsx            # List wrapper with remaining count
│   ├── lib/
│   │   └── supabase.ts             # Supabase client
│   ├── types/
│   │   └── todo.ts                 # Todo TypeScript interface
│   └── __tests__/                  # Component tests
├── supabase/
│   ├── config.toml                 # Supabase local configuration
│   └── migrations/
│       └── 20240101000000_create_todos.sql
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start Docker Desktop

Make sure Docker Desktop is running before starting Supabase:

```bash
# Verify Docker is running
docker info
```

### 3. Start local Supabase

```bash
supabase start
```

This pulls Docker images and starts all Supabase services. On first run it will take a few minutes. The output will show connection details and keys.

### 4. Configure environment variables

Copy the example env file and fill in the keys from `supabase start` output:

```bash
cp .env.example .env
```

Edit `.env` with the values from the Supabase start output:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<from supabase start output>
```

### 5. Run the development server

```bash
npm run dev
```

The app will be available at **http://localhost:5173**.

## Build for Production

```bash
npm run build
```

Output goes to `dist/`. To preview the production build locally:

```bash
npm run preview
```

## Deploy / Host Locally

### Option A: Static file server

The `dist/` folder contains static assets that can be served by any web server:

```bash
# Using serve (npm package)
npx serve dist

# Using Python
python3 -m http.server 3000 --directory dist
```

### Option B: Docker-based hosting

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

```bash
docker build -t todo-app .
docker run -p 8080:80 todo-app
```

### Option C: Vercel / Netlify

Connect your Git repository and set the build settings:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

> When deploying, point the env vars to a hosted Supabase project instead of localhost.

## Scaling Supabase

### Local Development → Hosted Supabase

The local Supabase instance is for development. To scale to production:

1. **Create a hosted project** at [supabase.com](https://supabase.com)
2. **Push your migration** to the hosted project:

```bash
supabase link --project-ref <your-project-id>
supabase db push
```

3. **Update environment variables** in your deployed frontend to point to the hosted URL and keys.

### Database Scaling

- **Connection pooling**: Supabase hosted projects use [PgBouncer](https://www.pgbouncer.org/) in transaction mode by default — handles thousands of concurrent connections
- **Read replicas**: Available on Pro+ plans for offloading read queries
- **Indexes**: Add indexes for frequently queried columns:

```sql
-- Example: index for sorting by creation date
CREATE INDEX idx_todos_created_at ON todos (created_at DESC);

-- Example: index for filtering by completion status
CREATE INDEX idx_todos_completed ON todos (completed);
```

### Scaling the Database Schema

As the app grows, consider these migrations:

```sql
-- Add user ownership (multi-tenancy)
ALTER TABLE todos ADD COLUMN user_id uuid REFERENCES auth.users(id);

-- Update RLS policy to scope per user
DROP POLICY "Allow all operations on todos" ON todos;
CREATE POLICY "Users can manage their own todos" ON todos
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add soft delete
ALTER TABLE todos ADD COLUMN deleted_at timestamp with time zone;

-- Add priority
ALTER TABLE todos ADD COLUMN priority smallint DEFAULT 0;

-- Add due dates
ALTER TABLE todos ADD COLUMN due_date date;
```

### Realtime Updates

Enable real-time sync across clients:

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE todos;
```

Then subscribe in the React app:

```typescript
useEffect(() => {
  const channel = supabase
    .channel('todos-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'todos' }, () => {
      fetchTodos();
    })
    .subscribe();

  return () => { supabase.removeChannel(channel); };
}, []);
```

### Scaling the Frontend

- **CDN**: Serve `dist/` via Cloudflare, AWS CloudFront, or Vercel's edge network
- **Caching**: Set appropriate `Cache-Control` headers for static assets (`index.html`: no-cache, hashed JS/CSS: immutable)
- **Bundle optimization**: Vite auto-splits and tree-shakes; monitor with `npm run build` output

## Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch
```

32 tests across 4 test files covering all components.

## Useful Supabase Commands

| Command | Description |
|---------|-------------|
| `supabase start` | Start all local services |
| `supabase stop` | Stop all services (data preserved) |
| `supabase stop --no-backup` | Stop and wipe all data |
| `supabase status` | Show running services and keys |
| `supabase db reset` | Reset database and re-run migrations |
| `supabase migration new <name>` | Create a new migration file |
| `supabase db diff` | Show schema diff |
| `supabase db push` | Push migrations to hosted project |

## Local Services (after `supabase start`)

| Service | URL |
|---------|-----|
| API (REST) | http://127.0.0.1:54321/rest/v1 |
| Supabase Studio | http://127.0.0.1:54323 |
| PostgreSQL | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |

## License

[MIT](LICENSE)
