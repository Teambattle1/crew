# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> Dette er ét af 22 søsterprojekter under `C:\Users\ThomasSunke\Github\`. Overordnede git/deploy-regler, Supabase-instanser og intro-animations-mønstret står i workspace-rodens `CLAUDE.md` og den globale `~/.claude/CLAUDE.md` — gentages ikke her. Denne fil dækker det LEARN-specifikke.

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

## Hvad LEARN er

Træningsoverblik for Eventday crew-**instruktører** på tværs af de 12 TEAMBATTLE-aktiviteter (TeamChallenge, TeamLazer, … TeamRace). Single-page React-app, live på `learn-eventday` (Netlify). Tre roller-views: eget LEARN-kort (alle), training matrix og kursusflow-editor (kun admin).

## Kommandoer

```bash
npm install
cp .env.local.example .env.local   # udfyld VITE_SUPABASE_ANON_KEY (URL er allerede MAIN)
npm run dev       # Vite dev-server
npm run build     # tsc -b && vite build — typecheck KØRER FØRST, build fejler ved TS-fejl
npm run lint      # ESLint (flad config i eslint.config.js)
npm run preview   # serve dist/
```

Der er **ingen test-runner** i projektet (ingen `test`-script, ingen vitest/jest) — led ikke efter tests. Verificér ændringer i browseren via `npm run dev`. `tsc -b` bruger project references (`tsconfig.app.json` + `tsconfig.node.json`).

## Auth-model (custom — IKKE Supabase Auth)

Dette er den vigtigste ting at forstå før man rører noget data-relateret:

- Login sker via edge function **`ef-verify-code`** med en 4-cifret kode (samme kode som `app.eventday.dk`). Funktionen returnerer et navn; derefter slås employee'en op i `employees`-tabellen på `navn` (se `Login.tsx`).
- Supabase-klienten kører med **`persistSession: false`** (`lib/supabase.ts`) — der er bevidst ingen Supabase-auth-session. Egen session gemmes i `localStorage` under `learn_session` med 30-dages TTL (`lib/session.ts`).
- **Cross-domain SSO (delt nøglekort med MY/WORK):** ved login skriver `Login.tsx` `data.sessionToken` til en cookie `eventday_sso` på `.eventday.dk` (`writeSsoCookie`, 30-dages max-age). Ved opstart, hvis der ikke er en lokal `learn_session`, kalder `App.tsx` → `restoreSessionFromSso()`, som verificerer cookie-token via edge function **`ef-verify-session`** og auto-logger ind. `clearSession()` (logout) sletter både localStorage og SSO-cookien. To edge functions er altså i spil: `ef-verify-code` (kode-login) og `ef-verify-session` (SSO-token). Cookie-domænet sættes kun når `location.hostname` ender på `eventday.dk` — på localhost skrives cookien uden domain-attribut, så SSO test kræver et rigtigt eventday.dk-domæne.
- Admin-status = `is_admin`-kolonnen på employee-rækken.
- **Al adgangskontrol er client-side.** Anon-key'en bruges direkte mod tabellerne, og der er ingen RLS-baseret rolleadskillelse i appen. Antag ikke at "matrix/editor kun for admin" håndhæves server-side.

## Data-flow: central state i App.tsx

`App.tsx` henter **alle fem datasæt** på top-niveau via hooks i `hooks/useLearn.ts` (`useActivities`, `useEmployees`, `useSteps`, `useModules`, `useProgress`) og **prop-driller** dem ned. Der er ingen global store, ingen context, ingen realtime.

Mutations-mønster: komponenterne skriver direkte mod Supabase, og kalder derefter en `onChanged` / `reload*`-callback der re-fetcher det relevante datasæt. Ingen optimistic updates — UI'et opdateres først efter reload. Når du tilføjer en ny mutation, husk at kalde den rette reload-callback, ellers ser brugeren "didn't save".

## Tre views

| `view` | Komponent | Adgang | Formål |
|---|---|---|---|
| `me` | `LearnCard` | alle | Eget (eller en valgt employees) LEARN-kort: 12 aktivitetsrækker med step-cirkler |
| `matrix` | `TrainingMatrix` | admin | Instruktører × steps gitter, klik-celle toggler bestået |
| `editor` | `StepEditor` | admin | Dedikeret kursusflow-editor pr. aktivitet |

**"Preview som crew":** Admin kan toggle `previewAsCrew` (TopBar). `App.tsx` bygger en `effectiveSession` hvor `isAdmin` strippes, så hele UI'et opfører sig som almindeligt crew uden logout. Regel: brug `effectiveSession` / `effectiveAdmin` til alle UI-beslutninger; brug kun det rå `session` / `realIsAdmin` til at vise selve preview-knappen.

## Datamodel (MAIN Supabase — `ilbjytyukicbssqftmma`)

**Delte tabeller** (ejet af andre projekter; LEARN læser, men omstrukturér dem ikke):
- `activities` — kun de 12 officielle ID'er A1–A12 bruges, hentes via `ACTIVITY_ORDER` i `lib/types.ts` (Diverse + TeamWorld filtreres væk).
- `employees` — `is_admin`, `status`, `role`, `color`, `location` (Øst/Vest). TrainingMatrix skjuler admins og `status === "inaktiv"`.

