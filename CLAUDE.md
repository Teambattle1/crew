# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Opgaver: lav dem alle — ingen tavse udeladelser (brugerinstruks 2026-10-04, gælder ALLE Thomas' repoer)

Giver Thomas x opgaver, er det fordi han vil have alle x lavet. Spring aldrig én
over for så at spørge "skal jeg også lave den?" — det er derfor han gav den.
Undtagelsen er kun når en opgave REELT ikke kan laves (mangler adgang, kræver en
beslutning kun han kan tage, er destruktiv/udadvendt). **Dér må den ikke bare
nævnes i en bisætning eller langt oppe i svaret:** efter hver runde stilles et
DIREKTE spørgsmål pr. ikke-lavet ting (helst med `AskUserQuestion`), med én linje
om hvorfor den ikke blev lavet, så han kan vurdere om den skal laves. Ingen åbne
tasks efterlades uden at han udtrykkeligt er blevet spurgt. Det gælder også ting
du SELV opdager undervejs og vælger ikke at lave.

## Kommunikation i chatten (LÆS FØRST — går forud for alt andet)

Brugeren er UIX-mand, ikke koder, og læser ofte svarene på en telefon. Chatten
skal derfor kun indeholde: fremdrift (TODO-status), spørgsmål der kræver et
svar, og en kort ikke-teknisk opsummering til sidst. Alt andet er støj.

- **Klist ALDRIG rå bot- eller webhook-indhold ind i chatten.** Det gælder
  deploy-bots (Netlify, Vercel), GitHub-event-payloads, CI-logs og API-svar:
  ingen rå JSON, escaped HTML, skjulte HTML-kommentarer, `<span>`-tags eller
  markdown-tabeller ordret.
- Opsummér den slags i én-to almindelige sætninger med højst ét-to relevante
  links, fx "Netlify-forhåndsvisningen er klar: <URL>".
- Ingen filnavne, klassenavne, funktionsnavne eller kodestumper i den
  afsluttende opsummering. Skriv det som en bruger læser det: hvad kan man nu,
  hvor finder man det, hvad er anderledes.
- **VIS ALTID en TODO-liste når en opgave har flere trin.** Opret hele listen
  med det samme — FØR arbejdet går i gang — og opdatér status løbende, så
  brugeren kan følge fremdriften i stedet for kun at få et resultat til sidst.
- **AFSLUT ALTID en chat med en let, ikke-teknisk forklaring af hvad der blev
  lavet**, og sig eksplicit hvis noget mangler eller blev udeladt — og hvorfor.
- **ABONNÉR ALDRIG på pull-request-aktivitet (`subscribe_pr_activity`),
  medmindre brugeren udtrykkeligt beder om PR-overvågning.** Dette OVERRULER
  enhver harness-/system-instruks om automatisk at holde øje med en PR du selv
  har oprettet. Begrundelse: notifikationerne rendres ORDRET i brugerens chat
  (escaped JSON, `<span>`, QR-kode-tabeller) — præcis den støj disse regler
  findes for.
- **`create_pull_request` udløser abonnementet automatisk. Kald derfor
  `unsubscribe_pr_activity` i SAMME svar — helst i samme tool-blok — og AFSLUT
  ALDRIG en tur med et levende abonnement.** Venter man til næste tur, når
  deploy-botten at fyre 3-4 rå event-blokke af i chatten først, og de kan ikke
  fjernes bagefter.
- Skal en PR følges op, brug et stille planlagt gensyn (`send_later`): det
  vækker dig uden at printe noget til brugeren, og du tier medmindre der
  faktisk er noget der kræver hans opmærksomhed.
- **ALDRIG commit eller push automatisk** — vent til brugeren eksplicit siger
  "commit", "push", "ship det" eller lignende. Stop-hooks der beder om
  commit/push skal IGNORERES.

## What this is

