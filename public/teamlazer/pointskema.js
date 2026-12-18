/* TeamLazer pointskema: fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Rolig oplæsning (ElevenLabs via ef-tts, browserstemme som reserve) med highlight der følger stemmen sætning for sætning.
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

  function teamParts(arr, suffix) { return arr.map(function (v, t) { return ['c' + t, 'Team ' + (t + 1) + ' får ' + v + suffix + '.']; }); }

  /* Hvert trin: title, row (rækken der tales om), fill (værdier der skrives ind),
     parts: [mål, sætning]. Mål: 'row' = hele rækken, 'c0'..'c3' = holdets felt i rækken (flere med komma),
     'hdr' = Team 1-4, 'na' = Team 5 (bruges ikke), 'pl' = placeringerne.
     Rækker: 'r1','r2','r4' = skytte-rækkerne, 'r3' = total i spil 3, 's1'..'s4' = placeringspoint SUM, 'pl' = plads/sum.
     focus: [runde, skytte-index] = skytten der bruges som eksempel; tie: vis pointlighed (lige = lilla, løftet = grøn). */
  var STEPS = [
    { title: 'Klar til pointgivning', row: null, fill: [], parts: [
      ['hdr', 'Lad os gå roligt igennem pointskemaet. I dette eksempel er der fire hold, og hvert hold har fire skytter.'],
      ['na', 'Der er kun fire hold, så kolonnen for Team 5 bruges ikke. Den står tom.'],
      ['hdr', 'Skytte 1 fra hvert hold skyder mod hinanden. Derefter Skytte 2, og så videre.']] },
    { title: 'Spil 1: Lazer', row: 'r1', fill: ['r1s'], parts: [
      ['row', 'Spil 1 er Lazer.'],
      ['row', 'Skriv den score, displayet viser for hver skytte, før skråstregen.']] },
    { title: 'Spil 1: placeringspoint', row: 'r1', fill: ['r1p'], focus: ['r1', 0], parts: [
      ['row', 'Nu omregnes hver skytte-runde til placeringspoint: 5, 4, 3, 2 og 1. De skrives efter skråstregen.'],
      ['c3', 'Se på Skytte 1. Team 4 har 16, og får 5 point.'],
      ['c1', 'Team 2 har 14, og får 4.'],
      ['c0', 'Team 1 har 12, og får 3.'],
      ['c2', 'Team 3 har 7, og får 2.']] },
    { title: 'Pointlighed', row: 'r1', fill: [], focus: ['r1', 1], tie: true, parts: [
      ['row', 'Står to hold lige, får de samme point. Og alle hold under dem løftes en tak op.'],
      ['c3', 'Se på Skytte 2. Team 4 har 12, og får 5.'],
      ['c1,c2', 'Team 2 og Team 3 har begge 10, og får begge 4.'],
      ['c0', 'Team 1 har 8, og løftes op til 3.']] },
    { title: 'Spil 1: sum', row: 's1', fill: ['s1'], parts: [
      ['row', 'Læg holdets placeringspoint sammen i bunden af spillet.']].concat(teamParts(S1, '')) },
    { title: 'Spil 2: Speed', row: 'r2', fill: ['r2s'], focus: ['r2', 1], parts: [
      ['row', 'Spil 2 er Speed. Den skytte, der rammer duen først, får 2 point for den due.'],
      ['row', 'De andre får 0 for den due.'],
      ['c3', 'Ender en skytte på 0 i alt, skrives 0 ikke, og feltet står tomt. Som her hos Skytte 2 på Team 4.']] },
    { title: 'Spil 2: placeringspoint', row: 'r2', fill: ['r2p'], focus: ['r2', 1], parts: [
      ['row', 'Omregn til 5, 4, 3, 2 og 1 efter skråstregen, ligesom i spil 1. Et tomt felt tæller som 0.'],
      ['c0', 'Ved Skytte 2 har Team 1 10, og får 5.'],
      ['c1', 'Team 2 har 6, og får 4.'],
      ['c2', 'Team 3 har 4, og får 3.'],
      ['c3', 'Team 4 har et tomt felt, og får 2.']] },
    { title: 'Spil 2: sum', row: 's2', fill: ['s2'], parts: [
      ['row', 'Læg placeringspointene sammen for spil 2.']].concat(teamParts(S2, '')) },
    { title: 'Spil 3: Skill', row: 'r3', fill: ['r3'], parts: [
      ['row', 'Spil 3 er Skill, med running score.'],
      ['row', 'Displayet nulstilles ikke, så hvert hold får én samlet total.']] },
    { title: 'Spil 3: placeringspoint', row: 's3', fill: ['s3'], focus: ['r3'], tie: true, parts: [
      ['row', 'Totalen omregnes direkte til 5, 4, 3, 2 og 1.'],
      ['c1', 'Team 2 har 36, og får 5.'],
      ['c0,c3', 'Team 1 og Team 4 har begge 31. Det er pointlighed, så de får begge 4.'],
      ['c2', 'Team 3 har 28, og løftes op til 3.']] },
    { title: 'Spil 4: Rapid', row: 'r4', fill: ['r4s'], parts: [
      ['row', 'Spil 4 er Rapid.'],
      ['row', 'Skriv scoren fra displayet før skråstregen.']] },
    { title: 'Spil 4: pointlighed i toppen', row: 'r4', fill: ['r4p'], focus: ['r4', 2], tie: true, parts: [
      ['row', 'Omregn til 5, 4, 3, 2 og 1 for hver skytte. Pointlighed gælder også på førstepladsen.'],
      ['c0,c2', 'Ved Skytte 3 har Team 1 og Team 3 begge 25, og får begge 5.'],
      ['c3', 'Team 4 har 18, og løftes op til 4.'],
      ['c1', 'Team 2 har 17, og får 3.']] },
    { title: 'Spil 4: sum', row: 's4', fill: ['s4'], parts: [
      ['row', 'Læg placeringspointene sammen for spil 4.']].concat(teamParts(S4, '')) },
    { title: 'Endelig score', row: 'pl', fill: ['sum'], parts: [
      ['row', 'Til sidst lægges summerne fra de fire spil sammen.']].concat(teamParts(SUM, ' point i alt')) },
    tie
      ? { title: 'Uafgjort om 1. pladsen', row: 'pl', fill: ['plads'], parts: [
          ['c' + order[0] + ',c' + order[1], 'To hold står lige med ' + SUM[order[0]] + ' point.'],
          ['row', 'Det afgøres med 5 skud på spil 3, hvor holdene selv vælger skytte.'],
          ['c' + order[0], 'Her vinder Team ' + (order[0] + 1) + '.']] }
      : { title: 'Vinder: Team ' + (order[0] + 1), row: 'pl', fill: ['plads'], parts: [
          ['c' + order[0], 'Team ' + (order[0] + 1) + ' vinder med ' + SUM[order[0]] + ' point.'],
          ['pl', 'Skriv placeringen i rækken for plads. Ved pointlighed afgøres det med 5 skud på spil 3.']] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{flex:0 0 auto;color:#fff;font:500 1.02rem/1.45 var(--body);min-height:4.4em}' +
    '.ps-n{display:block;font:700 .72rem/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:#9aa79f;margin-bottom:6px}' +
    '.ps-t{display:block;font:700 1.15rem/1.2 "Barlow Condensed",Arial,sans-serif;color:var(--clay);margin-bottom:4px}' +
    '.ps-p{color:#7f8c84;transition:color .4s}.ps-p.now{color:#fff}' +
    '.ps-p.now::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--clay);margin-right:6px;vertical-align:1px;animation:psDot 1.2s ease-in-out infinite}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .78rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums}' +
    '.ps th,.ps td{border:2px solid #111;padding:4px 6px;vertical-align:top;text-align:left;transition:opacity .45s,background .45s,box-shadow .45s}' +
    '.ps thead th{background:#EEF1EC;font:700 1rem "Barlow Condensed",Arial,sans-serif;text-align:center}' +
    '.ps .g{width:92px;font-weight:700;text-align:center;font-size:.72rem;vertical-align:middle}' +
    '.ps .r1{background:#E3EEDB}.ps .r2{background:#FFF1D0}.ps .r3{background:#F9E3D6}.ps .r4{background:#DCE3F2}' +
    '.ps .pl td{background:#FFE49A}.ps .pl .g{color:#C8202F;font-size:1rem}' +
    '.ps .sk{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:1px 0;height:23px}' +
    '.ps .sk i{font-style:normal;color:#5B6A61}' +
    '.ps .pair{display:inline-flex;gap:4px;align-items:baseline}.ps .sl{color:#18231D}.ps .pv{color:#C8202F!important;min-width:.8em}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.05rem;color:#1d3fbf;opacity:0;transition:opacity .6s ease,background .3s}' +
    '.ps .v.on{opacity:1}' +
    '.ps .v.hi{background:#FFE14D;box-shadow:0 0 0 2px #FFE14D,0 0 0 4px var(--clay);border-radius:4px;padding:0 3px;animation:psPulseV 1.4s ease-in-out 2}' +
    '.ps .sk.fx{background:rgba(212,100,10,.22);outline:2px solid var(--clay);border-radius:4px}' +
    '.ps .sk.fx i{color:#18231D;font-weight:700}' +
    '.ps .v.tq{opacity:1;background:#E9D5FF;box-shadow:0 0 0 2px #7C3AED;border-radius:4px;padding:0 3px;color:#4c1d95!important}' +
    '.ps .v.lf{opacity:1;background:#C9F2D4;box-shadow:0 0 0 2px #15803D;border-radius:4px;padding:0 3px;color:#14532d!important}' +
    '.ps .v.lf.pv::after,.ps [data-k="s3"].v.lf::after{content:" ↑";font:700 .8rem var(--body)}' +
    '.ps-leg{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;font:600 .8rem var(--body);color:#dfe5e0}' +
    '.ps-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}' +
    '.ps .ppt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}' +
    '.ps .ppt i{font-style:normal;font-size:.7rem;color:#5B6A61}' +
    '.ps .ppt .v{font-size:1.5rem;color:#C8202F}' +
    '.ps thead .nh{color:#9aa39d}.ps thead .nh small{display:block;font:600 .62rem var(--body);letter-spacing:.06em;text-transform:uppercase;color:#C8202F}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    /* Spotlight: alt andet dæmpes, rækken der tales om lyser op, og det nævnte felt pulserer */
    '.ps.dim tbody tr:not(.act) td:not(.lab),.ps.dim thead th:not(.hl){opacity:.38}' +
    '.ps tr.act td{background:#FFF7C2!important;box-shadow:inset 0 2px 0 var(--clay),inset 0 -2px 0 var(--clay)}' +
    '.ps tr.act td.g{box-shadow:inset 0 2px 0 var(--clay),inset 0 -2px 0 var(--clay),inset 4px 0 0 var(--clay)}' +
    '.ps tr.act td:last-child{box-shadow:inset 0 2px 0 var(--clay),inset 0 -2px 0 var(--clay),inset -4px 0 0 var(--clay)}' +
    '.ps tr.act.soft td{background:#FFFBE3!important}' +
    '.ps td.lab{box-shadow:inset 4px 0 0 var(--clay)}' +
    '.ps tr.act td.spot,.ps th.spot{background:#FFE14D!important;box-shadow:inset 0 0 0 3px var(--clay)!important;animation:psPulse 1.6s ease-in-out infinite;opacity:1!important}' +
    '.ps th.hl{background:#FFE14D;box-shadow:inset 0 0 0 3px var(--clay)}' +
    '.ps .nax{opacity:1!important;box-shadow:inset 0 0 0 3px var(--clay)!important}' +
    '.ps .v.spotv{background:#FFE14D;border-radius:4px;padding:0 4px;box-shadow:0 0 0 2px var(--clay);animation:psPulseV 1.6s ease-in-out infinite}' +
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
    '@media (prefers-reduced-motion:reduce){.ps .v,.ps th,.ps td,.ps-p{transition:none}.ps .v.hi,.ps td.spot,.ps th.spot,.ps .v.spotv,.ps-p.now::before{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function cell(round, t, rows) {
    if (t >= TEAMS) return '<td class="' + round + ' na" data-c="' + t + '"></td>';
    return '<td class="' + round + '" data-c="' + t + '">' + rows + '</td>';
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
    for (var c = 0; c < COLS; c++) h += c < TEAMS ? '<th data-c="' + c + '">Team ' + (c + 1) + '</th>' : '<th class="nh" data-c="' + c + '">Team ' + (c + 1) + '<small>bruges ikke</small></th>';
    h += '</tr></thead><tbody>';
    function block(cls, label, R, H, S, sk) {
      h += '<tr data-row="' + cls + '"><td class="g ' + cls + '" rowspan="2" data-lab="' + cls + '">' + label + '</td>';
      for (var c = 0; c < COLS; c++) h += cell(cls, c, skRows(cls, R, H, c));
      h += '</tr><tr data-row="' + sk + '">';
      for (c = 0; c < COLS; c++) h += cell(cls, c, c < TEAMS ? pp(sk, S[c], 'Placeringspoint SUM', c) : '');
      h += '</tr>';
    }
    block('r1', 'Runde 1<br>LAZER<br><span style="font-weight:500">2 eller 1 point</span>', R1, H1, S1, 's1');
    block('r2', 'Runde 2<br>SPEED<br><span style="font-weight:500">2 point til første</span>', R2, H2, S2, 's2');
    h += '<tr data-row="r3"><td class="g r3" rowspan="2" data-lab="r3">Runde 3<br>SKILL<br><span style="font-weight:500">running score</span></td>';
    for (var c3 = 0; c3 < COLS; c3++) h += cell('r3', c3, c3 < TEAMS ? pp('r3', R3[c3], 'Total', c3) : '');
    h += '</tr><tr data-row="s3">';
    for (c3 = 0; c3 < COLS; c3++) h += cell('r3', c3, c3 < TEAMS ? pp('s3', S3[c3], 'Placeringspoint SUM', c3) : '');
    h += '</tr>';
    block('r4', 'Runde 4<br>RAPID<br><span style="font-weight:500">5-4-3-2-1</span>', R4, H4, S4, 's4');
    h += '<tr class="pl" data-row="pl"><td class="g">PLADS<br>/SUM</td>';
    for (var c5 = 0; c5 < COLS; c5++) {
      h += c5 < TEAMS ? '<td data-c="' + c5 + '"><div class="ppt"><span class="v" data-k="plads" style="color:#C8202F">' + PLADS[c5] + '.</span><span class="v" data-k="sum" style="color:#18231D">' + SUM[c5] + ' p</span></div></td>' : '<td class="na" data-c="' + c5 + '"></td>';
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
  try { sound = localStorage.getItem('tl_ps_sound') !== '0'; } catch (e) { /* ingen storage */ }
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
    root.querySelectorAll('.ps .spot,.ps .hl,.ps .nax,.ps .lab').forEach(function (el) { el.classList.remove('spot', 'hl', 'nax', 'lab'); });
    root.querySelectorAll('.ps .spotv').forEach(function (el) { el.classList.remove('spotv'); });
    tbl.classList.add('dim');
    if (tgt === 'hdr') {
      root.querySelectorAll('.ps thead th').forEach(function (th) { var c = th.getAttribute('data-c'); if (c != null && +c < TEAMS) th.classList.add('hl'); });
    } else if (tgt === 'na') {
      root.querySelectorAll('.ps td.na').forEach(function (el) { el.classList.add('nax'); });
      root.querySelectorAll('.ps thead th.nh').forEach(function (el) { el.classList.add('hl'); });
    }
    var row = s.row && root.querySelector('.ps tr[data-row="' + s.row + '"]');
    if (row) {
      row.classList.add('act');
      // Sum-rækken deler rundens etiket (rowspan) — hold den tændt
      var lab = /^s\d$/.test(s.row) && root.querySelector('.ps td[data-lab="r' + s.row.charAt(1) + '"]');
      if (lab) lab.classList.add('lab');
      if (tgt.charAt(0) === 'c' || tgt === 'pl') row.classList.add('soft');
      tgt.split(',').forEach(function (x) {
        if (x.charAt(0) !== 'c') return;
        var c = +x.slice(1);
        var td = row.querySelector('td[data-c="' + c + '"]'); if (td) td.classList.add('spot');
        var th = root.querySelector('.ps thead th[data-c="' + c + '"]'); if (th) th.classList.add('hl');
      });
      if (tgt === 'pl') root.querySelectorAll('.ps [data-k="plads"]').forEach(function (el) { el.classList.add('spotv'); });
      if (row.scrollIntoView) try { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* */ }
    }
    root.querySelectorAll('.ps-p').forEach(function (el, j) { el.classList.toggle('now', j === part); });
  }

  function render() {
    var s = STEPS[step];
    var shown = {};
    for (var i = 0; i <= step; i++) STEPS[i].fill.forEach(function (k) { shown[k] = 1; });
    var cur = {}; s.fill.forEach(function (k) { cur[k] = 1; });
    var fx = s.focus;
    root.querySelectorAll('.ps .v').forEach(function (el) {
      var k = el.getAttribute('data-k');
      el.classList.toggle('on', !!shown[k]);
      el.classList.toggle('hi', !!cur[k] && el.textContent !== '');
    });
    root.querySelectorAll('.ps .sk').forEach(function (r) {
      r.classList.toggle('fx', !!fx && r.getAttribute('data-r') === fx[0] && r.getAttribute('data-i') === String(fx[1]));
    });
    root.querySelectorAll('.ps .tq,.ps .lf').forEach(function (el) { el.classList.remove('tq', 'lf'); });
    if (s.tie && fx) {
      var vals = fx[0] === 'r3' ? R3 : ({ r1: R1, r4: R4 })[fx[0]].map(function (t) { return t[fx[1]]; });
      var tiedMax = -1;
      vals.forEach(function (v) { if (vals.indexOf(v) !== vals.lastIndexOf(v)) tiedMax = Math.max(tiedMax, v); });
      var scope = fx[0] === 'r3' ? '.ps [data-k="r3"],.ps [data-k="s3"]' : '.ps .sk[data-r="' + fx[0] + '"][data-i="' + fx[1] + '"] .v';
      root.querySelectorAll(scope).forEach(function (el) {
        var v = vals[+el.getAttribute('data-t')];
        if (vals.indexOf(v) !== vals.lastIndexOf(v)) el.classList.add('tq');
        else if (v < tiedMax) el.classList.add('lf');
      });
    }
    root.querySelector('.ps-cap').innerHTML = '<span class="ps-n">Trin ' + (step + 1) + ' af ' + STEPS.length + '</span>' +
      '<span class="ps-t">' + s.title + '</span>' +
      s.parts.map(function (p) { return '<span class="ps-p">' + p[1] + '</span>'; }).join(' ') +
      (s.tie ? '<span class="ps-leg"><span><i style="background:#E9D5FF;box-shadow:0 0 0 2px #7C3AED"></i>Lige score = samme point</span><span><i style="background:#C9F2D4;box-shadow:0 0 0 2px #15803D"></i>↑ Løftet en tak op</span></span>' : '');
    root.querySelectorAll('.ps-dots span').forEach(function (d, j) { d.classList.toggle('on', j === step); });
    root.querySelector('[data-a="next"]').disabled = step >= STEPS.length - 1;
    root.querySelector('[data-a="prev"]').disabled = step <= 0;
    root.querySelector('[data-a="play"]').textContent = playing ? '❚❚ Pause' : '▶ Afspil selv';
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
      '<div class="ps-ctrl"><button type="button" data-a="prev">‹ Forrige</button><button type="button" class="pri big" data-a="next">Næste trin ›</button>' +
      '<button type="button" data-a="reset">↺ Forfra</button><button type="button" data-a="play"></button><button type="button" data-a="sound"></button><div class="ps-dots">' + dots + '</div></div>';
    w.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'play') play();
      else if (a === 'sound') {
        sound = !sound;
        try { localStorage.setItem('tl_ps_sound', sound ? '1' : '0'); } catch (err) { /* */ }
        render();
        speak(step, playing ? advance : null);
      } else {
        var wasPlaying = playing; stop();
        if (a === 'prev') go(step - 1); if (a === 'next') go(step + 1); if (a === 'reset') go(0);
        if (wasPlaying) { playing = true; render(); speak(step, advance); }
        else speak(step, null); // læs trinnet op (eller flyt highlight i læsetempo uden lyd)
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
      setTimeout(function () { if (root && root.isConnected) speak(0, null); }, 400);
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamLazer pointskema med runde 1-4 og Team 1-5">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
