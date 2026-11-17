-- WELCOME: RLS-lockdown af de MAIN-tabeller appen bruger.
--
-- Kør på MAIN (ilbjytyukicbssqftmma). IKKE kørt endnu.
--
-- Hvorfor ingen RPCs: WELCOME har intet offentligt dataflow. Forsiden (intro +
-- landing + rekrutterings-pop-up) er statisk; alt DB-indhold (trin, trin-knapper,
-- aktivitets-pills) vises først efter login med en medarbejderkode via
-- ef-verify-session, som altid udsteder rolle 'crew' eller 'admin' — dvs. et
-- token som public.is_staff() godkender. Klienten sender tokenet i
-- x-eventday-sso (src/lib/sso.js) og henter først indhold efter login.
-- Skrivninger går allerede gennem edge function welcome-step-save
-- (service_role + server-side SSO-tjek) og påvirkes ikke af RLS.
--
-- Andre læsere: CCC (CrewGuide læser welcome_step_buttons step_id='klar') og
-- alle staff-apps der læser activities — de sender allerede SSO.

-- ════════════════════════════════════════════════════════════════════════
-- LOCK (run after deploy) — kør først når WELCOME-branchen security-rls er
-- deployet (ellers mister indloggede brugere trin-indholdet indtil reload).
-- ════════════════════════════════════════════════════════════════════════

-- welcome_steps: kun staff må læse. Ingen klient-skrivninger (edge function).
drop policy if exists welcome_steps_read on public.welcome_steps;
create policy welcome_steps_staff_read on public.welcome_steps
  for select to anon, authenticated
  using ((select public.is_staff()));

-- welcome_step_buttons: kun staff må læse (WELCOME + CCC). Ingen klient-skrivninger.
drop policy if exists welcome_step_buttons_read on public.welcome_step_buttons;
create policy welcome_step_buttons_staff_read on public.welcome_step_buttons
  for select to anon, authenticated
  using ((select public.is_staff()));

-- welcome_step2_buttons: ubrugt (ingen kode i noget repo læser/skriver den; afløst
-- af welcome_step_buttons). Luk den helt — RLS er slået til, så uden policy er den
-- lukket for anon/authenticated. Selve tabellen (6 rækker) kan droppes senere,
-- men det er destruktivt og kræver Thomas' accept, så det sker ikke her.
drop policy if exists welcome_step2_buttons_read on public.welcome_step2_buttons;

-- welcome_employee_progress: RLS er slået til og der er ingen policies → allerede
-- lukket. Appen bruger den ikke endnu (TODO i App.jsx). Når den tages i brug:
-- medarbejderen læser egne rækker via (select public.sso_claims()->>'eid'),
-- admin (is_sso_admin()) læser/skriver alle — helst via en RPC.

-- activities (fælles aktivitetskatalog: id, name, color + standard-tider; ingen
-- priser eller andre følsomme felter). Ingen offentlig læser fundet i nogen app
-- (PLAY har sin egen activities-tabel i Music-db), så staff-only er nok.
-- Skrivere: FLOW (upsert/delete) og GEAR (upsert) — begge staff-apps med SSO.
-- Alternativ (ikke valgt): offentlig læsning af (id, name, color) via en
-- security definer-RPC, hvis en offentlig skærm senere får brug for navnene.
drop policy if exists activities_anon_write on public.activities;
create policy activities_staff_read on public.activities
  for select to anon, authenticated
  using ((select public.is_staff()));
create policy activities_staff_insert on public.activities
  for insert to anon, authenticated
  with check ((select public.is_staff()));
create policy activities_staff_update on public.activities
  for update to anon, authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
create policy activities_staff_delete on public.activities
  for delete to anon, authenticated
  using ((select public.is_staff()));
