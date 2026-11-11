/* La Santa Rita: due luoghi.
 * Il ponte («ponte»): la telecamera sta sopra la nave e guarda verso il mare aperto, oltre la murata. A sinistra sale la
 * passerella dal molo; poi il boccaporto con la scala, l'albero maestro con le vele serrate sui pennoni, l'argano;
 * a poppa la tenda del capitano Serra e il fanale; oltre la poppa, appesa a due cime, la lancia della nave.
 * La stiva («stiva»): bassa e buia, sotto i bagli del ponte. La scala del boccaporto, le casse di «tessuti» col marchio
 * di Grimani (le stesse del magazzino sette), i barili, l'ascia del carpentiere appesa; Teodoro seduto su una cassa
 * sotto la lanterna; in fondo Matteo, legato a una trave.
 * Misure vere, in centimetri: murata alta un metro, alberi di trenta centimetri, stiva alta due metri e mezzo. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;
  function mostra(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
  function cassa(x, y, w, h) {
    return r(x, y - h, w, h, '#7E6040') + r(x, y - h, w, 3, '#96764E') + r(x + 4, y - h, 3, h, '#5E4630') + r(x + w - 7, y - h, 3, h, '#5E4630') +
      ci(x + w * 0.3, y - h * 0.5, Math.min(w, h) * 0.17, 'none', ' stroke="#2E2218" stroke-width="2"') +
      '<text x="' + (x + w * 0.3) + '" y="' + (y - h * 0.5 + Math.min(w, h) * 0.08) + '" font-size="' + (Math.min(w, h) * 0.24).toFixed(1) + '" font-family="Georgia,serif" text-anchor="middle" fill="#2E2218">G</text>' +
      '<text x="' + (x + w * 0.68) + '" y="' + (y - h * 0.44) + '" font-size="' + (h * 0.15).toFixed(1) + '" font-family="Georgia,serif" text-anchor="middle" fill="#2E2218" opacity=".8" letter-spacing="1">TESSUTI</text>';
  }
  function lanternaDisegno() {
    return '<rect x="-.8" y="-34" width="1.6" height="8" fill="#3E3A36"/><polygon points="-7,-26 7,-26 9,-21 -9,-21" fill="#3E3A36"/><rect x="-7" y="-21" width="14" height="18" fill="#FFE2A0"/><polygon points="-9,-3 9,-3 7,2 -7,2" fill="#3E3A36"/>';
  }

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
      /* il cielo, il mare aperto col promontorio e il faro, una nave all'ancora */
      L.astri.innerHTML = '<g id="pon-stelle"></g>' + ci(300, 120, 20, '#EFE9CF', ' id="pon-luna"');
      var st = L.q('#pon-stelle');
      for (i = 0; i < 50; i++) el('circle', { cx: (rnd() * K.VW).toFixed(0), cy: (K.SU + 6 + rnd() * 130).toFixed(0), r: (0.6 + rnd() * 0.9).toFixed(1), fill: '#F4F1E8' }, st);
      L.lontano.innerHTML = r(-300, -240, 2600, 300, '#6F9CC0', ' id="pon-mare"') + r(-300, -240, 2600, 4, '#A8C6DA', ' opacity=".6"') +
        pg('-300,-240 -200,-262 -60,-276 40,-292 160,-286 260,-266 380,-240', '#7A8CA0') + r(80, -330, 12, 44, '#D8D2C2') + r(76, -338, 20, 9, '#3E3A36') + r(81, -346, 10, 8, '#E9E3D2');
      P.faro = K.lume(L, 0, 0, { raggio: 70, giu: 0, grad: 'gFreddo', senzaFiamma: true });
      L.medio.innerHTML = pg('980,-250 1260,-250 1240,-226 1000,-226', '#4E5A6A') + r(1060, -470, 4, 220, '#4E5A6A') + r(1170, -430, 4, 180, '#4E5A6A') + r(1020, -400, 90, 3, '#4E5A6A') + r(1130, -370, 80, 3, '#4E5A6A');
      /* la murata in fondo, le sartie, gli alberi coi pennoni e le vele serrate */
      s = r(160, MURATA, POPPA - 160, -MURATA - 24, '#5E4029') + r(150, MURATA - 8, POPPA - 150, 9, '#7E5C40');
      for (i = 0; i < 3; i++) s += r(160, MURATA + 26 + i * 28, POPPA - 160, 1.6, '#4E3524');
      for (x = 200; x < POPPA; x += 150) s += r(x, -36, 16, 8, '#2E2218');
      ALBERI.forEach(function (m, k) {
        var w = k ? 26 : 34;
        [-1, 1].forEach(function (lato) {
          for (i = 0; i < 3; i++) s += '<path d="M' + (m + lato * (70 + i * 34)) + ' ' + (MURATA - 6) + 'L' + (m + lato * 8) + ' -440" stroke="#3E3226" stroke-width="1.6"/>';
          /* le griselle, fra la prima e la terza sartia */
          for (i = 0; i < 9; i++) { var y = MURATA - 24 - i * 30, f = (y - MURATA + 6) / (-440 - MURATA + 6); s += '<path d="M' + (m + lato * (70 * (1 - f) + 8 * f)).toFixed(1) + ' ' + y + 'H' + (m + lato * (138 * (1 - f) + 8 * f)).toFixed(1) + '" stroke="#3E3226" stroke-width=".9"/>'; }
        });
        s += r(m - w / 2, -800, w, 776, '#6B4B33') + r(m - w / 2, -800, w * 0.3, 776, '#7E5C40') + r(m - w / 2 - 4, MURATA - 30, w + 8, 10, '#4E3524');
        /* il pennone con la vela serrata: un fagotto di tela legato coi gerli */
        var mezzo = 250 - k * 50;
        s += r(m - mezzo, -394, 2 * mezzo, 7, '#4E3524') + '<rect x="' + (m - mezzo + 14) + '" y="-388" width="' + (2 * mezzo - 28) + '" height="12" rx="6" fill="#CFC5AC"/>' + r(m - mezzo + 14, -378, 2 * mezzo - 28, 2, '#B4A88E');
        for (x = m - mezzo + 34; x < m + mezzo - 20; x += 44) s += r(x, -390, 2.2, 16, '#8C7A5A');
      });
      /* il ponte di tavole */
      s += r(0, -24, PW, 136, '#8E7A5E') + r(0, -24, PW, 3, '#6E5E48');
      for (i = 0; i < 6; i++) s += r(0, -14 + i * i * 4 + i * 10, POPPA, 1.4, '#7A6850');
      /* oltre la poppa c'è l'acqua */
      s += r(POPPA, -24, PW - POPPA + 40, 136, '#3E566A', ' id="pon-acqua"');
      /* il boccaporto con la scala che sporge */
      s += r(330, -74, 4, 40, '#5E4029') + r(380, -74, 4, 40, '#5E4029') + r(330, -60, 54, 3, '#5E4029') + r(330, -46, 54, 3, '#5E4029') +
        r(300, -40, 140, 40, '#5E4029') + r(300, -40, 140, 4, '#7E5C40') + r(306, -46, 128, 6, '#1A140E');
      /* barili legati all'albero, le cime arrotolate, l'argano */
      s += r(600, -78, 44, 54, '#6B4B33') + r(600, -66, 44, 4, '#3E3A36') + r(600, -38, 44, 4, '#3E3A36') + r(648, -72, 40, 48, '#5E4029') + r(648, -60, 40, 4, '#3E3A36') + '<path d="M596 -60H692" stroke="#C9B892" stroke-width="2"/>';
      s += ell(740, -26, 30, 9, 'none', ' stroke="#B9A57C" stroke-width="5"') + ell(740, -30, 22, 7, 'none', ' stroke="#C9B58C" stroke-width="4"');
      s += r(862, -92, 40, 68, '#6B4B33') + r(858, -96, 48, 8, '#7E5C40') + r(858, -32, 48, 8, '#7E5C40') + '<path d="M846 -70H918" stroke="#4E3524" stroke-width="5"/>';
      /* la poppa: i gradini del cassero, la tenda del capitano, il tavolo con la carta, la ringhiera e il fanale */
      for (i = 0; i < 4; i++) s += r(1300 + i * 16, -24 - (i + 1) * 22, 70 - i * 16, 22, '#7E5C40');
      s += r(1366, -260, 5, 236, '#4E3524') + r(1612, -244, 5, 220, '#4E3524') + pg('1350,-262 1630,-246 1630,-226 1350,-242', '#C8B898') + pg('1350,-242 1630,-226 1630,-216 1350,-232', '#B4A486');
      s += r(1520, -82, 70, 6, '#6B4B33') + r(1526, -76, 5, 52, '#4E3524') + r(1580, -76, 5, 52, '#4E3524') + r(1528, -86, 40, 4, '#EDE6D2') + r(1572, -98, 10, 12, '#3E3A36');
      s += r(POPPA - 6, -150, 10, 126, '#5E4029') + r(POPPA - 6, -150, 30, 8, '#7E5C40') + r(POPPA - 2, -330, 6, 180, '#4E3524');
      /* la lancia, appesa a due cime oltre la poppa */
      s += r(POPPA, -300, 130, 8, '#4E3524') + '<path d="M' + (POPPA + 30) + ' -292V-150M' + (POPPA + 110) + ' -292V-148" stroke="#C9B892" stroke-width="2"/>' +
        '<g id="pon-lancia">' + pg((POPPA + 10) + ',-150 ' + (POPPA + 132) + ',-148 ' + (POPPA + 118) + ',-118 ' + (POPPA + 24) + ',-120', '#6B4B33') + r(POPPA + 12, -152, 120, 5, '#7E5C40') + r(POPPA + 50, -150, 40, 3, '#4E3524') + '</g>';
      L.fondo.innerHTML = s;
      /* la passerella sale dal molo, verso di noi */
      L.fondo.insertAdjacentHTML('beforeend', pg('20,112 70,112 160,-20 140,-24', '#7E5C40') + '<path d="M40 100L148 -60M70 100L170 -56" stroke="#C9B892" stroke-width="1.6"/>' + r(146, -70, 4, 50, '#5E4029') + r(166, -66, 4, 46, '#5E4029'));
      /* le luci: il fanale di poppa, due lanterne sull'albero (accese quando si dà l'allarme) */
      L.fondo.insertAdjacentHTML('beforeend', '<g transform="translate(' + (POPPA + 1) + ' -334)">' + lanternaDisegno() + '</g>' + '<g id="pon-lanterne"><g transform="translate(590 -200)">' + lanternaDisegno() + '</g><g transform="translate(1270 -200)">' + lanternaDisegno() + '</g></g>');
      P.fanale = K.lume(L, POPPA + 1, -346, { raggio: 260, giu: 120 });
      P.lanterne = [K.lume(L, 590, -212, { raggio: 280, giu: 150 }), K.lume(L, 1270, -212, { raggio: 280, giu: 150 })];

      /* l'equipaggio */
      var A = P.attori, chi = [['serra', 'serra', 1500, -1, -8], ['nostromo', 'nostromo', 990, -1, -6], ['guardia', 'marinaio3', 230, -1, -4], ['m1', 'marinaio1', 720, 1, -10], ['m2', 'marinaio2', 200, -1, -2]];
      chi.forEach(function (c) { var a = A[c[0]] = new K.Attore('pon-' + c[0], Costumi[c[1]]); a.entra(P, c[2], c[3]); a.y = c[4]; });
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, sc = P.scena || {}, p = S.partita || { fatti: {}, stati: {} }, notte = S.momento === 'notte', i;
      set(L.q('#pon-stelle'), 'opacity', lu.stelle.toFixed(2)); set(L.q('#pon-luna'), 'opacity', lu.luna.toFixed(2));
      set(L.q('#pon-mare'), 'fill', lu.acqua); set(L.q('#pon-acqua'), 'fill', K.mixc(lu.acqua, '#1E2A36', 0.5));
      var fx = 86 - S.cam * 0.1 + S.cam, giro = Math.max(0, Math.sin(t * 0.9));
      P.faro.alone.setAttribute('cx', fx.toFixed(1)); P.faro.alone.setAttribute('cy', -342); P.faro.buco.setAttribute('cx', fx.toFixed(1)); P.faro.buco.setAttribute('cy', -342);
      set(P.faro.alone, 'opacity', (lu.lampade * giro * 0.9).toFixed(2)); set(P.faro.buco, 'opacity', (lu.lampade * giro * 0.5).toFixed(2));
      K.lumeAcceso(P.fanale, Math.max(lu.lampade, 0.15), t);
      var allarme = !!sc.allarme;
      for (i = 0; i < P.lanterne.length; i++) K.lumeAcceso(P.lanterne[i], allarme ? 1 : lu.lampade * 0.5, t);
      set(L.q('#pon-lanterne'), 'opacity', allarme || lu.lampade > 0.3 ? 1 : 0.4);
      /* Serra a poppa, con le mani dietro la schiena */
      A.serra.posa(SRPose.fermo(t, { braccia: 'dietro', fase: 0.3, testa: sc.serraParla ? 2 : -3 })); A.serra.metti();
      /* il nostromo: all'argano; quando ti prende ti viene addosso; all'allarme blocca la passerella */
      var no = A.nostromo;
      if (allarme) { no.x = 270; no.dir = -1; no.posa(SRPose.fermo(t, { braccia: 'fianchi', fase: 0.1 })); }
      else if (sc.prende) { no.x = sc.prende; no.dir = -1; no.posa(SRPose.fermo(t, { fase: 0.1 })); var rx = no.ultima.root[0], ry = no.ultima.root[1]; Rig.armIK(no.ultima, 'N', [rx + 40, ry + 50], 80); no.posa(no.ultima); }
      else { no.x = 990; no.dir = -1; no.posa(SRPose.fermo(t, { braccia: 'fianchi', fase: 0.1 })); }
      no.metti();
      /* la guardia della passerella guarda il molo; se ha sentito qualcosa, si volta verso la stiva */
      A.guardia.dir = sc.guardiaVoltata ? 1 : -1; A.guardia.x = allarme ? 200 : 230;
      A.guardia.posa(SRPose.fermo(t, { fase: 0.7, braccia: allarme ? 'fianchi' : 'conserte' })); A.guardia.metti();
      /* di giorno un marinaio lavora all'albero; all'allarme un altro corre alla passerella */
      mostra(A.m1, !notte && !allarme); if (!notte && !allarme) { A.m1.posa(SRPose.gesticola(t, { fase: 0.4 })); A.m1.metti(); }
      mostra(A.m2, allarme); if (allarme) { A.m2.x = 150; A.m2.posa(SRPose.fermo(t, { fase: 0.5, braccia: 'fianchi' })); A.m2.metti(); }
    }
  });

  /* =========================== la stiva =========================== */
  var SW = 1320, SX0 = 20, SX1 = 1300, ST = -250, SB = -20, SF = 112, TRAVE = 1160, BOCCA = [170, 290];
  K.definisci('stiva', {
    W: SW, interno: true, limiti: [230, 1110],
    luci: {
      alba: { tinta: '#2E2C40', forza: 0.76, bocca: 0.5, fascio: '#FFD6AA' },
      giorno: { tinta: '#3A3630', forza: 0.72, bocca: 0.8, fascio: '#FFF4DE' },
      sera: { tinta: '#30242E', forza: 0.76, bocca: 0.4, fascio: '#FFAA70' },
      notte: { tinta: '#0C0E1C', forza: 0.88, bocca: 0.18, fascio: '#C9DAFF' }
    },
    punti: {
      scala: { x: 190, y: -250, w: 80, h: 250, nome: 'La scala del boccaporto', sta: 250 },
      ascia: { x: 300, y: -180, w: 60, h: 70, nome: 'L\'ascia del carpentiere', sta: 330 },
      casse: { x: 410, y: -200, w: 240, h: 200, nome: 'Le casse', sta: 520, dir: 1 },
      teodoro: { x: 650, y: -170, w: 100, h: 170, nome: 'Teodoro', sta: 600, dir: 1 },
      barili: { x: 850, y: -140, w: 150, h: 140, nome: 'I barili', sta: 860 },
      matteo: { x: 1060, y: -120, w: 110, h: 120, nome: 'Matteo', sta: 1040, dir: 1 }
    },
    entra: { scala: [250, 1] },

    costruisci: function (L, P) {
      var s = '', i, x, rnd = K.rng(91);
      /* il fasciame dello scafo, le ordinate, i bagli del ponte sopra, il pagliolo */
      s += r(SX0, ST, SX1 - SX0, SB - ST, '#4A3A2A');
      for (i = 0; i < 9; i++) s += r(SX0, ST + 24 + i * 25, SX1 - SX0, 1.4, '#3E3022');
      for (x = SX0 + 60; x < SX1; x += 130) s += r(x, ST, 18, SB - ST, '#3A2C1E') + pg(x + ',' + (SB - 30) + ' ' + (x + 18) + ',' + (SB - 30) + ' ' + (x + 40) + ',' + SB + ' ' + (x - 22) + ',' + SB, '#3A2C1E');
      s += r(SX0, ST - 30, SX1 - SX0, 30, '#2A2016');
      for (x = SX0 + 30; x < SX1; x += 140) if (x < BOCCA[0] - 30 || x > BOCCA[1]) s += r(x, ST, 26, 32, '#2E2218');
      s += r(BOCCA[0], ST - 30, BOCCA[1] - BOCCA[0], 30, '#1A140E');
      s += r(SX0, SB, SX1 - SX0, SF - SB, '#3E3226') + r(SX0, SB, SX1 - SX0, 3, '#2E2418');
      for (i = 0; i < 5; i++) s += r(SX0, SB + 10 + i * i * 5 + i * 9, SX1 - SX0, 1.4, '#342A1E');
      for (i = 0; i < 6; i++) s += ell((SX0 + 200 + rnd() * 1000).toFixed(0), (SB + 20 + rnd() * 80).toFixed(0), (20 + rnd() * 30).toFixed(0), 3, '#5A6A70', ' opacity=".35"');
      /* la scala del boccaporto */
      s += pg('196,' + ST + ' 204,' + ST + ' 246,' + SB + ' 238,' + SB, '#6B4B33') + pg('236,' + ST + ' 244,' + ST + ' 286,' + SB + ' 278,' + SB, '#6B4B33');
      for (i = 1; i < 8; i++) { var f = i / 8; s += r((200 + 42 * f).toFixed(1), (ST + (SB - ST) * f).toFixed(1), 42, 3, '#7E5C40'); }
      /* l'ascia del carpentiere, appesa a un chiodo */
      s += r(328, -176, 2, 6, '#57524C') + '<path d="M330 -170L322 -118" stroke="#6B4B33" stroke-width="4"/>' + pg('326,-172 346,-168 344,-152 330,-158', '#8C8270');
      /* le casse di Grimani, i barili coricati */
      s += cassa(410, SB, 110, 84) + cassa(420, SB - 84, 92, 72) + cassa(530, SB, 104, 80) + cassa(660, SB, 64, 46);
      [[880, SB - 30], [944, SB - 30], [912, SB - 88]].forEach(function (b) { s += ci(b[0], b[1], 30, '#5A4030') + ci(b[0], b[1], 30, 'none', ' stroke="#2E2823" stroke-width="3"') + ci(b[0], b[1], 18, 'none', ' stroke="#4A3323" stroke-width="1.4"'); });
      /* la trave a cui è legato Matteo, con l'anello */
      s += r(TRAVE - 12, ST, 24, SB - ST, '#4A3828') + r(TRAVE - 12, ST, 7, SB - ST, '#5A4632') + ci(TRAVE - 12, -66, 5, 'none', ' stroke="#57524C" stroke-width="2.4"');
      /* Teodoro a terra, quando è fuori combattimento: lo disegna il rig coricato (vedi aggiorna) */
      s += r(SX0 - 12, ST - 40, 12, 400, '#0C0F15') + r(SX1, ST - 40, 12, 400, '#0C0F15');
      L.fondo.innerHTML = s;
      /* la luce dal boccaporto e la lanterna sopra Teodoro */
      var pts = BOCCA[0] + ',' + (ST - 30) + ' ' + BOCCA[1] + ',' + (ST - 30) + ' ' + (BOCCA[1] + 60) + ',' + SF + ' ' + (BOCCA[0] - 20) + ',' + SF;
      P.bocca = { buco: el('polygon', { points: pts, fill: '#000', opacity: 0 }, L.buchi), luce: el('polygon', { points: pts, fill: '#fff', opacity: 0 }, L.bagliori) };
      L.fondo.insertAdjacentHTML('beforeend', r(759, ST, 2, 50, '#2E2823') + '<g transform="translate(760 -166)">' + lanternaDisegno() + '</g>');
      P.lanterna = K.lume(L, 760, -178, { raggio: 380, giu: 120 });
      /* la catena: dall'anello ai polsi di Matteo (la aggiorna aggiorna) */
      P.catena = el('path', { stroke: '#6E6A60', 'stroke-width': 2.2, fill: 'none', 'stroke-dasharray': '3 1.5' }, L.primo);

      var A = P.attori;
      A.teodoro = new K.Attore('sti-teodoro', Costumi.teodoro); A.teodoro.entra(P, 668, -1); A.teodoro.y = -8;
      A.teodoro.gOggetto.innerHTML = '<g id="sti-coltello"><rect x="-1" y="-1.6" width="9" height="3.2" fill="#4A3323"/><polygon points="8,-1.4 24,-0.4 8,1.4" fill="#C9C6BC"/></g>';
      A.matteo = new K.Attore('sti-matteo', Costumi.matteo); A.matteo.entra(P, 1118, -1); A.matteo.y = -4;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, sc = P.scena || {}, p = S.partita || { fatti: {} };
      set(P.bocca.buco, 'opacity', (lu.bocca * 0.55).toFixed(3)); set(P.bocca.luce, 'fill', lu.fascio); set(P.bocca.luce, 'opacity', (lu.bocca * 0.1).toFixed(3));
      K.lumeAcceso(P.lanterna, 0.85, t);
      /* Teodoro: seduto sulla cassa col coltello; in piedi nel confronto; a terra se l'ho messo fuori combattimento; pagato, si fa da parte */
      var te = A.teodoro, fuori = !!p.fatti.teodoro_fuori, pagato = sc.teodoro === 'pagato' || !!p.fatti.teodoro_comprato;
      var col = L.q('#sti-coltello');
      if (fuori && !pagato) {
        te.posa(SRPose.fermo(t * 0.1, { testa: -10 }));
        te.g.setAttribute('transform', 'translate(650 -22) rotate(90)');
        te.ombra.setAttribute('cx', 740); te.ombra.setAttribute('cy', -4); te.ombra.setAttribute('rx', 60);
        set(col, 'display', 'none');
      } else {
        te.ombra.setAttribute('rx', 27);
        var inPiedi = sc.teodoro === 'in piedi', pt;
        if (inPiedi) { te.x = 640; pt = SRPose.fermo(t, { fase: 0.4, testa: 2 }); var rx = pt.root[0], ry = pt.root[1]; Rig.armIK(pt, 'N', [rx + 18, ry + 6], 20); te.posa(pt); }
        else { te.x = 668; pt = Poses.sit(1, 0, t); if (sc.teodoro === 'dorme') { pt.a.chest -= 14; Rig.headLook(pt, -34); } else if (!pagato) Rig.armIK(pt, 'N', [pt.root[0] + 30, pt.root[1] + 14], 10); te.posa(pt); }
        te.dir = -1; te.metti();
        set(col, 'display', pagato ? 'none' : 'inline');
        var mano = inPiedi ? [pt.root[0] + 18, pt.root[1] + 4] : [pt.root[0] + 30, pt.root[1] + 12];
        col.setAttribute('transform', 'translate(' + mano[0].toFixed(1) + ' ' + (-mano[1]).toFixed(1) + ') rotate(' + (inPiedi ? 70 : 10) + ')');
      }
      /* Matteo, legato alla trave: alza la testa quando qualcuno gli si avvicina */
      var ma = A.matteo;
      ma.posa(SRPose.incatenato(t, { anello: [-(TRAVE - 12 - ma.x), 48], alza: sc.matteo === 'guarda' })); ma.metti();
      var polso = ma.punto([-(TRAVE - 12 - ma.x) + 4, 48]);
      P.catena.setAttribute('d', 'M' + (TRAVE - 12) + ' -66Q' + ((TRAVE - 12 + polso[0]) / 2).toFixed(1) + ' ' + (Math.max(-66, polso[1]) + 10).toFixed(1) + ' ' + polso[0].toFixed(1) + ' ' + polso[1].toFixed(1));
    }
  });
})();
