# LEARN — Eventday Crew Training

Træningsoverblik for instruktører i de 12 TEAMBATTLE-aktiviteter.

## Funktioner

- **Mit LEARN** (alle): personligt LEARN-card med 12 aktiviteter og step-progression som ikoner
- **Training Matrix** (admin): instruktører × aktivitets-steps, klik for at toggle bestået
- **Step Editor** (admin): definér kursusflow pr. aktivitet + tilkobl læringsmoduler (link/podcast/video/PDF/quiz)

## Stack

- React 19 + Vite + TypeScript + Tailwind v3
- Supabase (MAIN — `ilbjytyukicbssqftmma`)
- Login via `ef-verify-code` edge function (samme 4-cifret kode som `app.eventday.dk`)

## Tabeller (MAIN Supabase)

- `learn_activity_steps` — steps pr. aktivitet (FK → `activities`)
- `learn_step_modules` — læringsmoduler tilknyttet hvert step
- `learn_progress` — én række pr. (employee, step) der er bestået

## Lokal dev

```bash
npm install
cp .env.local.example .env.local   # udfyld VITE_SUPABASE_ANON_KEY
npm run dev
```

## Deploy

Auto-deploy fra `main` til Netlify-site `learn-eventday`. Env vars sat i Netlify UI.