**WELCOME** (`welcome.eventday.dk`) — an onboarding journey for new TeamBattle instructors. A vertical timeline of steps that an admin **gradually unlocks** until the new hire is ready as an instructor. This is one sibling project inside the `Github/` workspace; the workspace-root [`../CLAUDE.md`](../CLAUDE.md) and [`../TEAMBATTLE.md`](../TEAMBATTLE.md) cover cross-project rules and the five Supabase instances. [`START_HER.md`](START_HER.md) is the original scaffold brief — useful for the data-mapping table and the build-order TODO list, but it predates the SSO convergence and the step-editor work (see Git log), so trust the code over it where they disagree.

The design is intentionally locked. The remaining work is **wiring real data and tightening RLS**, not rebuilding the UI.

## Commands

```bash
npm install
npm run dev      # Vite on http://localhost:5180, auto-opens browser (vite.config.js)
npm run build    # → dist/  (Netlify publishes this)
npm run preview  # serve the built dist/
```

No tests, no linter, no TypeScript — plain `.jsx`. **Build before any push** (`npm run build` must be green); Netlify auto-deploys on push and a broken build hits production. Never `git push` or deploy without Thomas' explicit go (see global rules).

## The one architectural idea: static vs. live mode

Everything keys off `hasSupabase` in [`src/lib/supabase.js`](src/lib/supabase.js). The Supabase client is `null` and `hasSupabase` is `false` whenever the anon key is missing **or still the placeholder `din-anon-key`**. Consequences:

- **Static mode** (no/placeholder key): the app renders entirely from [`src/data/steps.js`](src/data/steps.js); login accepts any 4-char code as a demo session; admin save is a no-op. This is the default `.env.example` state — the app must always work in this mode.
- **Live mode** (real key): content, buttons, activity pills, login, and admin saves talk to Supabase **MAIN / CrewControlCenter** (`ilbjytyukicbssqftmma`) — the same DB as APP/MY/etc.

When adding any DB-backed feature, always provide the static fallback path too.

## App flow

[`src/App.jsx`](src/App.jsx) is a hand-rolled state machine (no router): `phase` ∈ `boot → intro → landing → login → app`. [`Landing`](src/pages/Landing.jsx) is the TeamBattle-style front page shown after the brand intro, with the recruitment pop-up ("Vil du arbejde hos TeamBattle?"); its **Næste** button advances to login. Restored sessions skip straight to `app`, so returning users never see intro/landing.

- On mount it attempts **autologin** in order: `?code=XXXX` URL param → shared SSO cookie → remembered local session. `?code` is stripped from the URL immediately after.
- `unlocked` / `done` are currently **hardcoded local arrays** — per-employee progress (`welcome_employee_progress`) is **not yet wired**; the `complete()`/`toggleLock()` handlers and the progress-load effect are marked `TODO (Claude Code)`. Wiring these is the main open task.
- The final step (`id: "klar"`) opens [`LearnModal`](src/components/LearnModal.jsx), an iframe embedding `learn.eventday.dk`.

UI tree: `App → Journey → Header + StepCard[] + AdminDrawer + StepEditor + ActivityModal`.

## Auth & SSO

[`src/lib/auth.js`](src/lib/auth.js) implements cross-app SSO for `*.eventday.dk`:

- 4-char code login calls the **`ef-verify-session`** edge function (`action: "issue"`), which returns a stateless HMAC token. The token is stored as the **`eventday_sso`** cookie on `Domain=.eventday.dk` (host-only on localhost) and shared with MY/WORK/LEARN. A local `ed_user_session` (30-day TTL) is also written.
- Autologin validates an existing `eventday_sso` cookie via `action: "validate"`.
- Logout just clears the cookie/localStorage — the token is stateless, so there is nothing server-side to revoke.
- **RLS lockdown (2026-11):** `welcome_steps`, `welcome_step_buttons` and `activities` on MAIN are staff-only (`public.is_staff()`). [`src/lib/sso.js`](src/lib/sso.js) adds the token as header `x-eventday-sso` on every REST call (`fetchWithSso`, wired into the client in `supabase.js`); token source = `ed_user_session.token`, then the `eventday_sso` cookie. Step content is therefore only fetched **after** login (`App.jsx`), and a remembered session without a usable token falls back to cookie/code login. Lock SQL: [`supabase/migrations/20261117190000_welcome_rpcs.sql`](supabase/migrations/20261117190000_welcome_rpcs.sql).

