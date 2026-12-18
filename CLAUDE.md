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


## Hvad CREW er

**CREW** (`crew.eventday.dk`) er ÉN indgang for Eventday/TeamBattle-crew. Projektet samler to tidligere apps (2026-12-18), som hver blev deres eget repo:

| Sektion | Rute | Tidligere | Hvad |
|---|---|---|---|
| Hjem | `/` | — (ny) | Forside med fire indgange: Velkommen, LEARN, Spørg håndbogen og en genvej til MY (my.eventday.dk) |
| Velkommen | `/velkommen` | `Teambattle1/welcome` (`welcome.eventday.dk`) | Onboarding-rejsen: lodret tidslinje af trin som admin gradvist låser op |
| LEARN | `/learn`, `/learn/matrix`, `/learn/kursusflow` | `Teambattle1/learn` (`learn.eventday.dk`) | Træningskort for de 12 TEAMBATTLE-aktiviteter, training matrix og kursusflow-editor |
| Aktivitetssider | `/teamlazer/` osv. | `learn/public/` | Statiske HTML-sider (pointskemaer, infografikker) i `public/` |

Hele CREW kører i **TeamBattle-stil** (2026-12-18, som app.eventday.dk): sort `#0a0a0a`, neon-orange `#ff6600`, Inter, runde lysende knapper. LEARN + CREW-skallen bruger Tailwind (`ed-*` er remappet til TeamBattle-farverne, plus `battle-*` og `shadow-neon*`). Velkommen bruger stadig inline `style={}` med `C` fra `src/features/welcome/theme.js` — paletten er nu mørk (nøglenavnene `ink`/`cream` er bevaret: `ink` = lys tekst, `cream` = sort baggrund, `tile` = mørke ikonfliser, `onAccent` = hvid tekst på orange). Skærmene er pakket i `.crew-welcome` (`welcome.css`).

Kildekode-historikken fra de to gamle repos er flettet ind i dette repo (git-merge), så `git log` rækker tilbage.

## Kommandoer

```bash
npm install
cp .env.example .env.local   # udfyld VITE_SUPABASE_ANON_KEY for live-data
npm run dev       # Vite på http://localhost:5180
npm run build     # tsc -b && vite build — typecheck kører først
npm run lint      # ESLint (kun .ts/.tsx)
npm run preview
```

Ingen test-runner. Verificér i browseren. **`npm run build` skal være grøn før push** — Netlify auto-deployer fra `main`.

## Struktur

```
src/
  App.tsx              CREW-skallen: boot → intro → forside → login → ruter
  app/Home.tsx         CREW-forsiden
  app/CrewNav.tsx      fast bundmenu (Hjem · Velkommen · LEARN · Log ud)
  shared/
    supabase.ts        ÉN Supabase-klient (MAIN) + hasSupabase
    sso.ts             SSO-token, cookie, x-eventday-sso-header
    auth.ts            ét login for hele CREW (CrewSession)
    checklist/         Checklist mode-kittet (TS) + CrewChecklist/cmScreens
  features/welcome/    Velkommen (plain .jsx, uændret design)
  features/learn/      LEARN (.tsx)
public/                LEARN's statiske aktivitetssider
docs/personalehaandbog/ kilden til håndbogssøgningen (plakater, erklæring)
supabase/              WELCOME's schema-SQL (se "Schema drift")
```

TypeScript har `allowJs` (uden `checkJs`), så Velkommen-delen kan blive i `.jsx`.

## Login & SSO (fælles — `src/shared/auth.ts`)

Ét login for hele appen. **Ikke** Supabase Auth.

