/* I magazzini: fuori («magazzini») e dentro il sette («magazzino»).
 * Chiaroscuro olandese / Caravaggio: facciate intonacate in ombra di gronda, vicoli blu-neri,
 * portoni chiodati, e l'interno del sette tagliato dal fascio del lucernario sulle casse di Grimani. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;

  function cassa(x, y, w, h, scritta) { return K.cassa(x, y, w, h, { marchio: true, scritta: !!scritta }); }
  function botte(x, y, h, c) { return K.botte(x, y, h, c || '#5E4029'); }

  /* =========================== fuori =========================== */
  var CAP = [{ n: 5, x0: 110, x1: 420 }, { n: 6, x0: 500, x1: 860 }, { n: 7, x0: 940, x1: 1330 }, { n: 8, x0: 1410, x1: 1780 }];
  var GRONDA = -300, TETTO = -372, PIEDE = -24, SEDIA = 990;
  function capannone(c) {
    var w = c.x1 - c.x0, cx = (c.x0 + c.x1) / 2, s = '', y, i;
    /* facciata con gradiente d'ombra dalla gronda, intonaco, chiazza di mattoni e zoccolo umido */
    s += r(c.x0, GRONDA, w, PIEDE - GRONDA, 'url(#mag-facG)') +
      r(c.x0, GRONDA, w, PIEDE - GRONDA, 'url(#patIntonaco)', ' opacity=".94"') +
      r(c.x0 + 26, -182, 44, 28, 'url(#patMattoni)', ' opacity=".28"') +
      r(c.x1 - 74, -124, 38, 24, 'url(#patMattoni)', ' opacity=".25"') +
      r(c.x0, -68, w, 44, '#7E725E') + r(c.x0, -68, w, 44, 'url(#patPietra)', ' opacity=".4"') +
      r(c.x0, -70, w, 3, '#5E5444') +
      r(c.x0, GRONDA, w, 30, 'url(#mag-ombraGronda)');
    for (y = GRONDA + 34; y < -72; y += 34) s += r(c.x0, y, w, 1.4, '#8A7C64', ' opacity=".55"');
    /* bugnato angolare scolpito (luce a sinistra, ombra a destra) */
    for (i = 0; i < 7; i++) {
      y = GRONDA + i * 34;
      var bw = 20 + (i % 2) * 10;
      s += r(c.x0, y, bw, 32, '#9A8C72') + r(c.x0, y, 3, 32, '#C0B296', ' opacity=".55"') + r(c.x0, y + 30, bw, 2, '#584E3E', ' opacity=".45"') +
        r(c.x1 - bw, y, bw, 32, '#82745E') + r(c.x1 - bw, y + 30, bw, 2, '#4A4133', ' opacity=".55"');
    }
    /* tetto di coppi con cornicione e modiglioni sotto la gronda */
    s += pg((c.x0 - 12) + ',' + GRONDA + ' ' + (c.x1 + 12) + ',' + GRONDA + ' ' + (c.x1 - 18) + ',' + TETTO + ' ' + (c.x0 + 18) + ',' + TETTO, 'url(#mag-tettoG)') +
      pg((c.x0 - 12) + ',' + GRONDA + ' ' + (c.x1 + 12) + ',' + GRONDA + ' ' + (c.x1 - 18) + ',' + TETTO + ' ' + (c.x0 + 18) + ',' + TETTO, 'url(#patCoppi)', ' opacity=".85"') +
      pg((c.x0 + 18) + ',' + TETTO + ' ' + (c.x1 - 18) + ',' + TETTO + ' ' + (c.x1 - 24) + ',' + (TETTO + 6) + ' ' + (c.x0 + 24) + ',' + (TETTO + 6), '#9E684E', ' opacity=".55"') +
      r(c.x0 - 14, GRONDA - 3, w + 28, 10, '#4E3422') + r(c.x0 - 14, GRONDA - 3, w + 28, 2.5, '#7A563B', ' opacity=".6"') +
      r(c.x0 - 14, GRONDA + 7, w + 28, 4.5, '#0E0A06', ' opacity=".38"');
    for (var mx = c.x0 + 10; mx < c.x1 - 6; mx += 38) {
      s += r(mx, GRONDA + 7, 7, 7, '#3D281A') + r(mx + 1, GRONDA + 14, 5, 3, '#1C120B', ' opacity=".5"');
    }

    /* portone carraio incassato con imbotti scolpiti, ferrature, anelli e targa scura col numero */
    var pw = Math.min(240, w - 110), px = cx - pw / 2;
    s += r(px - 10, -264, pw + 20, 240, '#6E6252') +
      r(px - 6, -260, pw + 12, 236, '#3D352C') +
      r(px, -254, pw / 2 - 2, 230, '#4C3424') + r(cx + 2, -254, pw / 2 - 2, 230, '#442E1F') +
      r(px, -254, pw, 230, 'url(#patLegnoV)', ' opacity=".42"') +
      r(px, -254, pw, 8, '#140E09', ' opacity=".55"');
    for (i = 0; i < 9; i++) s += r(px + i * (pw / 9), -254, 1.5, 230, '#2E1F14');
    s += r(px, -214, pw, 7, '#2A2622') + r(px, -84, pw, 7, '#2A2622');
    for (i = 0; i < 8; i++) s += ci(px + 14 + i * (pw / 8), -210.5, 1.3, '#6A6258') + ci(px + 14 + i * (pw / 8), -80.5, 1.3, '#6A6258');
    s += ci(cx - 10, -124, 3.4, '#8A7648') + ci(cx + 10, -124, 3.4, '#8A7648') +
      /* targa scura incorniciata col numero */
      ell(cx, -280, 22, 14, '#241B14', ' stroke="#8E7548" stroke-width="1.2"') +
      '<text x="' + cx + '" y="-271" font-size="25" font-family="Georgia,serif" text-anchor="middle" fill="#EFE4C8" opacity=".92">' + c.n + '</text>';
    /* paranco / carrucola sopra il portone dei magazzini 6 e 7 */
    if (c.n === 6 || c.n === 7) {
      s += r(cx - 3, GRONDA - 10, 6, 12, '#3D281A') + r(cx - 1, GRONDA + 2, 2, 22, '#7D6D52') +
        ci(cx, GRONDA + 12, 6, '#302A24', ' stroke="#7D6D52" stroke-width="1.2"') + ci(cx, GRONDA + 12, 2, '#9A8866');
    }
    /* finestrelle laterali strombate con inferriate nitide */
    [c.x0 + 16, c.x1 - 52].forEach(function (fx) {
      s += r(fx - 3, -254, 42, 38, '#5E5446') + r(fx, -250, 36, 32, '#1C2028') +
        r(fx - 3, -255, 42, 3.5, '#7A6E5C') + r(fx - 3, -218, 42, 4.5, '#7A6E5C') +
        r(fx + 8, -250, 2.2, 32, '#47423C') + r(fx + 17, -250, 2.2, 32, '#47423C') + r(fx + 26, -250, 2.2, 32, '#47423C') +
        r(fx, -235, 36, 2, '#47423C');
    });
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
      L.astri.innerHTML = '<g id="mag-stelle"></g>' + K.luna(880, 126, 20, 'mag-luna');
      P.nuvole = K.nuvole(L, 'mag-nuvole', K.SU + 12, K.SU + 76, 5, 41);
      var st = L.q('#mag-stelle');
      for (i = 0; i < 42; i++) el('circle', { cx: (rnd() * K.VW).toFixed(0), cy: (K.SU + 6 + rnd() * 90).toFixed(0), r: (0.6 + rnd() * 0.9).toFixed(1), fill: '#F4F1E8' }, st);

      /* tetti del paese dietro i capannoni in doppia profondità */
      L.medio.innerHTML =
        pg('-100,-300 -100,-384 120,-384 120,-404 300,-404 300,-374 620,-374 620,-398 860,-398 860,-372 1180,-372 1180,-396 1440,-396 1440,-374 1660,-374 1660,-300', '#7E7260') +
        pg('-100,-300 -100,-376 80,-376 80,-394 260,-394 260,-368 430,-368 430,-398 470,-406 510,-398 510,-368 700,-368 700,-390 920,-390 920,-364 1140,-364 1140,-388 1340,-388 1340,-368 1640,-368 1640,-300', '#928470') +
        r(456, -402, 28, 86, '#847664') + pg('450,-402 490,-402 470,-412', '#754634') +
        r(190, -404, 8, 12, '#6A5E4E') + r(970, -396, 8, 12, '#6A5E4E');

      /* defs della scena */
      s += '<defs>' +
        '<linearGradient id="mag-facG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#8A7C64"/>' +
          '<stop offset=".35" stop-color="#B0A186"/>' +
          '<stop offset=".85" stop-color="#9E8F76"/>' +
          '<stop offset="1" stop-color="#7B6E59"/>' +
        '</linearGradient>' +
        '<linearGradient id="mag-tettoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#986149"/>' +
          '<stop offset=".55" stop-color="#7E4C38"/>' +
          '<stop offset="1" stop-color="#583324"/>' +
        '</linearGradient>' +
        '<linearGradient id="mag-selcG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#787061"/>' +
          '<stop offset=".45" stop-color="#5C5549"/>' +
          '<stop offset="1" stop-color="#38332C"/>' +
        '</linearGradient>' +
        '<linearGradient id="mag-ombraGronda" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0E0A06" stop-opacity=".58"/>' +
          '<stop offset="1" stop-color="#0E0A06" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="mag-vicoloG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#141822"/>' +
          '<stop offset=".7" stop-color="#22252D"/>' +
          '<stop offset="1" stop-color="#343332"/>' +
        '</linearGradient>' +
      '</defs>';

      /* selciato prospettico, pozzanghere umide e vicoli blu-neri */
      s += r(-40, PIEDE, 1840, 136, 'url(#mag-selcG)') +
        r(-40, PIEDE, 1840, 136, 'url(#patSelciato)', ' opacity=".55"') +
        r(-40, PIEDE, 1840, 4, '#2C2620', ' opacity=".85"');
      for (i = 0; i < 120; i++) {
        s += ell((rnd() * 1800 - 20).toFixed(0), (PIEDE + 6 + rnd() * 120).toFixed(0), (5 + rnd() * 8).toFixed(1), (2 + rnd() * 2).toFixed(1), rnd() > 0.5 ? '#8E8676' : '#6A6256', ' opacity=".55"');
      }
      s += ell(835, 36, 46, 9, '#2A333E', ' opacity=".45" filter="url(#fRiflesso)"') +
        ell(1205, 18, 34, 6.5, '#2A333E', ' opacity=".38" filter="url(#fRiflesso)"');
      [[420, 500], [860, 940], [1330, 1410]].forEach(function (v) {
        s += r(v[0], GRONDA, v[1] - v[0], PIEDE - GRONDA, 'url(#mag-vicoloG)') +
          pg(v[0] + ',' + PIEDE + ' ' + v[1] + ',' + PIEDE + ' ' + (v[1] - 18) + ',-60 ' + (v[0] + 18) + ',-60', '#2B2B2E') +
          r(v[0] + 12, GRONDA + 20, v[1] - v[0] - 24, 14, '#12151C', ' opacity=".65"');
      });

      /* l'arco sinistro verso la banchina: volta profonda a conci e scorcio di mare */
      s += r(-40, TETTO, 150, PIEDE - TETTO, 'url(#mag-facG)') + r(-40, TETTO, 150, PIEDE - TETTO, 'url(#patIntonaco)') +
        pg('2,' + PIEDE + ' 2,-204 22,-252 58,-268 94,-252 108,-204 108,' + PIEDE, '#6C604E') +
        pg('8,' + PIEDE + ' 8,-200 26,-246 58,-262 90,-246 102,-200 102,' + PIEDE, '#1E222C') +
        pg('18,' + PIEDE + ' 18,-192 32,-230 58,-242 84,-230 92,-192 92,' + PIEDE, '#6E86A0', ' opacity=".65" id="mag-oltre"') +
        pg('18,' + PIEDE + ' 92,' + PIEDE + ' 76,-54 34,-54', '#4B463D') +
        r(108, -222, 10, 3, '#2A2520');
      CAP.forEach(function (c) { s += capannone(c); });

      /* dettagli del sette: serratura scolpita, abbaino sul tetto, grondaia e corda */
      s += r(1122, -152, 24, 32, '#5E584C') + r(1124, -150, 20, 28, '#7A7262') +
        r(1126, -148, 16, 6, '#D4CDBE') + ci(1134, -130, 3.2, '#1A1613') + r(1133, -130, 2, 7, '#1A1613');
      s += pg('1078,-318 1152,-318 1146,-348 1084,-348', '#4E3422') + pg('1088,-322 1142,-322 1138,-342 1092,-342', '#2E3644');
      s += r(1314, GRONDA, 8, -GRONDA + PIEDE, '#5E5A51') + r(1314, GRONDA, 2.5, -GRONDA + PIEDE, '#888376') +
        r(1310, -220, 16, 4.5, '#46413C') + r(1310, -130, 16, 4.5, '#46413C') +
        pg('1312,' + PIEDE + ' 1326,' + PIEDE + ' 1334,' + (PIEDE + 8) + ' 1320,' + (PIEDE + 8), '#5E5A51');

      /* la sedia solida del guardiano */
      s += ell(SEDIA, -18, 28, 5, '#0D0805', ' opacity=".42"') +
        r(SEDIA - 20, -70, 42, 6, '#755338') + r(SEDIA - 20, -70, 42, 2, '#9A7656', ' opacity=".6"') +
        r(SEDIA - 18, -64, 5.5, 40, '#4E3422') + r(SEDIA + 14, -64, 5.5, 40, '#4E3422') +
        r(SEDIA - 14, -44, 30, 4, '#4E3422') + r(SEDIA + 16, -134, 6, 110, '#4E3422') +
        r(SEDIA + 14, -134, 10, 5.5, '#755338') + r(SEDIA + 17, -110, 3.5, 40, '#755338');

      /* casse e barilotto a destra del sette */
      s += ell(1278, -14, 48, 6, '#0D0805', ' opacity=".42"') +
        cassa(1238, -16, 82, 64, true) + cassa(1244, -80, 70, 56, false) +
        botte(1346, PIEDE, 42, '#583C28') +
        r(838, -242, 4, 14, '#24201C') + r(826, -232, 22, 3.5, '#24201C') +
        '<path d="M826 -232Q832 -240 838 -242" stroke="#24201C" stroke-width="2" fill="none"/>' +
        '<g transform="translate(838 -230)">' + K.lanternaSvg({ scala: 0.72 }) + '</g>';
      L.fondo.innerHTML = s;

      L.fondo.insertAdjacentHTML('beforeend',
        '<g id="mag-carro">' + ell(682, 2, 105, 8, '#0D0805', ' opacity=".42"') +
        botte(612, -60, 66, '#704E32') + botte(668, -60, 66, '#62442D') +
        r(586, -64, 200, 10, '#62442D') + r(586, -64, 200, 2.5, '#8A6444', ' opacity=".6"') +
        r(586, -54, 200, 4.5, '#3E2A1C') +
        '<path d="M604 -116Q640 -106 678 -116" stroke="#B4A076" stroke-width="2.2" fill="none"/>' +
        '<path d="M786 -60L860 -30" stroke="#583C28" stroke-width="5"/>' +
        ci(640, -30, 34, 'none', ' stroke="#3C291B" stroke-width="6"') +
        ci(640, -30, 34, 'none', ' stroke="#6E665C" stroke-width="1.5" opacity=".7"') +
        ci(640, -30, 6, '#3C291B') +
        '<path d="M640 -64V4M606 -30H674M616 -54L664 -6M664 -54L616 -6" stroke="#422C1D" stroke-width="3"/></g>'
      );

      L.sopra.insertAdjacentHTML('beforeend', '<g id="mag-vetri">' + r(1092, -340, 46, 16, '#FFE2A0', ' opacity=".0"') + '</g>');
      P.lampione = K.lume(L, 838, -216, { raggio: 270, giu: 92 });
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="838" cy="-140" rx="170" ry="135" fill="url(#gSpillCaldo)" opacity=".22"/>' +
        '<ellipse cx="838" cy="18" rx="150" ry="38" fill="url(#gSpillCaldo)" opacity=".16"/>'
      );
      P.giro = K.lume(L, 1370, -90, { raggio: 135, giu: 30, senzaFiamma: true });
      P.gGiro = el('g', {}, L.sopra); P.gGiro.innerHTML = K.lanternaSvg({ scala: 0.65 });
      P.fumo = [];
      var gf = el('g', {}, L.davanti);
      for (i = 0; i < 4; i++) P.fumo.push(el('circle', { r: 4, fill: 'url(#gFumo)', opacity: 0 }, gf));
      P.luceGuardiano = K.lume(L, 0, 0, { raggio: 240, giu: 30, senzaFiamma: true });

      /* quinte laterali sottili per profondità teatrale senza coprire gli accessi */
      L.vicino.innerHTML = pg('-80,140 -80,-480 26,-480 12,-240 24,140', '#0A0D13') +
        pg('1840,140 1840,-480 1738,-480 1752,-240 1740,140', '#0A0D13');

      var g = P.attori.guardiano = new K.Attore('mag-guardiano', Costumi.guardiano);
      g.entra(P, SEDIA - 24, -1); g.y = -8;
      g.gOggetto.innerHTML = '<g id="mag-pipa">' + r(-1, -2, 9, 2.4, '#3E2C20') + r(7, -6, 4, 6, '#3E2C20') + '</g><g id="mag-lanterna" display="none">' + K.lanternaSvg({ scala: 0.72 }) + '</g>';
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, notte = S.momento === 'notte', sc = P.scena || {}, i, g = P.attori.guardiano;
      set(L.q('#mag-stelle'), 'opacity', lu.stelle.toFixed(2)); set(L.q('#mag-luna'), 'opacity', lu.luna.toFixed(2));
      set(L.q('#mag-oltre'), 'fill', lu.acqua || '#6E86A0');
      K.lumeAcceso(P.lampione, lu.lampade, t);
      set(L.q('#mag-carro'), 'display', notte ? 'none' : 'inline');
      var gx = 1370 + 16 * Math.sin(t * 0.35), gy = -96 + 2 * Math.sin(t * 3.1), giro = notte && !sc.allarme;
      P.giro.buco.setAttribute('cx', gx.toFixed(1)); P.giro.buco.setAttribute('cy', (gy + 30).toFixed(1));
      if (P.giro.calore) { P.giro.calore.setAttribute('cx', gx.toFixed(1)); P.giro.calore.setAttribute('cy', gy.toFixed(1)); }
      P.giro.alone.setAttribute('cx', gx.toFixed(1)); P.giro.alone.setAttribute('cy', gy.toFixed(1));
      if (P.giro.nucleo) { P.giro.nucleo.setAttribute('cx', gx.toFixed(1)); P.giro.nucleo.setAttribute('cy', gy.toFixed(1)); }
      K.lumeAcceso(P.giro, giro ? 0.8 * (0.6 + 0.4 * Math.sin(t * 0.21)) : 0, t);
      P.gGiro.setAttribute('transform', 'translate(' + gx.toFixed(1) + ' ' + gy.toFixed(1) + ') scale(.7)'); set(P.gGiro, 'display', giro ? 'inline' : 'none');

      var c = !notte || sc.allarme;
      set(g.g, 'display', c ? 'inline' : 'none'); set(g.ombra, 'display', c ? 'inline' : 'none');
      K.lumeSpegni(P.luceGuardiano);
      if (sc.allarme) {
        g.x = sc.allarmeX || g.x; g.dir = -1;
        var p = SRPose.fermo(t, { fase: 0.2 }), ap = SRPose.conLanterna(p, 1, t);
        g.posa(p); g.metti();
        set(L.q('#mag-pipa'), 'display', 'none'); var ln = L.q('#mag-lanterna'); set(ln, 'display', 'inline');
        ln.setAttribute('transform', 'translate(' + ap[0].toFixed(1) + ' ' + (-ap[1]).toFixed(1) + ')');
        var q = g.punto([ap[0], ap[1] - 15]);
        P.luceGuardiano.buco.setAttribute('cx', q[0].toFixed(1)); P.luceGuardiano.buco.setAttribute('cy', (q[1] + 30).toFixed(1));
        if (P.luceGuardiano.calore) { P.luceGuardiano.calore.setAttribute('cx', q[0].toFixed(1)); P.luceGuardiano.calore.setAttribute('cy', q[1].toFixed(1)); }
        P.luceGuardiano.alone.setAttribute('cx', q[0].toFixed(1)); P.luceGuardiano.alone.setAttribute('cy', q[1].toFixed(1));
        if (P.luceGuardiano.nucleo) { P.luceGuardiano.nucleo.setAttribute('cx', q[0].toFixed(1)); P.luceGuardiano.nucleo.setAttribute('cy', q[1].toFixed(1)); }
        K.lumeAcceso(P.luceGuardiano, 1, t);
      } else if (c) {
        g.x = SEDIA - 24; g.dir = -1;
        var pp = SRPose.pipa(t, { fase: 0.3 });
        g.posa(pp); g.metti();
        set(L.q('#mag-pipa'), 'display', 'inline'); set(L.q('#mag-lanterna'), 'display', 'none');
        L.q('#mag-pipa').setAttribute('transform', 'translate(' + pp.pipa[0].toFixed(1) + ' ' + (-pp.pipa[1]).toFixed(1) + ')');
        var o = g.punto([pp.pipa[0] + 10, pp.pipa[1] + 4]);
        for (i = 0; i < P.fumo.length; i++) {
          var f = ((t * 0.35 + i / P.fumo.length) % 1);
          set(P.fumo[i], 'cx', (o[0] + 6 * Math.sin(f * 5 + i) - 8 * f).toFixed(1)); set(P.fumo[i], 'cy', (o[1] - 70 * f).toFixed(1));
          set(P.fumo[i], 'r', (3 + 9 * f).toFixed(1)); set(P.fumo[i], 'opacity', (0.48 * (1 - f) * (S.momento === 'giorno' ? 1 : 0.7)).toFixed(2));
        }
      }
      if (!c || sc.allarme) for (i = 0; i < P.fumo.length; i++) set(P.fumo[i], 'opacity', 0);
    }
  });

  /* =========================== dentro =========================== */
  var DW = 1500, DX0 = 20, DX1 = 1480, DT = -408, DB = -30, DF = 112;
  var LUC = [520, 600];
  K.definisci('magazzino', {
    W: DW, interno: true, scatola: [DX0, DT, DX1 - DX0, DF - DT], limiti: [90, 1420],
    luci: {
      alba: { tinta: '#3E3A54', forza: 0.80, fasci: 0.72, fascioGrad: 'gFascioCaldo', fessure: 0.68 },
      giorno: { tinta: '#4C463E', forza: 0.72, fasci: 0.96, fascioGrad: 'gFascioGiorno', fessure: 0.92 },
      sera: { tinta: '#3E2D3C', forza: 0.82, fasci: 0.54, fascioGrad: 'gFascioSera', fessure: 0.55 },
      notte: { tinta: '#0C1024', forza: 0.94, fasci: 0.40, fascioGrad: 'gFascioNotte', fessure: 0.16 }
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
      s += '<defs>' +
        '<linearGradient id="magd-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#3A342C"/>' +
          '<stop offset=".32" stop-color="#645A4E"/>' +
          '<stop offset="1" stop-color="#494137"/>' +
        '</linearGradient>' +
        '<linearGradient id="magd-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#443B31"/>' +
          '<stop offset=".5" stop-color="#2E2720"/>' +
          '<stop offset="1" stop-color="#1B1612"/>' +
        '</linearGradient>' +
        '<linearGradient id="magd-ombraAlto" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0B0805" stop-opacity=".75"/>' +
          '<stop offset="1" stop-color="#0B0805" stop-opacity="0"/>' +
        '</linearGradient>' +
      '</defs>';

      /* muri umidi in pietra grezza, zoccolo basso e macchie d'umidità */
      s += r(DX0, DT, DX1 - DX0, DB - DT, 'url(#magd-muroG)') +
        r(DX0, DT, DX1 - DX0, DB - DT, 'url(#patPietra)', ' opacity=".48"') +
        r(DX0, -96, DX1 - DX0, DB + 96, '#484138', ' opacity=".75"') +
        ell(420, -82, 48, 22, '#2B251F', ' opacity=".3"') + ell(1240, -140, 62, 26, '#2B251F', ' opacity=".3"');
      for (i = 0; i < 40; i++) s += r((DX0 + rnd() * (DX1 - DX0 - 60)).toFixed(0), (DT + 90 + rnd() * 260).toFixed(0), (30 + rnd() * 40).toFixed(0), 1.6, '#564E43', ' opacity=".6"');
      s += r(DX0, DT, DX1 - DX0, 82, 'url(#magd-ombraAlto)');

      /* capriate lignee con monaco verticale, saette, staffe in ferro, carrucola e ragnatele */
      for (x = DX0 + 100; x < DX1; x += 330) {
        s += r(x, -342, 26, 26, '#2D2219') +
          pg((x - 140) + ',-320 ' + (x + 166) + ',-320 ' + (x + 13) + ',-398', 'none', ' stroke="#34281E" stroke-width="12"') +
          r(x + 9, -396, 8, 76, '#2A2018') +
          '<path d="M' + (x + 13) + ' -348L' + (x - 42) + ' -322M' + (x + 13) + ' -348L' + (x + 68) + ' -322" stroke="#2D2219" stroke-width="6"/>' +
          r(x + 6, -326, 14, 8, '#1E1B18');
      }
      /* ragnatele negli angoli e carrucola su una capriata */
      s += '<path d="M22 -404Q48 -384 68 -404M22 -384Q52 -374 62 -404M1476 -404Q1448 -384 1428 -404" stroke="#B4AC9A" stroke-width=".7" fill="none" opacity=".28"/>' +
        r(768, -320, 2.5, 42, '#6E5F47') + ci(769, -276, 7, '#2A241E', ' stroke="#6E5F47" stroke-width="1.3"') +
        r(DX0, -330, DX1 - DX0, 14, '#2E231A') + r(DX0, -330, DX1 - DX0, 2.5, '#52402E', ' opacity=".5"');

      /* pavimento di terra battuta e assi con ombre portate */
      s += r(DX0, DB, DX1 - DX0, DF - DB, 'url(#magd-pavG)') +
        r(DX0, DB, DX1 - DX0, 4, '#221D18');
      for (i = 0; i < 60; i++) s += ell((DX0 + rnd() * (DX1 - DX0)).toFixed(0), (DB + 8 + rnd() * 100).toFixed(0), (6 + rnd() * 14).toFixed(0), (1.5 + rnd() * 2).toFixed(1), '#3A3229', ' opacity=".65"');

      /* portone massiccio visto da dentro con sbarra di chiusura */
      s += r(38, DB - 252, 254, 252, '#35271C') +
        r(48, DB - 240, 116, 240, '#3D2D20') + r(166, DB - 240, 116, 240, '#37281C') +
        r(48, DB - 240, 234, 240, 'url(#patLegnoV)', ' opacity=".42"') +
        r(48, DB - 190, 234, 8.5, '#221D19') + r(48, DB - 70, 234, 8.5, '#221D19') +
        r(96, DB - 134, 138, 10, '#5A3E28') + r(92, DB - 136, 12, 14, '#2A2521') + r(226, DB - 136, 12, 14, '#2A2521') +
        r(150, DB - 130, 30, 6, '#57524C');

      /* casse di Grimani accatastate + cassa schiodata coi moschetti */
      s += ell(568, DB + 4, 200, 10, '#0C0805', ' opacity=".48"') +
        cassa(380, DB, 96, 80, true) + cassa(388, DB - 80, 84, 70, false) +
        cassa(476, DB, 90, 74, true) + cassa(700, DB, 86, 76, true) + cassa(706, DB - 76, 74, 62, false) + cassa(396, DB - 150, 70, 58, true);
      s += r(576, DB - 64, 112, 64, '#7E5E3E') + r(576, DB - 64, 112, 4, '#A4825B') + r(580, DB - 4, 104, 4, '#5E442B') +
        '<g transform="rotate(-14 578 ' + (DB - 4) + ')">' + r(548, DB - 70, 10, 74, '#9A7853') + '</g>' +
        '<path d="M598 ' + (DB - 70) + 'L676 ' + (DB - 104) + 'M606 ' + (DB - 66) + 'L690 ' + (DB - 92) + 'M592 ' + (DB - 66) + 'L664 ' + (DB - 112) + '" stroke="#2E2A26" stroke-width="3.4"/>' +
        '<path d="M620 ' + (DB - 78) + 'L676 ' + (DB - 104) + 'M628 ' + (DB - 72) + 'L690 ' + (DB - 92) + 'M612 ' + (DB - 76) + 'L664 ' + (DB - 112) + '" stroke="#9CA6B2" stroke-width="1.5"/>' +
        pg('594,' + (DB - 64) + ' 614,' + (DB - 64) + ' 606,' + (DB - 76), '#66462E') + pg('604,' + (DB - 62) + ' 626,' + (DB - 62) + ' 616,' + (DB - 74), '#5A3C26');
      for (i = 0; i < 11; i++) s += ell((580 + i * 10).toFixed(0), (DB - 64 - (i % 3) * 3.2).toFixed(0), 9.5, 6.2, i % 2 ? '#E8E0C8' : '#D5CAAE');

      /* tavolo dell'ufficiale/contrabbandiere con bolla sigillata e candela spenta */
      s += ell(892, DB + 2, 86, 6, '#0C0805', ' opacity=".42"') +
        r(812, DB - 78, 160, 8, '#66462E') + r(812, DB - 78, 160, 2.5, '#8F6A4A', ' opacity=".65"') +
        r(818, DB - 70, 6.5, 70, '#462E1E') + r(960, DB - 70, 6.5, 70, '#462E1E') +
        r(824, DB - 34, 136, 4, '#3A2618') +
        r(830, DB - 82, 34, 4, '#E6DFCC') + r(872, DB - 81, 10, 3, '#E6DFCC') +
        r(922, DB - 88, 8, 10, '#2A241F') + '<path d="M926 ' + (DB - 88) + 'L934 ' + (DB - 104) + '" stroke="#E9E3D2" stroke-width="1.3"/>' +
        r(945, DB - 93, 6, 15, '#EAE2CE') + r(942, DB - 80, 12, 2.5, '#B5944E') +
        '<g id="mag-bolla">' + r(884, DB - 81, 30, 3.2, '#EDE6D2') + ci(908, DB - 81, 3, '#9A2E22') + '</g>';

      /* rastrelliera attrezzi, rotoli di cime, piramide di barili e leva */
      s += r(1036, -290, 120, 5, '#34281E') +
        '<path d="M1050 -286V-250M1080 -286V-230M1110 -286V-246M1140 -286V-236" stroke="#57524C" stroke-width="2.2"/>' +
        pg('1040,-250 1062,-250 1062,-222 1040,-226', '#8C8270') +
        r(1076, -232, 8, 30, '#6B4B33') + r(1072, -236, 16, 6, '#57524C') +
        pg('1102,-248 1120,-248 1124,-190 1098,-190', '#7A7264') +
        '<path d="M1140 -236q10 20 0 34" stroke="#57524C" stroke-width="3" fill="none"/>';
      [[1080, DB - 6], [1124, DB - 8]].forEach(function (c) { s += ell(c[0], c[1], 26, 9, 'none', ' stroke="#8C7A5A" stroke-width="5"') + ell(c[0], c[1] - 4, 20, 7, 'none', ' stroke="#9A8866" stroke-width="4"'); });
      s += ell(1300, DB + 4, 126, 8, '#0C0805', ' opacity=".45"') +
        botte(1176, DB, 92, '#4A3625') + botte(1262, DB, 100, '#563D2B') + botte(1352, DB, 90, '#4A3625') + botte(1270, DB - 100, 80, '#4A3625') +
        '<g id="mag-leva"><path d="M1356 ' + (DB - 92) + 'L1404 ' + (DB - 98) + 'q6 0 6 -6" stroke="#6E7580" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M1358 ' + (DB - 92.6) + 'L1402 ' + (DB - 98.4) + '" stroke="#D0D8E0" stroke-width="1.1" fill="none"/></g>';
      s += K.aoStanza(DX0, DT, DB, DX1 - DX0, DF - DB, 'magd');
      L.fondo.innerHTML = s;

      /* fascio del lucernario sulle casse di Grimani con #fBloom, macchia a terra e 34 granelli */
      P.fascio = K.fascio(L, LUC[0], -404, LUC[1] - LUC[0], LUC[0] - 60, LUC[1] + 140, DF);
      set(P.fascio.luce, 'filter', 'url(#fBloom)');
      L.bagliori.insertAdjacentHTML('beforeend',
        '<ellipse id="magd-macchia" cx="610" cy="24" rx="125" ry="38" fill="#FFF0D2" filter="url(#fRiflesso)" opacity="0"/>' +
        '<polygon id="magd-fessTerra" points="46,-30 284,-30 330,18 90,18" fill="#FFF0D2" filter="url(#fRiflesso)" opacity="0"/>'
      );
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(11);
      for (i = 0; i < 34; i++) P.polvere.push({ n: el('circle', { r: (0.65 + rp() * 0.8).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.011 + rp() * 0.016, f: rp() * 6.28 });

      P.fessure = el('g', { opacity: 0, filter: 'url(#fBloom)' }, L.sopra);
      P.fessure.innerHTML = r(164, DB - 238, 2.8, 236, '#FFF2D8') + r(46, DB - 246, 238, 2.4, '#FFF2D8') + r(46, DB - 2, 238, 2.4, '#FFF2D8');
      P.fessBuco = el('rect', { x: 40, y: DB - 250, width: 252, height: 252, fill: '#000', opacity: 0 }, L.buchi);
    },

    aggiorna: function (S, L, P) {
      var lu = S.luce, p = S.memoria || { items: {} }, t = S.t;
      K.fasciaColore(P.fascio, lu.fascioGrad || 'gFascioCaldo', lu.fasci);
      var mac = L.q('#magd-macchia');
      if (mac) set(mac, 'opacity', (lu.fasci * 0.24).toFixed(2));
      var ft = L.q('#magd-fessTerra');
      if (ft) set(ft, 'opacity', (lu.fessure * 0.18).toFixed(2));
      set(P.fessure, 'opacity', (lu.fessure * 0.92).toFixed(2)); set(P.fessBuco, 'opacity', (lu.fessure * 0.16).toFixed(3));
      for (var i = 0; i < P.polvere.length; i++) {
        var m = P.polvere[i], v = (m.v + t * m.vel) % 1, u = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.04, 0.96), y = lerp(-404, DF, v);
        var xL = lerp(LUC[0], LUC[0] - 60, v), xR = lerp(LUC[1], LUC[1] + 140, v);
        m.n.setAttribute('cx', lerp(xL, xR, u).toFixed(1)); m.n.setAttribute('cy', y.toFixed(1));
        m.n.setAttribute('opacity', (lu.fasci * (0.12 + 0.42 * Math.pow(Math.sin(t * 0.9 + m.f), 2) * Math.sin(Math.PI * v))).toFixed(2));
      }
      set(L.q('#mag-bolla'), 'display', (p.items.bolla || 0) > 0 ? 'none' : 'inline');
      set(L.q('#mag-leva'), 'display', (p.items.leva || 0) > 0 ? 'none' : 'inline');
    }
  });
})();
