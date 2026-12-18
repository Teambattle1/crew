/* TeamRobin pointskema (Bue 2027): fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Samme system som TeamLazer. Rolig oplæsning (ElevenLabs via ef-tts, browserstemme som reserve)
   med highlight der følger stemmen sætning for sætning. Eksempeldata: 4 hold à 3 skytter (Team 5 bruges ikke). */
(function () {
  var TEAMS = 4, COLS = 5;
  // Skivescore pr. skytte (6 pile). R[hold][skytte]
  var R1 = [[24, 31, 18], [28, 22, 26], [19, 18, 30], [33, 22, 21]];
  var R2 = [[26, 30, 22], [21, 25, 28], [32, 24, 27], [20, 29, 23]];
  var R3 = [3, 2, 1, 4]; // slutplacering i Elimination (1 = vinder)

  // Placeringspoint 5-4-3-2-1. Pointlighed: samme point, og bunden løftes (næste får kun ét point mindre).
  function rank(scores) {
    var sorted = scores.slice().sort(function (a, b) { return b - a; }), pts = {}, p = 5;
    sorted.forEach(function (v, i) { if (i > 0 && v !== sorted[i - 1]) p--; if (pts[v] == null) pts[v] = p; });
    return scores.map(function (v) { return pts[v]; });
  }
  function heats(R) { // placeringspoint pr. skytte-runde
    var out = R.map(function () { return []; });
    for (var i = 0; i < R[0].length; i++) {
      var r = rank(R.map(function (t) { return t[i]; }));
      r.forEach(function (v, t) { out[t][i] = v; });
    }
    return out;
  }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  var H1 = heats(R1), S1 = H1.map(sum);
  var T2 = R2.map(sum), S2 = rank(T2).map(function (v) { return v * 2; });
  var S3 = R3.map(function (pl) { return (6 - pl) * 3; });
  var SUM = [0, 1, 2, 3].map(function (t) { return S1[t] + S2[t] + S3[t]; });
  var order = [0, 1, 2, 3].sort(function (a, b) { return SUM[b] - SUM[a]; });
  var PLADS = []; order.forEach(function (t, i) { PLADS[t] = i + 1; });
  var tie = SUM[order[0]] === SUM[order[1]];
  function tal(arr) { return arr.map(function (v, t) { return ['c' + t, 'Team ' + (t + 1) + ' får ' + v + '.']; }); }

  /* Hvert trin: title, row (rækken der tales om), fill (værdier der skrives ind),
     parts: [mål, sætning]. Mål (flere med komma): 'row' = hele rækken, 'c0'..'c3' = holdets felt,
     's0'..'s2' = den skytte-linje på alle hold, 'c3.s0' = én skytte på ét hold,
     'hdr' = Team 1-4, 'na' = Team 5, 'pl' = pladsfelterne. */
  var STEPS = [
    { title: 'Klar til pointgivning', row: null, fill: [], parts: [
      ['hdr', 'Lad os gå roligt igennem pointskemaet. I dette eksempel er der fire hold med tre skytter hver.'],
      ['hdr', 'Skytte 1 fra hvert hold skyder mod hinanden. Derefter Skytte 2, og så videre.'],
      ['na', 'Team 5 bruges ikke i dette eksempel, så den kolonne står tom.']] },
    { title: 'Battle 1: Skivescore', row: 'r1s', fill: ['r1s'], parts: [
      ['row', 'Battle 1 hedder Battle of Scores. Hver skytte skyder seks pile.'],
      ['row', 'Tæl skiven op, og skriv skyttens score før skråstregen.'],
      ['c0.s0', 'Team 1s første skytte ramte for eksempel ' + R1[0][0] + '.']] },
    { title: 'Placeringspoint pr. skytte', row: 'r1s', fill: ['r1p'], parts: [
      ['s0', 'Hver skytte-runde omregnes for sig til placeringspoint: 5, 4, 3, 2 og 1. Pointene skrives efter skråstregen.'],
      ['c3.s0', 'Ved Skytte 1 skød Team 4 bedst med 33, og får 5 point.'],
      ['c1.s0', 'Team 2 skød 28, og får 4.'],
      ['c0.s0,c2.s0', 'Team 1 med 24 får 3, og Team 3 med 19 får 2.']] },
    { title: 'Pointlighed', row: 'r1s', fill: [], parts: [
      ['s1', 'Ved samme score får holdene samme point. Se på Skytte 2.'],
      ['c0.s1', 'Team 1 skød 31, og får 5.'],
      ['c1.s1,c3.s1', 'Team 2 og Team 4 skød begge 22, og får begge 4.'],
      ['c2.s1', 'Team 3 skød 18, og får 3. Bunden løftes, så ingen får 2 point.']] },
    { title: 'Battle 1: Placeringspoint i alt', row: 's1', fill: ['s1'], parts: [
      ['row', 'Læg holdets placeringspoint sammen, og skriv summen nederst i Battle 1.']].concat(tal(S1)) },
    { title: 'Battle 2: Akkumulation', row: 'r2s', fill: ['r2s'], parts: [
      ['row', 'Battle 2 hedder Akkumulation. Igen skyder hver skytte seks pile.'],
      ['row', 'Her omregnes der ikke undervejs. Hver skyttes score skrives ned, og lægges oven i holdets score.']] },
    { title: 'Battle 2: Holdets total', row: 't2', fill: ['t2'], parts: [
      ['row', 'Læg skytternes score sammen til holdets samlede score.']].concat(tal(T2)) },
    { title: 'Battle 2: Placeringspoint gange 2', row: 's2', fill: ['s2'], parts: [
      ['row', 'Totalen omregnes til placeringspoint, og ganges med 2. Det giver 10, 8, 6, 4 og 2.']].concat(tal(S2)) },
    { title: 'Battle 3: Finale', row: 'r3', fill: ['r3'], parts: [
      ['row', 'Battle 3 er finalen, Elimination. Skriv holdets slutplacering.'],
      ['c' + R3.indexOf(1), 'Det hold, der rammer gul sidst, bliver nummer 1. Her var det Team ' + (R3.indexOf(1) + 1) + '.']] },
    { title: 'Battle 3: Placeringspoint gange 3', row: 's3', fill: ['s3'], parts: [
      ['row', 'Her giver den laveste placering den højeste score: 15, 12, 9, 6 og 3.']].concat(tal(S3)) },
    { title: 'SUM', row: 'sum', fill: ['sum'], parts: [
      ['row', 'Til sidst lægges de tre battles sammen i det blå felt.']].concat(tal(SUM)) },
    tie
      ? { title: 'Uafgjort om førstepladsen', row: 'sum', fill: ['plads'], parts: [
          ['c' + order[0] + ',c' + order[1], 'To hold står lige med ' + SUM[order[0]] + ' point.'],
          ['row', 'Det afgøres med bedst af tre pile, hvor holdene selv vælger skytte.']] }
      : { title: 'Vinder: Team ' + (order[0] + 1), row: 'sum', fill: ['plads'], parts: [
          ['c' + order[0], 'Team ' + (order[0] + 1) + ' vinder med ' + SUM[order[0]] + ' point.'],
          ['pl', 'Pladsen skrives i det gule felt. Ved pointlighed afgøres det med bedst af tre pile.']] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{flex:0 0 auto;color:#fff;font:500 1rem/1.45 var(--body);min-height:4.4em}' +
    '.ps-n{display:block;font:700 .72rem/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:#9aa79f;margin-bottom:6px}' +
    '.ps-t{display:block;font:700 1.15rem/1.2 "Barlow Condensed",Arial,sans-serif;color:var(--clay);margin-bottom:4px}' +
    '.ps-p{color:#7f8c84;transition:color .4s}.ps-p.now{color:#fff}' +
    '.ps-p.now::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--clay);margin-right:6px;vertical-align:1px;animation:psDot 1.2s ease-in-out infinite}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .78rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:2px solid #111;padding:4px 6px;vertical-align:top;text-align:left;transition:opacity .45s,background .45s,box-shadow .45s}' +
    '.ps thead th{background:#DCE3F2;font:700 1rem "Barlow Condensed",Arial,sans-serif;text-align:center}' +
    '.ps .g{width:100px;font-weight:700;text-align:center;font-size:.72rem;vertical-align:middle}' +
    '.ps .g em{display:block;color:#C8202F;font-style:normal}' +
    '.ps .r1{background:#C7E0B8}.ps .r2{background:#FFF1C9}.ps .r3{background:#F9E3D6}' +
    '.ps .pl td{background:#fff}.ps .pl .g{color:#C8202F;font-size:1rem}' +
    '.ps .pl .bs{background:#DCE3F2}.ps .pl .bp{background:#FFE49A}' +
    '.ps .sk{display:flex;justify-content:space-between;gap:6px;padding:1px 4px;border-radius:4px;transition:background .4s,box-shadow .4s}' +
    '.ps .sk i{font-style:normal;color:#5B6A61}' +
    '.ps .pair{display:inline-flex;gap:4px;align-items:baseline}.ps .sl{color:#18231D}.ps .pv{color:#C8202F!important;min-width:.8em}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.05rem;color:#1d3fbf;opacity:0;transition:opacity .5s ease,transform .5s ease}' +
    '.ps .v.on{opacity:1}' +
    '.ps .ppt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}' +
    '.ps .ppt i{font-style:normal;font-size:.7rem;color:#5B6A61}' +
    '.ps .ppt .v{display:inline-block;font-size:1.5rem;color:#C8202F}' +
    '.ps .ppt .v.blue{color:#1d3fbf}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    /* Spotlight: alt andet dæmpes, rækken der tales om lyser op, og det nævnte felt pulserer */
    '.ps.dim tbody td:not(.act):not(.nax),.ps.dim thead th:not(.hl){opacity:.35}' +
    '.ps td.act{box-shadow:inset 0 3px 0 var(--clay),inset 0 -3px 0 var(--clay)}' +
    '.ps td.act.g{box-shadow:inset 0 0 0 3px var(--clay)}' +
    '.ps tr.act .bs,.ps tr.act .bp{box-shadow:inset 0 3px 0 var(--clay),inset 0 -3px 0 var(--clay)}' +
    '.ps tr.act.soft td:not(.spot):not(.spl):not(.g){opacity:.75}' +
    '.ps td.spot{background:#FFF3A8!important;outline:3px solid var(--clay);outline-offset:-3px;opacity:1!important;animation:psPulse 1.6s ease-in-out infinite}' +
    '.ps td.spot .ppt .v{transform:scale(1.2)}' +
    '.ps th.hl{background:#FFE14D;box-shadow:inset 0 0 0 3px var(--clay)}' +
    '.ps .nax{opacity:1!important;box-shadow:inset 0 0 0 3px var(--clay)!important}' +
    '.ps .sk.skx{background:#FFE14D;box-shadow:0 0 0 2px var(--clay);animation:psPulseV 1.6s ease-in-out infinite}' +
    '.ps .bp.spotv{box-shadow:inset 0 0 0 3px var(--clay)!important;animation:psPulseI 1.6s ease-in-out infinite}' +
    '@keyframes psPulse{50%{box-shadow:0 0 0 6px rgba(226,98,27,.35)}}' +
    '@keyframes psPulseV{50%{box-shadow:0 0 0 2px var(--clay),0 0 0 6px rgba(226,98,27,.3)}}' +
    '@keyframes psPulseI{50%{box-shadow:inset 0 0 0 6px rgba(226,98,27,.55)}}' +
    '@keyframes psDot{50%{opacity:.35}}' +
    '.ps-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.ps-ctrl button{font:600 .9rem var(--body);border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:#2b3a31;color:#fff}' +
    '.ps-ctrl button.pri{background:var(--clay)}' +
    '.ps-ctrl button.big{font-size:1rem;padding:10px 20px}' +
    '.ps-ctrl button:disabled{opacity:.35;cursor:default}' +
    '.ps-ctrl button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.ps-dots{display:flex;gap:4px;margin-left:auto}' +
    '.ps-dots span{width:8px;height:8px;border-radius:50%;background:#55625a}.ps-dots span.on{background:var(--clay)}' +
    '.ps-img{max-width:100%;max-height:calc(100vh - 120px);display:block;margin:0 auto;border-radius:6px;background:#fff}' +
    '@media (prefers-reduced-motion:reduce){.ps .v,.ps th,.ps td,.ps .sk,.ps-p{transition:none}.ps td.spot,.ps .sk.skx,.ps .bp.spotv,.ps-p.now::before{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function cell(round, t, rows) {
    if (t >= TEAMS) return '<td class="' + round + ' na" data-c="' + t + '"></td>';
    return '<td class="' + round + '" data-c="' + t + '">' + rows + '</td>';
  }
  function skRows(round, data, hp, t) {
    if (t >= TEAMS) return '';
    var h = '';
    for (var i = 0; i < data[t].length; i++) {
      h += '<div class="sk" data-r="' + round + '" data-t="' + t + '" data-i="' + i + '"><i>Skytte ' + (i + 1) + '</i><span class="pair">' +
        '<span class="v" data-k="' + round + 's" style="transition-delay:' + (i * 0.2) + 's">' + data[t][i] + '</span>' +
        (hp ? '<span class="sl">/</span><span class="v pv" data-k="' + round + 'p" style="transition-delay:' + (i * 0.2) + 's">' + hp[t][i] + '</span>'
            : '<span class="sl">+</span>') +
        '</span></div>';
    }
    return h;
  }
  function pp(key, val, label, blue) {
    return '<div class="ppt"><i>' + label + '</i><span class="v' + (blue ? ' blue' : '') + '" data-k="' + key + '">' + val + '</span></div>';
  }
  function tr(row) { return '<tr data-row="' + row + '">'; }

  function build() {
    var h = '<table class="ps"><thead><tr><th class="g">GAME</th>', c;
    for (c = 0; c < COLS; c++) h += '<th data-c="' + c + '"' + (c < TEAMS ? ' class="tm"' : ' class="na"') + '>Team ' + (c + 1) + '</th>';
    h += '</tr></thead><tbody>';
    // Battle 1
    h += tr('r1s') + '<td class="g r1" rowspan="2" data-rows="r1s s1">BATTLE 1<br><span style="font-weight:500">Battle of Scores</span><em>6 pile · point pr. skytte</em></td>';
    for (c = 0; c < COLS; c++) h += cell('r1', c, skRows('r1', R1, H1, c));
    h += '</tr>' + tr('s1');
    for (c = 0; c < COLS; c++) h += cell('r1', c, c < TEAMS ? pp('s1', S1[c], 'Placeringspoint') : '');
    h += '</tr>';
    // Battle 2
    h += tr('r2s') + '<td class="g r2" rowspan="3" data-rows="r2s t2 s2">BATTLE 2<br><span style="font-weight:500">Akkumulation</span><em>6 pile · husk ×2<br>10-8-6-4-2</em></td>';
    for (c = 0; c < COLS; c++) h += cell('r2', c, skRows('r2', R2, null, c));
    h += '</tr>' + tr('t2');
    for (c = 0; c < COLS; c++) h += cell('r2', c, c < TEAMS ? pp('t2', T2[c], 'Total', true) : '');
    h += '</tr>' + tr('s2');
    for (c = 0; c < COLS; c++) h += cell('r2', c, c < TEAMS ? pp('s2', S2[c], 'Placeringspoint ×2') : '');
    h += '</tr>';
    // Battle 3
    h += tr('r3') + '<td class="g r3" rowspan="2" data-rows="r3 s3">BATTLE 3<br><span style="font-weight:500">Finale · Elimination</span><em>husk ×3<br>15-12-9-6-3</em></td>';
    for (c = 0; c < COLS; c++) h += cell('r3', c, c < TEAMS ? pp('r3', R3[c] + '.', 'Slutplacering', true) : '');
    h += '</tr>' + tr('s3');
    for (c = 0; c < COLS; c++) h += cell('r3', c, c < TEAMS ? pp('s3', S3[c], 'Placeringspoint ×3') : '');
    h += '</tr>';
    // Sum / plads
    h += '<tr class="pl" data-row="sum"><td class="g" data-rows="sum">SUM/<br>PLADS</td>';
    for (c = 0; c < COLS; c++) {
      h += c < TEAMS ? '<td data-c="' + c + '" style="padding:0"><div style="display:flex"><div class="bs" style="flex:1;padding:4px 6px"><span class="v" data-k="sum" style="color:#18231D;font-size:1.5rem;transition-delay:' + (c * 0.3) + 's">' + SUM[c] + ' p</span></div><div class="bp" style="flex:1;padding:4px 6px;border-left:2px solid #111"><span class="v" data-k="plads" style="color:#C8202F;font-size:1.5rem">' + PLADS[c] + '.</span></div></div></td>' : '<td class="na" data-c="' + c + '"></td>';
    }
    h += '</tr></tbody></table>';
    return h;
  }

  /* Rolig oplæsning: ElevenLabs via Eventdays edge function ef-tts (samme som Eventday-appen),
     browserens egen stemme som reserve, og uden lyd flyttes highlight efter læsetempo.
     Highlight følger stemmen sætning for sætning. Lyd til/fra huskes i browseren. */
  var TTS_URL = 'https://ilbjytyukicbssqftmma.supabase.co/functions/v1/ef-tts';
  var TTS_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsYmp5dHl1a2ljYnNzcWZ0bW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MzA0NjEsImV4cCI6MjA3MDQwNjQ2MX0.I_PWByMPcOYhWgeq9MxXgOo-NCZYfEuzYmo35XnBFAY';
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  var RATE = 0.92;          // lidt langsommere = roligere
  var PAUSE_AFTER = 2200;   // ro mellem trinene (ms)
  var MS_PER_CHAR = 62;     // tempo når der ikke er lyd
  var SOUND_KEY = 'tr_ps_sound';
  var sound = true;
  try { var sv = localStorage.getItem(SOUND_KEY); if (sv == null) sv = localStorage.getItem('ps-sound'); sound = sv !== '0'; } catch (e) { /* ingen storage */ }
  var elevenOk = true, ttsCache = {}, player = null, token = 0, timers = [];
  var hasSynth = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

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
        if (!r.ok || ct.indexOf('json') > -1) {
          return r.json().catch(function () { return {}; }).then(function (j) { if (j && j.error === 'not_configured') elevenOk = false; return null; });
        }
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
    if (player) { try { player.onended = player.onerror = player.ontimeupdate = null; player.pause(); } catch (e) { /* */ } }
    if (hasSynth) try { speechSynthesis.cancel(); } catch (e) { /* */ }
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

  function speakBrowser(i, my, fin) {
    var text = spoken(i);
    if (!hasSynth) { silentRun(i, my, fin); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = 'da-DK'; u.rate = 0.9;
      var gotBoundary = false, started = false;
      u.onboundary = function (e) { if (my === token && e.charIndex != null) { gotBoundary = true; setPart(partAt(i, e.charIndex / text.length)); } };
      u.onstart = function () { // nogle browsere sender ingen boundary-events: brug tid i stedet
        started = true;
        var at = 0;
        STEPS[i].parts.forEach(function (p, k) {
          later(function () { if (my === token && !gotBoundary) setPart(k); }, at);
          at += p[1].length * 70;
        });
      };
      u.onend = function () { fin(PAUSE_AFTER); };
      u.onerror = function () { if (my === token) { if (started) fin(PAUSE_AFTER); else silentRun(i, my, fin); } };
      speechSynthesis.speak(u);
      // Ingen stemme / ingen start (fx uden danske stemmer): gå over til læsetempo
      later(function () { if (my === token && !started) { try { speechSynthesis.cancel(); } catch (e) { /* */ } silentRun(i, my, fin); } }, 2500);
      // Safari melder ikke altid onend
      later(function () { fin(0); }, 4000 + text.length * 95);
    } catch (e) { silentRun(i, my, fin); }
  }

  // Læs trin i op, flyt highlight undervejs; kald done() én gang, når trinnet er færdigt
  function speak(i, done) {
    hush();
    var my = token, finished = false;
    function fin(ms) { later(function () { if (my === token && !finished) { finished = true; if (done) done(); } }, Math.max(0, ms)); }
    setPart(0);
    if (!sound) { silentRun(i, my, fin); return; }
    fetchTts(spoken(i)).then(function (url) {
      if (my !== token) return;
      if (url) {
        if (!player && window.Audio) player = new Audio();
        if (!player) { speakBrowser(i, my, fin); return; }
        var a = player, fellBack = false;
        function fallback() { if (fellBack || my !== token) return; fellBack = true; speakBrowser(i, my, fin); }
        a.src = url;
        try { a.preservesPitch = true; a.defaultPlaybackRate = RATE; a.playbackRate = RATE; } catch (e) { /* */ }
        a.ontimeupdate = function () {
          if (my !== token) return;
          if (a.playbackRate !== RATE) try { a.playbackRate = RATE; } catch (e) { /* */ }
          if (a.duration && isFinite(a.duration)) setPart(partAt(i, a.currentTime / a.duration));
        };
        a.onended = function () { if (my === token) fin(PAUSE_AFTER); };
        a.onerror = fallback;
        var pr = a.play(); if (pr && pr.catch) pr.catch(fallback);
        if (i + 1 < STEPS.length) fetchTts(spoken(i + 1)); // hent næste i forvejen
      } else speakBrowser(i, my, fin);
    });
  }

  var root, step = 0, part = 0, playing = false;

  function setPart(k) { if (k === part) return; part = k; spotlight(); }

  // Tegn highlight for den sætning der læses op lige nu
  function spotlight() {
    if (!root) return;
    var s = STEPS[step], tgt = (s.parts[part] || s.parts[0])[0];
    var tbl = root.querySelector('.ps');
    tbl.querySelectorAll('.act,.soft,.spot,.spl,.hl,.nax,.skx,.spotv').forEach(function (el) { el.classList.remove('act', 'soft', 'spot', 'spl', 'hl', 'nax', 'skx', 'spotv'); });
    tbl.classList.add('dim');
    var items = tgt.split(','), focus = null;
    function hlHead(c) { var th = tbl.querySelector('thead th[data-c="' + c + '"]'); if (th) th.classList.add('hl'); }
    items.forEach(function (x) {
      if (x === 'hdr') for (var c = 0; c < TEAMS; c++) hlHead(c);
      else if (x === 'na') {
        tbl.querySelectorAll('.na').forEach(function (el) { if (el.tagName === 'TD') el.classList.add('nax'); else el.classList.add('hl'); });
      }
    });
    var row = s.row && tbl.querySelector('tr[data-row="' + s.row + '"]');
    if (row) {
      row.classList.add('act');
      row.querySelectorAll('td').forEach(function (td) { if (!td.classList.contains('na')) td.classList.add('act'); });
      tbl.querySelectorAll('td.g[data-rows]').forEach(function (g) { if ((' ' + g.getAttribute('data-rows') + ' ').indexOf(' ' + s.row + ' ') > -1) g.classList.add('act'); });
      items.forEach(function (x) {
        var m = /^c(\d+)(?:\.s(\d+))?$/.exec(x), sm = /^s(\d+)$/.exec(x);
        if (m) {
          var td = row.querySelector('td[data-c="' + m[1] + '"]'); if (!td) return;
          row.classList.add('soft'); hlHead(+m[1]);
          if (m[2] != null) {
            var sk = td.querySelector('.sk[data-i="' + m[2] + '"]'); if (sk) { sk.classList.add('skx'); td.classList.add('spl'); focus = focus || td; }
          } else { td.classList.add('spot'); focus = focus || td; }
        } else if (sm) {
          row.querySelectorAll('.sk[data-i="' + sm[1] + '"]').forEach(function (el) { el.classList.add('skx'); });
        } else if (x === 'pl') {
          row.classList.add('soft');
          row.querySelectorAll('.bp').forEach(function (el) { el.classList.add('spotv'); });
        }
      });
      var into = focus || row;
      if (into.scrollIntoView) try { into.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } catch (e) { /* */ }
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
    root.querySelector('[data-a="play"]').textContent = playing ? '❚❚ Pause' : '▶ Afspil selv';
    root.querySelector('[data-a="next"]').disabled = step >= STEPS.length - 1;
    root.querySelector('[data-a="prev"]').disabled = step <= 0;
    var sb = root.querySelector('[data-a="sound"]');
    sb.textContent = sound ? '🔊 Lyd til' : '🔇 Lyd fra'; sb.setAttribute('aria-pressed', sound ? 'true' : 'false');
    part = 0; spotlight();
  }
  function go(n) { step = Math.max(0, Math.min(STEPS.length - 1, n)); render(); }
  function stop() { playing = false; hush(); }
  // Afspil selv: læs trinnet op (eller vent efter læsetempo) og gå videre efter en rolig pause
  function advance() {
    if (!playing) return;
    if (step >= STEPS.length - 1) { playing = false; render(); return; }
    go(step + 1); speak(step, advance);
  }
  function play() {
    if (playing) { stop(); render(); return; }
    if (step >= STEPS.length - 1) step = 0;
    playing = true;
    go(step); speak(step, advance);
  }
  function toggleSound() {
    sound = !sound;
    try { localStorage.setItem(SOUND_KEY, sound ? '1' : '0'); } catch (e) { /* */ }
    render();
    speak(step, playing ? advance : null);
  }
  function jump(to) { // manuel bladring: læs det nye trin op, uden at gå videre af sig selv
    stop(); go(to); speak(step, null);
  }

  function animationNode() {
    var w = document.createElement('div'); w.className = 'ps-wrap';
    var dots = ''; for (var i = 0; i < STEPS.length; i++) dots += '<span></span>';
    w.innerHTML = '<div class="ps-cap" aria-live="polite"></div><div class="ps-scroll">' + build() + '</div>' +
      '<div class="ps-ctrl"><button type="button" data-a="prev">‹ Forrige</button>' +
      '<button type="button" class="pri big" data-a="next">Næste trin ›</button><button type="button" data-a="reset">↺ Forfra</button>' +
      '<button type="button" data-a="play"></button><button type="button" data-a="sound" aria-pressed="true"></button>' +
      '<div class="ps-dots">' + dots + '</div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a || e.target.disabled) return;
      if (a === 'play') play();
      else if (a === 'sound') toggleSound();
      else jump(a === 'prev' ? step - 1 : a === 'next' ? step + 1 : 0);
    });
    root = w; step = 0; render();
    return w;
  }
  // Piletaster / mellemrum bladrer, mens animationen er åben
  document.addEventListener('keydown', function (e) {
    if (!root || !root.isConnected) return;
    var n = e.key === 'ArrowRight' || e.key === ' ' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!n) return;
    e.preventDefault();
    var to = Math.max(0, Math.min(STEPS.length - 1, step + n));
    if (to !== step) jump(to);
  });

  // Åbn i den fælles fuldskærms-popup
  window.openPointskema = function (mode) {
    var frame = document.getElementById('vm-frame');
    stop();
    window.__psStop = stop;
    frame.classList.remove('vm-img');
    if (mode === 'anim') {
      // Lås lyden op i selve klikket (kræves af iPhone/Safari før automatisk afspilning)
      if (!player && window.Audio) player = new Audio();
      if (player) { try { player.src = SILENT; var u = player.play(); if (u && u.catch) u.catch(function () {}); } catch (e) {} }
      if (sound) fetchTts(spoken(0));
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      speak(0, null); // læs første trin op — instruktøren bladrer selv videre (eller trykker Afspil selv)
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamRobin pointskema (Bue 2027) med Battle 1-3 og Team 1-5">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
