/* Il palco: ciò che è comune a tutti i luoghi. La scena è una fascia fra due bande nere; dentro, ogni luogo ha
 * i suoi strati (cielo, lontano, baglioriLontano, medio, mondo, luce, calore, bagliori, sopra, davanti, cornice),
 * una tabella di luce per momento del giorno, i punti cliccabili e gli attori.
 * Coordinate di un luogo: centimetri, x verso destra, y verso il basso, y=0 è la linea su cui si cammina. */
window.Palco = (function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var VW = 1120, VH = 630, SU = 84, GIU = 126, ALT = VH - SU - GIU, SUOLO = 414;
  var ZOOM = 0.8;
  var lerp = Rig.lerp, clamp = Rig.clamp;

  /* ---------- attrezzi ---------- */
  function el(nome, attr, padre) { var e = document.createElementNS(NS, nome); for (var k in attr) e.setAttribute(k, attr[k]); if (padre) padre.appendChild(e); return e; }
  function r(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function pg(pts, fill, extra) { return '<polygon points="' + pts + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function pa(d, fill, extra) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (extra || '') + '/>'; }
  function ci(cx, cy, rr, fill, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function ell(cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function rng(seme) { return function () { seme = (seme * 1664525 + 1013904223) >>> 0; return seme / 4294967296; }; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function col(c) { return '#' + c.map(function (v) { v = Math.round(clamp(v, 0, 255)).toString(16); return v.length < 2 ? '0' + v : v; }).join(''); }
  function mixc(a, b, k) { var A = hex(a), B = hex(b); return col([lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)]); }
  function set(n, k, v) { if (n && n['_' + k] !== v) { n['_' + k] = v; n.setAttribute(k, v); } }

  /* ---------- oggetti e decorazioni condivise ---------- */
  function botte(x, y, h, c) {
    var w = h * 0.72, base = c || '#7A5638', scura = mixc(base, '#1E140C', 0.34), chiara = mixc(base, '#F2E0C4', 0.2);
    var p = pg(x + ',' + y + ' ' + (x - w * 0.09).toFixed(1) + ',' + (y - h / 2).toFixed(1) + ' ' + x + ',' + (y - h) + ' ' + (x + w).toFixed(1) + ',' + (y - h) + ' ' + (x + w * 1.09).toFixed(1) + ',' + (y - h / 2).toFixed(1) + ' ' + (x + w).toFixed(1) + ',' + y, base) +
      pg((x + w * 0.06).toFixed(1) + ',' + y + ' ' + (x + w * 0.01).toFixed(1) + ',' + (y - h / 2).toFixed(1) + ' ' + (x + w * 0.06).toFixed(1) + ',' + (y - h) + ' ' + (x + w * 0.25).toFixed(1) + ',' + (y - h) + ' ' + (x + w * 0.21).toFixed(1) + ',' + (y - h / 2).toFixed(1) + ' ' + (x + w * 0.25).toFixed(1) + ',' + y, chiara, ' opacity=".42"') +
      pg((x + w * 0.62).toFixed(1) + ',' + y + ' ' + (x + w * 0.68).toFixed(1) + ',' + (y - h / 2).toFixed(1) + ' ' + (x + w * 0.62).toFixed(1) + ',' + (y - h) + ' ' + (x + w).toFixed(1) + ',' + (y - h) + ' ' + (x + w * 1.09).toFixed(1) + ',' + (y - h / 2).toFixed(1) + ' ' + (x + w).toFixed(1) + ',' + y, scura, ' opacity=".68"');
    for (var i = 1; i <= 3; i++) {
      var dx = x + w * i * 0.25;
      p += '<path d="M' + dx.toFixed(1) + ' ' + (y - h) + 'Q' + (dx + (i - 2) * 1.8).toFixed(1) + ' ' + (y - h / 2).toFixed(1) + ' ' + dx.toFixed(1) + ' ' + y + '" stroke="#2E2016" stroke-width="0.9" fill="none" opacity=".45"/>';
    }
    p += r((x - w * 0.04).toFixed(1), (y - h * 0.84).toFixed(1), (w * 1.08).toFixed(1), (h * 0.075).toFixed(1), '#35322E') +
      r((x - w * 0.06).toFixed(1), (y - h * 0.66).toFixed(1), (w * 1.12).toFixed(1), (h * 0.055).toFixed(1), '#3E3A36') +
      r((x - w * 0.06).toFixed(1), (y - h * 0.34).toFixed(1), (w * 1.12).toFixed(1), (h * 0.055).toFixed(1), '#3E3A36') +
      r((x - w * 0.04).toFixed(1), (y - h * 0.17).toFixed(1), (w * 1.08).toFixed(1), (h * 0.075).toFixed(1), '#35322E') +
      r((x - w * 0.04).toFixed(1), (y - h * 0.84).toFixed(1), (w * 0.34).toFixed(1), (h * 0.025).toFixed(1), '#706B64', ' opacity=".6"') +
      r(x, y - h, w.toFixed(1), 2, chiara, ' opacity=".55"');
    return p;
  }

  /* cassa con venature, listelli e, volendo, marchio (G) e scritta TESSUTI ben separati e centrati */
  function cassa(x, y, w, h, o) {
    o = o || {};
    var base = o.colore || '#8B6B47', scuro = mixc(base, '#24180E', 0.36), chiaro = mixc(base, '#F2DFC2', 0.22);
    var s = r(x, y - h, w, h, base) + r(x, y - h, w, h, 'url(#patLegnoH)', ' opacity=".45"') +
      r(x, y - h, w, 4, chiaro) + r(x, y - 4, w, 4, scuro) +
      r(x, y - h, 4.5, h, scuro) + r(x + w - 4.5, y - h, 4.5, h, scuro) +
      r(x + 4.5, y - h + 4, w - 9, 1.5, scuro, ' opacity=".4"') +
      pg(x + ',' + (y - h + 4) + ' ' + (x + 5) + ',' + (y - h + 4) + ' ' + (x + w - 4) + ',' + (y - 4) + ' ' + (x + w - 9) + ',' + (y - 4), scuro, ' opacity=".28"');
    if (o.marchio) {
      var mx = o.scritta ? x + w * 0.27 : x + w * 0.5, my = y - h * 0.5;
      var rad = Math.min(w * (o.scritta ? 0.16 : 0.22), h * 0.24);
      s += ci(mx.toFixed(1), my.toFixed(1), rad.toFixed(1), 'none', ' stroke="#2E2016" stroke-width="1.8" opacity=".85"') +
        '<text x="' + mx.toFixed(1) + '" y="' + (my + rad * 0.36).toFixed(1) + '" font-size="' + (rad * 1.1).toFixed(1) + '" font-family="Georgia, serif" font-weight="bold" text-anchor="middle" fill="#2E2016" opacity=".85">G</text>';
      if (o.scritta) {
        var tx = x + w * 0.68, fs = Math.min(h * 0.16, w * 0.088);
        s += '<text x="' + tx.toFixed(1) + '" y="' + (my + fs * 0.35).toFixed(1) + '" font-size="' + fs.toFixed(1) + '" font-family="Georgia, serif" text-anchor="middle" fill="#2E2016" opacity=".82" letter-spacing=".4">TESSUTI</text>';
      }
    }
    return s;
  }

  /* lanterna esagonale in ferro battuto e vetro caldo (origine: anello superiore x=0, y=0) */
  function lanternaSvg(o) {
    o = o || {};
    var sc = o.scala || 1, acc = o.accesa !== false;
    var vetro = acc ? '#FFE3A4' : '#59636E', cuore = acc ? '#FFF8DF' : '#737E8A', op = acc ? '.88' : '.55';
    var g = '<g transform="scale(' + sc + ')">' +
      r(-1, 0, 2, 5, '#2A2724') + ci(0, 1, 2.3, 'none', ' stroke="#2A2724" stroke-width="1.3"') +
      pg('-3,5 3,5 6,8 -6,8', '#35312D') + pg('-8,8 8,8 10,12 -10,12', '#262320') +
      r(-10, 11.2, 20, 1.4, '#4B453E') +
      pg('-7.2,12.6 7.2,12.6 5.6,28 -5.6,28', vetro, ' opacity="' + op + '"') +
      pg('-3.5,14 3.5,14 2.8,26 -2.8,26', cuore, ' opacity="' + (acc ? '.75' : '.25') + '"') +
      '<path d="M-7.2 12.6L-5.6 28M-2.2 12.6L-1.6 28M2.2 12.6L1.6 28M7.2 12.6L5.6 28M-6.4 20.5H6.4" stroke="#262320" stroke-width="1.15" fill="none"/>' +
      pg('-7.2,28 7.2,28 5.2,32 -5.2,32', '#262320') + pg('-2.2,32 2.2,32 0,36', '#2A2724') +
      '</g>';
    return g;
  }

  /* ombre morbide negli interni: soffitto, base muro, pavimento e spigoli */
  function aoStanza(x, yTop, yBase, w, hFondo, id) {
    var gid = 'ao-' + id;
    return '<defs>' +
      '<linearGradient id="' + gid + '-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050404" stop-opacity=".42"/><stop offset=".16" stop-color="#050404" stop-opacity="0"/><stop offset=".84" stop-color="#050404" stop-opacity="0"/><stop offset="1" stop-color="#050404" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="' + gid + '-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050404" stop-opacity=".45"/><stop offset=".06" stop-color="#050404" stop-opacity="0"/><stop offset=".94" stop-color="#050404" stop-opacity="0"/><stop offset="1" stop-color="#050404" stop-opacity=".45"/></linearGradient>' +
      '<linearGradient id="' + gid + '-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050404" stop-opacity=".46"/><stop offset=".35" stop-color="#050404" stop-opacity=".08"/><stop offset="1" stop-color="#050404" stop-opacity=".32"/></linearGradient>' +
      '</defs>' +
      r(x, yTop, w, yBase - yTop, 'url(#' + gid + '-v)', ' pointer-events="none"') +
      r(x, yTop, w, yBase - yTop, 'url(#' + gid + '-h)', ' pointer-events="none"') +
      r(x, yBase, w, hFondo, 'url(#' + gid + '-p)', ' pointer-events="none"');
  }

  /* vera falce di luna crescente + alone morbido, senza cerchi sovrapposti */
  function luna(cx, cy, rr, id) {
    var r2 = rr * 0.88, dx = rr * 0.42, dy = -rr * 0.22;
    var path = 'M' + (cx - rr * 0.15).toFixed(1) + ' ' + (cy - rr).toFixed(1) +
      'A' + rr + ' ' + rr + ' 0 1 0 ' + (cx + rr * 0.86).toFixed(1) + ' ' + (cy + rr * 0.5).toFixed(1) +
      'A' + r2.toFixed(1) + ' ' + r2.toFixed(1) + ' 0 0 1 ' + (cx - rr * 0.15).toFixed(1) + ' ' + (cy - rr).toFixed(1) + 'Z';
    return '<g id="' + id + '">' +
      ci(cx, cy, (rr * 2.8).toFixed(1), 'url(#gLuna)') +
      pa(path, '#F3EBD0') +
      pa('M' + (cx - rr * 0.15).toFixed(1) + ' ' + (cy - rr).toFixed(1) + 'A' + rr + ' ' + rr + ' 0 1 0 ' + (cx + rr * 0.86).toFixed(1) + ' ' + (cy + rr * 0.5).toFixed(1), 'none', ' stroke="#FFF9E6" stroke-width="0.9" opacity=".6"') +
      '</g>';
  }

  /* nuvole morbide stilizzate nello strato astri */
  function nuvole(L, id, yMin, yMax, n, seme) {
    var rs = rng(seme || 19), g = el('g', { id: id }, L.astri), lista = [];
    for (var i = 0; i < (n || 6); i++) {
      var w = 150 + rs() * 170, h = 22 + rs() * 22, y = yMin + rs() * (yMax - yMin), x0 = rs() * (VW + 300) - 150, v = 4 + rs() * 7;
      var fl = i % 2 ? -1 : 1;
      var d = 'M' + (-w * 0.5).toFixed(1) + ' 0' +
        'Q' + (-w * 0.52).toFixed(1) + ' ' + (-h * 0.42).toFixed(1) + ' ' + (-w * 0.30).toFixed(1) + ' ' + (-h * 0.46).toFixed(1) +
        'Q' + (-w * 0.18).toFixed(1) + ' ' + (-h * 1.08).toFixed(1) + ' ' + (-w * 0.02).toFixed(1) + ' ' + (-h * 0.62).toFixed(1) +
        'Q' + (w * 0.14).toFixed(1) + ' ' + (-h * 1.18).toFixed(1) + ' ' + (w * 0.28).toFixed(1) + ' ' + (-h * 0.52).toFixed(1) +
        'Q' + (w * 0.44).toFixed(1) + ' ' + (-h * 0.72).toFixed(1) + ' ' + (w * 0.5).toFixed(1) + ' 0Z';
      var cg = el('g', { opacity: (0.42 + rs() * 0.30).toFixed(2) }, g);
      cg.innerHTML = '<g transform="translate(0 6) scale(' + fl + ' 1)">' +
        pa(d, '#fff', ' class="nuv-l" transform="translate(0 -2.2)"') +
        pa(d, '#fff', ' class="nuv-o" transform="translate(0 4)"') +
        pa(d, '#fff', ' class="nuv-m"') +
        '</g>';
      lista.push({ n: cg, x0: x0, y: y, v: v, w: w });
    }
    return lista;
  }

  /* fascio di luce volumetrico morbido (alone largo + anima + buco nel velo) */
  function fascio(L, x0, y0, w0, x1, x2, y1) {
    var pts = x0 + ',' + y0 + ' ' + (x0 + w0) + ',' + y0 + ' ' + x2.toFixed(0) + ',' + y1 + ' ' + x1.toFixed(0) + ',' + y1;
    var ptsL = (x0 - 8) + ',' + y0 + ' ' + (x0 + w0 + 8) + ',' + y0 + ' ' + (x2 + 44).toFixed(0) + ',' + y1 + ' ' + (x1 - 44).toFixed(0) + ',' + y1;
    return {
      buco: el('polygon', { points: pts, fill: '#000', opacity: 0 }, L.buchi),
      alone: el('polygon', { points: ptsL, fill: 'url(#gFascioCaldo)', opacity: 0 }, L.bagliori),
      luce: el('polygon', { points: pts, fill: 'url(#gFascioCaldo)', opacity: 0 }, L.bagliori)
    };
  }
  function fasciaColore(f, gradId, forza) {
    set(f.buco, 'opacity', (forza * 0.45).toFixed(3));
    set(f.alone, 'fill', 'url(#' + gradId + ')'); set(f.alone, 'opacity', (forza * 0.16).toFixed(3));
    set(f.luce, 'fill', 'url(#' + gradId + ')'); set(f.luce, 'opacity', (forza * 0.28).toFixed(3));
  }

  /* ---------- luce ---------- */
  var ESTERNO = {
    alba: {
      cielo: ['#1E2A4D', '#4B456C', '#A65C60', '#E8955E', '#FCE0A2'], orizzonte: '#FFCC80', orizzonteOp: 0.58,
      tinta: '#584B78', forza: 0.42, lampade: 0.52, stelle: 0.22, sole: 0.95, luna: 0,
      acqua: '#546E94', acquaScura: '#1A2438',
      nuvolaLuce: '#FFE8C2', nuvola: '#E8A88C', nuvolaOmbra: '#5B4C6E', fascioGrad: 'gFascioCaldo'
    },
    giorno: {
      cielo: ['#1F4E84', '#3E79B0', '#79ACD2', '#BFD8E6', '#F4EBD6'], orizzonte: '#FFF6DE', orizzonteOp: 0.34,
      tinta: '#F2E7D2', forza: 0.14, lampade: 0, stelle: 0, sole: 0.28, luna: 0,
      acqua: '#386C96', acquaScura: '#163048',
      nuvolaLuce: '#FFFFFF', nuvola: '#EAF0F6', nuvolaOmbra: '#8AA4BE', fascioGrad: 'gFascioGiorno'
    },
    sera: {
      cielo: ['#141838', '#42254E', '#8F384D', '#DA693C', '#FDB85E'], orizzonte: '#FF9844', orizzonteOp: 0.68,
      tinta: '#482438', forza: 0.64, lampade: 1, stelle: 0.42, sole: 0.82, luna: 0,
      acqua: '#5E425C', acquaScura: '#14111E',
      nuvolaLuce: '#FFD08E', nuvola: '#D87258', nuvolaOmbra: '#3E2846', fascioGrad: 'gFascioSera'
    },
    notte: {
      cielo: ['#070B18', '#0F1830', '#1B2B4E', '#2B416C', '#445F8B'], orizzonte: '#6E8EC2', orizzonteOp: 0.26,
      tinta: '#0E152B', forza: 0.88, lampade: 1, stelle: 1, sole: 0, luna: 1,
      acqua: '#243A60', acquaScura: '#070C16',
      nuvolaLuce: '#7E98C2', nuvola: '#3C527A', nuvolaOmbra: '#18243E', fascioGrad: 'gFascioNotte'
    }
  };
  function fondi(A, B, k) {
    var o = {}, key, v, w;
    for (key in A) {
      v = A[key]; w = B[key];
      if (w === undefined) o[key] = v;
      else if (typeof v === 'number') o[key] = lerp(v, w, k);
      else if (typeof v === 'string' && v.charAt(0) === '#') o[key] = mixc(v, w, k);
      else if (Array.isArray(v)) o[key] = v.map(function (x, i) { return mixc(x, w[i], k); });
      else o[key] = k < 0.5 ? v : w;
    }
    return o;
  }

  /* ---------- i luoghi ---------- */
  var palchi = {}, attivo = null, cam = 0, svg = null, radice = null, defsEl = null;
  var scosto = 0, scostoVuole = 0;
  var stato = { momento: 'alba', da: null, k: 1, nebbia: 0, nebbiaVuole: 0 };

  function definisci(id, def) { def.id = id; palchi[id] = def; }

  function monta(svgEl) {
    svg = svgEl; defsEl = svg.querySelector('defs'); radice = svg.querySelector('#palchi');
    Object.keys(palchi).forEach(function (id) {
      var P = palchi[id], g = el('g', { id: 'p-' + id, display: 'none' }, radice), L = { g: g };
      var grad = el('linearGradient', { id: 'cielo-' + id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: SU, x2: 0, y2: SU + ALT * 0.85 }, defsEl);
      L.stop = [0, 0.28, 0.56, 0.8, 1].map(function (off) { return el('stop', { offset: off }, grad); });
      L.cielo = el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: P.interno ? '#000' : 'url(#cielo-' + id + ')' }, g);
      if (!P.interno) {
        var og = el('radialGradient', { id: 'oriz-' + id, cx: '.5', cy: '.5', r: '.5' }, defsEl);
        L.orizStop = [
          el('stop', { offset: '0', 'stop-opacity': '.75' }, og),
          el('stop', { offset: '.55', 'stop-opacity': '.25' }, og),
          el('stop', { offset: '1', 'stop-opacity': '0' }, og)
        ];
        L.orizzonte = el('ellipse', { cx: VW * 0.72, cy: SUOLO - 108, rx: 560, ry: 210, fill: 'url(#oriz-' + id + ')', opacity: 0 }, g);
      }
      L.astri = el('g', {}, g);
      L.lontano = el('g', {}, g);
      L.baglioriLontano = el('g', { style: 'mix-blend-mode:screen' }, g);
      L.medio = el('g', {}, g);
      L.mondo = el('g', {}, g);
      L.fondo = el('g', { id: 'fondo-' + id }, L.mondo);
      L.riflessi = el('g', {}, L.mondo);
      L.ombre = el('g', {}, L.mondo);
      L.attori = el('g', { id: 'attori-' + id }, L.mondo);
      L.primo = el('g', { id: 'primo-' + id }, L.mondo);
      var mask = el('mask', { id: 'm-' + id, maskUnits: 'userSpaceOnUse', x: 0, y: SU, width: VW, height: ALT }, defsEl);
      el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: '#fff' }, mask);
      L.buchi = el('g', {}, mask);
      L.nebbia = el('g', { opacity: 0 }, g);
      L.tinta = el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: '#fff', opacity: 0, mask: 'url(#m-' + id + ')', style: 'mix-blend-mode:multiply' }, g);
      L.calore = el('g', { style: 'mix-blend-mode:soft-light' }, g);
      L.bagliori = el('g', { style: 'mix-blend-mode:screen' }, g);
      var ms = el('mask', { id: 'ms-' + id, maskUnits: 'userSpaceOnUse', x: 0, y: SU, width: VW, height: ALT }, defsEl);
      el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: '#fff' }, ms);
      L.sagome = el('g', { filter: 'url(#fNero)' }, ms);
      el('use', { href: '#attori-' + id }, L.sagome); el('use', { href: '#primo-' + id }, L.sagome);
      L.sopra = el('g', {}, el('g', { mask: 'url(#ms-' + id + ')' }, g));
      L.davanti = el('g', {}, g);
      L.cornice = el('g', { 'pointer-events': 'none' }, g);
      L.vicino = el('g', {}, g);
      L.punti = el('g', {}, g);
      L.q = function (sel) { return g.querySelector(sel); };
      if (!P.interno) {
        L.nebbia.innerHTML = r(0, SU + ALT * 0.25, VW, ALT * 0.78, 'url(#gNebbiaBand)') +
          '<g id="neb-' + id + '">' +
          ell(160, SUOLO - 12, 480, 95, 'url(#gNebbiaPuff)') +
          ell(760, SUOLO - 95, 560, 110, 'url(#gNebbiaPuff)') +
          ell(1360, SUOLO - 6, 520, 92, 'url(#gNebbiaPuff)') +
          ell(-420, SUOLO - 70, 500, 105, 'url(#gNebbiaPuff)') +
          '</g>' +
          '<g id="neb2-' + id + '">' +
          ell(420, SUOLO - 45, 420, 75, 'url(#gNebbiaPuff)') +
          ell(1050, SUOLO + 14, 460, 70, 'url(#gNebbiaPuff)') +
          ell(1680, SUOLO - 55, 440, 80, 'url(#gNebbiaPuff)') +
          '</g>';
      }
      P.L = L; P.luci = P.luci || ESTERNO; P.attori = {};
      P.costruisci(L, P);
      /* negli interni, copre con nero assoluto l'esterno della scatola senza usare clip-path (preserva i blend-mode) */
      if (P.scatola) {
        var bx = P.scatola[0], by = P.scatola[1], bw = P.scatola[2], bh = P.scatola[3], M = 2400;
        L.cornice.innerHTML = r(bx - M, by - M, bw + 2 * M, M, '#000') +
          r(bx - M, by + bh, bw + 2 * M, M, '#000') +
          r(bx - M, by, M, bh, '#000') +
          r(bx + bw, by, M, bh, '#000') +
          '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="none" stroke="#18130E" stroke-width="5"/>' +
          '<rect x="' + (bx + 2) + '" y="' + (by + 2) + '" width="' + (bw - 4) + '" height="' + (bh - 4) + '" fill="none" stroke="#362C22" stroke-width="1" opacity=".55"/>';
      }
      P.nodiPunti = {};
      Object.keys(P.punti || {}).forEach(function (pid) {
        var p = P.punti[pid];
        P.nodiPunti[pid] = el('rect', { x: p.x, y: p.y, width: p.w, height: p.h, 'class': 'punto', 'data-punto': pid, display: 'none' }, L.punti);
      });
    });
  }

  function attiva(id) {
    if (attivo) attivo.L.g.setAttribute('display', 'none');
    attivo = palchi[id];
    attivo.L.g.setAttribute('display', 'inline');
    cam = camVuole(attivo.limiti ? (attivo.limiti[0] + attivo.limiti[1]) / 2 : 0);
    return attivo;
  }
  function zoom() { return (attivo && attivo.zoom) || ZOOM; }
  function largo() { return VW / zoom(); }
  function camVuole(x) { var W = attivo.W, lw = largo(); return W <= lw ? -(lw - W) / 2 : clamp(x - lw / 2, 0, W - lw); }
  function segui(x, dt) {
    var v = camVuole(x);
    if (dt == null) { cam = v; scosto = scostoVuole; return; }
    cam += (v - cam) * Math.min(1, dt * 3.2); scosto += (scostoVuole - scosto) * Math.min(1, dt * 4);
  }
  function scosta(v) { scostoVuole = v || 0; }
  function camOra() { return cam + scosto; }

  function momento(id, subito) {
    if (id === stato.momento && !subito) return;
    stato.da = subito ? null : stato.momento; stato.momento = id; stato.k = subito ? 1 : 0;
  }
  function nebbia(v, subito) { stato.nebbiaVuole = v ? 1 : 0; if (subito) stato.nebbia = stato.nebbiaVuole; }

  function aggiorna(t, dt, extra) {
    if (!attivo) return;
    var P = attivo, L = P.L;
    if (stato.k < 1) stato.k = Math.min(1, stato.k + dt / 2.6);
    stato.nebbia += clamp(stato.nebbiaVuole - stato.nebbia, -dt / 3, dt / 3);
    var luce = stato.da && stato.k < 1 ? fondi(P.luci[stato.da], P.luci[stato.momento], Rig.ease(stato.k)) : P.luci[stato.momento];
    var cols = luce.cielo;
    if (cols) {
      if (cols.length === 3) cols = [cols[0], mixc(cols[0], cols[1], 0.5), cols[1], mixc(cols[1], cols[2], 0.5), cols[2]];
      for (var i = 0; i < 5; i++) set(L.stop[i], 'stop-color', cols[i]);
    }
    if (L.orizStop && luce.orizzonte) {
      set(L.orizStop[0], 'stop-color', luce.orizzonte);
      set(L.orizStop[1], 'stop-color', luce.orizzonte);
      set(L.orizzonte, 'opacity', (luce.orizzonteOp || 0).toFixed(3));
    }
    set(L.tinta, 'fill', luce.tinta); set(L.tinta, 'opacity', luce.forza.toFixed(3));
    var c = camOra(), z = zoom(), sc = ') scale(' + z + ')';
    var tr = 'translate(' + (-c * z).toFixed(2) + ' ' + SUOLO + sc;
    set(L.mondo, 'transform', tr); set(L.buchi, 'transform', tr); set(L.calore, 'transform', tr); set(L.bagliori, 'transform', tr);
    set(L.sopra, 'transform', tr); set(L.sagome, 'transform', tr); set(L.davanti, 'transform', tr); set(L.cornice, 'transform', tr); set(L.punti, 'transform', tr);
    var trLont = 'translate(' + (-c * z * (P.parLontano || 0.12)).toFixed(2) + ' ' + SUOLO + sc;
    set(L.lontano, 'transform', trLont); set(L.baglioriLontano, 'transform', trLont);
    set(L.medio, 'transform', 'translate(' + (-c * z * (P.parMedio || 0.45)).toFixed(2) + ' ' + SUOLO + sc);
    set(L.vicino, 'transform', 'translate(' + (-c * z * (P.parVicino || 1.3)).toFixed(2) + ' ' + SUOLO + sc);
    if (!P.interno) {
      set(L.nebbia, 'opacity', stato.nebbia.toFixed(3));
      if (stato.nebbia > 0.01) {
        L.q('#neb-' + P.id).setAttribute('transform', 'translate(' + (((t * 14) % 2200) - c * 0.6).toFixed(1) + ' 0)');
        L.q('#neb2-' + P.id).setAttribute('transform', 'translate(' + (((t * 9 + 400) % 2200) - c * 0.45).toFixed(1) + ' 0)');
      }
      if (P.nuvole) {
        for (i = 0; i < P.nuvole.length; i++) {
          var nv = P.nuvole[i], nx = ((nv.x0 + t * nv.v - c * 0.08) % (VW + nv.w * 2)) - nv.w;
          if (nx < -nv.w) nx += VW + nv.w * 2;
          nv.n.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + nv.y.toFixed(1) + ')');
        }
        var ls = L.astri.querySelectorAll('.nuv-l'), ms = L.astri.querySelectorAll('.nuv-m'), os = L.astri.querySelectorAll('.nuv-o');
        for (i = 0; i < ls.length; i++) set(ls[i], 'fill', luce.nuvolaLuce || '#FFF8E8');
        for (i = 0; i < ms.length; i++) set(ms[i], 'fill', luce.nuvola || '#DCE4EE');
        for (i = 0; i < os.length; i++) set(os[i], 'fill', luce.nuvolaOmbra || '#8E9DB2');
      }
    }
    var S = { t: t, dt: dt, cam: c, largo: largo(), luce: luce, momento: stato.momento, nebbia: stato.nebbia };
    for (var k in extra || {}) S[k] = extra[k];
    if (P.aggiorna) P.aggiorna(S, L, P);
  }

  function punti(attivi) {
    if (!attivo) return;
    for (var id in attivo.nodiPunti) attivo.nodiPunti[id].setAttribute('display', attivi && attivi[id] ? 'inline' : 'none');
  }

  function daSchermo(ev) {
    var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    var q = p.matrixTransform(svg.getScreenCTM().inverse());
    return { x: q.x / zoom() + camOra(), y: (q.y - SUOLO) / zoom(), sx: q.x, sy: q.y };
  }
  function aSchermo(x, y) { return { u: (x - camOra()) * zoom() / VW, v: (y * zoom() + SUOLO) / VH }; }

  /* ---------- lumi ---------- */
  function lume(L, x, y, o) {
    o = o || {};
    var rg = o.raggio || 150, bag = o.lontano ? L.baglioriLontano : L.bagliori;
    var buco = o.lontano ? null : el('ellipse', { cx: x, cy: y + (o.giu == null ? 34 : o.giu), rx: rg, ry: rg * (o.schiaccia || 0.92), fill: 'url(#' + (o.bucoGrad || 'gBuco') + ')', opacity: 0 }, L.buchi);
    var calore = o.lontano || o.senzaCalore ? null : el('circle', { cx: x, cy: y + (o.giu == null ? 16 : o.giu * 0.4), r: rg * 0.92, fill: 'url(#' + (o.gradCalore || 'gCaldoTinta') + ')', opacity: 0 }, L.calore);
    var alone = el('circle', { cx: x, cy: y, r: rg * 0.58, fill: 'url(#' + (o.grad || 'gCaldo') + ')', opacity: 0 }, bag);
    var nucleo = o.senzaNucleo ? null : el('circle', { cx: x, cy: y, r: rg * 0.14, fill: 'url(#gCaldoCore)', opacity: 0 }, bag);
    var fiamma = o.senzaFiamma ? null : el('path', {
      d: 'M' + x + ' ' + (y - 6.5) + 'C' + (x + 2.6) + ' ' + (y - 2) + ' ' + (x + 2.8) + ' ' + (y + 3.5) + ' ' + x + ' ' + (y + 5.2) + 'C' + (x - 2.8) + ' ' + (y + 3.5) + ' ' + (x - 2.6) + ' ' + (y - 2) + ' ' + x + ' ' + (y - 6.5) + 'Z',
      fill: '#FFF1C8', opacity: 0
    }, o.davanti ? L.davanti : L.sopra);
    return { x: x, y: y, forza: o.forza || 1, seme: x * 0.37 + y * 0.11, buco: buco, calore: calore, alone: alone, nucleo: nucleo, fiamma: fiamma };
  }
  function lumeAcceso(n, livello, t) {
    if (!n) return;
    if (livello <= 0.005) { lumeSpegni(n); return; }
    var tre = 0.92 + 0.08 * Math.sin(t * 11 + n.seme) * Math.sin(t * 5.3 + n.seme * 2);
    var f = livello * n.forza * tre;
    if (n.buco) set(n.buco, 'opacity', Math.min(1, f * 0.84).toFixed(3));
    if (n.calore) set(n.calore, 'opacity', Math.min(1, f * 0.68).toFixed(3));
    if (n.alone) set(n.alone, 'opacity', Math.min(1, f * 0.68).toFixed(3));
    if (n.nucleo) set(n.nucleo, 'opacity', Math.min(1, f * 0.78).toFixed(3));
    if (n.fiamma) {
      set(n.fiamma, 'opacity', livello > 0.06 ? (0.85 + 0.15 * Math.sin(t * 14 + n.seme)).toFixed(2) : 0);
    }
  }
  function lumeSpegni(n) {
    if (!n) return;
    if (n.buco) set(n.buco, 'opacity', 0);
    if (n.calore) set(n.calore, 'opacity', 0);
    if (n.alone) set(n.alone, 'opacity', 0);
    if (n.nucleo) set(n.nucleo, 'opacity', 0);
    if (n.fiamma) set(n.fiamma, 'opacity', 0);
  }

  /* ---------- attori con ombreggiatura chiaroscuro automatica e controluce ---------- */
  var shadeCache = {};
  function shadeFill(h) {
    if (!defsEl || !h || h.charAt(0) !== '#' || h.length !== 7) return h;
    if (shadeCache[h]) return shadeCache[h];
    var rgb = hex(h), lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
    if (lum < 38) return (shadeCache[h] = h);
    var gid = 'sh-' + h.slice(1).toLowerCase();
    var gr = el('linearGradient', { id: gid, x1: '92%', y1: '4%', x2: '8%', y2: '96%', gradientUnits: 'objectBoundingBox' }, defsEl);
    el('stop', { offset: '0', 'stop-color': mixc(h, '#FFF0D4', 0.24) }, gr);
    el('stop', { offset: '.46', 'stop-color': h }, gr);
    el('stop', { offset: '1', 'stop-color': mixc(h, '#140E0C', 0.38) }, gr);
    return (shadeCache[h] = 'url(#' + gid + ')');
  }
  function Attore(id, costume) {
    this.id = id; this.abito = costume.abito; this.scala = costume.scala || [1, 1];
    this.g = el('g', { id: 'att-' + id, filter: 'url(#fRim)' });
    this.gDietro = el('g', {}, this.g); this.gOggetto = el('g', {}, this.g); this.gDavanti = el('g', {}, this.g);
    this.ombra = el('ellipse', { rx: (32 * this.scala[0]).toFixed(1), ry: 5.4, fill: 'url(#gOmbra)', opacity: 0.95 });
    this.x = 0; this.y = 0; this.dir = 1; this.ultima = null; this.nodi = [];
    this.vesti(this.abito);
  }
  Attore.prototype.vesti = function (abito) {
    var io = this;
    this.abito = abito; this.gDietro.textContent = ''; this.gDavanti.textContent = '';
    this.nodi = Rig.build(abito).map(function (p) { return el('polygon', { fill: shadeFill(p.fill) }, p.layer >= Rig.FRONT_LAYER ? io.gDavanti : io.gDietro); });
    if (this.ultima) this.posa(this.ultima);
  };
  Attore.prototype.posa = function (pose) {
    var lista = Rig.polys(pose, this.abito);
    for (var i = 0; i < lista.length; i++) this.nodi[i].setAttribute('points', Rig.pointsAttr(lista[i].pts));
    this.ultima = pose;
  };
  Attore.prototype.metti = function () {
    this.g.setAttribute('transform', 'translate(' + this.x.toFixed(2) + ' ' + this.y.toFixed(2) + ') scale(' + (this.dir * this.scala[0]).toFixed(3) + ' ' + this.scala[1] + ')');
    this.ombra.setAttribute('cx', (this.x + (this.ultima ? this.ultima.root[0] * this.dir : 0)).toFixed(1));
    this.ombra.setAttribute('cy', (this.y + 1.5).toFixed(1));
  };
  Attore.prototype.punto = function (p) { return [this.x + p[0] * this.dir * this.scala[0], this.y - p[1] * this.scala[1]]; };
  Attore.prototype.entra = function (P, x, dir) {
    P.L.ombre.appendChild(this.ombra); P.L.attori.appendChild(this.g);
    if (x != null) this.x = x; if (dir) this.dir = dir; this.y = P.suolo || 0;
  };
  Attore.prototype.esci = function () { if (this.g.parentNode) this.g.parentNode.removeChild(this.g); if (this.ombra.parentNode) this.ombra.parentNode.removeChild(this.ombra); };

  return {
    VW: VW, VH: VH, SU: SU, GIU: GIU, ALT: ALT, SUOLO: SUOLO, ESTERNO: ESTERNO,
    el: el, r: r, pg: pg, pa: pa, ci: ci, ell: ell, rng: rng, hex: hex, mixc: mixc, set: set, fondi: fondi,
    botte: botte, cassa: cassa, lanternaSvg: lanternaSvg, aoStanza: aoStanza, luna: luna, nuvole: nuvole, fascio: fascio, fasciaColore: fasciaColore,
    definisci: definisci, monta: monta, attiva: attiva, segui: segui, scosta: scosta, momento: momento, nebbia: nebbia, aggiorna: aggiorna, punti: punti,
    daSchermo: daSchermo, aSchermo: aSchermo, Attore: Attore, lume: lume, lumeAcceso: lumeAcceso, lumeSpegni: lumeSpegni,
    get cam() { return camOra(); }, get largo() { return largo(); }, get attivo() { return attivo; }, palchi: palchi, stato: stato
  };
})();
