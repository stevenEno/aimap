# AI Tool Map

Browse AI tools and share community ideas. A curated, searchable directory of AI tools with community-driven idea sharing.

## Tech Stack

- **Frontend:** React + Vite (TypeScript)
- **Styling:** Tailwind CSS
- **Backend/Auth:** Supabase (PostgreSQL + RLS)
- **Unit Tests:** Vitest
- **E2E Tests:** Playwright

## Prerequisites

- Node.js 20+
- npm
- Supabase account (free tier works)

## Setup

1. **Clone and install**

   ```bash
   git clone <repo-url>
   cd aimap
   npm install
   ```

2. **Create Supabase project**

   - Go to [supabase.com](https://supabase.com) and create a new project
   - In the SQL editor, run the contents of `supabase/schema.sql`

3. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Fill in your Supabase project URL and anon key from the Supabase dashboard (Settings > API).

4. **Start dev server**

   ```bash
   npm run dev
   ```

   Runs on [http://localhost:3005](http://localhost:3005)

## Testing

**Unit tests**

```bash
npm test
```

**E2E tests** (mocks all API calls — no live Supabase required)

```bash
npm run test:e2e
```

E2E tests use `.env.test` for environment variables. All Supabase calls are intercepted by Playwright route mocks.

## Deployment

1. Push to GitHub and connect the repo to [Vercel](https://vercel.com)
2. Set build command to `npm run build` and output directory to `dist`
3. Add environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

## Port

Dev server runs on port **3005**.
