/* I magazzini: due luoghi.
 * Fuori («magazzini»): una fila di capannoni di pietra dietro il porto, coi numeri dipinti sopra le porte e i vicoli
 * stretti in mezzo. Davanti al sette, quello di Grimani, il guardiano siede e fuma la pipa; accanto, le casse col
 * marchio di Grimani, che è il segno da cercare. Di notte il guardiano gira con la lanterna in fondo al vicolo.
 * Dentro («magazzino»): il sette visto dall'interno. La luce scende dal lucernario sulle casse di «tessuti»;
 * una è schiodata, coi moschetti sotto la lana. Sul tavolo la bolla di carico. Oltre il tavolo è buio:
 * barili, cime, attrezzi, e su un barile una leva che si vede solo con la lanterna.
 * Misure vere, in centimetri: porte carraie di 2,30, muri di 2,80 fino alla gronda, tavolo a 78. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;

  /* ---------- pezzi ---------- */
  /* una cassa col marchio di Grimani (una G in un cerchio) e la scritta TESSUTI */
  function cassa(x, y, w, h, scritta) {
    var s = r(x, y - h, w, h, '#8E6E4A') + r(x, y - h, w, 3, '#A88660') + r(x, y - 3, w, 3, '#6E5236') + r(x + 4, y - h, 3, h, '#6E5236') + r(x + w - 7, y - h, 3, h, '#6E5236');
    s += ci(x + w * 0.3, y - h * 0.5, Math.min(w, h) * 0.17, 'none', ' stroke="#3E2C20" stroke-width="2"') +
      '<text x="' + (x + w * 0.3) + '" y="' + (y - h * 0.5 + Math.min(w, h) * 0.08) + '" font-size="' + (Math.min(w, h) * 0.24).toFixed(1) + '" font-family="Georgia,serif" text-anchor="middle" fill="#3E2C20">G</text>';
    if (scritta) s += '<text x="' + (x + w * 0.68) + '" y="' + (y - h * 0.44) + '" font-size="' + (h * 0.15).toFixed(1) + '" font-family="Georgia,serif" text-anchor="middle" fill="#3E2C20" opacity=".8" letter-spacing="1">TESSUTI</text>';
    return s;
  }
  function botte(x, y, h, c) {   // in piedi; y: la base
    var w = h * 0.7;
    return pg(x + ',' + y + ' ' + (x - w * 0.08) + ',' + (y - h / 2) + ' ' + x + ',' + (y - h) + ' ' + (x + w) + ',' + (y - h) + ' ' + (x + w * 1.08) + ',' + (y - h / 2) + ' ' + (x + w) + ',' + y, c || '#5E4029') +
      r(x - w * 0.05, y - h * 0.8, w * 1.1, h * 0.06, '#2E2823') + r(x - w * 0.05, y - h * 0.26, w * 1.1, h * 0.06, '#2E2823');
  }

  /* =========================== fuori =========================== */
  var CAP = [{ n: 5, x0: 110, x1: 420 }, { n: 6, x0: 500, x1: 860 }, { n: 7, x0: 940, x1: 1330 }, { n: 8, x0: 1410, x1: 1780 }];
  var GRONDA = -300, TETTO = -372, PIEDE = -24, SEDIA = 990;
  function capannone(c) {
    var w = c.x1 - c.x0, cx = (c.x0 + c.x1) / 2, s = '', y, i;
    s += r(c.x0, GRONDA, w, PIEDE - GRONDA, '#B4A68C') + r(c.x0, -64, w, 40, '#9A8C74');
    for (y = GRONDA + 30; y < -64; y += 34) s += r(c.x0, y, w, 1.4, '#A49478');
    for (i = 0; i < 7; i++) { y = GRONDA + i * 34; s += r(c.x0, y, 22 + (i % 2) * 12, 32, '#A89A80') + r(c.x1 - 22 - (i % 2) * 12, y, 22 + (i % 2) * 12, 32, '#A89A80'); }
    s += pg((c.x0 - 12) + ',' + GRONDA + ' ' + (c.x1 + 12) + ',' + GRONDA + ' ' + (c.x1 - 18) + ',' + TETTO + ' ' + (c.x0 + 18) + ',' + TETTO, '#8E5A44');
    for (y = GRONDA - 10; y > TETTO; y -= 12) s += r(c.x0 - 10 + (GRONDA - y) * 0.4, y, w + 20 - (GRONDA - y) * 0.8, 1.6, '#7A4A38');
    s += r(c.x0 - 14, GRONDA - 2, w + 28, 9, '#5E4029');
    /* la porta carraia, il numero dipinto sopra, due finestrelle con le sbarre */
    s += r(cx - 128, -262, 256, 238, '#8C7E6C') + r(cx - 120, -254, 118, 230, '#5A4030') + r(cx + 2, -254, 118, 230, '#5A4030');
    for (i = 0; i < 9; i++) s += r(cx - 120 + i * 26.5, -254, 1.4, 230, '#4A3323');
    s += r(cx - 120, -214, 240, 7, '#3E3A36') + r(cx - 120, -84, 240, 7, '#3E3A36');
    s += '<text x="' + cx + '" y="-270" font-size="34" font-family="Georgia,serif" text-anchor="middle" fill="#EDE6D2" opacity=".85">' + c.n + '</text>';
    [cx - 168, cx + 128].forEach(function (fx) { s += r(fx, -250, 40, 34, '#2B2E36') + r(fx - 3, -253, 46, 3, '#8C7E6C') + r(fx - 3, -216, 46, 4, '#8C7E6C') + r(fx + 9, -250, 2, 34, '#57524C') + r(fx + 19, -250, 2, 34, '#57524C') + r(fx + 29, -250, 2, 34, '#57524C'); });
    return s;
  }

  K.definisci('magazzini', {
    W: 1760, limiti: [70, 1700], parMedio: 0.5,
    punti: {
      vicolo: { x: 0, y: -300, w: 100, h: 300, nome: 'Il vicolo verso la banchina', sta: 80 },
      porte: { x: 554, y: -262, w: 252, h: 262, nome: 'Il magazzino sei', sta: 680 },
      carro: { x: 560, y: -150, w: 210, h: 150, nome: 'Il carro', sta: 540 },
      guardiano: { x: 950, y: -170, w: 84, h: 170, nome: 'Il guardiano', sta: 930, dir: 1 },
      sette: { x: 1041, y: -262, w: 196, h: 262, nome: 'Il magazzino sette', sta: 1110 },
      casse: { x: 1238, y: -150, w: 84, h: 150, nome: 'Le casse', sta: 1220, dir: 1 },
      grondaia: { x: 1314, y: -300, w: 30, h: 300, nome: 'La grondaia', sta: 1300, dir: 1 },
      servizio: { x: 1346, y: -300, w: 60, h: 300, nome: 'Il vicolo dietro il sette', sta: 1370, dir: 1 }
    },
    entra: { vicolo: [90, 1] },

    costruisci: function (L, P) {
      var s = '', i, rnd = K.rng(31);
      /* il cielo: stelle e luna */
      L.astri.innerHTML = '<g id="mag-stelle"></g>' + ci(880, 130, 20, '#EFE9CF', ' id="mag-luna"');
      var st = L.q('#mag-stelle');
      for (i = 0; i < 40; i++) el('circle', { cx: (rnd() * K.VW).toFixed(0), cy: (K.SU + 6 + rnd() * 90).toFixed(0), r: (0.6 + rnd() * 0.9).toFixed(1), fill: '#F4F1E8' }, st);
      /* più in là, i tetti del paese e un campanile */
      L.medio.innerHTML = pg('-100,-372 -100,-420 80,-420 80,-440 260,-440 260,-412 420,-412 420,-452 470,-500 520,-452 520,-412 700,-412 700,-436 900,-436 900,-404 1100,-404 1100,-430 1300,-430 1300,-410 1600,-410 1600,-372', '#A09280') +
        r(456, -560, 28, 110, '#968874') + pg('450,-560 490,-560 470,-600', '#8E5A44');
      /* il selciato, i capannoni, i vicoli in mezzo */
      s += r(-40, PIEDE, 1840, 136, '#8E8676') + r(-40, PIEDE, 1840, 3, '#7A7264');
      for (i = 0; i < 120; i++) s += ell((rnd() * 1800 - 20).toFixed(0), (PIEDE + 6 + rnd() * 120).toFixed(0), (5 + rnd() * 8).toFixed(1), (2 + rnd() * 2).toFixed(1), rnd() > 0.5 ? '#9A9282' : '#827A6C');
      [[420, 500], [860, 940], [1330, 1410]].forEach(function (v) { s += r(v[0], GRONDA, v[1] - v[0], PIEDE - GRONDA, '#23262E') + pg(v[0] + ',' + PIEDE + ' ' + v[1] + ',' + PIEDE + ' ' + (v[1] - 18) + ',-60 ' + (v[0] + 18) + ',-60', '#3A3A3C'); });
      /* a sinistra, l'arco del vicolo che porta alla banchina: di là c'è luce */
      s += r(-40, TETTO, 150, PIEDE - TETTO, '#A89A80') + pg('6,' + PIEDE + ' 6,-200 24,-246 58,-262 92,-246 104,-200 104,' + PIEDE, '#30343E') + r(20, -120, 70, 96, '#6E86A0', ' opacity=".5" id="mag-oltre"');
      CAP.forEach(function (c) { s += capannone(c); });
      /* il sette: la serratura nuova, lucida; il lucernario sul tetto; la grondaia */
      s += r(1124, -150, 22, 30, '#8C8270') + r(1126, -148, 18, 6, '#C9C2B0') + ci(1135, -130, 3, '#1E1A17') + r(1134, -130, 2, 7, '#1E1A17');
      s += pg('1080,-318 1150,-318 1144,-346 1086,-346', '#5E4029') + pg('1088,-322 1142,-322 1138,-342 1092,-342', '#3A4250');
      s += r(1314, GRONDA, 7, -GRONDA + PIEDE, '#6E6A60') + r(1314, GRONDA, 2.4, -GRONDA + PIEDE, '#807C70') + r(1310, -220, 15, 4, '#57524C') + r(1310, -130, 15, 4, '#57524C') + pg('1312,' + PIEDE + ' 1326,' + PIEDE + ' 1334,' + (PIEDE + 8) + ' 1320,' + (PIEDE + 8), '#6E6A60');
      /* la sedia del guardiano, girata verso chi arriva */
      s += r(SEDIA - 18, -70, 38, 5, '#6B4B33') + r(SEDIA - 16, -65, 4, 41, '#4E3524') + r(SEDIA + 14, -65, 4, 41, '#4E3524') + r(SEDIA + 16, -132, 5, 108, '#4E3524') + r(SEDIA + 14, -132, 9, 5, '#6B4B33') + r(SEDIA + 17, -110, 3, 40, '#6B4B33');
      /* le casse col marchio, accatastate accanto al sette */
      s += cassa(1238, -16, 82, 64, true) + cassa(1244, -80, 70, 56, false);
      /* il lampione a muro sul sei */
      s += r(838, -242, 4, 14, '#3E3A36') + r(828, -232, 20, 3, '#3E3A36') + pg('830,-229 846,-229 843,-212 833,-212', '#3E3A36');
      L.fondo.innerHTML = s;
      /* il carro a mano coi barili, di giorno davanti al sei */
      L.fondo.insertAdjacentHTML('beforeend', '<g id="mag-carro">' + botte(612, -60, 66, '#7A5638') + botte(668, -60, 66, '#6B4B33') + r(586, -64, 200, 10, '#6B4B33') + r(586, -54, 200, 4, '#4E3524') +
        '<path d="M786 -60L860 -30" stroke="#5E4029" stroke-width="5"/>' + ci(640, -30, 34, 'none', ' stroke="#4A3323" stroke-width="6"') + ci(640, -30, 6, '#4A3323') +
        '<path d="M640 -64V4M606 -30H674M616 -54L664 -6M664 -54L616 -6" stroke="#4A3323" stroke-width="3"/></g>');
      /* le luci */
      L.sopra.insertAdjacentHTML('beforeend', '<g id="mag-vetri">' + r(1092, -340, 46, 16, '#FFE2A0', ' opacity=".0"') + '</g>');
      P.lampione = K.lume(L, 838, -220, { raggio: 260, giu: 90 });
      P.giro = K.lume(L, 1370, -90, { raggio: 130, giu: 30, senzaFiamma: true });
      P.gGiro = el('g', {}, L.sopra); P.gGiro.innerHTML = r(-4, -6, 8, 10, '#FFE2A0') + r(-5, -9, 10, 3, '#3E3A36');
      P.fumo = [];
      var gf = el('g', { fill: '#D8D4CC' }, L.davanti);
      for (i = 0; i < 4; i++) P.fumo.push(el('circle', { r: 3, opacity: 0 }, gf));
      P.luceGuardiano = K.lume(L, 0, 0, { raggio: 240, giu: 30, senzaFiamma: true });

      /* il guardiano */
      var g = P.attori.guardiano = new K.Attore('mag-guardiano', Costumi.guardiano);
      g.entra(P, SEDIA - 24, -1); g.y = -8;
      g.gOggetto.innerHTML = '<g id="mag-pipa">' + r(-1, -2, 9, 2.4, '#3E2C20') + r(7, -6, 4, 6, '#3E2C20') + '</g><g id="mag-lanterna" display="none">' +
        '<rect x="-.7" y="0" width="1.4" height="4" fill="#3E3A36"/><polygon points="-5,4 5,4 6.5,8 -6.5,8" fill="#3E3A36"/><rect x="-5" y="8" width="10" height="14" fill="#FFE2A0"/><polygon points="-6.5,22 6.5,22 5.5,26 -5.5,26" fill="#3E3A36"/></g>';
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, notte = S.momento === 'notte', sc = P.scena || {}, i, g = P.attori.guardiano;
      set(L.q('#mag-stelle'), 'opacity', lu.stelle.toFixed(2)); set(L.q('#mag-luna'), 'opacity', lu.luna.toFixed(2));
      set(L.q('#mag-oltre'), 'fill', lu.acqua || '#6E86A0');
      K.lumeAcceso(P.lampione, lu.lampade, t);
      set(L.q('#mag-carro'), 'display', notte ? 'none' : 'inline');
      /* di notte il guardiano fa il giro con la lanterna, in fondo al vicolo dietro il sette */
      var gx = 1370 + 16 * Math.sin(t * 0.35), gy = -96 + 2 * Math.sin(t * 3.1), giro = notte && !sc.allarme;
      P.giro.buco.setAttribute('cx', gx.toFixed(1)); P.giro.buco.setAttribute('cy', (gy + 30).toFixed(1)); P.giro.alone.setAttribute('cx', gx.toFixed(1)); P.giro.alone.setAttribute('cy', gy.toFixed(1));
      K.lumeAcceso(P.giro, giro ? 0.8 * (0.6 + 0.4 * Math.sin(t * 0.21)) : 0, t);
      P.gGiro.setAttribute('transform', 'translate(' + gx.toFixed(1) + ' ' + gy.toFixed(1) + ') scale(.7)'); set(P.gGiro, 'display', giro ? 'inline' : 'none');

      /* di giorno siede e fuma; quando grida al ladro si alza con la lanterna accanto a chi ha preso */
      var c = !notte || sc.allarme;
      set(g.g, 'display', c ? 'inline' : 'none'); set(g.ombra, 'display', c ? 'inline' : 'none');
      K.lumeAcceso(P.luceGuardiano, 0, t);
      if (sc.allarme) {
        g.x = sc.allarmeX || g.x; g.dir = -1;
        var p = SRPose.fermo(t, { fase: 0.2 }), ap = SRPose.conLanterna(p, 1, t);
        g.posa(p); g.metti();
        set(L.q('#mag-pipa'), 'display', 'none'); var ln = L.q('#mag-lanterna'); set(ln, 'display', 'inline');
        ln.setAttribute('transform', 'translate(' + ap[0].toFixed(1) + ' ' + (-ap[1]).toFixed(1) + ')');
        var q = g.punto([ap[0], ap[1] - 15]);
        P.luceGuardiano.buco.setAttribute('cx', q[0].toFixed(1)); P.luceGuardiano.buco.setAttribute('cy', (q[1] + 30).toFixed(1)); P.luceGuardiano.alone.setAttribute('cx', q[0].toFixed(1)); P.luceGuardiano.alone.setAttribute('cy', q[1].toFixed(1));
        K.lumeAcceso(P.luceGuardiano, 1, t);
      } else if (c) {
        g.x = SEDIA - 24; g.dir = -1;
        var pp = SRPose.pipa(t, { fase: 0.3 });
        g.posa(pp); g.metti();
        set(L.q('#mag-pipa'), 'display', 'inline'); set(L.q('#mag-lanterna'), 'display', 'none');
        L.q('#mag-pipa').setAttribute('transform', 'translate(' + pp.pipa[0].toFixed(1) + ' ' + (-pp.pipa[1]).toFixed(1) + ')');
        /* il fumo della pipa sale e si disfa */
        var o = g.punto([pp.pipa[0] + 10, pp.pipa[1] + 4]);
        for (i = 0; i < P.fumo.length; i++) {
          var f = ((t * 0.35 + i / P.fumo.length) % 1);
          set(P.fumo[i], 'cx', (o[0] + 6 * Math.sin(f * 5 + i) - 8 * f).toFixed(1)); set(P.fumo[i], 'cy', (o[1] - 70 * f).toFixed(1));
          set(P.fumo[i], 'r', (2 + 7 * f).toFixed(1)); set(P.fumo[i], 'opacity', (0.35 * (1 - f) * (S.momento === 'giorno' ? 1 : 0.7)).toFixed(2));
        }
      }
      if (!c || sc.allarme) for (i = 0; i < P.fumo.length; i++) set(P.fumo[i], 'opacity', 0);
    }
  });

  /* =========================== dentro =========================== */
  var DW = 1500, DX0 = 20, DX1 = 1480, DT = -600, DB = -30, DF = 112;
  var LUC = [520, 600];   // il lucernario: da dove scende la luce
  K.definisci('magazzino', {
    W: DW, interno: true, limiti: [90, 1420],
    luci: {
      alba: { tinta: '#4A4660', forza: 0.78, fasci: 0.6, fascio: '#FFD6AA', fessure: 0.6 },
      giorno: { tinta: '#5A544C', forza: 0.7, fasci: 0.95, fascio: '#FFF4DE', fessure: 0.9 },
      sera: { tinta: '#4A3848', forza: 0.8, fasci: 0.45, fascio: '#FFAA70', fessure: 0.5 },
      notte: { tinta: '#10142A', forza: 0.94, fasci: 0.35, fascio: '#C9DAFF', fessure: 0.12 }
    },
    punti: {
      porta: { x: 40, y: -270, w: 250, h: 270, nome: 'La porta', sta: 170 },
      casse: { x: 380, y: -250, w: 410, h: 250, nome: 'Le casse di Grimani', sta: 560, dir: 1 },
      tavolo: { x: 812, y: -140, w: 170, h: 140, nome: 'Il tavolo', sta: 800, dir: 1 },
      attrezzi: { x: 1030, y: -300, w: 140, h: 160, nome: 'Gli attrezzi', sta: 1080 },
      cime: { x: 1050, y: -60, w: 110, h: 60, nome: 'Le cime', sta: 1040, dir: 1 },
      barili: { x: 1180, y: -210, w: 230, h: 210, nome: 'I barili', sta: 1170, dir: 1 }
    },
    entra: { porta: [170, 1] },

    costruisci: function (L, P) {
      var s = '', i, x, rnd = K.rng(57);
      /* muri di pietra, le capriate in alto, il pavimento di terra battuta */
      s += r(DX0, DT, DX1 - DX0, DB - DT, '#6E6458') + r(DX0, -90, DX1 - DX0, DB + 90, '#5E554A');
      for (i = 0; i < 40; i++) s += r((DX0 + rnd() * (DX1 - DX0 - 60)).toFixed(0), (DT + 150 + rnd() * 380).toFixed(0), (30 + rnd() * 40).toFixed(0), 1.6, '#62594C');
      for (x = DX0 + 100; x < DX1; x += 330) s += r(x, -400, 26, 30, '#3A2E24') + pg((x - 140) + ',-372 ' + (x + 166) + ',-372 ' + (x + 13) + ',-470', 'none', ' stroke="#3A2E24" stroke-width="12"');
      s += r(DX0, -384, DX1 - DX0, 14, '#3A2E24');
      s += r(DX0, DB, DX1 - DX0, DF - DB, '#4E4438') + r(DX0, DB, DX1 - DX0, 3, '#3E362C');
      for (i = 0; i < 60; i++) s += ell((DX0 + rnd() * (DX1 - DX0)).toFixed(0), (DB + 8 + rnd() * 100).toFixed(0), (6 + rnd() * 14).toFixed(0), (1.5 + rnd() * 2).toFixed(1), '#463D32');
      /* la porta, vista da dentro: le assi, le spranghe */
      s += r(40, DB - 248, 250, 248, '#4A3828') + r(48, DB - 240, 116, 240, '#3E2E20') + r(166, DB - 240, 116, 240, '#3E2E20');
      for (i = 0; i < 9; i++) s += r(48 + i * 26, DB - 240, 1.4, 240, '#33261A');
      s += r(48, DB - 190, 234, 8, '#2E2823') + r(48, DB - 70, 234, 8, '#2E2823') + r(150, DB - 130, 30, 6, '#57524C');
      /* le casse di «tessuti» col marchio, accatastate */
      s += cassa(380, DB, 96, 80, true) + cassa(388, DB - 80, 84, 70, false) + cassa(476, DB, 90, 74, true) + cassa(700, DB, 86, 76, true) + cassa(706, DB - 76, 74, 62, false) + cassa(396, DB - 150, 70, 58, true);
      /* la cassa schiodata: il coperchio appoggiato, la lana, i moschetti */
      s += r(576, DB - 64, 112, 64, '#8E6E4A') + r(576, DB - 64, 112, 3, '#A88660') + r(580, DB - 4, 104, 4, '#6E5236') +
        '<g transform="rotate(-14 578 ' + (DB - 4) + ')">' + r(548, DB - 70, 10, 74, '#A88660') + '</g>' +
        '<path d="M598 ' + (DB - 70) + 'L676 ' + (DB - 104) + 'M606 ' + (DB - 66) + 'L690 ' + (DB - 92) + 'M592 ' + (DB - 66) + 'L664 ' + (DB - 112) + '" stroke="#2E2823" stroke-width="3.2"/>' +
        pg((594) + ',' + (DB - 64) + ' ' + 614 + ',' + (DB - 64) + ' ' + 606 + ',' + (DB - 76), '#6B4B33') + pg((604) + ',' + (DB - 62) + ' ' + 626 + ',' + (DB - 62) + ' ' + 616 + ',' + (DB - 74), '#6B4B33');
      for (i = 0; i < 9; i++) s += ell((584 + i * 12).toFixed(0), (DB - 64 - (i % 3) * 3).toFixed(0), 9, 6, i % 2 ? '#E6DFCC' : '#D8D0BA');
      /* il tavolo con le carte */
      s += r(812, DB - 78, 160, 7, '#6B4B33') + r(818, DB - 71, 6, 71, '#4E3524') + r(960, DB - 71, 6, 71, '#4E3524') + r(830, DB - 82, 34, 4, '#E6DFCC') + r(872, DB - 81, 10, 3, '#E6DFCC') +
        r(922, DB - 88, 8, 10, '#2E2823') + '<path d="M926 ' + (DB - 88) + 'L934 ' + (DB - 104) + '" stroke="#E9E3D2" stroke-width="1.2"/>' + r(946, DB - 92, 6, 14, '#E6DFCC');
      s += '<g id="mag-bolla">' + r(884, DB - 81, 30, 3, '#EDE6D2') + ci(908, DB - 81, 2.6, '#8E3B2E') + '</g>';
      /* oltre il tavolo, al buio: gli attrezzi a muro, le cime arrotolate, i barili, la leva */
      s += r(1036, -290, 120, 4, '#3A2E24') + '<path d="M1050 -286V-250M1080 -286V-230M1110 -286V-246M1140 -286V-236" stroke="#57524C" stroke-width="2"/>' +
        pg('1040,-250 1062,-250 1062,-222 1040,-226', '#8C8270') + r(1076, -232, 8, 30, '#6B4B33') + r(1072, -236, 16, 6, '#57524C') + pg('1102,-248 1120,-248 1124,-190 1098,-190', '#7A7264') + '<path d="M1140 -236q10 20 0 34" stroke="#57524C" stroke-width="3" fill="none"/>';
      [[1080, DB - 6], [1124, DB - 8]].forEach(function (c) { s += ell(c[0], c[1], 26, 9, 'none', ' stroke="#8C7A5A" stroke-width="5"') + ell(c[0], c[1] - 4, 20, 7, 'none', ' stroke="#9A8866" stroke-width="4"'); });
      s += botte(1176, DB, 92, '#4E3A28') + botte(1262, DB, 100, '#5A4030') + botte(1352, DB, 90, '#4E3A28') + botte(1270, DB - 100, 80, '#4E3A28');
      s += '<g id="mag-leva"><path d="M1356 ' + (DB - 92) + 'L1404 ' + (DB - 98) + 'q6 0 6 -6" stroke="#57524C" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>';
      s += r(DX0 - 12, DT - 12, 12, 760, '#0C0F15') + r(DX1, DT - 12, 12, 760, '#0C0F15');
      L.fondo.innerHTML = s;
      /* la luce: il fascio dal lucernario sulle casse, le fessure della porta */
      var pts = LUC[0] + ',-470 ' + LUC[1] + ',-470 ' + (LUC[1] + 140) + ',' + DF + ' ' + (LUC[0] - 60) + ',' + DF;
      P.fascio = { buco: el('polygon', { points: pts, fill: '#000', opacity: 0 }, L.buchi), luce: el('polygon', { points: pts, fill: '#fff', opacity: 0 }, L.bagliori) };
      P.fessure = el('g', { opacity: 0 }, L.sopra);
      P.fessure.innerHTML = r(164, DB - 238, 2.4, 236, '#FFF2D8') + r(46, DB - 246, 238, 2, '#FFF2D8') + r(46, DB - 2, 238, 2, '#FFF2D8');
      P.fessBuco = el('rect', { x: 40, y: DB - 250, width: 252, height: 252, fill: '#000', opacity: 0 }, L.buchi);
    },

    aggiorna: function (S, L, P) {
      var lu = S.luce, p = S.partita || { cose: {} };
      set(P.fascio.buco, 'opacity', (lu.fasci * 0.55).toFixed(3)); set(P.fascio.luce, 'fill', lu.fascio); set(P.fascio.luce, 'opacity', (lu.fasci * 0.12).toFixed(3));
      set(P.fessure, 'opacity', (lu.fessure * 0.9).toFixed(2)); set(P.fessBuco, 'opacity', (lu.fessure * 0.12).toFixed(3));
      set(L.q('#mag-bolla'), 'display', (p.cose.bolla || 0) > 0 ? 'none' : 'inline');
      set(L.q('#mag-leva'), 'display', (p.cose.leva || 0) > 0 ? 'none' : 'inline');
    }
  });
})();
