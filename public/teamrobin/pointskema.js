/* TeamRobin pointskema (Bue 2027): fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Samme system som TeamLazer. Eksempeldata: 4 hold à 3 skytter (Team 5 bruges ikke). */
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
  function tl(arr) { return arr.map(function (v, t) { return 'Team ' + (t + 1) + ': ' + v; }).join(' · '); }

  var STEPS = [
    { cap: 'I dette eksempel er der 4 hold med 3 skytter. Skytte 1 fra hvert hold skyder mod hinanden, så Skytte 2 osv. Team 5 bruges ikke i dette eksempel.', fill: [], hl: ['head'] },
    { cap: 'Tæl skiven op efter 6 pile, og skriv skyttens score før skråstregen.', fill: ['r1s'] },
    { cap: 'Hver skytte-runde (række) omregnes for sig til 5-4-3-2-1 efter skråstregen. Fx Skytte 1: Team 4 (33) får 5, Team 2 (28) får 4, Team 1 (24) får 3 og Team 3 (19) får 2.', fill: ['r1p'], hl: ['row0'] },
    { cap: 'Pointlighed: Ved samme score får holdene samme point. De næste hold fordeles stadig efter score, og bunden løftes, så det laveste point udgår. Fx Skytte 2: Team 1 (31) får 5, Team 2 og Team 4 skyder begge 22 og får begge 4, og Team 3 (18) får 3. Ingen får 2.', fill: [], hl: ['row1'] },
    { cap: 'Læg holdets placeringspoint sammen. ' + tl(S1) + '.', fill: ['s1'] },
    { cap: 'Ingen omregning undervejs: hver skyttes score skrives ned og lægges oven i holdets score.', fill: ['r2s'] },
    { cap: 'Holdenes samlede score. ' + tl(T2) + '.', fill: ['t2'] },
    { cap: 'Totalen omregnes til placeringspoint og ganges med 2: 10-8-6-4-2. ' + tl(S2) + '.', fill: ['s2'] },
    { cap: 'Skriv holdets slutplacering i finalen: det hold, der rammer gul sidst, er nr. 1.', fill: ['r3'] },
    { cap: 'Laveste placering = højeste score: 15-12-9-6-3. ' + tl(S3) + '.', fill: ['s3'] },
    { cap: 'De 3 battles lægges sammen i det blå felt. ' + tl(SUM) + '.', fill: ['sum'] },
    { cap: tie
        ? '<b>Uafgjort om 1. pladsen</b> (' + SUM[order[0]] + ' point). Afgøres med "bedst af 3 pile", hvor holdene selv vælger skytte.'
        : '<b>Vinder: Team ' + (order[0] + 1) + '</b> med ' + SUM[order[0]] + ' point. Pladsen skrives i det gule felt. Ved pointlighed: "bedst af 3 pile".', fill: ['plads'] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{color:#fff;font:500 1rem/1.4 var(--body);min-height:2.8em}' +
    '.ps-cap b{color:var(--clay)}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .78rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:2px solid #111;padding:4px 6px;vertical-align:top;text-align:left}' +
    '.ps thead th{background:#DCE3F2;font:700 1rem "Barlow Condensed",Arial,sans-serif;text-align:center}' +
    '.ps .g{width:100px;font-weight:700;text-align:center;font-size:.72rem;vertical-align:middle}' +
    '.ps .g em{display:block;color:#C8202F;font-style:normal}' +
    '.ps .r1{background:#C7E0B8}.ps .r2{background:#FFF1C9}.ps .r3{background:#F9E3D6}' +
    '.ps .pl td{background:#fff}.ps .pl .g{color:#C8202F;font-size:1rem}' +
    '.ps .pl .bs{background:#DCE3F2}.ps .pl .bp{background:#FFE49A}' +
    '.ps .sk{display:flex;justify-content:space-between;gap:6px;padding:1px 0}' +
    '.ps .sk i{font-style:normal;color:#5B6A61}' +
    '.ps .pair{display:inline-flex;gap:4px;align-items:baseline}.ps .sl{color:#18231D}.ps .pv{color:#C8202F!important;min-width:.8em}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.05rem;color:#1d3fbf;opacity:0;transition:opacity .35s ease}' +
    '.ps .v.on{opacity:1}' +
    '.ps .ppt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}' +
    '.ps .ppt i{font-style:normal;font-size:.7rem;color:#5B6A61}' +
    '.ps .ppt .v{font-size:1.5rem;color:#C8202F}' +
    '.ps .ppt .v.blue{color:#1d3fbf}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    '.ps-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.ps-ctrl button{font:600 .9rem var(--body);border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:#2b3a31;color:#fff}' +
    '.ps-ctrl button.pri{background:var(--clay)}' +
    '.ps-ctrl button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.ps-dots{display:flex;gap:4px;margin-left:auto}' +
    '.ps-dots span{width:8px;height:8px;border-radius:50%;background:#55625a}.ps-dots span.on{background:var(--clay)}' +
    '.ps-img{max-width:100%;max-height:calc(100vh - 120px);display:block;margin:0 auto;border-radius:6px;background:#fff}' +
    '.ps.focus tbody td:not(.hl-cell):not(.g),.ps.focus thead th:not(.hl-cell):not(.g){opacity:.32}' +
    '.ps td,.ps th{transition:opacity .35s ease,box-shadow .35s ease}' +
    '.ps .hl-cell{opacity:1;box-shadow:inset 0 0 0 3px #E2621B,0 0 0 2px rgba(226,98,27,.35)}' +
    '.ps .v.hl,.ps .sk.hl{background:rgba(255,206,0,.6);border-radius:4px;box-shadow:0 0 0 2px #E2621B;animation:ps-pulse 1.4s ease-in-out 2}' +
    '.ps .v.hl{padding:0 3px}.ps .sk.hl{padding:1px 4px}' +
    '@keyframes ps-pulse{50%{box-shadow:0 0 0 5px rgba(226,98,27,.45)}}' +
    '.ps-count{color:#b9c2bc;font:500 .8rem var(--mono);margin-left:auto}' +
    '.ps-ctrl .ps-dots{margin-left:8px}' +
    '.ps-ctrl button:disabled{opacity:.35;cursor:default}' +
    '.ps-ctrl button.big{font-size:1rem;padding:10px 20px}' +
    '@media (prefers-reduced-motion:reduce){.ps .v{transition:none}.ps .v.hl,.ps .sk.hl{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function cell(round, t, rows) {
    if (t >= TEAMS) return '<td class="' + round + ' na"></td>';
    return '<td class="' + round + '">' + rows + '</td>';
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

  function build() {
    var h = '<table class="ps"><thead><tr><th class="g">GAME</th>', c;
    for (c = 0; c < COLS; c++) h += '<th' + (c < TEAMS ? ' class="tm"' : '') + '>Team ' + (c + 1) + '</th>';
    h += '</tr></thead><tbody>';
    // Battle 1
    h += '<tr><td class="g r1" rowspan="2">BATTLE 1<br><span style="font-weight:500">Battle of Scores</span><em>6 pile · point pr. skytte</em></td>';
    for (c = 0; c < COLS; c++) h += cell('r1', c, skRows('r1', R1, H1, c));
    h += '</tr><tr>';
    for (c = 0; c < COLS; c++) h += cell('r1', c, c < TEAMS ? pp('s1', S1[c], 'Placeringspoint') : '');
    h += '</tr>';
    // Battle 2
    h += '<tr><td class="g r2" rowspan="3">BATTLE 2<br><span style="font-weight:500">Akkumulation</span><em>6 pile · husk ×2<br>10-8-6-4-2</em></td>';
    for (c = 0; c < COLS; c++) h += cell('r2', c, skRows('r2', R2, null, c));
    h += '</tr><tr>';
    for (c = 0; c < COLS; c++) h += cell('r2', c, c < TEAMS ? pp('t2', T2[c], 'Total', true) : '');
    h += '</tr><tr>';
    for (c = 0; c < COLS; c++) h += cell('r2', c, c < TEAMS ? pp('s2', S2[c], 'Placeringspoint ×2') : '');
    h += '</tr>';
    // Battle 3
    h += '<tr><td class="g r3" rowspan="2">BATTLE 3<br><span style="font-weight:500">Finale · Elimination</span><em>husk ×3<br>15-12-9-6-3</em></td>';
    for (c = 0; c < COLS; c++) h += cell('r3', c, c < TEAMS ? pp('r3', R3[c] + '.', 'Slutplacering', true) : '');
    h += '</tr><tr>';
    for (c = 0; c < COLS; c++) h += cell('r3', c, c < TEAMS ? pp('s3', S3[c], 'Placeringspoint ×3') : '');
    h += '</tr>';
    // Sum / plads
    h += '<tr class="pl"><td class="g">SUM/<br>PLADS</td>';
    for (c = 0; c < COLS; c++) {
      h += c < TEAMS ? '<td style="padding:0"><div style="display:flex"><div class="bs" style="flex:1;padding:4px 6px"><span class="v" data-k="sum" style="color:#18231D;font-size:1.5rem">' + SUM[c] + ' p</span></div><div class="bp" style="flex:1;padding:4px 6px;border-left:2px solid #111"><span class="v" data-k="plads" style="color:#C8202F;font-size:1.5rem">' + PLADS[c] + '.</span></div></div></td>' : '<td class="na"></td>';
    }
    h += '</tr></tbody></table>';
    return h;
  }

  /* Oplæsning: ElevenLabs via Eventdays edge function ef-tts (samme som Eventday-appen),
     browserens egen stemme som reserve. Lyd til/fra huskes i browseren. */
  var TTS_URL = 'https://ilbjytyukicbssqftmma.supabase.co/functions/v1/ef-tts';
  var TTS_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsYmp5dHl1a2ljYnNzcWZ0bW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MzA0NjEsImV4cCI6MjA3MDQwNjQ2MX0.I_PWByMPcOYhWgeq9MxXgOo-NCZYfEuzYmo35XnBFAY';
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  var sound = true; try { sound = localStorage.getItem('ps-sound') !== '0'; } catch (e) {}
  var ttsCache = {}, elevenOk = true, player = null, sayTok = 0;
  var hasSynth = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

  function speechText(i) {
    var d = document.createElement('div'); d.innerHTML = STEPS[i].cap;
    return d.textContent.replace(/×\s*/g, ' gange ').replace(/\s·\s/g, '. ').replace(/(\d)-(?=\d)/g, '$1, ').replace(/"/g, '').replace(/\bFx\b/g, 'For eksempel').replace(/\bosv\./g, 'og så videre.').replace(/\s+/g, ' ').trim();
  }
  function fetchTTS(text) {
    if (!elevenOk) return Promise.resolve(null);
    if (ttsCache[text]) return ttsCache[text];
    var ctrl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    var pr = fetch(TTS_URL, {
      method: 'POST', signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json', apikey: TTS_KEY, Authorization: 'Bearer ' + TTS_KEY },
      body: JSON.stringify({ text: text })
    }).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      if (!r.ok || ct.indexOf('json') > -1) {
        return r.json().catch(function () { return {}; }).then(function (j) { if (j && j.error === 'not_configured') elevenOk = false; return null; });
      }
      return r.blob().then(function (b) { return URL.createObjectURL(b); });
    }).catch(function () { return null; }).then(function (u) { clearTimeout(to); if (!u) delete ttsCache[text]; return u; });
    ttsCache[text] = pr;
    return pr;
  }
  function hush() {
    sayTok++;
    if (player) { try { player.onended = player.onerror = null; player.pause(); } catch (e) {} }
    if (hasSynth) { try { speechSynthesis.cancel(); } catch (e) {} }
  }
  function sayBrowser(text, fin, tok) {
    if (!hasSynth || tok !== sayTok) { fin(); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = 'da-DK'; u.rate = 0.95;
      u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
      setTimeout(fin, 2000 + text.length * 90); // Safari melder ikke altid onend
    } catch (e) { fin(); }
  }
  function say(text, done) {
    hush();
    var tok = sayTok, fired = false;
    function fin() { if (fired || tok !== sayTok) return; fired = true; if (done) done(); }
    fetchTTS(text).then(function (url) {
      if (tok !== sayTok) return;
      if (!url || !player) { sayBrowser(text, fin, tok); return; }
      player.onended = fin;
      player.onerror = function () { sayBrowser(text, fin, tok); };
      player.src = url;
      var pp = player.play();
      if (pp && pp.catch) pp.catch(function () { sayBrowser(text, fin, tok); });
    });
  }

  var root, step = 0, timer = null, playing = false;
  function render() {
    var shown = {};
    for (var i = 0; i <= step; i++) STEPS[i].fill.forEach(function (k) { shown[k] = 1; });
    root.querySelectorAll('.ps .v').forEach(function (el) { el.classList.toggle('on', !!shown[el.getAttribute('data-k')]); });
    root.querySelector('.ps-cap').innerHTML = STEPS[step].cap;
    root.querySelector('.ps-count').textContent = 'Trin ' + (step + 1) + ' af ' + STEPS.length;
    // Fremhæv de felter, trinnet fortæller om (resten dæmpes)
    var tbl = root.querySelector('.ps');
    tbl.querySelectorAll('.hl,.hl-cell').forEach(function (el) { el.classList.remove('hl', 'hl-cell'); });
    var keys = STEPS[step].hl || STEPS[step].fill, marks = [];
    keys.forEach(function (k) {
      var sel = k === 'head' ? 'thead th.tm' : /^row\d$/.test(k) ? '.sk[data-r="r1"][data-i="' + k.slice(3) + '"]' : '.v[data-k="' + k + '"]';
      tbl.querySelectorAll(sel).forEach(function (el) { marks.push(el); });
    });
    marks.forEach(function (el) {
      if (el.tagName !== 'TH') el.classList.add('hl');
      var c = el.closest('td,th'); if (c) c.classList.add('hl-cell');
    });
    tbl.classList.toggle('focus', marks.length > 0);
    root.querySelectorAll('.ps-dots span').forEach(function (d, j) { d.classList.toggle('on', j === step); });
    root.querySelector('[data-a="play"]').textContent = playing ? '❚❚ Pause' : '▶ Afspil selv';
    root.querySelector('[data-a="next"]').disabled = step >= STEPS.length - 1;
    root.querySelector('[data-a="prev"]').disabled = step <= 0;
    var sb = root.querySelector('[data-a="sound"]');
    sb.textContent = sound ? '🔊 Lyd til' : '🔇 Lyd fra'; sb.setAttribute('aria-pressed', sound ? 'true' : 'false');
  }
  function go(n) { step = Math.max(0, Math.min(STEPS.length - 1, n)); render(); }
  function stop() { playing = false; if (timer) { clearTimeout(timer); timer = null; } hush(); }
  // Afspil selv: læs trinnet op og gå videre et stykke tid efter oplæsningen (uden lyd: efter 8 sek)
  function loop() {
    if (timer) { clearTimeout(timer); timer = null; }
    var s = step;
    function next() {
      if (!playing || step !== s) return;
      timer = setTimeout(function () {
        timer = null; if (!playing) return;
        if (step >= STEPS.length - 1) { playing = false; render(); return; }
        go(step + 1); loop();
      }, sound ? 2600 : 8000);
    }
    if (sound) { say(speechText(s), next); if (s + 1 < STEPS.length) fetchTTS(speechText(s + 1)); }
    else { hush(); next(); }
  }
  function play() {
    if (playing) { stop(); render(); return; }
    if (step >= STEPS.length - 1) step = -1;
    playing = true;
    go(step + 1);
    loop();
  }
  function toggleSound() {
    sound = !sound;
    try { localStorage.setItem('ps-sound', sound ? '1' : '0'); } catch (e) {}
    if (playing) loop(); else if (sound) say(speechText(step)); else hush();
    render();
  }

  function animationNode() {
    var w = document.createElement('div'); w.className = 'ps-wrap';
    var dots = ''; for (var i = 0; i < STEPS.length; i++) dots += '<span></span>';
    w.innerHTML = '<div class="ps-cap" aria-live="polite"></div><div class="ps-scroll">' + build() + '</div>' +
      '<div class="ps-ctrl"><button type="button" data-a="prev">‹ Forrige</button>' +
      '<button type="button" class="pri big" data-a="next">Næste trin ›</button><button type="button" data-a="reset">↺ Forfra</button>' +
      '<button type="button" data-a="play"></button><button type="button" data-a="sound" aria-pressed="true"></button>' +
      '<span class="ps-count"></span><div class="ps-dots">' + dots + '</div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a || e.target.disabled) return;
      if (a === 'play') play();
      else if (a === 'sound') toggleSound();
      else { stop(); if (a === 'prev') go(step - 1); if (a === 'next') go(step + 1); if (a === 'reset') go(0); if (sound) say(speechText(step)); }
    });
    root = w; step = 0; render();
    return w;
  }
  // Piletaster / mellemrum bladrer, mens animationen er åben
  document.addEventListener('keydown', function (e) {
    if (!root || !root.isConnected) return;
    var n = e.key === 'ArrowRight' || e.key === ' ' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!n) return;
    e.preventDefault(); stop();
    var to = Math.max(0, Math.min(STEPS.length - 1, step + n));
    if (to !== step) { go(to); if (sound) say(speechText(step)); } else render();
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
      if (sound) fetchTTS(speechText(0));
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      if (sound) say(speechText(0)); // læs første trin op — instruktøren bladrer selv videre
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamRobin pointskema (Bue 2027) med Battle 1-3 og Team 1-5">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