- 4-tegns kode → edge function **`ef-verify-session`** (`action: "issue"`) → stateless HMAC-token + navn, rolle, employeeId. Afviser den koden, prøves LEARN's gamle flow **`ef-verify-code`** som reserve, så ingen kode der virkede før holder op med at virke.
- Efter login slås rækken i `employees` op (på id, ellers navn). Tokenet skal være sat FØR opslaget (RLS).
- Tokenet gemmes i cookien **`eventday_sso`** på `.eventday.dk` (delt med APP/MY/WORK) og i localStorage **`crew_session`** (30 dage). De gamle nøgler `ed_user_session`/`learn_session` ryddes ved logout.
- Autologin i rækkefølgen: `?code=XXXX` i URL'en (fjernes straks) → husket session → delt SSO-cookie (`action: "validate"`; både `ok`- og `valid`-svar accepteres).
- Alle REST-kald får tokenet som header `x-eventday-sso` (`fetchWithSso`). Kun `/rest/v1/` — edge functions tillader ikke headeren i CORS.
- Logout = ryd cookie + localStorage (tokenet er stateless).

**To admin-begreber, bevidst bevaret fra de gamle apps:**
- `session.isAdmin` = rolle `admin` fra `ef-verify-session` → Velkommen-admin. Den reelle gate er server-side i edge function `welcome-step-save`.
- `session.employee.is_admin` → LEARN-admin (matrix + kursusflow). **Håndhæves kun client-side** — antag ikke at det er sikret server-side.
- Checklist mode vises for begge (`isAnyAdmin`).

**Statisk demo-tilstand:** uden (eller med placeholder-) anon key er `hasSupabase` false: login tager en hvilken som helst 4-tegns kode, Velkommen kører på `features/welcome/data/steps.js`, og LEARN viser en besked. Klienten oprettes altid (placeholder-URL), så kode aldrig crasher på `null`. Ny DB-feature i Velkommen skal stadig have en statisk fallback.

## Database (MAIN Supabase — `ilbjytyukicbssqftmma`)

Delte tabeller (ejet af andre projekter; læs, men omstrukturér ikke): `activities`, `employees`.

**Velkommen ejer `welcome_*`:**
- `welcome_steps` (title/sub/body/image), `welcome_step_buttons` (runde knapper pr. trin, ordnet efter `position`), `welcome_employee_progress`.
- **Krydsprojekt:** MY (`Teambattle1/my`, HÅNDBOG → `Handbook/crew/CrewGuide.tsx`) læser `welcome_step_buttons` med `step_id='klar'` (håndbogen med 19 knapper). Et schema-skift her påvirker MY.
- `src/features/welcome/lib/stepContent.js` `loadSteps()` er merge-punktet: statisk `STEPS` bestemmer rækkefølge, ikoner, `source` og `cta`; DB'en lægger tekst/billede/knapper/pills ovenpå. Ikoner gemmes som navne-strenge → `ICONS` i `steps.js`.
- Gem går gennem edge function **`welcome-step-save`** (validerer SSO-token server-side). `MAX_BUTTONS = 40` i `StepEditor.jsx` skal matche edge-funktionens loft.
- **Fremgang er ikke koblet på endnu:** `unlocked`/`done` i `WelcomeSection.jsx` er hardcodede arrays; `welcome_employee_progress` læses/skrives ikke (markeret `TODO`). `employee_id` er **text** (fx `emp_z4ftvagjq`), ikke uuid. RLS på progress-tabellen er slået til uden åben policy — tilføj ikke en anon-policy.

**LEARN ejer `learn_*`:**
- `learn_activity_steps` — ét step pr. (`activity_id`, `step_order`), med `icon` (string-key, `lib/stepIcons.ts`) og `requirement_*`.
- `learn_step_modules` — moduler pr. step (`kind`: link/podcast/video/pdf/quiz/other). Ved hvert step-save **slettes og genindsættes alle moduler** for step'et.
- `learn_progress` — én række pr. (`employee_id`, `step_id`) der er bestået; unique på parret; upsert/delete i `toggleProgress`.
- Storage-bucket `learn-modules` til fil-uploads.
- Kun aktiviteterne A1–A12 vises (`ACTIVITY_ORDER` i `lib/types.ts`).

### Schema drift
`supabase/welcome_schema.sql` er **bagud** for koden (mangler `welcome_step_buttons` og `welcome_steps.image`). Edge functions (`ef-verify-session`, `ef-verify-code`, `welcome-step-save`) ligger i Supabase, **ikke i dette repo**. Den live database er sandheden.

