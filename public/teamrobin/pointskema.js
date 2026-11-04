/* TeamRobin pointskema (Bue 2027): fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Samme system som TeamLazer. Eksempeldata: 4 hold à 3 skytter (Team 5 bruges ikke). */
(function () {
  var TEAMS = 4, COLS = 5;
  // Skivescore pr. skytte (6 pile). R[hold][skytte]
  var R1 = [[24, 31, 18], [28, 22, 26], [19, 27, 30], [33, 22, 21]];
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
    { cap: '<b>Klar til start.</b> 4 hold med 3 skytter. Skytte 1 fra hvert hold skyder mod hinanden, så Skytte 2 osv. Team 5 bruges ikke.', fill: [] },
    { cap: '<b>Battle 1 · trin 1.</b> Tæl skiven op efter 6 pile, og skriv skyttens score før skråstregen.', fill: ['r1s'] },
    { cap: '<b>Battle 1 · trin 2.</b> Omregn hver skytte-runde til 5-4-3-2-1 efter skråstregen. Fx Skytte 1: Team 4 (33) får 5, Team 2 (28) får 4, Team 1 (24) får 3 og Team 3 (19) får 2.', fill: ['r1p'] },
    { cap: '<b>Battle 1 · pointlighed.</b> Ved lige score får begge samme point, og bunden løftes. Fx Skytte 2: Team 2 og Team 4 skyder begge 22 og får begge 3.', fill: [] },
    { cap: '<b>Battle 1 · trin 3.</b> Læg holdets placeringspoint sammen. ' + tl(S1) + '.', fill: ['s1'] },
    { cap: '<b>Battle 2 · Akkumulation.</b> Ingen omregning undervejs: hver skyttes score skrives ned og lægges oven i holdets score.', fill: ['r2s'] },
    { cap: '<b>Battle 2 · total.</b> Holdenes samlede score. ' + tl(T2) + '.', fill: ['t2'] },
    { cap: '<b>Battle 2 · husk ×2.</b> Totalen omregnes til placeringspoint og ganges med 2: 10-8-6-4-2. ' + tl(S2) + '.', fill: ['s2'] },
    { cap: '<b>Battle 3 · Elimination.</b> Skriv holdets slutplacering i finalen: det hold, der rammer gul sidst, er nr. 1.', fill: ['r3'] },
    { cap: '<b>Battle 3 · husk ×3.</b> Laveste placering = højeste score: 15-12-9-6-3. ' + tl(S3) + '.', fill: ['s3'] },
    { cap: '<b>Endelig score.</b> De 3 battles lægges sammen i det blå felt. ' + tl(SUM) + '.', fill: ['sum'] },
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
    '@media (prefers-reduced-motion:reduce){.ps .v{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function cell(round, t, rows) {
    if (t >= TEAMS) return '<td class="' + round + ' na"></td>';
    return '<td class="' + round + '">' + rows + '</td>';
  }
  function skRows(round, data, hp, t) {
    if (t >= TEAMS) return '';
    var h = '';
    for (var i = 0; i < data[t].length; i++) {
      h += '<div class="sk"><i>Skytte ' + (i + 1) + '</i><span class="pair">' +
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
    for (c = 0; c < COLS; c++) h += '<th>Team ' + (c + 1) + '</th>';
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
    var frame = document.getElementById('vm-frame');
    stop();
    window.__psStop = stop;
    frame.classList.remove('vm-img');
    if (mode === 'anim') {
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      setTimeout(play, 600);
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamRobin pointskema (Bue 2027) med Battle 1-3 og Team 1-5">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
