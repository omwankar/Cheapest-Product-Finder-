# Deploy Backend to Render

This guide deploys the **FastAPI + Playwright** backend from GitHub to [Render](https://render.com).

> **Important:** Use at least the **Starter** plan ($7/mo) for the web service. The free tier has only 512 MB RAM — Playwright/Chromium usually needs more and searches may crash.

---

## Option A — Blueprint (fastest)

1. Push this repo to GitHub (already done).
2. Go to [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
3. Connect GitHub and select repo: `omwankar/Cheapest-Product-Finder-`.
4. Render reads `render.yaml` and creates:
   - **Web Service** `cheapest-finder-api` (Docker)
   - **PostgreSQL** `cheapest-finder-db`
5. Click **Apply**. Wait for the first deploy (~5–10 min; Playwright install is slow).
6. When live, open: `https://cheapest-finder-api.onrender.com/health`  
   You should see: `{"status":"healthy",...}`

---

## Option B — Manual setup (step by step)

### Step 1 — Create PostgreSQL

1. Render Dashboard → **New** → **PostgreSQL**
2. Name: `cheapest-finder-db`
3. Database: `cheapest_finder`
4. Region: **Singapore** (closest to India)
5. Plan: **Free** (fine for dev/demo)
6. Click **Create Database**
7. Copy the **Internal Database URL** (use this for the web service in the same region)

### Step 2 — Create Web Service (Docker)

1. **New** → **Web Service**
2. Connect GitHub → select `Cheapest-Product-Finder-`
3. Settings:

| Field | Value |
|-------|--------|
| **Name** | `cheapest-finder-api` |
| **Region** | Singapore |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | **Docker** |
| **Instance Type** | **Starter** (recommended) |

4. **Environment Variables** — add these:

| Key | Value |
|-----|--------|
| `DATABASE_URL` | Paste **Internal** Postgres URL from Step 1 |
| `ENVIRONMENT` | `production` |
| `DEBUG` | `false` |
| `ALLOWED_ORIGINS` | `https://your-frontend-url.com` (or `http://localhost:5173` for now) |
| `SCRAPER_AMAZON_ENABLED` | `true` |
| `SCRAPER_FLIPKART_ENABLED` | `true` |
| `SCRAPER_TIMEOUT_SECONDS` | `45` |

5. **Health Check Path:** `/health`
6. Click **Create Web Service**

### Step 3 — Wait for deploy

First build installs Python deps + Chromium + trains ML models. Check **Logs** for errors.

### Step 4 — Test the API

```text
GET https://YOUR-SERVICE.onrender.com/health
GET https://YOUR-SERVICE.onrender.com/api/search?q=Laptop+under+50k
```

First search may take 30–60 seconds (live scrape from Amazon/Flipkart).

---

## Optional — Redis cache

1. **New** → **Key Value** (Redis)
2. Copy the **Internal Redis URL**
3. Add to web service env: `REDIS_URL=redis://...`

Without Redis, the app still works; caching is just disabled.

---

## Connect your frontend later

When you deploy the React app (Vercel, Netlify, etc.):

1. Set build env: `VITE_API_URL=https://YOUR-SERVICE.onrender.com/api`
2. Update Render env: `ALLOWED_ORIGINS=https://your-frontend.vercel.app`
3. Redeploy the frontend

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Build fails on Playwright | Ensure **Docker** runtime is selected (not Native Python) |
| Service crashes on search | Upgrade to **Starter** or higher RAM |
| `CORS` errors in browser | Add your frontend URL to `ALLOWED_ORIGINS` |
| Database connection error | Use **Internal** DB URL, not External |
| Slow cold start (free tier) | First request after idle wakes the service (~30s) |

---

## Redeploy after code changes

Push to `main` on GitHub — Render auto-deploys if auto-deploy is enabled.
