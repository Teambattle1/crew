/* TeamSegway pointskema: fuldskærmsvisning af det tomme skema + animeret eksempel på udfyldning.
   Rolig oplæsning (ElevenLabs via ef-tts, browserstemme som reserve) med highlight der følger stemmen sætning for sætning.
   Samme system som TeamLazer og TeamRobin. Eksempel: ét heat med 4 hold (Team 5 bruges ikke).
   I dette skema er holdene RÆKKER og kriterierne KOLONNER (modsat TeamConstruct). */
(function () {
  var TEAMS = 4, ROWS = 5;
  var NAVN  = ['Blå', 'Rød', 'Grøn', 'Gul'];
  var START = [0, 0, -30, -30];   // Grøn og Gul sendt afsted 30 sek. senere
  var DIFF  = [12, 0, 41, 58];    // sek. efter første hold over målstregen
  var FEJL  = [4, 7, 2, 3];       // DriverFejl fra holdets Counter
  var TID = DIFF.map(function (d, t) { return d + START[t]; });
  var FS  = FEJL.map(function (f) { return f * 3; });
  var SUM = TID.map(function (v, t) { return v + FS[t]; });
  var order = [0, 1, 2, 3].sort(function (a, b) { return SUM[a] - SUM[b]; });
  var PLADS = []; order.forEach(function (t, i) { PLADS[t] = i + 1; });
  var first = DIFF.indexOf(0);
  var W = order[0];
  function sek(v) { return v < 0 ? '−' + (-v) : String(v); }     // til skemaet
  function tal(v) { return v < 0 ? 'minus ' + (-v) : String(v); }  // til oplæsningen
  // "Blå 12, Grøn 41 og Gul 58" — kun de hold der står i lst
  function opr(lst, arr, f) {
    var a = lst.map(function (t) { return NAVN[t] + ' ' + (f ? f(arr[t]) : arr[t]); });
    return a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1] : a[0];
  }
  function tg(lst) { return lst.map(function (t) { return 't' + t; }).join(','); }
  function andre(x) { return [0, 1, 2, 3].filter(function (t) { return x.indexOf(t) < 0; }); }
  var ALLE = [0, 1, 2, 3];
  var forst = [0, 1, 2, 3].filter(function (t) { return START[t] === 0; });
  var senere = andre(forst);

  /* Hvert trin: title, row (kolonnen/linjen i skemaet der tales om: 'navn' eller en COLS-nøgle),
     fill (værdier der skrives ind), parts: [mål, sætning].
     Mål: 'row' = hele kolonnen der tales om, 't0'..'t3' = holdets felt i den (flere med komma),
     'na' = rækken for Team 5 (bruges ikke). */
  var STEPS = [
    { title: 'Klar til et heat', row: 'navn', fill: ['navn'], parts: [
      ['row', 'Lad os gå roligt igennem pointskemaet. I dette eksempel kører fire hold ét heat.'],
      ['row', 'Skriv holdets navn eller hjelmfarve i første kolonne: Blå, Rød, Grøn og Gul.'],
      ['na', 'Rækken for Team 5 bruges ikke, så den står tom.']] },
    { title: 'Starttid', row: 'start', fill: ['start'], parts: [
      ['row', 'Starttid er forsinkelsen i sekunder, når holdet bliver sendt afsted.'],
      [tg(forst), NAVN[forst[0]] + ' og ' + NAVN[forst[1]] + ' blev sendt afsted først, så de får 0.'],
      [tg(senere), NAVN[senere[0]] + ' og ' + NAVN[senere[1]] + ' blev sendt 30 sekunder senere, og får minus 30.']] },
    { title: 'Difference over målstregen', row: 'diff', fill: ['diff'], parts: [
      ['row', 'Næste kolonne er difference i tid over målstregen.'],
      ['t' + first, 'Første hold over målstregen får 0. Her kom ' + NAVN[first] + ' først.'],
      [tg(andre([first])), 'De andre noteres med antal sekunder efter: ' + opr(andre([first]), DIFF) + ' sekunder.']] },
    { title: 'Sum af tider', row: 'tid', fill: ['tid'], parts: [
      ['row', 'Sum af tider er differencen plus starttiden.'],
      ['t' + senere[0], NAVN[senere[0]] + ' kom ' + DIFF[senere[0]] + ' sekunder efter, minus 30, og ender på ' + tal(TID[senere[0]]) + ' sekunder.'],
      [tg(andre([senere[0]])), 'Så får ' + opr(andre([senere[0]]), TID, tal) + ' sekunder.']] },
    { title: 'Driverfejl', row: 'fejl', fill: ['fejl'], parts: [
      ['row', 'Når alle hold er i mål, indsamler du antal fejl fra hver Counter.'],
      [tg(ALLE), opr(ALLE, FEJL) + ' fejl.']] },
    { title: 'Sum af fejl', row: 'fs', fill: ['fs'], parts: [
      ['row', 'Hver fejl koster 3 sekunder.'],
      ['t' + first, NAVN[first] + ' havde ' + FEJL[first] + ' fejl. Det giver ' + FS[first] + ' sekunder.'],
      [tg(andre([first])), opr(andre([first]), FS) + ' sekunder.']] },
    { title: 'SUM af alle', row: 'sum', fill: ['sum'], parts: [
      ['row', 'SUM af alle er sum af tider plus sum af fejl.'],
      [tg(ALLE), opr(ALLE, SUM, tal) + ' sekunder.']] },
    { title: 'Placering: laveste SUM vinder', row: 'plads', fill: ['plads'], parts: [
      ['row', 'Laveste SUM vinder.'],
      ['t' + W, NAVN[W] + ' vinder med ' + SUM[W] + ' sekunder, selvom ' + NAVN[first] + ' kom først over stregen.'],
      ['t' + first, NAVN[first] + ' fik ' + FS[first] + ' sekunder i fejl. Fejl er dyre!'],
      [tg(ALLE), 'Skriv placeringen i sidste kolonne: ' + order.map(function (t, i) { return NAVN[t] + ' ' + (i + 1); }).join(', ').replace(/, ([^,]*)$/, ' og $1') + '.']] },
    { title: 'Finalen', row: 'start', fill: [], parts: [
      ['row', 'Finalen skrives på side 2 på samme måde.'],
      [tg(forst), 'Husk: holdene der startede først i Qualifying, starter nu som nummer 3 og 4, og får minus 30.']] }
  ];

  var css = '' +
    '.ps-wrap{display:flex;flex-direction:column;gap:10px;width:min(100%,1100px);max-height:100%;}' +
    '.ps-cap{flex:0 0 auto;color:#fff;font:500 1.02rem/1.45 var(--body);min-height:4.4em}' +
    '.ps-n{display:block;font:700 .72rem/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:#9aa79f;margin-bottom:6px}' +
    '.ps-t{display:block;font:700 1.15rem/1.2 "Barlow Condensed",Arial,sans-serif;color:var(--clay);margin-bottom:4px}' +
    '.ps-p{color:#7f8c84;transition:color .4s}.ps-p.now{color:#fff}' +
    '.ps-p.now::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--clay);margin-right:6px;vertical-align:1px;animation:psDot 1.2s ease-in-out infinite}' +
    '.ps-scroll{overflow:auto;border-radius:6px;background:#fff;flex:1 1 auto}' +
    '.ps{border-collapse:collapse;width:100%;min-width:720px;font:500 .78rem/1.25 "Barlow",Arial,sans-serif;color:#18231D;font-variant-numeric:tabular-nums;background:#000}' +
    '.ps th,.ps td{border:2px solid #111;padding:6px 8px;vertical-align:top;text-align:left;transition:opacity .45s,background .45s,box-shadow .45s}' +
    '.ps thead th{background:#000;color:#92D050;font:700 .85rem/1.15 "Barlow Condensed",Arial,sans-serif;text-align:center;vertical-align:bottom}' +
    '.ps thead th.red{color:#FF3B3B}.ps thead th.or{color:#F4A93B}.ps thead th.wh{color:#fff}' +
    '.ps td{height:62px;position:relative}' +
    '.ps .tn{background:#EDEDED;font-weight:700;width:110px}' +
    '.ps .cb{background:#B4C7E7}.ps .cy{background:#FFE699}.ps .cg{background:#C6E0B4}.ps .cs{background:#FFD966}.ps .cp{background:#FCE4D6}' +
    '.ps .x3{position:absolute;right:5px;top:3px;font-size:.62rem;color:#C8202F;font-style:italic}' +
    '.ps .v{font-family:"Caveat","Segoe Print","Comic Sans MS",cursive;font-size:1.6rem;color:#1d3fbf;opacity:0;transition:opacity .5s ease,transform .5s ease;display:inline-block;line-height:1}' +
    '.ps .tn .v{font-size:1.4rem;display:block}' +
    '.ps .v.red{color:#C8202F}' +
    '.ps .v.on{opacity:1}' +
    '.ps .na{background:repeating-linear-gradient(45deg,#f4f4f4 0 6px,#e9e9e9 6px 12px)!important}' +
    /* Spotlight: alt andet dæmpes, kolonnen der tales om lyser op, og det nævnte hold-felt pulserer */
    '.ps.dim tbody td:not(.act):not(.nax):not(.tm),.ps.dim thead th:not(.act){opacity:.32}' +
    '.ps td.act{background:#FFF7C2!important;box-shadow:inset 3px 0 0 var(--clay),inset -3px 0 0 var(--clay)}' +
    '.ps tr:last-child td.act{box-shadow:inset 3px 0 0 var(--clay),inset -3px 0 0 var(--clay),inset 0 -3px 0 var(--clay)}' +
    '.ps th.act{box-shadow:inset 3px 0 0 var(--clay),inset -3px 0 0 var(--clay),inset 0 3px 0 var(--clay)}' +
    '.ps td.act.soft{background:#FFFBE3!important}' +
    '.ps td.act.soft:not(.spot){opacity:.7}' +
    '.ps td.spot{background:#FFE14D!important;box-shadow:inset 0 0 0 3px var(--clay)!important;animation:psPulse 1.6s ease-in-out infinite;opacity:1!important}' +
    '.ps td.spot .v{transform:scale(1.2)}' +
    '.ps td.tm{opacity:1;box-shadow:inset 4px 0 0 var(--clay)}' +
    '.ps .nax{opacity:1!important;box-shadow:inset 0 0 0 3px var(--clay)!important}' +
    '@keyframes psPulse{50%{box-shadow:inset 0 0 0 3px var(--clay),0 0 0 6px rgba(226,98,27,.35)}}' +
    '@keyframes psDot{50%{opacity:.35}}' +
    '.ps-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.ps-ctrl button{font:600 .9rem var(--body);border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:#2b3a31;color:#fff}' +
    '.ps-ctrl button.pri{background:var(--clay)}' +
    '.ps-ctrl button.big{font-size:1rem;padding:10px 20px}' +
    '.ps-ctrl button:disabled{opacity:.35;cursor:default}' +
    '.ps-ctrl button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.ps-count{color:#b9c2bc;font:500 .8rem var(--mono);margin-left:auto}' +
    '.ps-dots{display:flex;gap:4px;margin-left:8px}' +
    '.ps-dots span{width:8px;height:8px;border-radius:50%;background:#55625a}.ps-dots span.on{background:var(--clay)}' +
    '.ps-img{max-width:100%;max-height:calc(100vh - 120px);display:block;margin:0 auto;border-radius:6px;background:#fff}' +
    '@media (prefers-reduced-motion:reduce){.ps .v,.ps th,.ps td,.ps-p{transition:none}.ps td.spot,.ps-p.now::before{animation:none}.ps td.spot .v{transform:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var reduced = false;
  try { reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* */ }

  var COLS = [
    { k: 'start', h: 'Starttid<br>(forsinkelse i sek.)', c: 'cb', f: sek },
    { k: 'diff',  h: 'Difference i tid<br>over målstregen', c: 'cb', f: sek },
    { k: 'tid',   h: '<i>Sum af tider</i>', c: 'cy', f: sek },
    { k: 'fejl',  h: 'DriverFejl', c: 'cg', cls: 'red', x3: 1 },
    { k: 'fs',    h: '<i>Sum af fejl (sek.)</i>', c: 'cy', cls: 'red' },
    { k: 'sum',   h: '<i>SUM af alle</i>', c: 'cs', cls: 'or' },
    { k: 'plads', h: 'Placering', c: 'cp', cls: 'wh', red: 1 }
  ];
  var DATA = { start: START, diff: DIFF, tid: TID, fejl: FEJL, fs: FS, sum: SUM, plads: PLADS.map(function (p) { return p + '.'; }) };

  // Celler: data-row = holdets række (0-4), data-c = kolonnens nøgle ('navn' eller COLS-nøgle)
  function build() {
    var h = '<table class="ps"><thead><tr><th class="wh" data-c="navn" style="text-align:left">Team</th>', r;
    COLS.forEach(function (c) { h += '<th data-c="' + c.k + '"' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + c.h + '</th>'; });
    h += '</tr></thead><tbody>';
    for (r = 0; r < ROWS; r++) {
      h += '<tr data-row="' + r + '"><td class="tn" data-c="navn">Team' + (r < TEAMS ? '<span class="v" data-k="navn">' + NAVN[r] + '</span>' : '') + '</td>';
      COLS.forEach(function (c) {
        if (r >= TEAMS) { h += '<td class="na" data-c="' + c.k + '"></td>'; return; }
        var v = DATA[c.k][r]; v = c.f ? c.f(v) : v;
        h += '<td class="' + c.c + '" data-c="' + c.k + '">' + (c.x3 ? '<span class="x3">x3 sek.</span>' : '') +
          '<span class="v' + (c.red ? ' red' : '') + '" data-k="' + c.k + '" style="transition-delay:' + (r * 0.3) + 's">' + v + '</span></td>';
      });
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }

  // ---- Oplæsning: ElevenLabs (dansk, rolig stemme) via ef-tts på Supabase MAIN, browserstemme som reserve ----
  var TTS_URL = 'https://ilbjytyukicbssqftmma.supabase.co/functions/v1/ef-tts';
  var TTS_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsYmp5dHl1a2ljYnNzcWZ0bW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MzA0NjEsImV4cCI6MjA3MDQwNjQ2MX0.I_PWByMPcOYhWgeq9MxXgOo-NCZYfEuzYmo35XnBFAY';
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  var SOUND_KEY = 'tsw_ps_sound';
  var RATE = 0.92;          // lidt langsommere = roligere
  var PAUSE_AFTER = 2200;   // ro mellem trinene (ms)
  var MS_PER_CHAR = 62;     // tempo når der ikke er lyd
  var sound = true;
  try {
    var sv = localStorage.getItem(SOUND_KEY);
    if (sv == null) sv = localStorage.getItem('ps-sound'); // tidligere fælles nøgle
    sound = sv !== '0';
  } catch (e) { /* ingen storage */ }
  var elevenOk = true, ttsCache = {}, player = null, token = 0, timers = [];
  var hasSynth = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

  function spoken(i) { return STEPS[i].parts.map(function (p) { return p[1]; }).join(' '); }
  // Hvor i teksten (0-1) starter hver sætning — bruges til at flytte highlight i takt med stemmen
  function bounds(i) {
    var parts = STEPS[i].parts, total = 0, pos = 0;
    parts.forEach(function (p) { total += p[1].length + 1; });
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
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (r.ok || (j && j.error === 'not_configured')) elevenOk = false;
            return null;
          });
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
    if (player) { try { player.ontimeupdate = player.onended = player.onerror = null; player.pause(); } catch (e) { /* */ } }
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

  // Læs trin i op, flyt highlight undervejs; kald done() én gang, når trinnet er færdigt
  function speak(i, done) {
    hush();
    var my = token, finished = false, fellBack = false;
    function fin(ms) { later(function () { if (my === token && !finished) { finished = true; if (done) done(); } }, Math.max(0, ms)); }
    function fallback() {
      if (fellBack || my !== token) return; fellBack = true;
      if (player) { try { player.ontimeupdate = player.onended = player.onerror = null; player.pause(); } catch (e) { /* */ } }
      if (hasSynth) try { speechSynthesis.cancel(); } catch (e) { /* */ }
      silentRun(i, my, fin);
    }
    setPart(0);
    if (!sound) { fellBack = true; silentRun(i, my, fin); return; }
    var text = spoken(i);
    fetchTts(text).then(function (url) {
      if (my !== token) return;
      if (url) {
        var a = player || (player = window.Audio ? new Audio() : null);
        if (!a) { fallback(); return; }
        a.ontimeupdate = function () {
          if (my === token && a.duration && isFinite(a.duration)) setPart(partAt(i, a.currentTime / a.duration));
        };
        a.onended = function () { if (my === token) fin(PAUSE_AFTER); };
        a.onerror = fallback;
        a.src = url;
        try { a.preservesPitch = true; a.defaultPlaybackRate = RATE; a.playbackRate = RATE; } catch (e) { /* */ }
        var pp = a.play();
        if (pp && pp.catch) pp.catch(fallback);
        if (i + 1 < STEPS.length) fetchTts(spoken(i + 1)); // hent næste i forvejen
      } else if (hasSynth) {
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
          later(function () { fin(PAUSE_AFTER); }, 4000 + text.length * 110); // Safari melder ikke altid onend
        };
        u.onend = function () { if (my === token) fin(PAUSE_AFTER); };
        u.onerror = fallback;
        later(function () { if (!started) fallback(); }, 1500); // stemmen starter aldrig (ingen dansk stemme o.l.)
        try { speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { fallback(); }
      } else fallback();
    });
  }

  var root, step = 0, part = 0, playing = false;

  function setPart(k) { if (k === part) return; part = k; spotlight(); }

  function scrollTo(el) {
    if (el && el.scrollIntoView) try { el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); } catch (e) { /* */ }
  }

  // Tegn highlight for den sætning der læses op lige nu
  function spotlight() {
    var s = STEPS[step], tgt = (s.parts[part] || s.parts[0])[0];
    var tbl = root.querySelector('.ps');
    tbl.querySelectorAll('.act,.soft,.spot,.tm,.nax').forEach(function (el) { el.classList.remove('act', 'soft', 'spot', 'tm', 'nax'); });
    tbl.classList.add('dim');
    if (tgt === 'na') {
      tbl.querySelectorAll('tr[data-row="' + TEAMS + '"] td').forEach(function (el) { el.classList.add('nax'); });
      scrollTo(tbl.querySelector('tr[data-row="' + TEAMS + '"] td'));
    }
    if (s.row && tgt !== 'na') {
      var cells = tbl.querySelectorAll('[data-c="' + s.row + '"]');
      cells.forEach(function (el) {
        var tr = el.closest('tr[data-row]');
        if (!tr || +tr.getAttribute('data-row') < TEAMS) el.classList.add('act');
      });
      var spots = [];
      if (tgt.charAt(0) === 't') {
        tgt.split(',').forEach(function (x) {
          var r = x.slice(1);
          var td = tbl.querySelector('tr[data-row="' + r + '"] td[data-c="' + s.row + '"]');
          if (td) { td.classList.add('spot'); spots.push(td); }
          var tn = tbl.querySelector('tr[data-row="' + r + '"] td.tn');
          if (tn && s.row !== 'navn') tn.classList.add('tm');
        });
        cells.forEach(function (el) { if (el.tagName === 'TD' && el.classList.contains('act')) el.classList.add('soft'); });
      }
      scrollTo(spots[0] || tbl.querySelector('thead th[data-c="' + s.row + '"]'));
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
    root.querySelector('.ps-count').textContent = 'Trin ' + (step + 1) + ' af ' + STEPS.length;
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
  // Skift trin manuelt; kører "Afspil selv", fortsætter den fra det nye trin
  function jump(n) {
    var wasPlaying = playing; stop();
    go(n);
    if (wasPlaying) { playing = true; render(); speak(step, advance); }
    else speak(step, null);
  }
  function toggleSound() {
    sound = !sound;
    try { localStorage.setItem(SOUND_KEY, sound ? '1' : '0'); } catch (err) { /* */ }
    if (playing) speak(step, advance); else if (sound) speak(step, null); else hush();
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
      else jump(a === 'prev' ? step - 1 : a === 'next' ? step + 1 : 0);
    });
    root = w; step = 0; part = 0; render();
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
      if (player) { try { player.src = SILENT; var u = player.play(); if (u && u.catch) u.catch(function () {}); } catch (e) { /* */ } }
      if (sound) fetchTts(spoken(0));
      frame.classList.add('vm-free');
      frame.innerHTML = ''; frame.appendChild(animationNode());
      window.openModal('Sådan udfyldes pointskemaet');
      speak(0, null); // læs første trin op — instruktøren bladrer selv videre (eller trykker "Afspil selv")
    } else {
      frame.classList.add('vm-free');
      frame.innerHTML = '<img class="ps-img" src="pointskema.png" alt="Tomt TeamSegway pointskema med starttid, tid, fejl, SUM og placering for 5 hold">';
      window.openModal('Pointskema (tomt)');
    }
  };
})();
