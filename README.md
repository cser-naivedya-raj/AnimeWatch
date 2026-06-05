# AnimeWatch - Anime Watchlist Manager 📺✨

A premium, dark-themed, and offline-capable PWA anime watchlist application. Track, rate, and manage your watch progress inside a beautiful glassmorphic layout. Built as a single-page application using React, TypeScript, Vite, and Vanilla CSS, with backend synchronization powered by Supabase.

## Features

1. **Authentication**
   - User account signup and sign-in using Supabase Auth.
   - Persistent user sessions (auto-sign-in on return).
   - Protected layout that prevents access without an authenticated account.
2. **Watchlist Management**
   - Add anime manually with titles, status, progress, start/end dates, cover URLs, ratings, and notes.
   - Quick episode progress increment/decrement buttons with automated completion triggers (e.g., status changes to "Completed" when progress matches total episodes).
   - Search by title, status filter tabs, and multiple sort modes (recency, rating, progress, alphabet).
   - Edit modal to update record fields, and confirmable deletion.
3. **Interactive Dashboard**
   - Core metrics: Total tracked anime, active Watching count, Completed count, and Total episodes watched.
   - Visual SVG-based progress ring showing the overall watchlist completion rate.
   - "Continue Watching" quick action deck for currently watching entries.
   - Recent Activities panel that displays database-synchronized logs of your actions.
4. **PWA & Offline Capability**
   - Installs as a standalone application on mobile home-screens and desktops.
   - Custom Service Worker (`sw.js`) utilizing a stale-while-revalidate strategy for quick loading and offline app shell caching.
   - PWA installation prompt banner shown on the dashboard when installation is available.
5. **Modern Anime UI**
   - High-fidelity dark mode palette featuring glowing pink/violet accent hues.
   - Backdrop-blurred card layers (glassmorphism) and smooth, non-intrusive micro-animations.

---

## Tech Stack

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite 8](https://vite.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: Vanilla CSS (Global Variables, CSS Modules)
- **Backend/Auth**: [Supabase](https://supabase.com/)
- **PWA**: Standard Service Worker & Web App Manifest

---

## Getting Started

### 1. Database Setup (Supabase)

You will need an active Supabase project. If you don't have one, create a free project at [supabase.com](https://supabase.com).

1. Open your Supabase project dashboard.
2. Navigate to the **SQL Editor** tab in the left sidebar.
3. Click **New Query** to open a blank editor.
4. Open the [supabase_schema.sql](file:///c:/Users/naive/Desktop/AnimeWatch/supabase_schema.sql) file in this repository, copy all the SQL code, and paste it into the Supabase editor.
5. Click **Run** (or press `Ctrl + Enter` / `Cmd + Enter`).
   * This query creates:
     * `anime_entries` table.
     * `activities` table.
     * Row-Level Security (RLS) policies allowing users to read and write only their own records.
     * Trigger functions to automatically log actions to `activities` whenever entries are added, status is modified, progress is updated, or records are deleted.

### 2. Environment Variables

1. Copy `.env.example` to a new file named `.env`:
   ```bash
   cp .env.example .env
   ```
2. Retrieve your credentials from Supabase:
   - Go to your Supabase project **Project Settings** -> **API**.
   - Copy the **Project URL** (`VITE_SUPABASE_URL`).
   - Copy the **anon / public** API Key (`VITE_SUPABASE_ANON_KEY`).
3. Open `.env` and insert your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-api-key-here
   ```

### 3. Local Installation & Launch

Install the node packages and spin up the Vite development server:

```bash
# Install package dependencies
npm install

# Run the dev server on http://localhost:5173
npm run dev
```

To build and run the production version locally to test Service Worker registration:

```bash
# Build the application
npm run build

# Preview the built application
npm run preview
```

---

## Deployment Instructions (Vercel)

The codebase is optimized for seamless deployment to Vercel as a Vite Single Page Application.

### Option A: Deployment via Vercel Git Integration (Recommended)

1. Push your local workspace directory to a new repository on **GitHub**, **GitLab**, or **Bitbucket**.
2. Log in to [vercel.com](https://vercel.com).
3. Click **Add New** -> **Project**.
4. Import your repository.
5. In the configuration stage, specify:
   - **Framework Preset**: `Vite` (Vercel detects this automatically).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Expand the **Environment Variables** accordion and add:
   - `VITE_SUPABASE_URL` = `<your_supabase_url>`
   - `VITE_SUPABASE_ANON_KEY` = `<your_supabase_anon_key>`
7. Click **Deploy**. Vercel will build the React bundle and deploy it.

### Option B: Deployment via Vercel CLI

If you have the Vercel CLI installed:

```bash
# Log in to Vercel
vercel login

# Initialize and link project (follow prompts)
vercel

# Add environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# Deploy to production
vercel --prod
```

### PWA Note on Vercel
For PWA capabilities (Service Workers and manifest installation prompts) to work, the app **must be served over HTTPS**. Vercel automatically sets up free SSL certificates on all deployed routes, enabling instant PWA installation triggers out-of-the-box.
# AnimeWatch
