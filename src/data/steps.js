import {
  Sparkles, UserRound, Compass, Boxes, Gamepad2,
  CircleHelp, Award,
} from "lucide-react";

// Ikon-opslag (DB gemmer kun et navn som tekst)
export const ICONS = {
  velkommen: Sparkles,
  profil: UserRound,
  praktisk: Compass,
  udstyr: Boxes,
  aktiviteter: Gamepad2,
  quiz: CircleHelp,
  klar: Award,
};

// Fallback-indhold + data-mapping. Når welcome_steps er seedet,
// hentes title/sub/body/pills fra DB; "source" viser hvor data lever.
export const STEPS = [
  {
    id: "velkommen",
    title: "Velkommen til TeamBattle",
    sub: "Din rejse starter her",
    source: "statisk · guide_sections",
    body: [
      "Vi har lavet teambuilding siden 2010 og afvikler events for grupper op til 200 personer — for kunder som Novo Nordisk, Mærsk, Ørsted, Fujifilm og Bestseller.",
      "Som instruktør er du ansigtet udadtil. Tre ting bærer alt, vi laver:",
    ],
    pills: ["Energi", "Kvalitet", "Fællesskab"],
  },
  {
    id: "profil",
    title: "Din profil & tilgængelighed",
    sub: "Hvem er du — og hvornår kan du arbejde?",
    source: "employees · work_availability",
    body: [
      "Udfyld din profil og upload et billede, så crew og kunder kan sætte ansigt på.",
      "Marker de uger og dage, du er ledig. Det er det, vi bemander events ud fra.",
    ],
  },
  {
    id: "praktisk",
    title: "Sådan arbejder vi",
    sub: "Det praktiske du skal kende",
    source: "guide_sections · cars",
    body: [
      "Mødetid er typisk 1 time før kunden ankommer. Påklædning er sort TeamBattle-tøj.",
      "Kørsel, biler og trailer, løn & timeregistrering samt dine kontaktpersoner — samlet ét sted.",
    ],
  },
  {
    id: "udstyr",
    title: "Udstyr & materiel",
    sub: "Lær vores grej at kende",
    source: "gear · geartypes · gear_boxes · pallets",
    body: [
      "Gennemgang af kasser, paller og hvordan du scanner grej ud og ind.",
      "Du har ansvar for det grej, du tager med. Vi viser dig systemet, så intet bliver væk.",
    ],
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
