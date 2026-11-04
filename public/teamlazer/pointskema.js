/* TeamLazer pointskema: fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Eksempeldata: 4 hold à 4 skytter (Team 5 bruges ikke). */
(function () {
  var TEAMS = 4, COLS = 5;
  // Display-score pr. skytte (heat) pr. hold. R[runde][hold][skytte]
  var R1 = [[12, 8, 15, 10], [14, 11, 9, 13], [7, 10, 12, 9], [16, 12, 10, 14]];
  var R2 = [[6, 8, 4, 10], [8, 6, 6, 4], [4, 6, 8, 6], [10, 4, 6, 8]];
  var R3 = [31, 36, 28, 33];
  var R4 = [[22, 25, 25, 20], [19, 24, 17, 21], [26, 20, 23, 19], [15, 21, 18, 22]];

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

  var STEPS = [
    { cap: '<b>Klar til start.</b> 4 hold med 4 skytter. Skytte 1 fra hvert hold skyder mod hinanden, så Skytte 2 osv. Team 5 bruges ikke.', fill: [] },
    { cap: '<b>Runde 1 · trin 1.</b> Skriv den score, displayet viser for hver skytte, før skråstregen.', fill: ['r1s'] },
    { cap: '<b>Runde 1 · trin 2.</b> Omregn hver skytte-runde til 5-4-3-2-1 efter skråstregen. Fx Skytte 1: Team 4 (16) får 5, Team 2 (14) får 4, Team 1 (12) får 3 og Team 3 (7) får 2.', fill: ['r1p'] },
    { cap: '<b>Runde 1 · trin 3.</b> Læg holdets placeringspoint sammen i bunden. ' + tl(S1) + '.', fill: ['s1'] },
    { cap: '<b>Runde 2 · Speed.</b> Samme metode: score fra displayet før skråstregen.', fill: ['r2s'] },
    { cap: '<b>Runde 2 · pointlighed.</b> Ved lige score får begge samme point, og bunden løftes. Fx Skytte 2: Team 1 (8) får 5, Team 2 og Team 3 (6) får begge 4, Team 4 (4) får 3.', fill: ['r2p'] },
    { cap: '<b>Runde 2 · sum.</b> ' + tl(S2) + '.', fill: ['s2'] },
    { cap: '<b>Runde 3 · Skill.</b> Running score: displayet nulstilles ikke, så hvert hold får én samlet total.', fill: ['r3'] },
    { cap: '<b>Runde 3 · placering.</b> Totalen omregnes direkte til 5-4-3-2-1. ' + tl(S3) + '.', fill: ['s3'] },
    { cap: '<b>Runde 4 · Rapid.</b> Score fra displayet før skråstregen …', fill: ['r4s'] },
    { cap: '<b>Runde 4 · trin 2 og 3.</b> … omregnet til 5-4-3-2-1 pr. skytte og lagt sammen. ' + tl(S4) + '.', fill: ['r4p', 's4'] },
    { cap: '<b>Endelig score.</b> Summerne fra de 4 spil lægges sammen. ' + tl(SUM) + '.', fill: ['sum'] },
    { cap: tie
        ? '<b>Uafgjort om 1. pladsen</b> (' + SUM[order[0]] + ' point). Afgøres med 5 skud på spil 3, hvor holdene selv vælger skytte. Her vinder Team ' + (order[0] + 1) + '.'
        : '<b>Vinder: Team ' + (order[0] + 1) + '</b> med ' + SUM[order[0]] + ' point. Ved pointlighed afgøres det med 5 skud på spil 3.', fill: ['plads'] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{color:#fff;font:500 1rem/1.4 var(--body);min-height:2.8em}' +
    '.ps-cap b{color:var(--clay)}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .78rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:2px solid #111;padding:4px 6px;vertical-align:top;text-align:left}' +
    '.ps thead th{background:#EEF1EC;font:700 1rem "Barlow Condensed",Arial,sans-serif;text-align:center}' +
    '.ps .g{width:92px;font-weight:700;text-align:center;font-size:.72rem;vertical-align:middle}' +
    '.ps .r1{background:#E3EEDB}.ps .r2{background:#FFF1D0}.ps .r3{background:#F9E3D6}.ps .r4{background:#DCE3F2}' +
    '.ps .pl td{background:#FFE49A}.ps .pl .g{color:#C8202F;font-size:1rem}' +
    '.ps .sk{display:flex;justify-content:space-between;gap:6px;padding:1px 0}' +
    '.ps .sk i{font-style:normal;color:#5B6A61}' +
    '.ps .pair{display:inline-flex;gap:4px;align-items:baseline}.ps .sl{color:#18231D}.ps .pv{color:#C8202F!important;min-width:.8em}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.05rem;color:#1d3fbf;opacity:0;transition:opacity .35s ease}' +
    '.ps .v.on{opacity:1}' +
    '.ps .ppt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}' +
    '.ps .ppt i{font-style:normal;font-size:.7rem;color:#5B6A61}' +
    '.ps .ppt .v{font-size:1.5rem;color:#C8202F}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    '.ps-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.ps-ctrl button{font:600 .9rem var(--body);border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:#2b3a31;color:#fff}' +
    '.ps-ctrl button.pri{background:var(--clay)}' +
    '.ps-ctrl button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.ps-dots{display:flex;gap:4px;margin-left:auto}' +
    '.ps-dots span{width:8px;height:8px;border-radius:50%;background:#55625a}.ps-dots span.on{background:var(--clay)}' +
    '.ps-img{max-width:100%;max-height:calc(100vh - 120px);display:block;margin:0 auto;border-radius:6px;background:#fff}' +
    '@media (prefers-reduced-motion:reduce){.ps .v{transition:none}}';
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
      h += '<div class="sk"><i>Skytte ' + (i + 1) + '</i><span class="pair">' +
        '<span class="v" data-k="' + round + 's" style="transition-delay:' + (i * 0.2) + 's">' + (has ? data[t][i] : '') + '</span>' +
        '<span class="sl">/</span>' +
        '<span class="v pv" data-k="' + round + 'p" style="transition-delay:' + (i * 0.2) + 's">' + (has ? hp[t][i] : '') + '</span></span></div>';
    }
    return h;
  }
  function pp(key, val, label) {
    return '<div class="ppt"><i>' + label + '</i><span class="v" data-k="' + key + '">' + val + '</span></div>';
  }

  function build() {
    var h = '<table class="ps"><thead><tr><th class="g">GAME</th>';
    for (var c = 0; c < COLS; c++) h += '<th>Team ' + (c + 1) + '</th>';
    h += '</tr></thead><tbody>';
    function block(cls, label, R, H, S, sk) {
      h += '<tr><td class="g ' + cls + '" rowspan="2">' + label + '</td>';
      for (var c = 0; c < COLS; c++) h += cell(cls, c, skRows(cls, R, H, c));
      h += '</tr><tr>';
      for (c = 0; c < COLS; c++) h += cell(cls, c, c < TEAMS ? pp(sk, S[c], 'Placeringspoint SUM') : '');
      h += '</tr>';
    }
    block('r1', 'Runde 1<br>LAZER<br><span style="font-weight:500">2 eller 1 point</span>', R1, H1, S1, 's1');
    block('r2', 'Runde 2<br>SPEED<br><span style="font-weight:500">2 point til første</span>', R2, H2, S2, 's2');
    h += '<tr><td class="g r3" rowspan="2">Runde 3<br>SKILL<br><span style="font-weight:500">running score</span></td>';
    for (var c3 = 0; c3 < COLS; c3++) h += cell('r3', c3, c3 < TEAMS ? pp('r3', R3[c3], 'Total') : '');
    h += '</tr><tr>';
    for (c3 = 0; c3 < COLS; c3++) h += cell('r3', c3, c3 < TEAMS ? pp('s3', S3[c3], 'Placeringspoint SUM') : '');
    h += '</tr>';
    block('r4', 'Runde 4<br>RAPID<br><span style="font-weight:500">5-4-3-2-1</span>', R4, H4, S4, 's4');
    h += '<tr class="pl"><td class="g">PLADS<br>/SUM</td>';
    for (var c5 = 0; c5 < COLS; c5++) {
      h += c5 < TEAMS ? '<td><div class="ppt"><span class="v" data-k="plads" style="color:#C8202F">' + PLADS[c5] + '.</span><span class="v" data-k="sum" style="color:#18231D">' + SUM[c5] + ' p</span></div></td>' : '<td class="na"></td>';
    }
    h += '</tr></tbody></table>';
    return h;
  }

  var root, step = 0, timer = null;
  function render() {
    var shown = {};
    for (var i = 0; i <= step; i++) STEPS[i].fill.forEach(function (k) { shown[k] = 1; });
    root.querySelectorAll('.ps .v').forEach(function (el) { el.classList.toggle('on', !!shown[el.getAttribute('data-k')]); });
    root.querySelector('.ps-cap').innerHTML = (step + 1) + '/' + STEPS.length + ' · ' + STEPS[step].cap;
    root.querySelectorAll('.ps-dots span').forEach(function (d, j) { d.classList.toggle('on', j === step); });
    root.querySelector('[data-a="play"]').textContent = timer ? '❚❚ Pause' : '▶ Afspil';
  }
  function go(n) { step = Math.max(0, Math.min(STEPS.length - 1, n)); render(); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() {
    if (timer) { stop(); render(); return; }
    if (step >= STEPS.length - 1) step = -1;
    go(step + 1);
    timer = setInterval(function () { if (step >= STEPS.length - 1) { stop(); render(); return; } go(step + 1); }, 4500);
    render();
  }

  function animationNode() {
    var w = document.createElement('div'); w.className = 'ps-wrap';
    var dots = ''; for (var i = 0; i < STEPS.length; i++) dots += '<span></span>';
    w.innerHTML = '<div class="ps-cap" aria-live="polite"></div><div class="ps-scroll">' + build() + '</div>' +
      '<div class="ps-ctrl"><button type="button" data-a="prev">‹ Forrige</button><button type="button" class="pri" data-a="play"></button>' +
      '<button type="button" data-a="next">Næste ›</button><button type="button" data-a="reset">↺ Forfra</button><div class="ps-dots">' + dots + '</div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'play') play();
      else { stop(); if (a === 'prev') go(step - 1); if (a === 'next') go(step + 1); if (a === 'reset') go(0); }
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
      setTimeout(play, 600);
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamLazer pointskema med runde 1-4 og Team 1-5">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