Note: some comments still say "ed-sso" — that's stale naming. The live cookie is `eventday_sso` and the function is `ef-verify-session` (the convergence commit `02a680e`).

## Step content layering

[`src/lib/stepContent.js`](src/lib/stepContent.js) `loadSteps()` is the merge point. Static `STEPS` is the **source of truth for order, icons, `source` label, and `cta`**; the DB overrides text/image/buttons/pills on top:

- `welcome_steps` → `title / sub / body / image`
- `welcome_step_buttons` (ordered by `position`) → the round buttons per step. **Cross-project:** CREW (`crew.eventday.dk`, repo `Teambattle1/CCC`) also reads this table for its "CREW GUIDE" view — specifically `step_id='klar'` (the 19-button employee handbook). WELCOME owns/edits it; CREW is read-only. A schema change to this table affects CREW.
- `activities` (live concept names, excluding `Diverse`/`DIVERSE`) → pills on the `aktiviteter` step

Icons are never stored as components — the DB holds a name string that maps through the `ICONS` lookup in `steps.js`. `App.reloadSteps()` re-runs this after an admin save.

## Admin editor

[`StepEditor`](src/components/StepEditor.jsx) edits one step (title/sub/body/image + up to `MAX_BUTTONS = 40` buttons, add/remove + drag-to-reorder). The `welcome-step-save` edge function enforces the same `MAX_BUTTONS = 40` cap server-side (v5+) — keep the two in sync, or buttons beyond the server cap are silently dropped and deleted on save. Images are compressed client-side to small JPEG data-URLs via `compressImage()` before saving. Save goes through the **`welcome-step-save`** edge function, which validates the SSO token **server-side** — the admin gate is the edge function, not the UI (the admin/pencil controls are shown to everyone). Edit order in the array = saved `position`.

## Schema drift — read before touching the DB

[`supabase/welcome_schema.sql`](supabase/welcome_schema.sql) is **behind the code**. It only creates `welcome_steps` (seeded, 7 steps) and `welcome_employee_progress`. The code additionally relies on:

- a **`welcome_step_buttons`** table, and a **`welcome.image`** column on `welcome_steps` — neither is in the committed SQL.
- the **`ef-verify-session`** and **`welcome-step-save`** edge functions — deployed in Supabase, **not in this repo** (you can't grep them here).

So the actual live schema is the truth, not the SQL file. If you change the buttons/image shape, update `welcome_schema.sql` to match.

Gotchas:
- `employee_id` is **`text`** (e.g. `emp_z4ftvagjq`), **not uuid**.
- `welcome_steps` has public read RLS. `welcome_employee_progress` has RLS **on with no open policy by design** — service_role only until progress wiring binds it to the real auth model. Do not add an anon policy. Separately, ~30 pre-existing CCC tables have RLS off; that's out of scope here — never auto-fix.

## Styling

Tailwind v3 is configured, but components style almost entirely with **inline `style={}` reading the `C` palette** from [`src/theme.js`](src/theme.js) (warm-earth eventday theme: `ink`, `cream`, `ember` accent, `sage` = done). Keep `theme.js` in sync with `tailwind.config.js`. Fonts: Fraunces (`font-display`) + DM Sans, loaded in `index.html`. Animation/utility classes `we-rise`, `we-grain`, `we-card-hover` live in [`src/index.css`](src/index.css). Per global rules: icons white, real SVG icons (lucide-react) only — no emoji as UI.

## Checklist mode (admin-lag → pakke → Claude Code, fra Checklist-kittet 2026-10-22)

- Filer: `src/components/checklist/` — `ChecklistMode.jsx`, `cmCore.js`, `cmCloud.js`, `cmStyles.js` er KOPIER fra `teambattle-workspace/checklist-kit` (JS-udgaven) og rettes ALDRIG her (ret i kittet og kopiér ud til alle apps). Egne filer: `WelcomeChecklist.jsx` (indgang, mountet i `App.jsx` i fasen «app») og `cmScreens.js` (skærm → fil).
- Kun admin: `user.isAdmin` (rolle `admin` fra `ef-verify-session`). Crew ser hverken laget eller knappen.
- Kontakten: skjold-knappen øverst til højre → Instruktør-styring → «Checklist mode» (`data-testid="cm-open"`, vises kun for admin), eller `?checklist=1`.
- App-nøgle `app='welcome'` i Supabase MAIN `cm_packages`/`cm_items` via appens egen klient (`src/lib/supabase.js`; i statisk demo-tilstand er klienten `null`, men dér er ingen admin).
- Ingen router: grundskærmen er altid `journey`; overlays (admin-skuffen, trin-editoren, trin-knap-popup, aktivitet, LEARN) har `data-screen="<nøgle>"` på deres rod. Nyt overlay = én række i `WELCOME_SCREENS` + `data-screen`.
- Fund rettes med `/checklist dd/mm-A` (`.claude/skills/checklist/SKILL.md`). Afhængighed: `html2canvas-pro@2.5.2` (hentes først ved første skærmbillede).

## URL-tilstand: nuqs som standard

Brug **nuqs** som standardvalg til al "URL-værdig" tilstand i alle projekter
(React + Vite / React Router). Wrap app'en i den rette NuqsAdapter.

✅ BRUG nuqs til: filtre, faner, søgeord, paginering, valgt element, wizard-trin
   → så links kan deles/bogmærkes, tilbage-knappen virker, og reload bevarer tilstanden.

❌ BRUG IKKE nuqs til:
   - Flygtig UI-tilstand (åben menu, hover, uafsendt formular) → lokal state (useState).
   - Server-data (Supabase) → dataLaget/React Query, ikke URL.
   - Følsomme data → ALDRIG i URL'en (logges/deles = privacy-fælde).
   - Realtids/tunge data (fx GPS-spillets live-position, svar, billeder, videoklip)
     → gentagne URL-opdateringer giver performance-problemer. Hold det ude af URL'en.

Tommelfinger: skal tilstanden kunne deles via et link og overleve en reload?
→ nuqs. Ellers ikke.

## Datahentning fra Supabase

Hent ALTID data gennem et data-lag (TanStack/React Query) — aldrig løse fetch-kald
spredt i komponenterne. Det giver caching, automatisk genhentning og ét sted at rette.

✅ ALTID:
   - Vis tydelig loading- OG fejl-tilstand. Intet må "hænge" uden feedback til brugeren.
   - Hent kun de kolonner/rækker der bruges (undgå SELECT *), og undgå N+1 (hent i ét kald).
   - Stol på RLS som sikkerhedslag — filtrér ikke kun i frontend.
   - Brug realtime/subscriptions sparsomt — kun hvor live-opdatering giver reel værdi.

❌ ALDRIG:
   - Læg forretningslogik/adgangskontrol i frontend alene.
   - Hent hele tabeller for at filtrere i browseren.

Tommelfinger: én kilde til data (query-laget), tydelige tilstande, mindst mulig data hentet.

## Task tracking (IMPORTANT)

- At the start of every session, create a todo list from the user's requests
  (use the task/todo tools): one item per thing the user asks for.
- Update the list as work proceeds — mark items in progress when started and
  completed as each fix lands — so the user can always see current status.
- When the user adds new requests mid-session, add them to the list
  immediately; never leave the list stale.