## LEARN — invarianter

- **step_order:** nye steps får altid `max(step_order) + 1` — aldrig slot-index (gammel "didn't save"-bug). Logikken findes **to steder**: `StepEditor.tsx` → `StepFormModal.save` og `LearnCard.tsx` → `AdminActionCard.save`. Ret begge.
- Genrækkefølge = byt `step_order` mellem nabosteps.
- Data hentes i `LearnSection.tsx` via hooks i `hooks/useLearn.ts` og prop-drilles. Mutationer skriver direkte og kalder så en `reload*`/`onChanged` — glemmer du det, ser brugeren "didn't save".
- **"Preview som crew":** `effectiveSession` (admin strippet) til alle UI-beslutninger; kun det rå `session.isAdmin` til selve preview-knappen.
- Slot-model i `LearnCard`: `max(3, antal steps)` cirkler; ekstra tomme slots er kun client-state.
- Aktivitets-ikoner (`lib/activityIcons.tsx`) spejler den gamle CCC-mapping (nu i MY's håndbog) — hold synkroniseret.

## Styling

- CREW-skal + LEARN: Tailwind `ed-*`-farver og genbrugsklasserne `ed-card`, `ed-btn`, `ed-btn-orange`, `ed-btn-ghost`, `ed-input`, `ed-label` i `src/index.css`.
- Velkommen: inline `style={}` med `C`-paletten (TeamBattle-mørk); `.font-display` overstyres til fed Inter i `welcome.css`. Klasserne `we-rise`, `we-grain`, `we-card-hover` i `welcome.css`.
- Ikoner: lucide-react (v1), hvide, rigtige SVG'er — ingen emoji som UI.
- Bundmenuen er `fixed` (z-30); sider skal have plads i bunden (`pb-24`/90px).

## Checklist mode

Kittet (`teambattle-workspace/checklist-kit`, TS-udgaven) ligger i `src/shared/checklist/`; `ChecklistMode`/`cmCore`/`cmCloud`/`cmStyles`/`cmMainClient` er kopier og rettes ALDRIG her (ESLint-fejlen `no-useless-assignment` i `cmMainClient.ts` kommer fra kittet). Egne filer: `CrewChecklist.tsx` (mountet i `App.tsx`) og `cmScreens.ts` (rute/overlay → fil). App-nøgle `app='crew'` i `cm_packages`/`cm_items`. Kontakter: tavle-knappen i LEARN's topbar, skjold → Instruktør-styring → «Checklist mode» på Velkommen, eller `?checklist=1`. Fund rettes med `/checklist dd/mm-A`.

## Deploy & domæner

**Andre apps der afhænger af CREW's filer:** MY viser crewmanualerne (`public/<slug>/index.html`) i en iframe og pointskemaerne (`public/<slug>/pointskema.png|pdf`) i PRINT — i dag via `learn.eventday.dk/<slug>/`. Omdøb eller flyt ALDRIG disse filer uden at rette MY (`src/lib/activities.ts`, `src/components/Print/Print.tsx`, `src/components/Learn/LearnHub.tsx`). Når CREW kører på crew.eventday.dk, kan MY's links skiftes dertil; indtil da holder redirecten fra learn.eventday.dk dem i live.

**CCC (`Teambattle1/CCC`, den gamle crew.eventday.dk) er lukket (2026-12-01).** Alt indhold ligger i MY (HÅNDBOG, jobs, fejl & mangler) og EventDay (gear-service, LiveGPS, Zapier). CREW's `netlify.toml` sender gamle `?view=`-links samme vej som CCC gjorde.

Netlify, `npm run build` → `dist/`. `netlify.toml` har SPA-fallback og 301-redirects fra `welcome.eventday.dk` → `/velkommen` og `learn.eventday.dk/*` → samme sti på CREW — de virker først når de gamle domæner er lagt på CREW-sitet som aliaser. Env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) sættes i Netlify UI.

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
