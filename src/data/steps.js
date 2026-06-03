import {
  Sparkles, Handshake, Mail, Calendar, Gamepad2,
  CircleHelp, Award,
} from "lucide-react";

// Ikon-opslag (DB gemmer kun et navn som tekst)
export const ICONS = {
  intro: Sparkles,
  forventninger: Handshake,
  skraemmemail: Mail,
  moede: Calendar,
  aktiviteter: Gamepad2,
  quiz: CircleHelp,
  klar: Award,
};

// Fallback-indhold + data-mapping. Når welcome_steps er seedet,
// hentes title/sub/body/pills fra DB; "source" viser hvor data lever.
export const STEPS = [
  {
    id: "intro",
    title: "Intro til TeamBattle",
    sub: "Velkommen til holdet",
    source: "statisk · guide_sections",
    body: [
      "Vi har lavet teambuilding siden 2010 og afvikler events for grupper op til 200 personer — for kunder som Novo Nordisk, Mærsk, Ørsted, Fujifilm og Bestseller.",
      "Som instruktør er du ansigtet udadtil. Tre ting bærer alt, vi laver:",
    ],
    pills: ["Energi", "Kvalitet", "Fællesskab"],
  },
  {
    id: "forventninger",
    title: "Forventninger",
    sub: "Hvad vi forventer af dig — og hvad du kan forvente af os",
    source: "statisk",
    body: [
      "Vi forventer, at du møder til tiden, er klar i sort TeamBattle-tøj og giver kunderne høj energi fra første minut.",
      "Til gengæld kan du forvente grundig oplæring, en fast kontaktperson, klare aftaler om løn og vagter — og et hold, der bakker dig op.",
    ],
  },
  {
    id: "skraemmemail",
    title: "Skræmmemail",
    sub: "Vær ærligt forberedt på det hele",
    // TODO (Thomas): ret teksten til den rigtige "skræmmemail" — dette er et udkast på tonen.
    source: "statisk",
    body: [
      "Før du siger endeligt ja, vil vi være ærlige: nogle dage er lange, fysiske og uforudsigelige. Vejret driller, grej skal bæres, og kunder kan være krævende.",
      "Vi sender dig en kort 'skræmmemail', så du ved præcis, hvad du går ind til — og kan tage et oplyst valg. De fleste elsker det alligevel.",
    ],
  },
  {
    id: "moede",
    title: "Vi skal snakke!",
    sub: "Book et møde med vores HR",
    source: "statisk · Calendly",
    body: [
      "Lad os tage en snak, før vi går videre. Book et møde med vores HR herunder.",
      "Til samtalen taler vi om dine forventninger, dine vagter og det praktiske. Forbered gerne et par spørgsmål — det er lige så meget din chance for at mærke os an.",
    ],
    // TODO (Thomas): indsæt det rigtige Calendly-link.
    cta: { label: "Book møde på Calendly", url: "https://calendly.com/teambattle" },
  },
  {
    id: "aktiviteter",
    title: "Vores aktiviteter",
    sub: "Koncepterne du skal kunne afvikle",
    source: "activities · 13 koncepter",
    body: ["Et overblik over alle vores koncepter, før du dykker ned i træningen:"],
    // Fallback = de 13 aktive koncepter i activities (uden samle-kategorien "Diverse").
    // App.jsx henter dem live fra DB når en anon-key er sat; ellers vises denne liste.
    pills: [
      "TeamChallenge", "TeamLazer", "TeamRobin", "TeamBox", "TeamConnect",
      "TeamPlay", "TeamTaste", "TeamSegway", "TeamControl", "TeamConstruct",
      "TeamAction", "TeamRace", "TeamWorld",
    ],
  },
  {
    id: "quiz",
    title: "Er du klar?",
    sub: "Test din viden",
    source: "quizzes · quiz_questions · quiz_result · remediation_quiz",
    body: [
      "En kort quiz efter hvert modul. Består du ikke, får du en hurtig genopfriskning og prøver igen.",
    ],
  },
  {
    id: "klar",
    title: "Du er klar!",
    sub: "Velkommen ombord som instruktør",
    source: "training_access · activity_progress · learn.eventday.dk",
    body: [
      "Når du markerer dig klar, åbner vi dit træningsmodul, så du kan se de forløb og aktiviteter, du har adgang til.",
      "Herefter låses din instruktør-status op, og du kan tildeles til events. Vi glæder os til at have dig med på holdet.",
    ],
  },
];
