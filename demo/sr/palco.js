/* Il palco: ciò che è comune a tutti i luoghi. La scena è una fascia fra due bande nere; dentro, ogni luogo ha
 * i suoi strati (cielo, lontano, medio, mondo, luce, primo piano), una tabella di luce per momento del giorno,
 * i punti cliccabili e gli attori.
 * Coordinate di un luogo: centimetri, x verso destra, y verso il basso, y=0 è la linea su cui si cammina. */
window.Palco = (function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var VW = 1120, VH = 630, SU = 84, GIU = 126, ALT = VH - SU - GIU, SUOLO = 414;   // SUOLO: y di schermo della linea su cui si cammina
  /* Quanto è larga l'inquadratura. Un centimetro del luogo vale ZOOM unità di schermo: a 0,8 una persona alta 178 cm
   * occupa un terzo della fascia, e nella fascia entrano 14 metri in larghezza e più di 4 in altezza sopra il suolo. */
  var ZOOM = 0.8;
  var lerp = Rig.lerp, clamp = Rig.clamp;

  /* ---------- attrezzi ---------- */
  function el(nome, attr, padre) { var e = document.createElementNS(NS, nome); for (var k in attr) e.setAttribute(k, attr[k]); if (padre) padre.appendChild(e); return e; }
  function r(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function pg(pts, fill, extra) { return '<polygon points="' + pts + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function ci(cx, cy, rr, fill, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function ell(cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function rng(seme) { return function () { seme = (seme * 1664525 + 1013904223) >>> 0; return seme / 4294967296; }; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function col(c) { return '#' + c.map(function (v) { v = Math.round(clamp(v, 0, 255)).toString(16); return v.length < 2 ? '0' + v : v; }).join(''); }
  function mixc(a, b, k) { var A = hex(a), B = hex(b); return col([lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)]); }
  function set(n, k, v) { if (n['_' + k] !== v) { n['_' + k] = v; n.setAttribute(k, v); } }   // scrive un attributo solo se cambia

  /* ---------- luce ---------- */
  /* La luce all'aperto. cielo: tre colori, dall'alto; tinta e forza: il velo che moltiplica tutta la scena
   * (il cielo è scritto già più chiaro, perché il velo scurisce anche lui); lampade, stelle, sole e luna: 0..1 */
  var ESTERNO = {
    alba: { cielo: ['#6E7FB4', '#E0A596', '#F8D6A8'], tinta: '#8F8AB4', forza: 0.4, lampade: 0.3, stelle: 0.12, sole: 0.9, luna: 0, acqua: '#7C8FB0' },
    giorno: { cielo: ['#6CA3D6', '#A8CAE4', '#DCEAF0'], tinta: '#FFFFFF', forza: 0, lampade: 0, stelle: 0, sole: 0, luna: 0, acqua: '#5F8FB4' },
    sera: { cielo: ['#5A5E9C', '#D07C84', '#F6B070'], tinta: '#9C6C86', forza: 0.5, lampade: 0.85, stelle: 0.3, sole: 0.7, luna: 0, acqua: '#7A6C90' },
    notte: { cielo: ['#5C74B8', '#7C92CC', '#93A8D8'], tinta: '#242E54', forza: 0.9, lampade: 1, stelle: 1, sole: 0, luna: 1, acqua: '#6E86C0' }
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
  var palchi = {}, attivo = null, cam = 0, svg = null, radice = null, defs = null;
  var scosto = 0, scostoVuole = 0;   // quando si apre un foglio a destra, la scena scivola a sinistra per restare visibile
  var stato = { momento: 'alba', da: null, k: 1, nebbia: 0, nebbiaVuole: 0 };

  function definisci(id, def) { def.id = id; palchi[id] = def; }

  function monta(svgEl) {
    svg = svgEl; defs = svg.querySelector('defs'); radice = svg.querySelector('#palchi');
    Object.keys(palchi).forEach(function (id) {
      var P = palchi[id], g = el('g', { id: 'p-' + id, display: 'none' }, radice), L = { g: g };
      var grad = el('linearGradient', { id: 'cielo-' + id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: SU, x2: 0, y2: SU + ALT * 0.82 }, defs);
      L.stop = [el('stop', { offset: 0 }, grad), el('stop', { offset: 0.6 }, grad), el('stop', { offset: 1 }, grad)];
      /* all'aperto il cielo; al chiuso il nero, in cui la stanza sta come una scatola */
      L.cielo = el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: P.interno ? '#000' : 'url(#cielo-' + id + ')' }, g);
      L.astri = el('g', {}, g);
      L.lontano = el('g', {}, g); L.medio = el('g', {}, g);
      L.mondo = el('g', {}, g);
      L.fondo = el('g', { id: 'fondo-' + id }, L.mondo);
      L.riflessi = el('g', {}, L.mondo);
      L.ombre = el('g', {}, L.mondo);
      L.attori = el('g', { id: 'attori-' + id }, L.mondo);
      L.primo = el('g', { id: 'primo-' + id }, L.mondo);
      var mask = el('mask', { id: 'm-' + id, maskUnits: 'userSpaceOnUse', x: 0, y: SU, width: VW, height: ALT }, defs);
      el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: '#fff' }, mask);
      L.buchi = el('g', {}, mask);
      L.nebbia = el('g', { opacity: 0 }, g);
      L.tinta = el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: '#fff', opacity: 0, mask: 'url(#m-' + id + ')', style: 'mix-blend-mode:multiply' }, g);
      L.bagliori = el('g', { style: 'mix-blend-mode:screen' }, g);
      /* Le luci vive stanno sopra il velo, altrimenti si spegnerebbero. Ma quelle che nella scena stanno DIETRO le figure
       * (i vetri accesi, i lumi a muro) non devono coprirle: una maschera le ritaglia con la sagoma degli attori e del primo piano.
       * L.sopra: luci dietro le figure. L.davanti: luci davanti a tutto (una fiamma in primo piano). */
      var ms = el('mask', { id: 'ms-' + id, maskUnits: 'userSpaceOnUse', x: 0, y: SU, width: VW, height: ALT }, defs);
      el('rect', { x: 0, y: SU, width: VW, height: ALT, fill: '#fff' }, ms);
      L.sagome = el('g', { filter: 'url(#fNero)' }, ms);
      el('use', { href: '#attori-' + id }, L.sagome); el('use', { href: '#primo-' + id }, L.sagome);
      L.sopra = el('g', {}, el('g', { mask: 'url(#ms-' + id + ')' }, g));
      L.davanti = el('g', {}, g);
      L.vicino = el('g', {}, g);
      L.punti = el('g', {}, g);
      L.q = function (sel) { return g.querySelector(sel); };
      if (!P.interno) {
        L.nebbia.innerHTML = r(0, SU, VW, ALT, '#B4BEC9', ' opacity=".26"') +
          '<g id="neb-' + id + '">' + ell(200, SUOLO - 20, 460, 46, '#D0D7DF', ' opacity=".24"') + ell(820, SUOLO - 150, 560, 54, '#D0D7DF', ' opacity=".16"') + ell(1400, SUOLO + 10, 480, 44, '#D0D7DF', ' opacity=".24"') + ell(-400, SUOLO - 100, 480, 50, '#D0D7DF', ' opacity=".16"') + '</g>';
      }
      P.L = L; P.luci = P.luci || ESTERNO; P.attori = {};
      P.costruisci(L, P);
      /* i punti cliccabili: rettangoli trasparenti sopra tutto */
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
  function largo() { return VW / zoom(); }   // quanti centimetri del luogo entrano nell'inquadratura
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

  /* un fotogramma: luce, telecamera, poi il luogo anima le sue cose */
  function aggiorna(t, dt, extra) {
    if (!attivo) return;
    var P = attivo, L = P.L;
    if (stato.k < 1) stato.k = Math.min(1, stato.k + dt / 2.6);
    stato.nebbia += clamp(stato.nebbiaVuole - stato.nebbia, -dt / 3, dt / 3);
    var luce = stato.da && stato.k < 1 ? fondi(P.luci[stato.da], P.luci[stato.momento], Rig.ease(stato.k)) : P.luci[stato.momento];
    if (luce.cielo) for (var i = 0; i < 3; i++) set(L.stop[i], 'stop-color', luce.cielo[i]);
    set(L.tinta, 'fill', luce.tinta); set(L.tinta, 'opacity', luce.forza.toFixed(3));
    var cam = camOra(), z = zoom(), sc = ') scale(' + z + ')';
    var tr = 'translate(' + (-cam * z).toFixed(2) + ' ' + SUOLO + sc;
    set(L.mondo, 'transform', tr); set(L.buchi, 'transform', tr); set(L.bagliori, 'transform', tr); set(L.sopra, 'transform', tr); set(L.sagome, 'transform', tr); set(L.davanti, 'transform', tr); set(L.punti, 'transform', tr);
    set(L.lontano, 'transform', 'translate(' + (-cam * z * (P.parLontano || 0.12)).toFixed(2) + ' ' + SUOLO + sc);
    set(L.medio, 'transform', 'translate(' + (-cam * z * (P.parMedio || 0.45)).toFixed(2) + ' ' + SUOLO + sc);
    set(L.vicino, 'transform', 'translate(' + (-cam * z * (P.parVicino || 1.3)).toFixed(2) + ' ' + SUOLO + sc);
    if (!P.interno) {
      set(L.nebbia, 'opacity', stato.nebbia.toFixed(3));
      if (stato.nebbia > 0.01) L.q('#neb-' + P.id).setAttribute('transform', 'translate(' + (((t * 14) % 2200) - cam * 0.6).toFixed(1) + ' 0)');
    }
    var S = { t: t, dt: dt, cam: cam, largo: largo(), luce: luce, momento: stato.momento, nebbia: stato.nebbia };
    for (var k in extra || {}) S[k] = extra[k];
    if (P.aggiorna) P.aggiorna(S, L, P);
  }

  /* quali punti si possono cliccare adesso: { id: true } */
  function punti(attivi) {
    if (!attivo) return;
    for (var id in attivo.nodiPunti) attivo.nodiPunti[id].setAttribute('display', attivi && attivi[id] ? 'inline' : 'none');
  }

  /* dal puntatore alle coordinate del luogo */
  function daSchermo(ev) {
    var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    var q = p.matrixTransform(svg.getScreenCTM().inverse());
    return { x: q.x / zoom() + camOra(), y: (q.y - SUOLO) / zoom(), sx: q.x, sy: q.y };
  }
  /* dalle coordinate del luogo a quelle dello schermo, in frazioni (0..1) del riquadro */
  function aSchermo(x, y) { return { u: (x - camOra()) * zoom() / VW, v: (y * zoom() + SUOLO) / VH }; }

  /* ---------- lumi ---------- */
  /* Un lume: la fiamma, l'alone, e il buco che apre nel velo scuro. o: { raggio, colore del gradiente, giu, forza, senzaFiamma } */
  function lume(L, x, y, o) {
    o = o || {};
    var rg = o.raggio || 150;
    return {
      x: x, y: y, forza: o.forza || 1, seme: x * 0.37 + y * 0.11,
      buco: el('ellipse', { cx: x, cy: y + (o.giu == null ? 34 : o.giu), rx: rg, ry: rg * (o.schiaccia || 0.92), fill: 'url(#gBuco)', opacity: 0 }, L.buchi),
      alone: el('circle', { cx: x, cy: y, r: rg * 0.5, fill: 'url(#' + (o.grad || 'gCaldo') + ')', opacity: 0 }, L.bagliori),
      fiamma: o.senzaFiamma ? null : el('polygon', { points: (x - 2.2) + ',' + (y + 4) + ' ' + x + ',' + (y - 6) + ' ' + (x + 2.2) + ',' + (y + 4) + ' ' + x + ',' + (y + 6), fill: '#FFEDBE', opacity: 0 }, o.davanti ? L.davanti : L.sopra)
    };
  }
  function lumeAcceso(n, livello, t) {
    var f = livello * n.forza * (0.9 + 0.1 * Math.sin(t * 11 + n.seme) * Math.sin(t * 5.3 + n.seme * 2));
    set(n.buco, 'opacity', (f * 0.9).toFixed(3)); set(n.alone, 'opacity', (f * 0.62).toFixed(3));
    if (n.fiamma) set(n.fiamma, 'opacity', livello > 0.06 ? 1 : 0);
  }

  /* ---------- attori ---------- */
  function Attore(id, costume) {
    this.id = id; this.abito = costume.abito; this.scala = costume.scala || [1, 1];
    this.g = el('g', { id: 'att-' + id });
    this.gDietro = el('g', {}, this.g); this.gOggetto = el('g', {}, this.g); this.gDavanti = el('g', {}, this.g);
    this.ombra = el('ellipse', { rx: 27, ry: 4.4, fill: '#05070C', opacity: 0.28 });
    this.x = 0; this.y = 0; this.dir = 1; this.ultima = null; this.nodi = [];
    this.vesti(this.abito);
  }
  Attore.prototype.vesti = function (abito) {
    var io = this;
    this.abito = abito; this.gDietro.textContent = ''; this.gDavanti.textContent = '';
    this.nodi = Rig.build(abito).map(function (p) { return el('polygon', { fill: p.fill }, p.layer >= Rig.FRONT_LAYER ? io.gDavanti : io.gDietro); });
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
  /* un punto dello spazio del personaggio (x avanti, y in alto) in coordinate del luogo */
  Attore.prototype.punto = function (p) { return [this.x + p[0] * this.dir * this.scala[0], this.y - p[1] * this.scala[1]]; };
  /* entra in un luogo: l'ombra sotto, la figura fra gli attori */
  Attore.prototype.entra = function (P, x, dir) {
    P.L.ombre.appendChild(this.ombra); P.L.attori.appendChild(this.g);
    if (x != null) this.x = x; if (dir) this.dir = dir; this.y = P.suolo || 0;
  };
  Attore.prototype.esci = function () { if (this.g.parentNode) this.g.parentNode.removeChild(this.g); if (this.ombra.parentNode) this.ombra.parentNode.removeChild(this.ombra); };

  return {
    VW: VW, VH: VH, SU: SU, GIU: GIU, ALT: ALT, SUOLO: SUOLO, ESTERNO: ESTERNO,
    el: el, r: r, pg: pg, ci: ci, ell: ell, rng: rng, hex: hex, mixc: mixc, set: set, fondi: fondi,
    definisci: definisci, monta: monta, attiva: attiva, segui: segui, scosta: scosta, momento: momento, nebbia: nebbia, aggiorna: aggiorna, punti: punti,
    daSchermo: daSchermo, aSchermo: aSchermo, Attore: Attore, lume: lume, lumeAcceso: lumeAcceso,
    get cam() { return camOra(); }, get largo() { return largo(); }, get attivo() { return attivo; }, palchi: palchi, stato: stato
  };
})();