**LEARN ejer `learn_*`:**
- `learn_activity_steps` — ét step pr. (`activity_id`, `step_order`). Felter: `title`, `description`, `icon` (string-key, se `lib/stepIcons.ts`), `requirement_kind` / `requirement_value` / `requirement_text`.
- `learn_step_modules` — læringsmoduler pr. step (`kind`: link/podcast/video/pdf/quiz/other), `module_order`.
- `learn_progress` — **én række pr. (`employee_id`, `step_id`) der er bestået**. Unique constraint på (`employee_id`, `step_id`). `toggleProgress` (i `useLearn.ts`) upserter med `onConflict: "employee_id,step_id"` ved bestået, eller sletter rækken ved ikke-bestået.

**Supabase Storage:** bucket `learn-modules` — fil-uploads (mp3/m4a/mp4/pdf, op til ~100 MB) for moduler; offentlig URL via `getPublicUrl` (se `ModuleEditor` i `LearnCard.tsx`).

## step_order — kritisk invariant (kilde til en tidligere "didn't save"-bug)

Nye steps får **altid** `step_order = max(eksisterende step_order) + 1` — **aldrig** slot-index. Tidligere brugtes slot-index, hvilket kolliderede når step_orders havde huller, så nye steps fik et duplikeret order og blev usynlige. Denne append-logik er **duplikeret to steder**:
- `StepEditor.tsx` → `StepFormModal.save`
- `LearnCard.tsx` → `AdminActionCard.save`

Ændrer du append-logikken, gør det **begge steder**. Genrækkefølge (StepEditor's op/ned-pile) sker ved at **bytte `step_order`-værdier** mellem to nabosteps.

Bemærk også: ved hvert step-save **slettes og genindsættes alle moduler** for step'et (destruktiv erstatning med ny `module_order`) — ikke en diff/upsert.

## To indgange til at oprette/redigere steps

Steps kan oprettes/redigeres både fra `StepEditor` (dedikeret admin-side) **og** inline i `LearnCard`'s `AdminActionCard` (klik på en step-cirkel som admin). Begge skriver til samme tabeller. `AdminActionCard` har ekstra: requirement-editor, fil-upload, og en progress-toggle for den viste employee. Hold de to save-flows konsistente.

**Slot-model i LearnCard:** viser `max(DEFAULT_SLOTS=3, antal steps)` cirkler pr. aktivitet. Admin kan +/- tomme slots, men det er **kun client-side `extraSlots`-state** — ingen DB-skrivning før et step faktisk oprettes. En slot kan ikke fjernes hvis den indeholder et rigtigt step (admin må slette step'et inde i kortet først).

## Design-system

- Farve-tokens som `ed-*` i `tailwind.config.js` (`ed-orange` #d4640a, `ed-navy`, `ed-navy-2/3`, `ed-ink`, `ed-mute`, `ed-line`).
- Genbrugs-klasser i `@layer components` i `index.css`: `ed-card`, `ed-btn`, `ed-btn-orange`, `ed-btn-ghost`, `ed-input`, `ed-label`. Brug disse frem for at style fra bunden.
- **Aktivitets-ikoner** (`lib/activityIcons.tsx`, A1→Trophy osv.) spejler CREW's (CCC) mapping — hold synkroniseret hvis CREW ændrer ikoner. **Step-ikoner** er et separat sæt string-keys i `lib/stepIcons.ts`, renderet af `StepIcon.tsx` (key'en gemmes i DB'ens `icon`-felt).
- `ActivityName` (i LearnCard) splitter "TeamX" → "TEAM" hvid + "X" orange.

## Stack-noter der kan overraske

React **19**, Tailwind **v3** (ikke v4), TypeScript **6**, Vite **8**. `react-router-dom` er en dependency, men appen bruger ikke routing — `view` styres af useState i App.tsx. `Intro.tsx` mountes ved siden af `<App />` i `main.tsx` (ikke inde i App), vises én gang pr. session via `sessionStorage` key `learn_intro_seen`.

## Checklist mode (admin-lag → pakke → Claude Code)

Fra Checklist-kittet (`teambattle-workspace/checklist-kit`) — samme modul som i FLOW, CREW og EventDay. Filerne ligger i `src/components/checklist/`; `cmCore`/`cmCloud`/`cmStyles`/`ChecklistMode` er kopier af kittet og må ALDRIG rettes her (ret i kittet og kopiér ud). `LearnChecklist.tsx` mountes i alle grene af `App.tsx` og gater på den RIGTIGE `session.isAdmin` (så det også virker i «Preview som crew»). Kontakten er knappen med tavle-ikonet i `TopBar` (kun admin) eller `?checklist=1`. App-nøgle `app='learn'` i Supabase MAIN `cm_packages`/`cm_items`. Skærmnøglen er `view`-staten (ingen router) → `cmScreens.ts` (ny visning = én række). Claude retter en pakke med `/checklist dd/mm-A` (`.claude/skills/checklist/SKILL.md`). ESLint-reglen `react-hooks/set-state-in-effect` er slået fra for kit-mappen.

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
