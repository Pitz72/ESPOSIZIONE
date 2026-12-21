/* La Santa Rita: il ponte («ponte») e la stiva («stiva»).
 * Chiaroscuro marinaro seicentesco: ponte lucido di salmastro sotto il faro e le sartie,
 * e stiva claustrofobica alla Rembrandt scolpita dalla lanterna sospesa e dalla lama di luce del boccaporto. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;
  function mostra(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
  function cassa(x, y, w, h) { return K.cassa(x, y, w, h, { colore: '#755638', marchio: true, scritta: true }); }
  function lanternaDisegno() { return K.lanternaSvg({ scala: 0.95 }); }

  /* =========================== il ponte =========================== */
  var PW = 1780, POPPA = 1640, MURATA = -134, ALBERI = [560, 1240];
  K.definisci('ponte', {
    W: PW, limiti: [130, 1600], parLontano: 0.1, parMedio: 0.4,
    punti: {
      murata: { x: 640, y: -150, w: 560, h: 126, nome: 'Il parapetto', sta: 1100, dir: 1 },
      passerella: { x: 30, y: -150, w: 130, h: 260, nome: 'La passerella', sta: 150 },
      boccaporto: { x: 300, y: -80, w: 140, h: 80, nome: 'Il boccaporto', sta: 370 },
      albero: { x: 536, y: -412, w: 60, h: 390, nome: 'L\'albero maestro', sta: 520 },
      argano: { x: 850, y: -100, w: 70, h: 100, nome: 'L\'argano', sta: 830 },
      nostromo: { x: 960, y: -190, w: 70, h: 190, nome: 'Il nostromo', sta: 920, dir: 1 },
      serra: { x: 1470, y: -190, w: 70, h: 190, nome: 'Il capitano Serra', sta: 1420, dir: 1 },
      lancia: { x: 1630, y: -300, w: 150, h: 240, nome: 'La lancia', sta: 1590, dir: 1 }
    },
    entra: { passerella: [170, 1], boccaporto: [372, 1], poppa: [1410, 1] },
    posizioneDi: function (id) { return id === 'matteo' ? 340 : null; },

    costruisci: function (L, P) {
      var s, i, x, rnd = K.rng(73);
      L.astri.innerHTML = '<g id="pon-stelle"></g>' + K.luna(300, 120, 20, 'pon-luna');
      P.nuvole = K.nuvole(L, 'pon-nuvole', K.SU + 14, K.SU + 84, 6, 77);
      var st = L.q('#pon-stelle');
      for (i = 0; i < 50; i++) el('circle', { cx: (rnd() * K.VW).toFixed(0), cy: (K.SU + 6 + rnd() * 130).toFixed(0), r: (0.6 + rnd() * 0.9).toFixed(1), fill: '#F4F1E8' }, st);

      /* mare lontano con profondità a gradiente, increspature, promontorio bicolore e colonna riflesso faro */
      var sl = '<defs><linearGradient id="pon-mareOmbra" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#FFF0D6" stop-opacity=".14"/><stop offset=".35" stop-color="#0E1A26" stop-opacity="0"/><stop offset="1" stop-color="#070C12" stop-opacity=".46"/></linearGradient></defs>' +
        r(-300, -240, 2600, 300, '#6F9CC0', ' id="pon-mare"') +
        r(-300, -240, 2600, 300, 'url(#pon-mareOmbra)') +
        r(-300, -240, 2600, 4.5, '#C4DCF0', ' opacity=".65"') +
        '<g id="pon-faro-rifl" filter="url(#fRiflesso)" opacity="0">' +
          ell(86, -224, 18, 3.2, '#FFE6A8', ' opacity=".7"') + ell(86, -206, 26, 4.2, '#FFE6A8', ' opacity=".5"') +
          ell(86, -182, 34, 5, '#FFD98E', ' opacity=".34"') + ell(86, -152, 42, 6, '#FFD98E', ' opacity=".22"') +
        '</g>';
      for (i = 0; i < 16; i++) sl += r((-200 + rnd() * 2200).toFixed(0), (-230 + rnd() * 120).toFixed(0), (26 + rnd() * 52).toFixed(0), 1.6, '#C8DFEE', ' opacity=".2"');
      sl += pg('-300,-240 -180,-266 -60,-282 60,-294 180,-282 310,-260 420,-240', '#637487', ' opacity=".65"') +
        pg('-300,-240 -200,-262 -60,-276 40,-292 160,-286 260,-266 380,-240', '#75879B') +
        r(78, -332, 16, 46, '#C8C2B0') + r(78, -332, 6, 46, '#EAE3D0') +
        r(78, -314, 16, 7, '#6B3028', ' opacity=".75"') +
        r(75, -340, 22, 8.5, '#2E2A26') + r(81, -348, 10, 8, '#FFF0CA') +
        pg('78,-348 94,-348 86,-356', '#3A4644');
      L.lontano.innerHTML = sl;
      P.faro = K.lume(L, 0, 0, { raggio: 76, giu: 0, grad: 'gFreddo', senzaFiamma: true, lontano: true });

      /* nave lontana all'ancora dettagliata con fanale di poppa */
      L.medio.innerHTML =
        pg('960,-252 1280,-252 1254,-226 986,-226', '#465363') +
        pg('952,-268 1018,-268 1004,-252 962,-252', '#3F4B5A') +
        '<path d="M1274 -248L1324 -264" stroke="#465363" stroke-width="2.6"/>' +
        r(1058, -464, 4.5, 212, '#465363') + r(1172, -424, 4, 172, '#465363') +
        r(1012, -392, 96, 3.8, '#465363') + r(1024, -432, 72, 3, '#465363') +
        r(1130, -366, 84, 3.5, '#465363') +
        r(1050, -352, 20, 4, '#3B4654') +
        '<path d="M1060 -454L996 -252M1060 -454L1118 -252M1174 -418L1120 -252M1174 -418L1232 -252M1274 -248L1174 -418" stroke="#465363" stroke-width="1" opacity=".78"/>' +
        ci(964, -274, 2.2, '#FFBC5E', ' id="pon-nave-lume" opacity="0"');

      /* defs della nave + murata, alberi, sartie, vele serrate e tavolato */
      s = '<defs>' +
        '<linearGradient id="pon-legnoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#66452C"/><stop offset=".5" stop-color="#4F3522"/><stop offset="1" stop-color="#301F13"/>' +
        '</linearGradient>' +
        '<linearGradient id="pon-ponteG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#8A7659"/><stop offset=".5" stop-color="#6E5B43"/><stop offset="1" stop-color="#443728"/>' +
        '</linearGradient>' +
        '<linearGradient id="pon-tendaG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#D2C2A0"/><stop offset="1" stop-color="#A69472"/>' +
        '</linearGradient>' +
      '</defs>';

      /* murata in quercia con ordinate interne, cavigliere e ombrinali */
      s += r(160, MURATA, POPPA - 160, -MURATA - 24, 'url(#pon-legnoG)') +
        r(160, MURATA, POPPA - 160, -MURATA - 24, 'url(#patLegnoH)', ' opacity=".42"') +
        r(150, MURATA - 9, POPPA - 150, 10, '#78563B') + r(150, MURATA - 9, POPPA - 150, 2.8, '#A47F5B');
      for (x = 200; x < POPPA; x += 150) {
        s += r(x - 10, MURATA + 2, 10, -MURATA - 26, '#3B2618', ' opacity=".5"') +
          r(x, -37, 17, 9, '#241911');
      }
      /* un pezzo navale discreto su affusto vicino a x=780 */
      s += r(756, -46, 36, 16, '#462E1E') + ci(764, -30, 5.5, '#2A221C') + ci(784, -30, 5.5, '#2A221C') +
        r(744, -56, 56, 11, '#2D3035', ' rx="4"') + r(748, -54, 48, 3, '#68707A', ' opacity=".55"');

      /* alberi maestro e mezzana con chiaroscuro cilindrico, fascette di ferro, gabbie e vele serrate */
      ALBERI.forEach(function (m, k) {
        var w = k ? 26 : 34;
        [-1, 1].forEach(function (lato) {
          for (i = 0; i < 3; i++) s += '<path d="M' + (m + lato * (70 + i * 34)) + ' ' + (MURATA - 6) + 'L' + (m + lato * 8) + ' -440" stroke="#362A1F" stroke-width="1.6"/>';
          for (i = 0; i < 9; i++) {
            var y = MURATA - 24 - i * 30, f = (y - MURATA + 6) / (-440 - MURATA + 6);
            s += '<path d="M' + (m + lato * (70 * (1 - f) + 8 * f)).toFixed(1) + ' ' + y + 'H' + (m + lato * (138 * (1 - f) + 8 * f)).toFixed(1) + '" stroke="#362A1F" stroke-width=".9"/>';
          }
        });
        s += r(m - w / 2, -460, w, 436, '#5C3E27') +
          r(m - w / 2, -460, w * 0.34, 436, '#845E40') +
          r(m + w * 0.22, -460, w * 0.28, 436, '#382518', ' opacity=".6"') +
          r(m - w / 2 - 4, MURATA - 30, w + 8, 11, '#3D291B');
        for (var fy = -340; fy <= -80; fy += 85) s += r(m - w / 2 - 1, fy, w + 2, 4, '#24201C');
        var mezzo = 250 - k * 50;
        /* gabbia/coffetta + pennone e vela pieghettata */
        s += pg((m - w - 12) + ',-424 ' + (m + w + 12) + ',-424 ' + (m + w + 4) + ',-412 ' + (m - w - 4) + ',-412', '#3D291B') +
          r(m - mezzo, -394, 2 * mezzo, 7.5, '#462E1E') +
          '<rect x="' + (m - mezzo + 14) + '" y="-388" width="' + (2 * mezzo - 28) + '" height="14" rx="6" fill="#D4CAAE"/>' +
          r(m - mezzo + 14, -378, 2 * mezzo - 28, 3.5, '#A6987E');
        for (x = m - mezzo + 34; x < m + mezzo - 20; x += 44) s += r(x, -390, 2.4, 18, '#7A6848');
      });

      /* ponte di tavole prospettico e acqua di poppa */
      s += r(0, -24, POPPA, 136, 'url(#pon-ponteG)') +
        r(0, -24, POPPA, 136, 'url(#patLegnoH)', ' opacity=".42"') +
        r(0, -24, POPPA, 4, '#2E2218');
      for (i = 0; i < 6; i++) s += r(0, -14 + i * i * 4 + i * 10, POPPA, 1.5, '#3E3124', ' opacity=".7"');
      s += r(POPPA, -24, PW - POPPA + 40, 136, '#3E566A', ' id="pon-acqua"');

      /* boccaporto e scala */
      s += ell(370, -2, 76, 8, '#0C0805', ' opacity=".42"') +
        r(330, -74, 4.5, 40, '#583B26') + r(380, -74, 4.5, 40, '#583B26') +
        r(330, -60, 54, 3.5, '#583B26') + r(330, -46, 54, 3.5, '#583B26') +
        r(300, -40, 140, 40, '#4E3422') + r(300, -40, 140, 4.5, '#7E5C40') + r(306, -46, 128, 6, '#140E09');

      /* barili legati, rotoli di cime e argano tornito */
      s += ell(622, -20, 42, 6, '#0C0805', ' opacity=".4"') +
        K.botte(600, -24, 54) + K.botte(646, -24, 48, '#5E4029') + '<path d="M596 -58H690" stroke="#C9B892" stroke-width="2.2"/>' +
        ell(740, -26, 30, 9, 'none', ' stroke="#B9A57C" stroke-width="5"') + ell(740, -30, 22, 7, 'none', ' stroke="#C9B58C" stroke-width="4"') +
        ell(882, -20, 32, 6, '#0C0805', ' opacity=".4"') +
        r(862, -92, 40, 68, '#5E4029') + r(862, -92, 12, 68, '#7A5638') +
        r(858, -96, 48, 8, '#755338') + r(858, -32, 48, 8, '#755338') +
        r(860, -76, 44, 3.5, '#26221E') + '<path d="M844 -70H920" stroke="#462E1E" stroke-width="5"/>';

      /* poppa: scaletta, tenda a righe consunte, tavolo carteggio con mappa & lanterna, timone e lancia */
      for (i = 0; i < 4; i++) s += r(1300 + i * 16, -24 - (i + 1) * 22, 70 - i * 16, 22, '#6E4E35') + r(1300 + i * 16, -24 - (i + 1) * 22, 70 - i * 16, 2.5, '#926E4E');
      s += r(1366, -260, 5.5, 236, '#462E1E') + r(1612, -244, 5.5, 220, '#462E1E') +
        pg('1350,-262 1630,-246 1630,-226 1350,-242', 'url(#pon-tendaG)') +
        pg('1350,-242 1630,-226 1630,-215 1350,-231', '#8E7D60') +
        '<path d="M1370 -241V-232M1410 -239V-230M1450 -237V-228M1490 -235V-226M1530 -233V-224M1570 -231V-222M1610 -229V-220" stroke="#6B5E48" stroke-width="1.2" opacity=".5"/>';
      s += r(1520, -82, 70, 6.5, '#66462E') + r(1526, -75.5, 5, 51.5, '#462E1E') + r(1580, -75.5, 5, 51.5, '#462E1E') +
        r(1528, -86, 40, 4, '#EDE6D2') + '<path d="M1536 -84L1562 -84" stroke="#8C4838" stroke-width=".9"/>' +
        ci(1552, -88, 3, '#C9A45A') + r(1572, -98, 10, 12, '#3E3A36') +
        /* ruota del timone davanti allo specchio di poppa */
        ci(1618, -96, 18, 'none', ' stroke="#583B26" stroke-width="3.4"') +
        ci(1618, -96, 4, '#B5944E') +
        '<path d="M1618 -118V-74M1596 -96H1640M1602 -112L1634 -80M1634 -112L1602 -80" stroke="#583B26" stroke-width="2"/>';
      s += r(POPPA - 6, -150, 10, 126, '#583B26') + r(POPPA - 6, -150, 30, 8, '#78563B') + r(POPPA - 2, -330, 6, 180, '#462E1E');
      s += r(POPPA, -300, 130, 8, '#462E1E') + '<path d="M' + (POPPA + 30) + ' -292V-150M' + (POPPA + 110) + ' -292V-148" stroke="#C9B892" stroke-width="2"/>' +
        '<g id="pon-lancia">' +
        pg((POPPA + 10) + ',-150 ' + (POPPA + 132) + ',-148 ' + (POPPA + 118) + ',-118 ' + (POPPA + 24) + ',-120', '#5E4029') +
        r(POPPA + 12, -152, 120, 5, '#845E40') + r(POPPA + 50, -150, 40, 3.2, '#3E281A') +
        '<path d="M' + (POPPA + 28) + ' -136H' + (POPPA + 116) + '" stroke="#3E281A" stroke-width="1.4" opacity=".6"/></g>';
      L.fondo.innerHTML = s;
      L.fondo.insertAdjacentHTML('beforeend',
        pg('20,112 70,112 160,-20 140,-24', '#755338') +
        '<path d="M40 100L148 -60M70 100L170 -56" stroke="#C9B892" stroke-width="1.8"/>' +
        r(146, -70, 4.5, 50, '#583B26') + r(166, -66, 4.5, 46, '#583B26')
      );
      L.fondo.insertAdjacentHTML('beforeend',
        '<g transform="translate(' + (POPPA + 1) + ' -334)">' + lanternaDisegno() + '</g>' +
        '<g id="pon-lanterne"><g transform="translate(590 -200)">' + lanternaDisegno() + '</g><g transform="translate(1270 -200)">' + lanternaDisegno() + '</g></g>'
      );
      P.fanale = K.lume(L, POPPA + 1, -312, { raggio: 270, giu: 100 });
      P.lanterne = [K.lume(L, 590, -178, { raggio: 295, giu: 135 }), K.lume(L, 1270, -178, { raggio: 295, giu: 135 })];
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="590" cy="-95" rx="180" ry="125" fill="url(#gSpillCaldo)" opacity=".18"/>' +
        '<ellipse cx="1270" cy="-95" rx="180" ry="125" fill="url(#gSpillCaldo)" opacity=".18"/>' +
        '<ellipse cx="' + POPPA + '" cy="-220" rx="170" ry="120" fill="url(#gSpillCaldo)" opacity=".2"/>'
      );
      L.bagliori.insertAdjacentHTML('beforeend',
        '<ellipse id="pon-bocca-glow" cx="370" cy="-42" rx="68" ry="26" fill="url(#gSpillCaldo)" opacity="0"/>'
      );

      var A = P.attori, chi = [['serra', 'serra', 1500, -1, -8], ['nostromo', 'nostromo', 990, -1, -6], ['guardia', 'marinaio3', 230, -1, -4], ['m1', 'marinaio1', 720, 1, -10], ['m2', 'marinaio2', 200, -1, -2]];
      chi.forEach(function (c) { var a = A[c[0]] = new K.Attore('pon-' + c[0], Costumi[c[1]]); a.entra(P, c[2], c[3]); a.y = c[4]; });
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, sc = P.scena || {}, notte = S.momento === 'notte', i;
      set(L.q('#pon-stelle'), 'opacity', lu.stelle.toFixed(2)); set(L.q('#pon-luna'), 'opacity', lu.luna.toFixed(2));
      set(L.q('#pon-mare'), 'fill', lu.acqua); set(L.q('#pon-acqua'), 'fill', K.mixc(lu.acqua, '#1E2A36', 0.5));
      var fx = 86, giro = Math.max(0, Math.sin(t * 0.9));
      P.faro.alone.setAttribute('cx', fx.toFixed(1)); P.faro.alone.setAttribute('cy', -342);
      if (P.faro.nucleo) { P.faro.nucleo.setAttribute('cx', fx.toFixed(1)); P.faro.nucleo.setAttribute('cy', -342); }
      K.lumeAcceso(P.faro, lu.lampade * giro * 0.9, t);
      var fr = L.q('#pon-faro-rifl');
      if (fr) set(fr, 'opacity', (lu.lampade * giro * 0.72).toFixed(2));
      var nl = L.q('#pon-nave-lume');
      if (nl) set(nl, 'opacity', (lu.lampade > 0.2 ? 0.65 + 0.25 * Math.sin(t * 5.4) : 0).toFixed(2));
      var bg = L.q('#pon-bocca-glow');
      if (bg) set(bg, 'opacity', (lu.lampade > 0.25 ? 0.28 + 0.08 * Math.sin(t * 4.8) : 0.1).toFixed(2));
      K.lumeAcceso(P.fanale, Math.max(lu.lampade, 0.2), t);
      var allarme = !!sc.allarme;
      for (i = 0; i < P.lanterne.length; i++) K.lumeAcceso(P.lanterne[i], allarme ? 1 : lu.lampade * 0.5, t);
      set(L.q('#pon-lanterne'), 'opacity', allarme || lu.lampade > 0.3 ? 1 : 0.4);
      L.q('#pon-lancia').setAttribute('transform', 'rotate(' + (0.8 * Math.sin(t * 1.1)).toFixed(2) + ' ' + (POPPA + 70) + ' -292)');

      A.serra.posa(SRPose.fermo(t, { braccia: 'dietro', fase: 0.3, testa: sc.serraParla ? 2 : -3 })); A.serra.metti();
      var no = A.nostromo;
      if (allarme) { no.x = 270; no.dir = -1; no.posa(SRPose.fermo(t, { braccia: 'fianchi', fase: 0.1 })); }
      else if (sc.prende) { no.x = sc.prende; no.dir = -1; no.posa(SRPose.fermo(t, { fase: 0.1 })); var rx = no.ultima.root[0], ry = no.ultima.root[1]; Rig.armIK(no.ultima, 'N', [rx + 40, ry + 50], 80); no.posa(no.ultima); }
      else { no.x = 990; no.dir = -1; no.posa(SRPose.fermo(t, { braccia: 'fianchi', fase: 0.1 })); }
      no.metti();
      A.guardia.dir = sc.guardiaVoltata ? 1 : -1; A.guardia.x = allarme ? 200 : 230;
      A.guardia.posa(SRPose.fermo(t, { fase: 0.7, braccia: allarme ? 'fianchi' : 'conserte' })); A.guardia.metti();
      mostra(A.m1, !notte && !allarme); if (!notte && !allarme) { A.m1.posa(SRPose.gesticola(t, { fase: 0.4 })); A.m1.metti(); }
      mostra(A.m2, allarme); if (allarme) { A.m2.x = 150; A.m2.posa(SRPose.fermo(t, { fase: 0.5, braccia: 'fianchi' })); A.m2.metti(); }
    }
  });

  /* =========================== la stiva =========================== */
  var SW = 1320, SX0 = 20, SX1 = 1300, ST = -250, SB = -20, SF = 112, TRAVE = 1160, BOCCA = [170, 290];
  K.definisci('stiva', {
    W: SW, interno: true, scatola: [SX0, ST - 30, SX1 - SX0, SF - (ST - 30)], limiti: [230, 1110],
    luci: {
      alba: { tinta: '#242236', forza: 0.78, bocca: 0.62, fascioGrad: 'gFascioCaldo' },
      giorno: { tinta: '#322D27', forza: 0.74, bocca: 0.90, fascioGrad: 'gFascioGiorno' },
      sera: { tinta: '#261C25', forza: 0.78, bocca: 0.52, fascioGrad: 'gFascioSera' },
      notte: { tinta: '#090B16', forza: 0.89, bocca: 0.26, fascioGrad: 'gFascioNotte' }
    },
    punti: {
      scala: { x: 190, y: -250, w: 80, h: 250, nome: 'La scala del boccaporto', sta: 250 },
      ascia: { x: 300, y: -180, w: 60, h: 70, nome: 'L\'ascia del carpentiere', sta: 330 },
      casse: { x: 410, y: -200, w: 240, h: 200, nome: 'Le casse', sta: 520, dir: 1 },
      teodoro: { x: 650, y: -170, w: 100, h: 170, nome: 'Teodoro', sta: 600, dir: 1 },
      barili: { x: 850, y: -140, w: 150, h: 140, nome: 'I barili', sta: 860 },
      matteo: { x: 1060, y: -120, w: 120, h: 120, nome: 'Matteo', sta: 1040, dir: 1 }
    },
    entra: { scala: [250, 1] },

    costruisci: function (L, P) {
      var s = '', i, x, rnd = K.rng(91);
      s += '<defs>' +
        '<linearGradient id="sti-scafoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#281D13"/><stop offset=".42" stop-color="#4A3625"/><stop offset="1" stop-color="#261B12"/>' +
        '</linearGradient>' +
        '<linearGradient id="sti-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#382B1F"/><stop offset=".55" stop-color="#261D15"/><stop offset="1" stop-color="#140F0B"/>' +
        '</linearGradient>' +
        '<linearGradient id="sti-ombraAlto" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#090604" stop-opacity=".75"/><stop offset="1" stop-color="#090604" stop-opacity="0"/>' +
        '</linearGradient>' +
      '</defs>';

      /* fasciame curvo dello scafo, ordinate verticali con braccioli e paiolato di sentina */
      s += r(SX0, ST, SX1 - SX0, SB - ST, 'url(#sti-scafoG)') +
        r(SX0, ST, SX1 - SX0, SB - ST, 'url(#patLegnoH)', ' opacity=".45"');
      for (x = SX0 + 60; x < SX1; x += 130) {
        s += r(x, ST, 20, SB - ST, '#2E2217') + r(x, ST, 4, SB - ST, '#4F3B29', ' opacity=".5"') +
          pg(x + ',' + (SB - 32) + ' ' + (x + 20) + ',' + (SB - 32) + ' ' + (x + 42) + ',' + SB + ' ' + (x - 22) + ',' + SB, '#2E2217');
      }
      s += r(SX0, ST, SX1 - SX0, 56, 'url(#sti-ombraAlto)') +
        r(SX0, ST - 30, SX1 - SX0, 30, '#20170F');
      for (x = SX0 + 30; x < SX1; x += 140) if (x < BOCCA[0] - 30 || x > BOCCA[1]) s += r(x, ST, 26, 32, '#241A12');
      s += r(BOCCA[0], ST - 30, BOCCA[1] - BOCCA[0], 30, '#120D09');
      /* ragnatele negli angoli alti */
      s += '<path d="M22 -246Q48 -228 66 -246M1296 -246Q1270 -228 1252 -246" stroke="#A69E8E" stroke-width=".7" fill="none" opacity=".25"/>';

      /* paiolato fradicio + pozzanghere riflettenti */
      s += r(SX0, SB, SX1 - SX0, SF - SB, 'url(#sti-pavG)') +
        r(SX0, SB, SX1 - SX0, SF - SB, 'url(#patLegnoH)', ' opacity=".35"') +
        r(SX0, SB, SX1 - SX0, 3.5, '#1D150E');
      for (i = 0; i < 5; i++) s += r(SX0, SB + 10 + i * i * 5 + i * 9, SX1 - SX0, 1.5, '#2A2117', ' opacity=".7"');
      for (i = 0; i < 6; i++) {
        var px = (SX0 + 200 + rnd() * 1000).toFixed(0), py = (SB + 20 + rnd() * 80).toFixed(0), prx = (22 + rnd() * 30).toFixed(0);
        s += ell(px, py, prx, 3.2, '#4A5B63', ' opacity=".45" filter="url(#fRiflesso)"') +
          ell(px, py, (+prx * 0.55).toFixed(0), 1.4, '#8BA2AE', ' opacity=".3"');
      }

      /* scala del boccaporto, ascia lucente, casse, barili su cuneo */
      s += pg('196,' + ST + ' 204,' + ST + ' 246,' + SB + ' 238,' + SB, '#66462E') +
        pg('236,' + ST + ' 244,' + ST + ' 286,' + SB + ' 278,' + SB, '#66462E');
      for (i = 1; i < 8; i++) { var f = i / 8; s += r((200 + 42 * f).toFixed(1), (ST + (SB - ST) * f).toFixed(1), 42, 3.2, '#7E5C40'); }
      s += r(328, -176, 2.5, 6, '#46413C') + '<path d="M330 -170L322 -118" stroke="#66462E" stroke-width="4.2"/>' +
        pg('326,-172 346,-168 344,-152 330,-158', '#7A7264') + pg('340,-169 346,-168 344,-152 339,-154', '#DCE4EC');
      s += ell(556, SB + 3, 165, 8, '#090604', ' opacity=".48"') +
        cassa(410, SB, 110, 84) + cassa(420, SB - 84, 92, 72) + cassa(530, SB, 104, 80) + cassa(660, SB, 64, 46);
      s += r(854, SB - 3, 118, 4, '#2E2015');
      [[880, SB - 30], [944, SB - 30], [912, SB - 88]].forEach(function (b) {
        s += ci(b[0], b[1], 30, '#583C28') + ci(b[0], b[1], 24, '#6E4C34', ' opacity=".5"') +
          ci(b[0], b[1], 30, 'none', ' stroke="#26211D" stroke-width="3.2"') +
          ci(b[0], b[1], 18, 'none', ' stroke="#3E2A1C" stroke-width="1.4"');
      });

      /* trave di legno massiccio e giaciglio di paglia sotto Matteo */
      s += r(TRAVE - 12, ST, 26, SB - ST, '#463222') + r(TRAVE - 12, ST, 8, SB - ST, '#664B34') +
        ci(TRAVE - 12, -56, 5.5, 'none', ' stroke="#726D64" stroke-width="2.8"') +
        ell(1124, -1, 36, 4.5, '#090604', ' opacity=".42"') +
        pg('1090,-4 1152,-4 1154,-18 1094,-16', '#9C8350') +
        ell(1126, -15, 22, 6, '#B89E64') +
        '<path d="M1094 -6L1104 -14M1112 -5L1124 -15M1134 -5L1144 -14" stroke="#7A6236" stroke-width="1.4"/>';
      s += K.aoStanza(SX0, ST, SB, SX1 - SX0, SF - SB, 'sti');
      L.fondo.innerHTML = s;

      /* fascio del boccaporto con #fBloom, macchia sul paiolato e 30 granelli */
      P.bocca = K.fascio(L, BOCCA[0], ST - 30, BOCCA[1] - BOCCA[0], BOCCA[0] - 20, BOCCA[1] + 60, SF);
      set(P.bocca.luce, 'filter', 'url(#fBloom)');
      L.bagliori.insertAdjacentHTML('beforeend',
        '<ellipse id="sti-macchia" cx="250" cy="40" rx="108" ry="34" fill="#FFF0D2" filter="url(#fRiflesso)" opacity="0"/>'
      );
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(17);
      for (i = 0; i < 30; i++) P.polvere.push({ n: el('circle', { r: (0.6 + rp() * 0.8).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.013 + rp() * 0.015, f: rp() * 6.28 });

      L.fondo.insertAdjacentHTML('beforeend', r(759, ST, 2.2, 50, '#24201C') + '<g transform="translate(760 -200)">' + lanternaDisegno() + '</g>');
      P.lanterna = K.lume(L, 760, -178, { raggio: 390, giu: 120 });
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="760" cy="-96" rx="260" ry="155" fill="url(#gSpillCaldo)" opacity=".28"/>'
      );
      P.matteoLuce = K.lume(L, 1126, -90, { raggio: 135, giu: 40, grad: 'gCaldoSoft', senzaFiamma: true, forza: 0.45 });
      P.catena = el('path', { stroke: '#7A766C', 'stroke-width': 2.4, fill: 'none', 'stroke-dasharray': '3.5 1.8' }, L.primo);

      var A = P.attori;
      A.teodoro = new K.Attore('sti-teodoro', Costumi.teodoro); A.teodoro.entra(P, 668, -1); A.teodoro.y = -8;
      A.teodoro.gOggetto.innerHTML = '<g id="sti-coltello"><rect x="-1" y="-1.6" width="9" height="3.2" fill="#4A3323"/><polygon points="8,-1.4 24,-0.4 8,1.4" fill="#C9C6BC"/></g>';
      A.matteo = new K.Attore('sti-matteo', Costumi.matteo); A.matteo.entra(P, 1128, -1); A.matteo.y = -4;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, sc = P.scena || {}, p = S.memoria || { facts: {} };
      K.fasciaColore(P.bocca, lu.fascioGrad || 'gFascioCaldo', lu.bocca);
      var mac = L.q('#sti-macchia');
      if (mac) set(mac, 'opacity', (lu.bocca * 0.22).toFixed(2));
      K.lumeAcceso(P.lanterna, 0.88, t);
      K.lumeAcceso(P.matteoLuce, 0.55, t);
      for (var i = 0; i < P.polvere.length; i++) {
        var m = P.polvere[i], v = (m.v + t * m.vel) % 1, u = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.04, 0.96), y = lerp(ST - 30, SF, v);
        m.n.setAttribute('cx', lerp(lerp(BOCCA[0], BOCCA[0] - 20, v), lerp(BOCCA[1], BOCCA[1] + 60, v), u).toFixed(1)); m.n.setAttribute('cy', y.toFixed(1));
        m.n.setAttribute('opacity', (lu.bocca * (0.12 + 0.42 * Math.pow(Math.sin(t * 0.9 + m.f), 2) * Math.sin(Math.PI * v))).toFixed(2));
      }
      var te = A.teodoro, fuori = !!p.facts.teodoro_fuori, pagato = !!P.pagato;   // pagato qui, in stiva: chi l'aveva pagato sulla banchina se lo ritrova davanti col coltello
      var col = L.q('#sti-coltello');
      if (fuori && !pagato) {
        te.posa(SRPose.fermo(t * 0.1, { testa: -10 }));
        te.g.setAttribute('transform', 'translate(650 -22) rotate(90)');
        te.ombra.setAttribute('cx', 740); te.ombra.setAttribute('cy', -4); te.ombra.setAttribute('rx', 60);
        set(col, 'display', 'none');
      } else {
        te.ombra.setAttribute('rx', 32);
        var inPiedi = sc.teodoro === 'in piedi', pt;
        if (inPiedi) { te.x = 640; pt = SRPose.fermo(t, { fase: 0.4, testa: 2 }); var rx = pt.root[0], ry = pt.root[1]; Rig.armIK(pt, 'N', [rx + 18, ry + 6], 20); te.posa(pt); }
        else { te.x = 668; pt = Poses.sit(1, 0, t); if (sc.teodoro === 'dorme') { pt.a.chest -= 14; Rig.headLook(pt, -34); } else if (!pagato) Rig.armIK(pt, 'N', [pt.root[0] + 30, pt.root[1] + 14], 10); te.posa(pt); }
        te.dir = -1; te.metti();
        set(col, 'display', pagato ? 'none' : 'inline');
        var mano = inPiedi ? [pt.root[0] + 18, pt.root[1] + 4] : [pt.root[0] + 30, pt.root[1] + 12];
        col.setAttribute('transform', 'translate(' + mano[0].toFixed(1) + ' ' + (-mano[1]).toFixed(1) + ') rotate(' + (inPiedi ? 70 : 10) + ')');
      }
      var ma = A.matteo;
      ma.posa(SRPose.incatenato(t, { anello: [-(TRAVE - 12 - ma.x), 44], alza: sc.matteo === 'guarda' })); ma.metti();
      var polso = ma.punto([-(TRAVE - 12 - ma.x) + 4, 44]);
      P.catena.setAttribute('d', 'M' + (TRAVE - 12) + ' -56Q' + ((TRAVE - 12 + polso[0]) / 2).toFixed(1) + ' ' + (Math.max(-56, polso[1]) + 10).toFixed(1) + ' ' + polso[0].toFixed(1) + ' ' + polso[1].toFixed(1));
    }
  });
})();
