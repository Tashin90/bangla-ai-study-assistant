# Deployment Guide — Bangla AI Study Assistant

> **Current status: NOT deployed.** This project is deployment-ready only;
> there are no live URLs yet. This guide is for when you decide to publish
> it later. Nothing here has been run against a hosting account.

The included [`render.yaml`](render.yaml) Blueprint creates two free-tier
services on [Render](https://render.com):

| Service | Type | What it runs |
|---|---|---|
| `bangla-study-api` | Python web service (free) | FastAPI backend (`uvicorn app.main:app`), health check `/healthz` |
| `bangla-study-web` | Static site (free) | React + Vite build from `frontend/`, SPA rewrite to `index.html` |

No API keys or paid add-ons are required — the tutor runs on the bundled
knowledge base, so there is no database or external AI service to configure.

## Before You Start

- The code pushed to a GitHub (or GitLab/Bitbucket) repository Render can read.
- A free Render account.
- Local sanity check first (recommended):

  ```bash
  docker compose up --build
  # Web: http://localhost:8080   API health: http://localhost:8000/healthz
  ```

## Step 1 — Create the Blueprint

1. In the Render Dashboard, choose **New → Blueprint**.
2. Select this repository. Render reads `render.yaml` and proposes the two
   services above.
3. Render will **prompt for the two `sync: false` variables**:
   - `CORS_ORIGINS` (on `bangla-study-api`)
   - `VITE_API_URL` (on `bangla-study-web`)

   You won't know the final URLs until the services exist, so enter the
   expected values (Render service names map to
   `https://<service-name>.onrender.com` if the name is available):

   - `VITE_API_URL` = `https://bangla-study-api.onrender.com`
   - `CORS_ORIGINS` = `https://bangla-study-web.onrender.com`

   No trailing slashes. If Render assigns different names/URLs, fix both
   values in Step 2.
4. Click **Apply** and wait for both services to build and deploy.

## Step 2 — Verify and Fix the Cross-Wiring

1. Open `https://bangla-study-api.onrender.com/healthz` — expect a healthy
   JSON response. (Free-tier services sleep when idle; the first request
   after a while can take ~30–60 seconds to wake up.)
2. Open `https://bangla-study-web.onrender.com` and try the tutor chat,
   a quiz, and the math solver.
3. If the web app loads but API calls fail (check the browser console for
   CORS or network errors):
   - Confirm `VITE_API_URL` on **bangla-study-web** equals the API origin
     exactly, then **redeploy the web service** — Vite bakes this value in
     at build time, so changing it without a rebuild has no effect.
   - Confirm `CORS_ORIGINS` on **bangla-study-api** equals the web origin
     exactly (add more origins comma-separated if you use a custom domain),
     then redeploy/restart the API service.

## Step 3 — Smoke Test Checklist

- [ ] `GET /healthz` and `GET /api/health` return OK
- [ ] `GET /api/subjects` lists the seven subjects
- [ ] Tutor chat answers a Bangla question (e.g. “নিউটনের সূত্র বুঝাও”)
- [ ] Quiz generates MCQs with explanations
- [ ] Math solver shows steps for `x^2 - 5x + 6 = 0`
- [ ] Flashcards, formula sheet, and routine planner load
- [ ] Refreshing a deep link on the web app still loads (SPA rewrite)

## Updating Later

Push to the branch Render is watching; both services rebuild automatically.
Remember the one gotcha: **`VITE_API_URL` changes need a web rebuild**, and
**`CORS_ORIGINS` must list every frontend origin** (production, preview,
custom domain) that should be allowed to call the API.

## Free-Tier Notes

- The API service sleeps after inactivity and cold-starts on the next
  request — fine for a student demo, noticeable for real classes. Upgrading
  the API to a paid instance removes sleeping; no code change needed.
- The static frontend does not sleep.
- There is no database, so nothing to back up; content updates ship with
  code deploys.

## Alternatives

The same `docker-compose.yml` runs anywhere Docker does (a VPS, Fly.io,
Railway, etc.): publish `api` on port 8000 and `web` behind your domain,
set `VITE_API_URL` at web build time to the public API origin, and set
`CORS_ORIGINS` on the API to the public web origin.
