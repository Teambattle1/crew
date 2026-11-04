/* TeamLazer pointskema: fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Eksempeldata: 4 hold à 4 skytter (Team 5 bruges ikke). */
(function () {
  var TEAMS = 4, COLS = 5;
  // Display-score pr. skytte (heat) pr. hold. R[runde][hold][skytte]
  var R1 = [[12, 8, 15, 10], [14, 10, 9, 13], [7, 10, 12, 9], [16, 12, 10, 14]];
  var R2 = [[6, 10, 8, 0], [8, 6, 2, 4], [0, 4, 6, 6], [4, 0, 4, 8]]; // Speed: 2 point pr. due ramt først; 0 skrives ikke
  var R3 = [31, 36, 28, 31];
  var R4 = [[22, 25, 25, 20], [19, 24, 17, 21], [26, 20, 25, 19], [15, 21, 18, 22]];

  // Placeringspoint 5-4-3-2-1. Pointlighed: samme point, og bunden løftes (næste får kun ét point mindre).
  function rank(scores) {
    var sorted = scores.slice().sort(function (a, b) { return b - a; }), pts = {}, p = 5;
    sorted.forEach(function (v, i) { if (i > 0 && v !== sorted[i - 1]) p--; if (pts[v] == null) pts[v] = p; });
    return scores.map(function (v) { return pts[v]; });
  }
  function heats(R) { // placeringspoint pr. skytte-heat
    var out = R.map(function () { return []; });
    for (var i = 0; i < R[0].length; i++) {
      var r = rank(R.map(function (t) { return t[i]; }));
      r.forEach(function (v, t) { out[t][i] = v; });
    }
    return out;
  }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  var H1 = heats(R1), H2 = heats(R2), H4 = heats(R4);
  var S1 = H1.map(sum), S2 = H2.map(sum), S3 = rank(R3), S4 = H4.map(sum);
  var SUM = [0, 1, 2, 3].map(function (t) { return S1[t] + S2[t] + S3[t] + S4[t]; });
  var order = [0, 1, 2, 3].sort(function (a, b) { return SUM[b] - SUM[a]; });
  var PLADS = []; order.forEach(function (t, i) { PLADS[t] = i + 1; });
  var tie = SUM[order[0]] === SUM[order[1]];
  function tl(arr) { return arr.map(function (v, t) { return 'Team ' + (t + 1) + ': ' + v; }).join(' · '); }

  // focus: [runde, skytte-index] = rækken der bruges som eksempel; tie: vis pointlighed (lige = lilla, løftet = grøn)
  var TIE_TXT = 'begge hold får samme point, og alle hold under dem løftes en tak op';
  var STEPS = [
    { cap: 'I dette eksempel er der <b>kun 4 hold</b>, så kolonnen <b>Team 5 bruges ikke</b> og står tom. Hvert hold har 4 skytter. Skytte 1 fra hvert hold skyder mod hinanden, derefter Skytte 2 og så videre.', fill: [] },
    { cap: 'Spil 1, Lazer. Skriv den score, displayet viser for hver skytte, <b>før skråstregen</b>.', fill: ['r1s'] },
    { cap: 'Omregn hver skytte-runde til 5-4-3-2-1 <b>efter skråstregen</b>. Fx Skytte 1: Team 4 (16) får 5, Team 2 (14) får 4, Team 1 (12) får 3 og Team 3 (7) får 2.', fill: ['r1p'], focus: ['r1', 0] },
    { cap: '<b>Pointlighed:</b> ' + TIE_TXT + '. Fx Skytte 2: Team 4 (12) får 5, Team 2 og Team 3 (10) får <b>begge 4</b>, og Team 1 (8) løftes op til 3.', fill: [], focus: ['r1', 1], tie: true },
    { cap: 'Læg holdets placeringspoint sammen i bunden af spillet. ' + tl(S1) + '.', fill: ['s1'] },
    { cap: 'Spil 2, Speed. Den skytte, der rammer duen <b>først</b>, får 2 point for den due. De andre får 0 for den due. Får en skytte 0 i alt, <b>skrives 0 ikke</b>, og feltet står tomt. Fx Skytte 2 hos Team 4.', fill: ['r2s'], focus: ['r2', 1] },
    { cap: 'Omregn til 5-4-3-2-1 <b>efter skråstregen</b>, ligesom i spil 1. Et tomt felt tæller som 0. Fx Skytte 2: Team 1 (10) får 5, Team 2 (6) får 4, Team 3 (4) får 3 og Team 4 (tom) får 2.', fill: ['r2p'], focus: ['r2', 1] },
    { cap: 'Læg placeringspointene sammen for spil 2. ' + tl(S2) + '.', fill: ['s2'] },
    { cap: 'Spil 3, Skill. Running score: displayet nulstilles ikke, så hvert hold får én samlet total.', fill: ['r3'] },
    { cap: 'Totalen omregnes direkte til 5-4-3-2-1. <b>Pointlighed:</b> Team 1 og Team 4 har begge 31 og får <b>begge 4</b>, og Team 3 (28) løftes op til 3. ' + tl(S3) + '.', fill: ['s3'], focus: ['r3'], tie: true },
    { cap: 'Spil 4, Rapid. Score fra displayet før skråstregen.', fill: ['r4s'] },
    { cap: 'Omregn til 5-4-3-2-1 pr. skytte. <b>Pointlighed</b> gælder også på førstepladsen: Skytte 3 hos Team 1 og Team 3 har begge 25 og får <b>begge 5</b>. Team 4 (18) løftes op til 4, og Team 2 (17) får 3.', fill: ['r4p'], focus: ['r4', 2], tie: true },
    { cap: 'Læg placeringspointene sammen for spil 4. ' + tl(S4) + '.', fill: ['s4'] },
    { cap: 'Endelig score: summerne fra de 4 spil lægges sammen. ' + tl(SUM) + '.', fill: ['sum'] },
    { cap: tie
        ? 'Uafgjort om 1. pladsen (' + SUM[order[0]] + ' point). Afgøres med 5 skud på spil 3, hvor holdene selv vælger skytte. Her vinder <b>Team ' + (order[0] + 1) + '</b>.'
        : '<b>Vinder: Team ' + (order[0] + 1) + '</b> med ' + SUM[order[0]] + ' point. Ved pointlighed afgøres det med 5 skud på spil 3.', fill: ['plads'] }
  ];


  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{flex:0 0 auto;color:#fff;font:500 1rem/1.4 var(--body);min-height:2.8em}' +
    '.ps-cap b{color:var(--clay)}' +
    '.ps-n{display:block;font:700 .72rem/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:#9aa79f;margin-bottom:6px}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .78rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:2px solid #111;padding:4px 6px;vertical-align:top;text-align:left}' +
    '.ps thead th{background:#EEF1EC;font:700 1rem "Barlow Condensed",Arial,sans-serif;text-align:center}' +
    '.ps .g{width:92px;font-weight:700;text-align:center;font-size:.72rem;vertical-align:middle}' +
    '.ps .r1{background:#E3EEDB}.ps .r2{background:#FFF1D0}.ps .r3{background:#F9E3D6}.ps .r4{background:#DCE3F2}' +
    '.ps .pl td{background:#FFE49A}.ps .pl .g{color:#C8202F;font-size:1rem}' +
    '.ps .sk{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:1px 0;height:23px}' +
    '.ps .sk i{font-style:normal;color:#5B6A61}' +
    '.ps .pair{display:inline-flex;gap:4px;align-items:baseline}.ps .sl{color:#18231D}.ps .pv{color:#C8202F!important;min-width:.8em}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.05rem;color:#1d3fbf;opacity:0;transition:opacity .6s ease,background .3s}' +
    '.ps .v.on{opacity:1}' +
    '.ps .v.hi{background:#FFE14D;box-shadow:0 0 0 2px #FFE14D,0 0 0 4px var(--clay);border-radius:4px;padding:0 3px;animation:psPulse 1.4s ease-in-out 2}' +
    '.ps .sk.fx{background:rgba(212,100,10,.22);outline:2px solid var(--clay);border-radius:4px}' +
    '.ps .sk.fx i{color:#18231D;font-weight:700}' +
    '.ps .v.tq{opacity:1;background:#E9D5FF;box-shadow:0 0 0 2px #7C3AED;border-radius:4px;padding:0 3px;color:#4c1d95!important}' +
    '.ps .v.lf{opacity:1;background:#C9F2D4;box-shadow:0 0 0 2px #15803D;border-radius:4px;padding:0 3px;color:#14532d!important}' +
    '.ps .v.lf.pv::after,.ps [data-k="s3"].v.lf::after{content:" ↑";font:700 .8rem var(--body)}' +
    '.ps-leg{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;font:600 .8rem var(--body);color:#dfe5e0}' +
    '.ps-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}' +
    '@keyframes psPulse{50%{box-shadow:0 0 0 2px #FFE14D,0 0 0 8px rgba(212,100,10,.35)}}' +
    '.ps .ppt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}' +
    '.ps .ppt i{font-style:normal;font-size:.7rem;color:#5B6A61}' +
    '.ps .ppt .v{font-size:1.5rem;color:#C8202F}' +
    '.ps thead .nh{color:#9aa39d}.ps thead .nh small{display:block;font:600 .62rem var(--body);letter-spacing:.06em;text-transform:uppercase;color:#C8202F}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    '.ps-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.ps-ctrl button{font:600 .9rem var(--body);border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:#2b3a31;color:#fff}' +
    '.ps-ctrl button.pri{background:var(--clay)}' +
    '.ps-ctrl button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.ps-dots{display:flex;gap:4px;margin-left:auto}' +
    '.ps-dots span{width:8px;height:8px;border-radius:50%;background:#55625a}.ps-dots span.on{background:var(--clay)}' +
    '.ps-img{max-width:100%;max-height:calc(100vh - 120px);display:block;margin:0 auto;border-radius:6px;background:#fff}' +
    '.ps-ctrl button.big{font-size:1.05rem;padding:11px 22px}' +
    '.ps-ctrl button:disabled{opacity:.4;cursor:default}' +
    '@media (prefers-reduced-motion:reduce){.ps .v{transition:none}.ps .v.hi{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function cell(round, t, rows) {
    if (t >= TEAMS) return '<td class="' + round + ' na"></td>';
    return '<td class="' + round + '">' + rows + '</td>';
  }
  function skRows(round, data, hp, t) {
    if (t >= TEAMS) return '';
    var h = '';
    for (var i = 0; i < 5; i++) {
      var has = i < data[t].length;
      h += '<div class="sk" data-r="' + round + '" data-i="' + i + '"><i>Skytte ' + (i + 1) + '</i><span class="pair">' +
        '<span class="v" data-t="' + t + '" data-k="' + round + 's" style="transition-delay:' + (i * 0.35) + 's">' + (has && data[t][i] !== 0 ? data[t][i] : '') + '</span>' +
        '<span class="sl">/</span>' +
        '<span class="v pv" data-t="' + t + '" data-k="' + round + 'p" style="transition-delay:' + (i * 0.35) + 's">' + (has ? hp[t][i] : '') + '</span></span></div>';
    }
    return h;
  }
  function pp(key, val, label, t) {
    return '<div class="ppt"><i>' + label + '</i><span class="v" data-t="' + t + '" data-k="' + key + '">' + val + '</span></div>';
  }

  function build() {
    var h = '<table class="ps"><thead><tr><th class="g">GAME</th>';
    for (var c = 0; c < COLS; c++) h += c < TEAMS ? '<th>Team ' + (c + 1) + '</th>' : '<th class="nh">Team ' + (c + 1) + '<small>bruges ikke</small></th>';
    h += '</tr></thead><tbody>';
    function block(cls, label, R, H, S, sk) {
      h += '<tr><td class="g ' + cls + '" rowspan="2">' + label + '</td>';
      for (var c = 0; c < COLS; c++) h += cell(cls, c, skRows(cls, R, H, c));
      h += '</tr><tr>';
      for (c = 0; c < COLS; c++) h += cell(cls, c, c < TEAMS ? pp(sk, S[c], 'Placeringspoint SUM', c) : '');
      h += '</tr>';
    }
    block('r1', 'Runde 1<br>LAZER<br><span style="font-weight:500">2 eller 1 point</span>', R1, H1, S1, 's1');
    block('r2', 'Runde 2<br>SPEED<br><span style="font-weight:500">2 point til første</span>', R2, H2, S2, 's2');
    h += '<tr><td class="g r3" rowspan="2">Runde 3<br>SKILL<br><span style="font-weight:500">running score</span></td>';
    for (var c3 = 0; c3 < COLS; c3++) h += cell('r3', c3, c3 < TEAMS ? pp('r3', R3[c3], 'Total', c3) : '');
    h += '</tr><tr>';
    for (c3 = 0; c3 < COLS; c3++) h += cell('r3', c3, c3 < TEAMS ? pp('s3', S3[c3], 'Placeringspoint SUM', c3) : '');
    h += '</tr>';
    block('r4', 'Runde 4<br>RAPID<br><span style="font-weight:500">5-4-3-2-1</span>', R4, H4, S4, 's4');
    h += '<tr class="pl"><td class="g">PLADS<br>/SUM</td>';
    for (var c5 = 0; c5 < COLS; c5++) {
      h += c5 < TEAMS ? '<td><div class="ppt"><span class="v" data-k="plads" style="color:#C8202F">' + PLADS[c5] + '.</span><span class="v" data-k="sum" style="color:#18231D">' + SUM[c5] + ' p</span></div></td>' : '<td class="na"></td>';
    }
    h += '</tr></tbody></table>';
    return h;
  }

  // ---- Oplæsning: ElevenLabs (dansk) via ef-tts på Supabase MAIN, browserstemme som reserve ----
  var TTS_URL = 'https://ilbjytyukicbssqftmma.supabase.co/functions/v1/ef-tts';
  var TTS_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsYmp5dHl1a2ljYnNzcWZ0bW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MzA0NjEsImV4cCI6MjA3MDQwNjQ2MX0.I_PWByMPcOYhWgeq9MxXgOo-NCZYfEuzYmo35XnBFAY';
  var sound = true;
  try { sound = localStorage.getItem('tl_ps_sound') !== '0'; } catch (e) { /* ingen storage */ }
  var elevenOk = true, ttsCache = {}, audio = null, token = 0;

  function spoken(i) {
    var d = document.createElement('div'); d.innerHTML = STEPS[i].cap;
    return d.textContent
      .replace(/5-4-3-2-1/g, '5, 4, 3, 2, 1').replace(/\s\((\d+)\)/g, ' med $1')
      .replace(/\bFx\b/g, 'For eksempel').replace(/\bpr\./g, 'per').replace(/\bosv\./g, 'og så videre')
      .replace(/\s·\s/g, ', ').replace(/[()]/g, ',').replace(/…/g, '')
      .replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim();
  }
  function fetchTts(text) {
    if (!elevenOk) return Promise.resolve(null);
    if (!ttsCache[text]) {
      var ctrl = window.AbortController ? new AbortController() : null;
      var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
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
  function hush() {
    token++;
    if (audio) { try { audio.pause(); } catch (e) { /* */ } audio = null; }
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* */ }
  }
  // Læs trin i op; kald done() én gang, når oplæsningen er færdig
  function speak(i, done) {
    hush();
    var my = token, finished = false;
    function fin(ms) { setTimeout(function () { if (my === token && !finished) { finished = true; if (done) done(); } }, ms); }
    if (!sound) { fin(8000); return; }
    var text = spoken(i);
    fetchTts(text).then(function (url) {
      if (my !== token) return;
      if (url) {
        audio = new Audio(url);
        audio.onended = function () { fin(2500); };
        audio.onerror = function () { fin(1500); };
        audio.play().catch(function () { fin(8000); });
        if (i + 1 < STEPS.length) fetchTts(spoken(i + 1)); // hent næste i forvejen
      } else if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        var u = new SpeechSynthesisUtterance(text); u.lang = 'da-DK'; u.rate = 1;
        u.onend = function () { fin(2500); }; u.onerror = function () { fin(1500); };
        speechSynthesis.speak(u);
      } else fin(8000);
    });
  }

  var root, step = 0, playing = false;
  function render() {
    var shown = {};
    for (var i = 0; i <= step; i++) STEPS[i].fill.forEach(function (k) { shown[k] = 1; });
    var cur = {}; STEPS[step].fill.forEach(function (k) { cur[k] = 1; });
    var fx = STEPS[step].focus;
    root.querySelectorAll('.ps .v').forEach(function (el) {
      var k = el.getAttribute('data-k');
      el.classList.toggle('on', !!shown[k]);
      el.classList.toggle('hi', !!cur[k] && el.textContent !== '');
    });
    root.querySelectorAll('.ps .sk').forEach(function (r) {
      r.classList.toggle('fx', !!fx && r.getAttribute('data-r') === fx[0] && r.getAttribute('data-i') === String(fx[1]));
    });
    root.querySelectorAll('.ps .tq,.ps .lf').forEach(function (el) { el.classList.remove('tq', 'lf'); });
    if (STEPS[step].tie && fx) {
      var vals = fx[0] === 'r3' ? R3 : ({ r1: R1, r4: R4 })[fx[0]].map(function (t) { return t[fx[1]]; });
      var tiedMax = -1;
      vals.forEach(function (v, t) { if (vals.indexOf(v) !== vals.lastIndexOf(v)) tiedMax = Math.max(tiedMax, v); });
      var scope = fx[0] === 'r3' ? '.ps [data-k="r3"],.ps [data-k="s3"]' : '.ps .sk[data-r="' + fx[0] + '"][data-i="' + fx[1] + '"] .v';
      root.querySelectorAll(scope).forEach(function (el) {
        var v = vals[+el.getAttribute('data-t')];
        if (vals.indexOf(v) !== vals.lastIndexOf(v)) el.classList.add('tq');
        else if (v < tiedMax) el.classList.add('lf');
      });
    }
    root.querySelector('[data-a="next"]').disabled = step >= STEPS.length - 1;
    root.querySelector('[data-a="prev"]').disabled = step <= 0;
    root.querySelector('.ps-cap').innerHTML = '<span class="ps-n">Trin ' + (step + 1) + ' af ' + STEPS.length + '</span>' + STEPS[step].cap +
      (STEPS[step].tie ? '<span class="ps-leg"><span><i style="background:#E9D5FF;box-shadow:0 0 0 2px #7C3AED"></i>Lige score = samme point</span><span><i style="background:#C9F2D4;box-shadow:0 0 0 2px #15803D"></i>↑ Løftet en tak op</span></span>' : '');
    root.querySelectorAll('.ps-dots span').forEach(function (d, j) { d.classList.toggle('on', j === step); });
    root.querySelector('[data-a="play"]').textContent = playing ? '❚❚ Pause' : '▶ Auto-afspil';
    var sb = root.querySelector('[data-a="sound"]');
    sb.textContent = sound ? '🔊 Lyd til' : '🔇 Lyd fra';
    sb.setAttribute('aria-pressed', sound ? 'true' : 'false');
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
      '<div class="ps-ctrl"><button type="button" data-a="prev">‹ Forrige</button><button type="button" class="pri big" data-a="next">Næste trin ›</button>' +
      '<button type="button" data-a="reset">↺ Forfra</button><button type="button" data-a="play"></button><button type="button" data-a="sound"></button><div class="ps-dots">' + dots + '</div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'play') play();
      else if (a === 'sound') {
        sound = !sound;
        try { localStorage.setItem('tl_ps_sound', sound ? '1' : '0'); } catch (err) { /* */ }
        if (!sound) hush();
        if (playing) speak(step, advance);
        render();
      } else {
        stop();
        if (a === 'prev') go(step - 1); if (a === 'next') go(step + 1); if (a === 'reset') go(0);
        if (sound) speak(step, null);
      }
    });
    root = w; step = 0; render();
    return w;
  }

  // Åbn i den fælles fuldskærms-popup
  window.openPointskema = function (mode) {
    var vm = document.getElementById('vmodal'), frame = document.getElementById('vm-frame');
    stop();
    window.__psStop = stop;
    if (mode === 'anim') {
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      setTimeout(function () { if (sound) speak(0, null); }, 400);
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamLazer pointskema med runde 1-4 og Team 1-5">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
