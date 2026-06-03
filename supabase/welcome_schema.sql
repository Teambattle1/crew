-- ============================================================================
-- WELCOME — onboarding-skema (nye tabeller i CrewControlCenter, ilbjytyukicbssqftmma)
-- Kør i Supabase SQL Editor. Rører IKKE eksisterende tabeller.
-- Seedet med de 7 trin, der matcher src/data/steps.js.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1) Trin-katalog
-- ----------------------------------------------------------------------------
create table if not exists public.welcome_steps (
  id         text primary key,            -- slug, fx 'velkommen' (matcher ICONS i steps.js)
  sort_order int  not null,
  title      text not null,
  sub        text,
  icon       text,                         -- ikon-navn (mapper til ICONS i steps.js)
  source     text,                         -- visningstekst: hvor data lever
  body       jsonb not null default '[]'::jsonb,  -- afsnit
  pills      jsonb not null default '[]'::jsonb,  -- valgfri tags
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2) Status pr. medarbejder (locked / open / done)
-- ----------------------------------------------------------------------------
create table if not exists public.welcome_employee_progress (
  id           uuid primary key default gen_random_uuid(),
  employee_id  text not null,             -- = employees.id (text, fx 'emp_z4ftvagjq' — IKKE uuid)
  step_id      text not null references public.welcome_steps(id) on delete cascade,
  status       text not null default 'locked' check (status in ('locked','open','done')),
  unlocked_at  timestamptz,
  completed_at timestamptz,
  updated_at   timestamptz not null default now(),
  unique (employee_id, step_id)
);

create index if not exists idx_welcome_progress_employee
  on public.welcome_employee_progress (employee_id);

-- ----------------------------------------------------------------------------
-- 3) Seed — de 7 trin (matcher src/data/steps.js)
-- ----------------------------------------------------------------------------
insert into public.welcome_steps (id, sort_order, title, sub, icon, source, body, pills) values
  ('velkommen', 1, 'Velkommen til TeamBattle', 'Din rejse starter her', 'velkommen', 'statisk · guide_sections',
   jsonb_build_array(
     'Vi har lavet teambuilding siden 2010 og afvikler events for grupper op til 200 personer — for kunder som Novo Nordisk, Mærsk, Ørsted, Fujifilm og Bestseller.',
     'Som instruktør er du ansigtet udadtil. Tre ting bærer alt, vi laver:'),
   jsonb_build_array('Energi','Kvalitet','Fællesskab')),

  ('profil', 2, 'Din profil & tilgængelighed', 'Hvem er du — og hvornår kan du arbejde?', 'profil', 'employees · work_availability',
   jsonb_build_array(
     'Udfyld din profil og upload et billede, så crew og kunder kan sætte ansigt på.',
     'Marker de uger og dage, du er ledig. Det er det, vi bemander events ud fra.'),
   '[]'::jsonb),

  ('praktisk', 3, 'Sådan arbejder vi', 'Det praktiske du skal kende', 'praktisk', 'guide_sections · cars',
   jsonb_build_array(
     'Mødetid er typisk 1 time før kunden ankommer. Påklædning er sort TeamBattle-tøj.',
     'Kørsel, biler og trailer, løn & timeregistrering samt dine kontaktpersoner — samlet ét sted.'),
   '[]'::jsonb),

  ('udstyr', 4, 'Udstyr & materiel', 'Lær vores grej at kende', 'udstyr', 'gear · geartypes · gear_boxes · pallets',
   jsonb_build_array(
     'Gennemgang af kasser, paller og hvordan du scanner grej ud og ind.',
     'Du har ansvar for det grej, du tager med. Vi viser dig systemet, så intet bliver væk.'),
   '[]'::jsonb),

  ('aktiviteter', 5, 'Vores aktiviteter', 'Koncepterne du skal kunne afvikle', 'aktiviteter', 'activities · 13 koncepter',
   jsonb_build_array('Et overblik over alle vores koncepter, før du dykker ned i træningen:'),
   jsonb_build_array('TeamChallenge','TeamLazer','TeamRobin','TeamBox','TeamConnect','TeamPlay','TeamTaste','TeamSegway','TeamControl','TeamConstruct','TeamAction','TeamRace','TeamWorld')),

  ('quiz', 6, 'Er du klar?', 'Test din viden', 'quiz', 'quizzes · quiz_questions · quiz_result · remediation_quiz',
   jsonb_build_array('En kort quiz efter hvert modul. Består du ikke, får du en hurtig genopfriskning og prøver igen.'),
   '[]'::jsonb),

  ('klar', 7, 'Du er klar!', 'Velkommen ombord som instruktør', 'klar', 'training_access · activity_progress · learn.eventday.dk',
   jsonb_build_array(
     'Når du markerer dig klar, åbner vi dit træningsmodul, så du kan se de forløb og aktiviteter, du har adgang til.',
     'Herefter låses din instruktør-status op, og du kan tildeles til events. Vi glæder os til at have dig med på holdet.'),
   '[]'::jsonb)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 4) RLS — KUN på de nye welcome-tabeller (rør ikke de eksisterende)
-- ----------------------------------------------------------------------------
alter table public.welcome_steps             enable row level security;
alter table public.welcome_employee_progress enable row level security;

-- Trin-katalog er ikke følsomt → offentlig læsning (appen kører på anon-key).
drop policy if exists welcome_steps_read on public.welcome_steps;
create policy welcome_steps_read on public.welcome_steps
  for select using (true);

-- ⚠️ welcome_employee_progress indeholder medarbejder-fremgang.
-- RLS er slået TIL, men der tilføjes BEVIDST ingen åben politik her: appen kører
-- på statisk indhold indtil progress-wiringen er klar, og adgangen skal bindes
-- til jeres faktiske login-/auth-model (ccc_permissions / users.role / service_role),
-- IKKE til anon. Indtil da er tabellen kun tilgængelig via service_role / SQL Editor.
--
-- TODO (sammen med progress-wiring): tilføj politikker, fx:
--   - medarbejder ser/redigerer kun egne rækker (employee_id = <auth-mapping>)
--   - admin (ccc_permissions / users.role) kan toggle status for alle
