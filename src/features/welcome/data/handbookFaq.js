// Vidensbank til søgefeltet «Spørg håndbogen».
// Kilde: de 4 plakater + erklæringen om vanvidskørsel (docs/personalehaandbog).
// Ret her, når plakaterne ændres. `k` = ekstra søgeord/synonymer (ikke vist).
// `src` = hvilken plakat svaret står på.

export const HANDBOOK_SOURCES = {
  p1: { label: "Plakat 1 · Kom godt i gang", color: "#1D75BC" },
  p2: { label: "Plakat 2 · På opgave", color: "#00A651" },
  p3: { label: "Plakat 3 · Tidsforbrug", color: "#F15A29" },
  p4: { label: "Plakat 4 · Honorar & afregning", color: "#E4202A" },
  vv: { label: "Erklæring om vanvidskørsel", color: "#15161C" },
};

export const HANDBOOK_FAQ = [
  // ---------- Plakat 1 ----------
  {
    src: "p1",
    q: "Hvem skal jeg ringe til?",
    a: "Thomas (ejer) 40 27 40 27 · Maria (operations- & event manager) 25 46 41 69 · Kim (erfaren instruktør) 21 34 85 84.",
    k: "telefon nummer kontakt ring hvem thomas maria kim ejer chef leder tlf mobil",
  },
  {
    src: "p1",
    q: "Jeg har et spørgsmål til en konkret opgave",
    a: "Send en mail til maria@teambattle.dk. Er det akut og handler om en opgave i dag, så ring til Maria på 25 46 41 69 eller Thomas på 40 27 40 27.",
    k: "spørgsmål mail email akut i dag afklaring kontakt opgave",
  },
  {
    src: "p1",
    q: "Hvor er mit hjemmelager?",
    a: "Bor du på Sjælland: Elsenbakken 7, Frederikssund. Bor du på Fyn eller i Jylland: Navervej 20, Fredericia.",
    k: "lager adresse hjemmelager frederikssund fredericia sjælland jylland fyn elsenbakken navervej",
  },
  {
    src: "p1",
    q: "Hvornår starter min opgavetid?",
    a: "Opgavetiden starter, når du møder ind på lageret og starter pakningen. Der er afsat 15 minutter til at pakke. Kommer du i ekstra god tid, kan den ekstra tid ikke faktureres.",
    k: "start tid opgavetid honorar starter møde ind pakke pakning tidlig god tid fakturere",
  },
  {
    src: "p1",
    q: "Hvornår er der højsæson?",
    a: "Medio marts–juni og medio august–oktober.",
    k: "sæson højsæson travl travlt måneder forår efterår",
  },
  {
    src: "p1",
    q: "Hvordan foregår oplæringen?",
    a: "Ingen kører alene, før både du og vi er trygge. Du følger en erfaren instruktør, hjælper med opstilling og nedtagning og stiller dine spørgsmål bagefter.",
    k: "oplæring træning ny lære følge alene første gang",
  },
  {
    src: "p1",
    q: "Jeg er booket på en ny opgave – hvad nu?",
    a: "Hører vi ikke fra dig, regner vi med dig. Kan du IKKE, skal du melde fra inden 48 timer på maria@teambattle.dk.",
    k: "booket booking ny opgave melde fra afbud kan ikke tage takke nej afmelde aflyse selv svar bekræfte 48 timer",
  },
  {
    src: "p1",
    q: "Jeg er syg – hvad gør jeg?",
    a: "Ring straks til Maria eller Thomas. Er du syg i flere dage, skal du ringe hver dag. Husk: En opgave, du melder dig syg til, kan du ikke fakturere.",
    k: "syg sygdom sygemelding sygemelde dårlig feber ringe",
  },
  {
    src: "p1",
    q: "Hvor stærkt må jeg køre?",
    a: "Overhold fartgrænsen. Altid. At køre hurtigere for at spare et par minutter koster os flere penge i diesel. Der er GPS i alle biler og alt udstyr, så vi kan se, hvor og hvor stærkt der køres.",
    k: "fart hastighed køre hurtigt fartgrænse speed diesel gps bil kørsel",
  },
  {
    src: "p1",
    q: "Hvad hvis jeg får en bøde i firmabilen?",
    a: "En parkerings- eller fartbøde i firmabilen sendes videre til dig. Du har selv ansvaret for at overholde alle trafikregler.",
    k: "bøde fartbøde parkeringsbøde p-bøde parkering firmabil fotovogn trafikregler",
  },
  {
    src: "p1",
    q: "Er der GPS i bilerne?",
    a: "Ja. Der er GPS i alle biler og alt udstyr. Vi kan se, hvor det er, og hvor stærkt bilerne kører.",
    k: "gps tracker overvågning sporing bil udstyr",
  },

  // ---------- Vanvidskørsel ----------
  {
    src: "vv",
    q: "Hvad er vanvidskørsel?",
    a: "Fx over 200 km/t, mere end dobbelt så hurtigt som tilladt (over 100 km/t), kørsel med over 2,0 promille, særligt hensynsløs kørsel eller uagtsomt manddrab. Vanvidskørsel kan koste os firmabilen, og så hæfter du for tabet. Du skal underskrive en erklæring om vanvidskørsel.",
    k: "vanvidskørsel vanvid bilisme konfiskation konfiskere promille spritkørsel sprit hensynsløs erklæring underskrive underskrift",
  },

  // ---------- Plakat 2 ----------
  {
    src: "p2",
    q: "Hvad skal jeg gøre før opgaven (som LEAD)?",
    a: "Aftal GET IN med de andre instruktører. Ring til kunden max 72 og min 48 timer før og tjek tid, adresse, antal og aktivitet. Ring ikke til venue. Pak bilen og tjek gearet. Vær på lokationen 45–60 min før start, medmindre opgaven siger andet.",
    k: "lead før forberedelse tjekliste ringe kunde 72 48 timer venue pakke bil gear ene mand ansvarlig",
  },
  {
    src: "p2",
    q: "Skal jeg ringe til kunden eller venue?",
    a: "Ring til kunden max 72 og min 48 timer før for at tjekke, at tid, adresse, antal og aktivitet stemmer. Ring IKKE til venue – de skal ikke forstyrres.",
    k: "ringe kunde venue sted hotel kontaktperson bekræfte",
  },
  {
    src: "p2",
    q: "Hvad gør jeg under opgaven?",
    a: "Musikken tændes først. Er I indendørs med skærm eller projektor, tændes Showtime bagefter. Stil aktiviteten op efter vejledningen. Sikkerhedsinstruktionen følges altid.",
    k: "under opgaven musik showtime skærm projektor opstilling sikkerhed vejledning",
  },
  {
    src: "p2",
    q: "Skal jeg kontakte politiet?",
    a: "Ja, ved TeamLazer eller TeamRobin på offentligt areal skal du kontakte politiet på dagen.",
    k: "politi politiet teamlazer teamrobin lazer robin offentligt areal våben",
  },
  {
    src: "p2",
    q: "Hvad skal jeg gøre efter opgaven?",
    a: "Meld fejl og mangler skriftligt med billeder, inden du kører fra lokationen. Gear tilbage på lageret, rent og sat til opladning. Firmabilen tanket op eller sat til opladning.",
    k: "efter opgaven fejl mangler defekt i stykker billeder rapport aflevere tanke tank opladning lade strøm",
  },
  {
    src: "p2",
    q: "Hvad gør jeg med vådt gear?",
    a: "Hæng det til tørre. Har du snart en ny opgave, pakker du det selv sammen, næste gang du er på lageret. Skriv en sms eller mail om, hvad der hænger, og hvornår det bliver pakket sammen.",
    k: "vådt våd gear udstyr regn tørre tørring hænge pakke sammen sms",
  },
  {
    src: "p2",
    q: "Må jeg tage hjem, når jeg er færdig?",
    a: "Nej, vi er fælles om opgaven. Alle hjælper med at stille op, og INGEN forlader lokationen, før alle er færdige med at pakke ned. Er du ikke lead, holder du selv styr på GET IN-tid og samkørsel.",
    k: "tage hjem gå hjem forlade færdig nedpakning fælles samkørsel ikke lead hjælper",
  },
  {
    src: "p2",
    q: "Der er problemer på opgaven",
    a: "Ring med det samme: Thomas 40 27 40 27 · Maria 25 46 41 69 · Kim 21 34 85 84.",
    k: "problem problemer nødsituation hjælp akut uheld ulykke ring",
  },
  {
    src: "p2",
    q: "Hvilket tøj skal jeg have på?",
    a: "Du får polo eller skjorte og en skaljakke – og en varm jakke, hvis du også arbejder om vinteren. Det tøj skal du have på. Altid TeamBattle-tøj, hvis du kan møde kunden. Klæd dig i øvrigt efter vejret.",
    k: "tøj påklædning uniform polo skjorte jakke vinter firmatøj dress code",
  },
  {
    src: "p2",
    q: "Betaler I for transport?",
    a: "Vi betaler ikke for transport mellem hjem og lager, hverken i bil eller tog. Er der mere end 12 km, kan du få befordringsfradrag (det indberetter du selv). Kører du i egen bil fra lager til kunde, dækker vi det efter statens takster – men kun efter aftale. Er der en firmabil, betaler vi ikke for din egen.",
    k: "transport kørsel tog bil egen bil kilometer km penge befordringsfradrag fradrag statens takster kørselsgodtgørelse",
  },
  {
    src: "p2",
    q: "Hvad hvis opgaven er i den anden landsdel?",
    a: "Så tæller tiden fra dit eget lager.",
    k: "landsdel jylland sjælland fyn langt væk anden lager",
  },
  {
    src: "p2",
    q: "Betaler I mad og overnatning?",
    a: "Du sørger selv for mad. Er der overnatning, betaler vi den inkl. morgenmad.",
    k: "mad frokost spise overnatning hotel morgenmad",
  },
  {
    src: "p2",
    q: "Må jeg ryge eller tygge tyggegummi?",
    a: "NO GO: Tyggegummi, rygning eller snus foran kunden. Ingen rygning i firmatøj. Ingen rygning i bilerne. Ingen alkohol i bilerne.",
    k: "ryge rygning cigaret smøg snus tyggegummi alkohol øl drikke no go regler",
  },
  {
    src: "p2",
    q: "Hvordan skal jeg opføre mig?",
    a: "GO: Velsoigneret og smilende. Altid TeamBattle-tøj på, hvis du kan møde kunden. Ryd op efter dig selv i bilen.",
    k: "opførsel go regler velsoigneret smil oprydning rydde op bil",
  },

  // ---------- Plakat 3 ----------
  {
    src: "p3",
    q: "Hvor lang tid tager en opgave?",
    a: "En aktivitet på 90 min er ca. 5 timers arbejde fra du møder ind på lageret, til gearet er pakket ud: pakning 15 min · kør ud · GET IN 45–60 min · aktivitet 90 min · nedpakning 30 min · kør hjem · pak gearet ud 15 min.",
    k: "tid tidsforbrug hvor lang tid timer varighed hvor længe arbejdsdag",
  },
  {
    src: "p3",
    q: "Hvornår skal jeg være der (GET IN)?",
    a: "Max 1 time og min. 45 minutter før start. Skal der bruges mere tid, står det under opgaven. Køreturen derud er dit eget ansvar at planlægge.",
    k: "get in getin ankomst ankomme være der møde mødes møder tid før start hvornår mødetid",
  },
  {
    src: "p3",
    q: "Hvor lang tid varer aktiviteten?",
    a: "Normalt 90 minutter, medmindre andet står under opgaven. Kunden kan være op til 30 min forsinket.",
    k: "aktivitet varighed 90 minutter længde",
  },
  {
    src: "p3",
    q: "Hvor stram kan jeg planlægge min dag?",
    a: "Planlæg ikke med en stram bagkant. Tiden kan rykke ± 1 time både før og efter, så hold luft i din kalender.",
    k: "planlægge kalender bagkant stram tid rykke forsinket ekstra time",
  },
  {
    src: "p3",
    q: "Jeg har fast honorar – må jeg gå tidligt?",
    a: "Har du fast honorar, forventer vi, at du er til rådighed i hele perioden og ikke tidsoptimerer opgaven. Vi forbeholder os retten til at bruge hele din tildelte tidsramme, fx med opgaver på lageret før eller efter.",
    k: "fast honorar rådighed tidsramme gå tidligt tidsoptimere lageret opgaver før efter",
  },
  {
    src: "p3",
    q: "Jeg har flere opgaver samme dag",
    a: "Er du tildelt opgaver på forskellige lokationer, skriver du løbende timer på, når tiden i dit standardhonorar er brugt op.",
    k: "flere opgaver samme dag timer løbende standardhonorar lokationer to tre",
  },

  // ---------- Plakat 4 ----------
  {
    src: "p4",
    q: "Hvordan får jeg løn / sender faktura?",
    a: "Du er selvstændig og sender faktura (med moms) eller honorarseddel (uden moms), gerne 1–2 gange om måneden, til maria@teambattle.dk. Modtager: TeamBattle · Elsenbakken 7 · 3600 Frederikssund · CVR 27368069.",
    k: "løn betaling udbetaling faktura honorarseddel afregning moms cvr penge fakturere hvordan får jeg",
  },
  {
    src: "p4",
    q: "Hvordan med skat på B-honorar?",
    a: "Honoraret udbetales uden skattefradrag – du indberetter og betaler selv skat og AM-bidrag. TeamBattle indberetter dine samlede honorarer. Registrér selv din forventede B-indkomst i forskudsopgørelsen. Det her er vejledende – tjek selv reglerne på skat.dk.",
    k: "skat b-honorar b-indkomst am-bidrag forskudsopgørelse årsopgørelse skattestyrelsen fradrag skat.dk",
  },
  {
    src: "p4",
    q: "Kan jeg få fradrag for kørsel og udgifter?",
    a: "Du kan få fradrag for erhvervsmæssig kørsel i egen bil, når betingelserne er opfyldt. Parkering, broafgifter og andre arbejdsudgifter kan give fradrag. Før selv kørselsregnskab, og gem kvitteringer. Vejledende – tjek skat.dk.",
    k: "fradrag kørselsfradrag udgifter broafgift bro parkering kvittering kørselsregnskab",
  },
  {
    src: "p4",
    q: "Jeg har lagt penge ud",
    a: "Skriv det bare på din næste faktura eller honorarseddel. Du behøver ikke sende kvitteringen.",
    k: "udlæg lagt ud købt refusion kvittering penge tilbage",
  },
  {
    src: "p4",
    q: "Kan jeg bytte en opgave?",
    a: "Er der mere end 14 dage til, hjælper vi gerne. Er der under 14 dage til, hæfter du selv for opgaven og skal selv finde en at bytte med.",
    k: "bytte byt vagt opgave kollega 14 dage",
  },
  {
    src: "p4",
    q: "Er jeg forsikret?",
    a: "Arbejder du på honorar, er du dækket af os. Arbejder du på faktura, tegner du selv forsikring. Forkert brug af udstyret er dit ansvar.",
    k: "forsikring forsikret dækket skade ulykke ansvar udstyr",
  },
  {
    src: "p4",
    q: "Kunden er forsinket",
    a: "Op til 30 minutter ekstra er en del af servicen. Bliver det mere, så sig til kontaktpersonen, at det kan give en lille ekstra regning for instruktørernes tid, og få et mundtligt ja.",
    k: "forsinket forsinkelse kunde for sent venter vente ekstra tid regning",
  },
  {
    src: "p4",
    q: "Min opgave bliver aflyst",
    a: "Aflyses den 7 dage eller mere før: ingen betaling. 6 dage eller mindre før: 750 kr. i aflysningsfee – men kun hvis du ikke får en anden opgave samme dag. Bliver din opgave nr. 2 eller 3 samme dag aflyst, kan du ikke sende aflysningsfee for den.",
    k: "aflyst aflysning aflyse annulleret fee aflysningsfee 750 kompensation",
  },
  {
    src: "p4",
    q: "Hvad hvis jeg glemmer gear?",
    a: "Du er selvstændig og skal tjekke, at du har alt med, før du kører. Kan opgaven ikke gennemføres, eller må vi give kunden rabat, fordi du har glemt gear eller lignende, har du ikke leveret arbejdet – så kan du ikke fakturere for opgaven.",
    k: "glemt gear glemmer mangler udstyr rabat selvstændig fakturere leveret",
  },
  {
    src: "p4",
    q: "Kan jeg fakturere, hvis jeg melder fra?",
    a: "Nej. Du er selvstændig. En opgave, du melder fra på eller melder dig syg til, kan du ikke fakturere.",
    k: "melde fra afbud syg fakturere betaling selvstændig",
  },
];
