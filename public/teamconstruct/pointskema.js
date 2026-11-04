/* TeamConstruct pointskema (vurderingsskema, 31 max): fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Samme system som TeamLazer. Eksempeldata: 4 hold (Team 5 og 6 bruges ikke). */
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
  function tl(arr) { return arr.map(function (v, t) { return 'Team ' + (t + 1) + ': ' + v; }).join(' · '); }

  var STEPS = [
    { cap: '<b>Klar til pointgivning.</b> 4 hold. Alle går rundt sammen. Ét hold tjekker modstanderens konstruktion, og du skriver pointene. Team 5 og 6 bruges ikke.', fill: [] },
    { cap: '<b>Starthøjde.</b> Mål lodret fra gulvet til indgangen. 175–180 cm giver op til 3 point. Team 3 lå lidt over og fik 2.', fill: ['start'] },
    { cap: '<b>Sluthøjde.</b> Mål udgangen lodret fra gulvet. 25–30 cm er OK. Team 2 endte på 36 cm og fik kun 1 point.', fill: ['slut'] },
    { cap: '<b>Lukket "lufttæt" rørsystem.</b> Ingen åbne ender, hjørner eller passager, pånær start, slut og droppet.', fill: ['lukket'] },
    { cap: '<b>Add-on: Drop 15 cm.</b> Mål fra der, hvor bolden synligt slipper kanten, til den rammer bunden af næste rør. Team 3 nåede ikke at lave et drop: 0 point.', fill: ['drop'] },
    { cap: '<b>Drop-placering.</b> Droppet skal ligge mindst 50 cm lodret under start og slutte senest 50 cm lodret over slut. Intet drop = 0.', fill: ['dropp'] },
    { cap: '<b>2 hele omgange.</b> Tæl siderne rundt om de 3 rundstokke: 6 sider = 2 omgange.', fill: ['omg'] },
    { cap: '<b>Dur den?</b> Golfbolden rulles igennem 2 gange efter tjekket. Ruller den hele vejen begge gange, giver det fuldt point.', fill: ['dur'] },
    { cap: '<b>Kollegapoint (0–10).</b> Det tjekkende hold giver point for det samlede indtryk: kreativitet, håndværk og samarbejde.', fill: ['kol'] },
    { cap: '<b>TOTAL.</b> Læg alle point sammen. Max er 7 × 3 + 10 = 31. ' + tl(TOTAL) + '.', fill: ['total'] },
    { cap: tie
        ? '<b>Uafgjort om 1. pladsen</b> (' + TOTAL[order[0]] + ' point). Lad bolden rulle igennem én gang til foran alle. Hurtigste fejlfri tur vinder.'
        : '<b>Vinder: Team ' + (order[0] + 1) + '</b> med ' + TOTAL[order[0]] + ' af 31 point. Skriv pladsen ved siden af totalen.', fill: ['plads'] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{color:#fff;font:500 1rem/1.4 var(--body);min-height:2.8em}' +
    '.ps-cap b{color:var(--clay)}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .85rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:1.5px solid #F2C230;padding:6px 8px;vertical-align:middle;text-align:center}' +
    '.ps thead th{background:#fff;font:700 1rem "Barlow Condensed",Arial,sans-serif}' +
    '.ps thead th.g{text-align:left;font-size:1.05rem}' +
    '.ps .g{width:250px;font-weight:700;text-align:left;font-size:.92rem}' +
    '.ps tbody tr:nth-child(odd) td{background:#FDE9D3}.ps tbody tr:nth-child(even) td{background:#FEF4EA}' +
    '.ps tbody tr.tot td{background:#FFE49A}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.6rem;line-height:1;color:#1d3fbf;opacity:0;transition:opacity .35s ease}' +
    '.ps .v.on{opacity:1}' +
    '.ps .v.zero{color:#C8202F}' +
    '.ps .tot .v{color:#18231D}.ps .tot .v.pl{color:#C8202F;margin-left:8px}' +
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

  function build() {
    var h = '<table class="ps"><thead><tr><th class="g">OP til 3 point (31 max)</th>';
    for (var c = 0; c < COLS; c++) h += '<th>Team ' + (c + 1) + '</th>';
    h += '</tr></thead><tbody>';
    CRIT.forEach(function (cr) {
      var italic = cr[0] === 'kol' ? 'font-style:italic;' : '';
      h += '<tr><td class="g" style="color:' + cr[2] + ';' + italic + '">' + cr[1] + '</td>';
      for (var c = 0; c < COLS; c++) {
        if (c >= TEAMS) { h += '<td class="na"></td>'; continue; }
        var v = P[cr[0]][c];
        h += '<td><span class="v' + (v === 0 ? ' zero' : '') + '" data-k="' + cr[0] + '" style="transition-delay:' + (c * 0.25) + 's">' + v + '</span></td>';
      }
      h += '</tr>';
    });
    h += '<tr class="tot"><td class="g" style="color:#7030A0;font-style:italic">TOTAL</td>';
    for (var c2 = 0; c2 < COLS; c2++) {
      h += c2 < TEAMS
        ? '<td><span class="v" data-k="total" style="transition-delay:' + (c2 * 0.25) + 's">' + TOTAL[c2] + '</span><span class="v pl" data-k="plads">' + PLADS[c2] + '.</span></td>'
        : '<td class="na"></td>';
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
    if (mode === 'anim') {
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      setTimeout(play, 600);
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamConstruct vurderingsskema med 7 krav, kollegapoint og total for Team 1-6">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
