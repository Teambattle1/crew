# CREW — Eventday crew

Én indgang for crew hos Eventday/TeamBattle (`crew.eventday.dk`):

- **Velkommen** — onboarding-rejsen fra ny ansat til klar instruktør (tidl. `welcome.eventday.dk`)
- **LEARN** — træningskort, training matrix og kursusflow for de 12 TEAMBATTLE-aktiviteter (tidl. `learn.eventday.dk`)
- **Spørg håndbogen** — søgning i personalehåndbogen

Ét login (4-tegns eventday-kode, delt SSO med de andre `*.eventday.dk`-apps).

## Kom i gang

```bash
npm install
cp .env.example .env.local   # udfyld VITE_SUPABASE_ANON_KEY
npm run dev
```

Stack: React 19 · Vite · TypeScript · Tailwind v3 · Supabase MAIN (`ilbjytyukicbssqftmma`). Se `CLAUDE.md` for arkitektur og regler.
