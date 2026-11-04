/* TeamConstruct pointskema (vurderingsskema, 31 max): fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Rolig oplæsning (ElevenLabs via ef-tts, browserstemme som reserve) med highlight der følger stemmen sætning for sætning.
   Eksempeldata: 4 hold (Team 5 og 6 bruges ikke). */
(function () {
  var TEAMS = 4, COLS = 6;
  // Kriterier: [nøgle, tekst, farve, max]
  var CRIT = [
    ['start', 'Starthøjde OK (175-180 cm)', '#C55A11', 3],
    ['slut', 'Sluthøjde OK (25-30 cm)', '#C55A11', 3],
    ['lukket', 'Lukket "lufttæt" rørsystem', '#18231D', 3],
    ['drop', 'Drop 15 cm', '#E00000', 3],
    ['dropp', 'Drop efter 50 cm vertikal / 50 cm før slut', '#E00000', 3],
    ['omg', '2 hele omgange (6 sider)', '#E00000', 3],
    ['dur', 'Dur den? – gennemrul efter check x2', '#548235', 3],
    ['kol', 'Kollegapoint (0-10)', '#0070C0', 10]
  ];
  // Point pr. kriterie pr. hold (Team 1-4)
  var P = {
    start:  [3, 3, 2, 3],
    slut:   [3, 1, 3, 3],
    lukket: [2, 3, 3, 2],
    drop:   [3, 2, 0, 3],
    dropp:  [2, 3, 0, 3],
    omg:    [3, 3, 3, 2],
    dur:    [3, 2, 1, 3],
    kol:    [7, 8, 6, 8]
  };
  var TOTAL = [0, 1, 2, 3].map(function (t) { return CRIT.reduce(function (s, c) { return s + P[c[0]][t]; }, 0); });
  var order = [0, 1, 2, 3].sort(function (a, b) { return TOTAL[b] - TOTAL[a]; });
  var PLADS = []; order.forEach(function (t, i) { PLADS[t] = i + 1; });
  var tie = TOTAL[order[0]] === TOTAL[order[1]];
  var W = order[0];

  /* Hvert trin: title, row (rækken der tales om), fill (værdier der skrives ind),
     parts: [mål, sætning]. Mål: 'row' = hele rækken, 'c0'..'c3' = holdets felt i rækken
     (flere med komma), 'hdr' = Team 1-4, 'na' = Team 5-6, 'pl' = placeringer. */
  var STEPS = [
    { title: 'Klar til pointgivning', row: null, fill: [], parts: [
      ['hdr', 'Lad os gå roligt igennem pointskemaet. I dette eksempel er der fire hold.'],
      ['na', 'Kolonnerne for Team 5 og Team 6 bruges ikke, så de står tomme.'],
      ['hdr', 'Alle går rundt sammen. Ét hold tjekker et andet holds konstruktion, og du skriver pointene ind.']] },
    { title: 'Starthøjde', row: 'start', fill: ['start'], parts: [
      ['row', 'Første linje er starthøjden. Mål lodret fra gulvet op til indgangen.'],
      ['row', 'Ligger den mellem 175 og 180 centimeter, giver det op til 3 point.'],
      ['c2', 'Team 3 lå lidt over, og fik derfor 2 point.']] },
    { title: 'Sluthøjde', row: 'slut', fill: ['slut'], parts: [
      ['row', 'Sluthøjden måles på samme måde, fra gulvet op til udgangen. 25 til 30 centimeter er godkendt.'],
      ['c1', 'Team 2 endte på 36 centimeter, og fik kun 1 point.']] },
    { title: 'Lukket "lufttæt" rørsystem', row: 'lukket', fill: ['lukket'], parts: [
      ['row', 'Rørsystemet skal være lukket og lufttæt.'],
      ['row', 'Der må ikke være åbne ender, hjørner eller passager, bortset fra start, slut og droppet.'],
      ['c0,c3', 'Team 1 og Team 4 havde hver en lille åbning, og fik 2 point.']] },
    { title: 'Add-on: Drop 15 cm', row: 'drop', fill: ['drop'], parts: [
      ['row', 'Droppet er et add-on. Bolden skal falde frit 15 centimeter.'],
      ['row', 'Mål fra der, hvor bolden synligt slipper kanten, til den rammer bunden af det næste rør.'],
      ['c2', 'Team 3 nåede ikke at lave et drop, så de får 0 point.']] },
    { title: 'Drop-placering', row: 'dropp', fill: ['dropp'], parts: [
      ['row', 'Droppet skal også ligge rigtigt. Det skal starte mindst 50 centimeter under starten, og slutte senest 50 centimeter over slut.'],
      ['c2', 'Har holdet intet drop, giver det også 0 point her.'],
      ['c0', 'Team 1s drop lå lidt for højt, og fik 2 point.']] },
    { title: '2 hele omgange', row: 'omg', fill: ['omg'], parts: [
      ['row', 'Bolden skal køre to hele omgange. Tæl siderne rundt om de tre rundstokke. Seks sider er to omgange.'],
      ['c3', 'Team 4 manglede en side, og fik 2 point.']] },
    { title: 'Dur den?', row: 'dur', fill: ['dur'], parts: [
      ['row', 'Dur den? Efter tjekket rulles golfbolden igennem to gange.'],
      ['row', 'Ruller den hele vejen begge gange, giver det fuldt point.'],
      ['c2', 'Hos Team 3 gik bolden i stå begge gange, så de fik 1 point.']] },
    { title: 'Kollegapoint (0–10)', row: 'kol', fill: ['kol'], parts: [
      ['row', 'Kollegapoint gives fra 0 til 10.'],
      ['row', 'Det tjekkende hold vurderer det samlede indtryk: kreativitet, håndværk og samarbejde.'],
      ['c1,c3', 'Her fik Team 2 og Team 4 begge 8 point.']] },
    { title: 'TOTAL', row: 'total', fill: ['total'], parts: [
      ['row', 'Til sidst lægges alle point sammen. Der kan højst opnås 31 point: syv gange tre, plus ti i kollegapoint.']]
      .concat(TOTAL.map(function (v, t) { return ['c' + t, 'Team ' + (t + 1) + ' får ' + v + '.']; })) },
    tie
      ? { title: 'Uafgjort om 1. pladsen', row: 'total', fill: ['plads'], parts: [
          ['c' + order[0] + ',c' + order[1], 'To hold står lige med ' + TOTAL[W] + ' point.'],
          ['row', 'Lad bolden rulle igennem én gang til foran alle. Den hurtigste fejlfri tur vinder.']] }
      : { title: 'Vinder: Team ' + (W + 1), row: 'total', fill: ['plads'], parts: [
          ['c' + W, 'Team ' + (W + 1) + ' vinder med ' + TOTAL[W] + ' af 31 point.'],
          ['pl', 'Skriv placeringen ved siden af totalen. Så er pointskemaet færdigt.']] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{flex:0 0 auto;color:#fff;font:500 1.02rem/1.45 var(--body);min-height:4.4em}' +
    '.ps-n{display:block;font:700 .72rem/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:#9aa79f;margin-bottom:6px}' +
    '.ps-t{display:block;font:700 1.15rem/1.2 "Barlow Condensed",Arial,sans-serif;color:var(--clay);margin-bottom:4px}' +
    '.ps-p{color:#7f8c84;transition:color .4s}.ps-p.now{color:#fff}' +
    '.ps-p.now::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--clay);margin-right:6px;vertical-align:1px;animation:psDot 1.2s ease-in-out infinite}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .85rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:1.5px solid #F2C230;padding:6px 8px;vertical-align:middle;text-align:center;transition:opacity .45s,background .45s,box-shadow .45s}' +
    '.ps thead th{background:#fff;font:700 1rem "Barlow Condensed",Arial,sans-serif}' +
    '.ps thead th.g{text-align:left;font-size:1.05rem}' +
    '.ps .g{width:250px;font-weight:700;text-align:left;font-size:.92rem}' +
    '.ps tbody tr:nth-child(odd) td{background:#FDE9D3}.ps tbody tr:nth-child(even) td{background:#FEF4EA}' +
    '.ps tbody tr.tot td{background:#FFE49A}' +
    '.ps .v{display:inline-block;font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.6rem;line-height:1;color:#1d3fbf;opacity:0;transition:opacity .5s ease,transform .5s ease}' +
    '.ps .v.on{opacity:1}' +
    '.ps .v.zero{color:#C8202F}' +
    '.ps .tot .v{color:#18231D}.ps .tot .v.pl{color:#C8202F;margin-left:8px}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    /* Spotlight: alt andet dæmpes, rækken der tales om lyser op, og det nævnte felt pulserer */
    '.ps.dim tbody tr:not(.act) td,.ps.dim thead th:not(.hl){opacity:.38}' +
    '.ps tr.act td{background:#FFF7C2!important;box-shadow:inset 0 2px 0 var(--clay),inset 0 -2px 0 var(--clay)}' +
    '.ps tr.act td.g{box-shadow:inset 0 2px 0 var(--clay),inset 0 -2px 0 var(--clay),inset 4px 0 0 var(--clay)}' +
    '.ps tr.act td:last-child{box-shadow:inset 0 2px 0 var(--clay),inset 0 -2px 0 var(--clay),inset -4px 0 0 var(--clay)}' +
    '.ps tr.act.soft td{background:#FFFBE3!important}' +
    '.ps tr.act td.spot,.ps th.spot{background:#FFE14D!important;box-shadow:inset 0 0 0 3px var(--clay)!important;animation:psPulse 1.6s ease-in-out infinite;opacity:1!important}' +
    '.ps td.spot .v{transform:scale(1.25)}' +
    '.ps th.hl{background:#FFE14D;box-shadow:inset 0 0 0 3px var(--clay)}' +
    '.ps .nax{opacity:1!important;box-shadow:inset 0 0 0 3px var(--clay)!important}' +
    '.ps .v.pl.spotv{background:#FFE14D;border-radius:4px;padding:0 4px;box-shadow:0 0 0 2px var(--clay);animation:psPulseV 1.6s ease-in-out infinite}' +
    '@keyframes psPulse{50%{box-shadow:inset 0 0 0 3px var(--clay),0 0 0 6px rgba(212,100,10,.35)}}' +
    '@keyframes psPulseV{50%{box-shadow:0 0 0 2px var(--clay),0 0 0 7px rgba(212,100,10,.3)}}' +
    '@keyframes psDot{50%{opacity:.35}}' +
    '.ps-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.ps-ctrl button{font:600 .9rem var(--body);border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:#2b3a31;color:#fff}' +
    '.ps-ctrl button.pri{background:var(--clay)}' +
    '.ps-ctrl button.big{font-size:1.05rem;padding:11px 22px}' +
    '.ps-ctrl button:disabled{opacity:.4;cursor:default}' +
    '.ps-ctrl button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.ps-dots{display:flex;gap:4px;margin-left:auto}' +
    '.ps-dots span{width:8px;height:8px;border-radius:50%;background:#55625a}.ps-dots span.on{background:var(--clay)}' +
    '.ps-img{max-width:100%;max-height:calc(100vh - 120px);display:block;margin:0 auto;border-radius:6px;background:#fff}' +
    '@media (prefers-reduced-motion:reduce){.ps .v,.ps th,.ps td{transition:none}.ps td.spot,.ps .v.pl.spotv,.ps-p.now::before{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function build() {
    var h = '<table class="ps"><thead><tr><th class="g">OP til 3 point (31 max)</th>';
    for (var c = 0; c < COLS; c++) h += '<th data-c="' + c + '"' + (c >= TEAMS ? ' class="na"' : '') + '>Team ' + (c + 1) + '</th>';
    h += '</tr></thead><tbody>';
    CRIT.forEach(function (cr) {
      var italic = cr[0] === 'kol' ? 'font-style:italic;' : '';
      h += '<tr data-row="' + cr[0] + '"><td class="g" style="color:' + cr[2] + ';' + italic + '">' + cr[1] + '</td>';
      for (var c = 0; c < COLS; c++) {
        if (c >= TEAMS) { h += '<td class="na" data-c="' + c + '"></td>'; continue; }
        var v = P[cr[0]][c];
        h += '<td data-c="' + c + '"><span class="v' + (v === 0 ? ' zero' : '') + '" data-k="' + cr[0] + '" style="transition-delay:' + (c * 0.3) + 's">' + v + '</span></td>';
      }
      h += '</tr>';
    });
    h += '<tr class="tot" data-row="total"><td class="g" style="color:#7030A0;font-style:italic">TOTAL</td>';
    for (var c2 = 0; c2 < COLS; c2++) {
      h += c2 < TEAMS
        ? '<td data-c="' + c2 + '"><span class="v" data-k="total" style="transition-delay:' + (c2 * 0.3) + 's">' + TOTAL[c2] + '</span><span class="v pl" data-k="plads">' + PLADS[c2] + '.</span></td>'
        : '<td class="na" data-c="' + c2 + '"></td>';
    }
    h += '</tr></tbody></table>';
    return h;
  }

  // ---- Oplæsning: ElevenLabs (dansk, rolig stemme) via ef-tts på Supabase MAIN, browserstemme som reserve ----
  var TTS_URL = 'https://ilbjytyukicbssqftmma.supabase.co/functions/v1/ef-tts';
  var TTS_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsYmp5dHl1a2ljYnNzcWZ0bW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MzA0NjEsImV4cCI6MjA3MDQwNjQ2MX0.I_PWByMPcOYhWgeq9MxXgOo-NCZYfEuzYmo35XnBFAY';
  var RATE = 0.92;          // lidt langsommere = roligere
  var PAUSE_AFTER = 2200;   // ro mellem trinene (ms)
  var MS_PER_CHAR = 62;     // tempo når der ikke er lyd
  var sound = true;
  try { sound = localStorage.getItem('tc_ps_sound') !== '0'; } catch (e) { /* ingen storage */ }
  var elevenOk = true, ttsCache = {}, audio = null, token = 0, timers = [];

  function spoken(i) { return STEPS[i].parts.map(function (p) { return p[1]; }).join(' '); }
  // Hvor i teksten (0-1) starter hver sætning — bruges til at flytte highlight i takt med stemmen
  function bounds(i) {
    var parts = STEPS[i].parts, total = spoken(i).length, pos = 0;
    return parts.map(function (p) { var b = pos / total; pos += p[1].length + 1; return b; });
  }
  function partAt(i, frac) {
    var b = bounds(i), k = 0;
    for (var j = 0; j < b.length; j++) if (frac >= b[j] - 0.01) k = j;
    return k;
  }

  function fetchTts(text) {
    if (!elevenOk) return Promise.resolve(null);
    if (!ttsCache[text]) {
      var ctrl = window.AbortController ? new AbortController() : null;
      var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 9000);
      ttsCache[text] = fetch(TTS_URL, {
        method: 'POST', signal: ctrl ? ctrl.signal : undefined,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TTS_KEY, apikey: TTS_KEY },
        body: JSON.stringify({ text: text })
      }).then(function (r) {
        var ct = r.headers.get('content-type') || '';
        if (!r.ok || ct.indexOf('json') > -1) { if (r.ok) elevenOk = false; return null; }
        return r.blob();
      }).then(function (b) { return b && b.size ? URL.createObjectURL(b) : null; })
        .catch(function () { return null; })
        .then(function (u) { clearTimeout(t); if (!u) delete ttsCache[text]; return u; });
    }
    return ttsCache[text];
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function hush() {
    token++;
    timers.forEach(clearTimeout); timers = [];
    if (audio) { try { audio.pause(); } catch (e) { /* */ } audio = null; }
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* */ }
  }

  // Uden lyd: flyt highlight efter læsetempo
  function silentRun(i, my, fin) {
    var parts = STEPS[i].parts, at = 0;
    parts.forEach(function (p, k) {
      later(function () { if (my === token) setPart(k); }, at);
      at += Math.max(2600, p[1].length * MS_PER_CHAR);
    });
    later(function () { fin(PAUSE_AFTER - 1200); }, at);
  }

  // Læs trin i op, flyt highlight undervejs; kald done() én gang, når trinnet er færdigt
  function speak(i, done) {
    hush();
    var my = token, finished = false;
    function fin(ms) { later(function () { if (my === token && !finished) { finished = true; if (done) done(); } }, Math.max(0, ms)); }
    setPart(0);
    if (!sound) { silentRun(i, my, fin); return; }
    var text = spoken(i);
    fetchTts(text).then(function (url) {
      if (my !== token) return;
      if (url) {
        audio = new Audio(url);
        try { audio.preservesPitch = true; audio.playbackRate = RATE; } catch (e) { /* */ }
        audio.ontimeupdate = function () {
          if (my === token && audio && audio.duration) setPart(partAt(i, audio.currentTime / audio.duration));
        };
        audio.onended = function () { fin(PAUSE_AFTER); };
        audio.onerror = function () { silentRun(i, my, fin); };
        audio.play().catch(function () { silentRun(i, my, fin); });
        if (i + 1 < STEPS.length) fetchTts(spoken(i + 1)); // hent næste i forvejen
      } else if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        var u = new SpeechSynthesisUtterance(text); u.lang = 'da-DK'; u.rate = 0.9;
        var gotBoundary = false;
        u.onboundary = function (e) { if (my === token && e.charIndex != null) { gotBoundary = true; setPart(partAt(i, e.charIndex / text.length)); } };
        u.onstart = function () { // nogle browsere sender ingen boundary-events: brug tid i stedet
          var at = 0;
          STEPS[i].parts.forEach(function (p, k) {
            later(function () { if (my === token && !gotBoundary) setPart(k); }, at);
            at += p[1].length * 70;
          });
        };
        u.onend = function () { fin(PAUSE_AFTER); }; u.onerror = function () { silentRun(i, my, fin); };
        speechSynthesis.speak(u);
      } else silentRun(i, my, fin);
    });
  }

  var root, step = 0, part = 0, playing = false;

  function setPart(k) { if (k === part) return; part = k; spotlight(); }

  // Tegn highlight for den sætning der læses op lige nu
  function spotlight() {
    var s = STEPS[step], tgt = (s.parts[part] || s.parts[0])[0];
    var tbl = root.querySelector('.ps');
    root.querySelectorAll('.ps .act').forEach(function (el) { el.classList.remove('act', 'soft'); });
    root.querySelectorAll('.ps .spot,.ps .hl,.ps .nax').forEach(function (el) { el.classList.remove('spot', 'hl', 'nax'); });
    root.querySelectorAll('.ps .spotv').forEach(function (el) { el.classList.remove('spotv'); });
    tbl.classList.add('dim');
    if (tgt === 'hdr') {
      root.querySelectorAll('.ps thead th').forEach(function (th) { var c = th.getAttribute('data-c'); if (c != null && +c < TEAMS) th.classList.add('hl'); });
    } else if (tgt === 'na') {
      root.querySelectorAll('.ps .na').forEach(function (el) { el.classList.add('nax'); });
      root.querySelectorAll('.ps thead th.na').forEach(function (el) { el.classList.add('hl'); });
    }
    var row = s.row && root.querySelector('.ps tr[data-row="' + s.row + '"]');
    if (row) {
      row.classList.add('act');
      if (tgt.charAt(0) === 'c' || tgt === 'pl') row.classList.add('soft');
      tgt.split(',').forEach(function (x) {
        if (x.charAt(0) !== 'c') return;
        var c = +x.slice(1);
        var td = row.querySelector('td[data-c="' + c + '"]'); if (td) td.classList.add('spot');
        var th = root.querySelector('.ps thead th[data-c="' + c + '"]'); if (th) th.classList.add('hl');
      });
      if (tgt === 'pl') root.querySelectorAll('.ps .v.pl').forEach(function (el) { el.classList.add('spotv'); });
      if (row.scrollIntoView) try { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* */ }
    }
    root.querySelectorAll('.ps-p').forEach(function (el, j) { el.classList.toggle('now', j === part); });
  }

  function render() {
    var shown = {};
    for (var i = 0; i <= step; i++) STEPS[i].fill.forEach(function (k) { shown[k] = 1; });
    root.querySelectorAll('.ps .v').forEach(function (el) { el.classList.toggle('on', !!shown[el.getAttribute('data-k')]); });
    var s = STEPS[step];
    root.querySelector('.ps-cap').innerHTML = '<span class="ps-n">Trin ' + (step + 1) + ' af ' + STEPS.length + '</span>' +
      '<span class="ps-t">' + s.title + '</span>' +
      s.parts.map(function (p) { return '<span class="ps-p">' + p[1] + '</span>'; }).join(' ');
    root.querySelectorAll('.ps-dots span').forEach(function (d, j) { d.classList.toggle('on', j === step); });
    root.querySelector('[data-a="next"]').disabled = step >= STEPS.length - 1;
    root.querySelector('[data-a="prev"]').disabled = step <= 0;
    root.querySelector('[data-a="play"]').textContent = playing ? '❚❚ Pause' : '▶ Afspil';
    var sb = root.querySelector('[data-a="sound"]');
    sb.textContent = sound ? '🔊 Lyd til' : '🔇 Lyd fra';
    sb.setAttribute('aria-pressed', sound ? 'true' : 'false');
    part = 0; spotlight();
  }
  function go(n) { step = Math.max(0, Math.min(STEPS.length - 1, n)); render(); }
  function stop() { playing = false; hush(); }
  function advance() {
    if (!playing) return;
    if (step >= STEPS.length - 1) { playing = false; render(); return; }
    go(step + 1); speak(step, advance);
  }
  function play() {
    if (playing) { stop(); render(); return; }
    playing = true;
    if (step >= STEPS.length - 1) step = 0;
    go(step); speak(step, advance);
  }

  function animationNode() {
    var w = document.createElement('div'); w.className = 'ps-wrap';
    var dots = ''; for (var i = 0; i < STEPS.length; i++) dots += '<span></span>';
    w.innerHTML = '<div class="ps-cap" aria-live="polite"></div><div class="ps-scroll">' + build() + '</div>' +
      '<div class="ps-ctrl"><button type="button" data-a="prev">‹ Forrige</button><button type="button" class="pri big" data-a="play"></button>' +
      '<button type="button" data-a="next">Næste ›</button><button type="button" data-a="reset">↺ Forfra</button>' +
      '<button type="button" data-a="sound"></button><div class="ps-dots">' + dots + '</div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'play') play();
      else if (a === 'sound') {
        sound = !sound;
        try { localStorage.setItem('tc_ps_sound', sound ? '1' : '0'); } catch (err) { /* */ }
        if (playing) speak(step, advance); else hush();
        render();
      } else {
        var wasPlaying = playing; stop();
        if (a === 'prev') go(step - 1); if (a === 'next') go(step + 1); if (a === 'reset') go(0);
        if (wasPlaying) { playing = true; render(); speak(step, advance); }
        else if (sound) speak(step, null);
      }
    });
    root = w; step = 0; render();
    return w;
  }

  // Åbn i den fælles fuldskærms-popup
  window.openPointskema = function (mode) {
    var frame = document.getElementById('vm-frame');
    stop();
    window.__psStop = stop;
    if (mode === 'anim') {
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      setTimeout(play, 500);
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamConstruct vurderingsskema med 7 krav, kollegapoint og total for Team 1-6">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
