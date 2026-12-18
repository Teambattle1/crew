// Smart søgning i håndbogen uden AI: normaliserer danske ord (fjerner
// bøjningsendelser), ignorerer fyldord og vægter søgeord > spørgsmål > svar.
import { HANDBOOK_FAQ } from "../data/handbookFaq.js";

const STOP = new Set(
  "jeg du vi i de den det der en et at og eller på til fra med om for af er har hvad hvor hvordan hvornår hvem hvis hvilket hvilken kan skal må min mit mine din dit dine man noget nogen så som ikke når også bare lige ved være blive bliver får få gør gøre mig dig os jer sig hos efter før hen ud op ind".split(" ")
);

// Fjern typiske danske endelser, så «opgaverne», «opgaver», «opgave» matcher.
function stem(w) {
  if (w.length <= 4) return w;
  for (const suf of ["erne", "ene", "ende", "else", "eren", "er", "en", "et", "es", "e", "s", "r"]) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) return w.slice(0, -suf.length);
  }
  return w;
}

function tokens(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9æøåé\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((w) => w && !STOP.has(w))
    .map(stem);
}

const INDEX = HANDBOOK_FAQ.map((item, id) => ({
  item,
  id,
  k: new Set(tokens(item.k || "")),
  q: new Set(tokens(item.q)),
  a: new Set(tokens(item.a)),
}));

function hit(set, t) {
  if (set.has(t)) return 1;
  // Delvist match (fx «fart» i «fartbøde»), kun for ord på mindst 4 tegn.
  if (t.length >= 4) for (const s of set) if (s.startsWith(t) || (s.length >= 4 && t.startsWith(s))) return 0.6;
  return 0;
}

export function searchHandbook(query, limit = 3) {
  const qt = [...new Set(tokens(query))];
  if (!qt.length) return [];
  const scored = INDEX.map((e) => {
    let score = 0;
    let matched = 0;
    for (const t of qt) {
      const s = 3 * hit(e.k, t) + 2 * hit(e.q, t) + 1 * hit(e.a, t);
      if (s > 0) matched++;
      score += s;
    }
    // Belønning når flere af ordene i spørgsmålet rammer samme svar.
    score *= 0.5 + matched / qt.length;
    return { ...e.item, score };
  })
    .filter((r) => r.score >= 2)
    .sort((x, y) => y.score - x.score);
  if (!scored.length) return [];
  // Vis kun svar, der er nogenlunde lige så gode som det bedste.
  const top = scored[0].score;
  return scored.filter((r) => r.score >= top * 0.45).slice(0, limit);
}

export const SUGGESTED_QUESTIONS = [
  "Jeg er syg",
  "Hvornår skal jeg være der?",
  "Min opgave bliver aflyst",
  "Hvordan sender jeg faktura?",
  "Får jeg betalt transport?",
];
