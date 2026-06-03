# START HER — welcome.eventday.dk

Onboarding-rejse for nye TeamBattle-instruktører. Et site i eventday-stil med
intro-animation, login og en tidslinje, hvor admin **løbende åbner op** for afsnit,
indtil den nye medarbejder er klar som instruktør.

> Denne mappe er et færdigt scaffold. Designet er låst (se prototypen). Claude Code
> skal primært **wire rigtige data** og **stramme RLS** — ikke bygge UI'et forfra.

---

## Stack & konventioner
- React 18 + Vite + Tailwind v3 + Supabase + Netlify
- Dev kører på **port 5180** og **åbner browser automatisk** (sat i `vite.config.js`)
- **Aldrig `git push`** uden besked. Kun lokale commits — vis commit-besked først.
- **Aldrig deploy** uden Thomas' go.

## Kom i gang
```bash
npm install
cp .env.example .env      # indsæt VITE_SUPABASE_ANON_KEY
npm run dev               # åbner http://localhost:5180
```
Basen er **CrewControlCenter** direkte: `ilbjytyukicbssqftmma`.
Kører uden key også — så vises statisk indhold fra `src/data/steps.js`.

## Database
Kør `supabase/welcome_schema.sql` i SQL Editor. Den laver:
- `welcome_steps` — trin-katalog (seedet med 8 trin)
- `welcome_employee_progress` — status pr. medarbejder (`locked` / `open` / `done`)

Resten af onboarding-indholdet **genbruges** fra eksisterende tabeller:

| Trin | Henter fra |
|---|---|
| Login | `landing_user_access` · `landing_user_codes` · `access_codes` → `employees` |
| Profil & tilgængelighed | `employees` · `work_availability` |
| Sådan arbejder vi | `guide_sections` · `cars` |
| Udstyr & materiel | `gear` · `geartypes` · `gear_boxes` · `pallets` |
| Vores aktiviteter | `activities` |
| Træningsmodul | `courses` · `course_chapters` · `learn_activity_steps` · `learn_step_modules` · `learn_progress` |
| Er du klar? (quiz) | `quizzes` · `quiz_questions` · `quiz_question_options` · `quiz_result` · `remediation_quiz` |
| Admin låser op | `welcome_employee_progress` (status) |

---

## TODO — byggerækkefølge

- [ ] Kør `welcome_schema.sql` + bekræft `employees.id` er uuid
- [ ] Login: verificér mod `landing_user_access` + slå `employees` op → sæt `user.employeeId` (`pages/Login.jsx`)
- [ ] App: hent `welcome_employee_progress` ved login → byg `unlocked` / `done` arrays (`App.jsx`)
- [ ] `complete(i)` → upsert status `done` + `completed_at`
- [ ] `toggleLock(i)` → upsert status `open`/`locked` (kun admin) + `unlocked_at`
- [ ] Trin "Sådan arbejder vi": hent rigtige `guide_sections` ind i body
- [ ] Trin "Vores aktiviteter": hent `activities` (14) som pills/liste
- [ ] Trin "Træningsmodul": link til eksisterende `learn_*` forløb + vis `learn_progress`
- [ ] Trin "Quiz": kobl til `quizzes` + skriv resultat til `quiz_result`
- [ ] Trin "Du er klar": når alt = done → sæt instruktør-status (`training_access` / `activity_progress`)
- [ ] Admin-rolle: stram RLS til jeres model (`ccc_permissions` / `users.role`)
- [ ] Netlify: domæne `welcome.eventday.dk` (deploy KUN efter go)

## ⚠️ Sikkerhed
30 tabeller i CrewControlCenter har **RLS slået fra** (bl.a. `employees`, `gear`,
`activity_progress`, `work_availability`). Inden welcome går live skal de have
politikker. SQL'en her aktiverer RLS på de **nye** welcome-tabeller — de
eksisterende skal håndteres separat (auto-ret intet; tilføj policies bevidst).

## Filer
```
src/
  App.jsx              phase-routing + state + Supabase-hooks (TODOs)
  pages/Intro.jsx      animeret intro
  pages/Login.jsx      login-kort
  pages/Journey.jsx    tidslinje
  components/Header    progress + admin-knap
  components/StepCard  ét trin (locked/open/done + udfold)
  components/AdminDrawer  admin tænder/slukker afsnit
  data/steps.js        trin-definitioner + fallback-indhold + ICONS
  lib/supabase.js      klient (valgfri — statisk uden key)
  theme.js             palette
```
