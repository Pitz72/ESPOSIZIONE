/* La banchina: il lungomare del porto (capitaneria, vicolo dei magazzini, taverna del Gallo, scalinata della chiesa,
 * mercato del pesce, torre della guardia) e poi il molo, con la Santa Rita ormeggiata in fondo.
 * La telecamera sta sull'acqua e guarda verso terra: in basso, il bordo di pietra e il mare. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set;
  /* Il disegno di questo luogo è scritto in «unità di disegno»: una vale D centimetri. Così le misure sono vere
   * (la porta della taverna due metri, un piano quasi quattro) senza riscrivere ogni numero. Ciò che usa la regia
   * (punti, arrivi, lumi, attori) è in centimetri: lo converte cm(). */
  var D = 1.55, WD = 2800, MOLO = 1380, W = Math.round(WD * D);
  function cm(v) { return Math.round(v * D); }
  function inScala(html) { return '<g transform="scale(' + D + ')">' + html + '</g>'; }
  function puntiCm(o) { var q = {}, k, p; for (k in o) { p = o[k]; q[k] = { x: cm(p.x), y: cm(p.y), w: cm(p.w), h: cm(p.h), nome: p.nome, sta: cm(p.sta), dir: p.dir }; } return q; }
  function arriviCm(o) { var q = {}, k; for (k in o) q[k] = [cm(o[k][0]), o[k][1]]; return q; }

  /* ---------- pezzi ricorrenti ---------- */
  function finestra(x, y, w, h, vetro) {
    return r(x - 4, y - 4, w + 8, h + 8, '#E0D8C4') + r(x, y, w, h, vetro || '#2B3442') + r(x + w / 2 - 1, y, 2, h, '#E0D8C4') + r(x, y + h * 0.45, w, 2, '#E0D8C4') + r(x - 6, y + h + 4, w + 12, 4, '#B3A88F');
  }
  function botte(x, y, h) {  // y: la base
    var w = h * 0.72;
    return pg((x) + ',' + y + ' ' + (x - w * 0.08) + ',' + (y - h / 2) + ' ' + x + ',' + (y - h) + ' ' + (x + w) + ',' + (y - h) + ' ' + (x + w * 1.08) + ',' + (y - h / 2) + ' ' + (x + w) + ',' + y, '#7A5638') +
      r(x - w * 0.05, y - h * 0.8, w * 1.1, h * 0.07, '#3E3A36') + r(x - w * 0.05, y - h * 0.27, w * 1.1, h * 0.07, '#3E3A36') + r(x + w * 0.62, y - h, w * 0.3, h, '#5E4029', ' opacity=".6"');
  }
  function cassa(x, y, w, h, c) { return r(x, y - h, w, h, c || '#8E6E4A') + r(x, y - h, w, 3, '#A88660') + r(x + w * 0.3, y - h, 3, h, '#6E5236') + r(x + w * 0.7, y - h, 3, h, '#6E5236'); }
  function bitta(x) { return pg((x - 9) + ',-6 ' + (x - 7) + ',-24 ' + (x - 11) + ',-30 ' + (x + 11) + ',-30 ' + (x + 7) + ',-24 ' + (x + 9) + ',-6', '#3E3A36') + r(x - 11, -31, 22, 3, '#57524C'); }
  function palo(x, alto) { return r(x - 3, -alto, 6, alto - 4, '#4A3828') + r(x - 3, -alto, 2, alto - 4, '#5E4A36') + r(x, -alto - 2, 22, 4, '#3E3A36') + r(x + 18, -alto + 2, 2, 8, '#3E3A36') + r(x + 13, -alto + 10, 12, 16, '#3E3A36') + r(x + 15, -alto + 12, 8, 12, '#5A5046'); }

  K.definisci('banchina', {
    W: W, limiti: [cm(70), cm(2690)], parLontano: 0.1, parMedio: 0.42, parVicino: 1.3,
    suolo: 18,   // chi cammina sta 33 cm davanti alle facciate: fra i piedi e il muro si vede il selciato
    punti: puntiCm({
      capitaneria: { x: 192, y: -196, w: 100, h: 196, nome: 'La capitaneria del porto', sta: 242 },
      vicolo: { x: 424, y: -250, w: 92, h: 250, nome: 'Il vicolo dei magazzini', sta: 470 },
      gallo: { x: 630, y: -150, w: 80, h: 150, nome: 'La taverna del Gallo', sta: 670 },
      scalinata: { x: 904, y: -230, w: 92, h: 230, nome: 'La scalinata della chiesa dei marinai', sta: 950 },
      facchini: { x: 1150, y: -200, w: 130, h: 200, nome: 'I facchini', sta: 1132, dir: 1 },
      torre: { x: 1282, y: -130, w: 66, h: 130, nome: 'La torre della guardia', sta: 1315 },
      reti: { x: 1450, y: -200, w: 230, h: 150, nome: 'Le reti', sta: 1560 },
      gru: { x: 1790, y: -310, w: 220, h: 300, nome: 'La gru', sta: 1760, dir: 1 },
      passerella: { x: 2486, y: -200, w: 136, h: 200, nome: 'La passerella della Santa Rita', sta: 2466, dir: 1 },
      fila: { x: 2404, y: -132, w: 76, h: 132, nome: 'I facchini col carico', sta: 2392, dir: 1 },
      nostromo: { x: 2524, y: -118, w: 46, h: 118, nome: 'Chi conta le casse', sta: 2470, dir: 1 },
      portello: { x: 2752, y: -178, w: 42, h: 44, nome: 'Il portello sul fianco', sta: 2686, dir: 1 },
      cima: { x: 2776, y: -118, w: 24, h: 156, nome: 'La cima dell\'ancora', sta: 2690, dir: 1 },
      indietro: { x: 1376, y: -124, w: 72, h: 124, nome: 'Verso il porto', sta: 1410 },
      santarita: { x: 2250, y: -290, w: 230, h: 170, nome: 'La Santa Rita', sta: 2230, dir: 1 }
    }),
    /* chi raggiungo qui parte da dove sta: Matteo, nel finale della legge, ai piedi della passerella */
    posizioneDi: function (id) { return id === 'matteo' ? cm(2470) : null; },
    entra: arriviCm({ inizio: [820, 1], capitaneria: [242, 1], vicolo: [470, 1], gallo: [670, 1], scalinata: [950, 1], torre: [1315, 1], passerella: [2440, -1] }),

    costruisci: function (L, P) {
      var s, i, x;

      /* ----- lontano: il mare, il promontorio col faro, due vele ----- */
      s = r(-200, -78, 1900, 180, '#6F9CC0') + r(-200, -78, 1900, 5, '#A8C6DA') +
        pg('760,-78 840,-96 930,-104 1010,-118 1090,-112 1180,-96 1300,-88 1500,-78', '#8496AA') +
        r(1046, -150, 9, 36, '#D8D2C2') + r(1043, -156, 15, 7, '#3E3A36') + r(1047, -162, 7, 6, '#E9E3D2') +
        pg('420,-80 426,-100 452,-100 460,-80', '#5A6E86') + pg('436,-100 438,-132 456,-104', '#C4CED6') +
        pg('610,-80 614,-92 630,-92 634,-80', '#5A6E86') + pg('620,-92 621,-112 632,-94', '#C4CED6');
      L.lontano.innerHTML = inScala(s);
      P.faro = K.lume(L, 0, 0, { raggio: 60, giu: 0, grad: 'gFreddo', senzaFiamma: true });   // lo sposta aggiorna(), perché sta su uno strato che scorre piano

      /* ----- medio: i tetti e il campanile dietro le case; oltre il molo, gli alberi delle barche ----- */
      s = pg('0,-330 0,-262 60,-262 60,-300 150,-300 150,-270 240,-270 240,-318 330,-318 330,-288 400,-288 400,-330', '#B9A994') +
        pg('232,-318 285,-352 338,-318', '#9A5F48') + pg('142,-270 195,-292 248,-270', '#9A5F48') +
        r(455, -330, 46, 110, '#C2B49C') + r(455, -330, 12, 110, '#AFA189') + r(468, -318, 18, 30, '#3A342E') +                 // il campanile
        pg('520,-330 520,-250 600,-250 600,-280 660,-280 660,-330', '#A99A86');
      var rnd = K.rng(7);
      for (i = 0; i < 7; i++) {
        x = 720 + i * 96 + rnd() * 30; var h = 150 + rnd() * 120;
        s += r(x, -h - 14, 4, h, '#4A3B30') + r(x - 26, -h + 12, 56, 3, '#4A3B30') + pg((x - 24) + ',' + (-h + 15) + ' ' + (x + 28) + ',' + (-h + 15) + ' ' + (x + 20) + ',' + (-h + 26) + ' ' + (x - 18) + ',' + (-h + 26), '#D8CFB8') +
          '<path d="M' + (x + 2) + ' ' + (-h - 10) + 'L' + (x - 30) + ' -14M' + (x + 2) + ' ' + (-h - 10) + 'L' + (x + 34) + ' -14" stroke="#3A2E26" stroke-width=".8" fill="none"/>';
      }
      L.medio.innerHTML = inScala(s);

      /* ----- fondo: le facciate ----- */
      s = '';
      /* la capitaneria */
      s += r(40, -330, 380, 320, '#C9BFA8') + r(40, -56, 380, 46, '#A99F88') + r(40, -202, 380, 8, '#B3A88F');
      for (i = 0; i < 4; i++) s += r(40, -110 - i * 60, 380, 2, '#BCB29A');
      s += pg('188,-10 188,-152 198,-176 220,-192 242,-196 264,-192 286,-176 296,-152 296,-10', '#8C8270') +
        pg('200,-10 200,-150 208,-168 226,-180 242,-183 258,-180 276,-168 284,-150 284,-10', '#4A3323') +
        r(241, -182, 2, 172, '#2E1F16') + r(204, -120, 76, 4, '#33241A') + r(204, -60, 76, 4, '#33241A') + ci(233, -92, 3.2, '#B9A56A') + ci(251, -92, 3.2, '#B9A56A') +
        r(178, -16, 128, 6, '#B7AD95') +
        pg('230,-232 254,-232 254,-216 242,-206 230,-216', '#8E3B2E') + r(240, -230, 4, 18, '#D9B56A') +
        r(196, -262, 92, 18, '#3E3A36') + '<text x="242" y="-249" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.6" fill="#D8CFB8">CAPITANERIA</text>' +
        finestra(84, -150, 50, 72) + finestra(346, -150, 50, 72) + finestra(84, -296, 50, 70) + finestra(216, -310, 52, 40) + finestra(346, -296, 50, 70) +
        r(408, -330, 6, 320, '#6E6A60') + r(405, -120, 12, 5, '#57524C');
      for (i = 0; i < 5; i++) s += r(88 + i * 10.5, -150, 1.6, 72, '#57524C') + r(350 + i * 10.5, -150, 1.6, 72, '#57524C');
      /* il vicolo */
      s += r(420, -330, 100, 320, '#2A2622') + pg('420,-10 520,-10 500,-44 440,-44', '#6E675A') + r(440, -210, 60, 166, '#3A342E') + r(452, -160, 36, 116, '#221E1B') +
        pg('420,-256 520,-256 520,-232 500,-244 470,-250 440,-244 420,-232', '#8C8270') + r(420, -330, 100, 76, '#9E947E');
      /* la taverna del Gallo */
      s += pg('506,-262 914,-262 892,-306 528,-306', '#8E4F3C') + r(506, -264, 408, 6, '#6E3B2C') + r(520, -258, 380, 248, '#D6B58A') + r(520, -40, 380, 30, '#B79872') +
        r(520, -258, 8, 248, '#6B4B33') + r(892, -258, 8, 248, '#6B4B33') + r(520, -166, 380, 7, '#6B4B33') + r(520, -258, 380, 6, '#6B4B33') +
        pg('528,-166 536,-166 600,-258 592,-258', '#6B4B33') + pg('884,-166 892,-166 828,-258 820,-258', '#6B4B33') +
        r(630, -146, 80, 136, '#6B4B33') + r(636, -140, 68, 130, '#4E3524') + r(669, -140, 2, 130, '#33241A') + r(640, -100, 60, 3, '#33241A') + ci(662, -78, 2.6, '#B9A56A') +
        r(554, -126, 60, 56, '#6B4B33') + r(558, -122, 52, 48, '#3A2E28') + r(583, -122, 2, 48, '#6B4B33') + r(558, -99, 52, 2, '#6B4B33') +
        r(738, -126, 60, 56, '#6B4B33') + r(742, -122, 52, 48, '#3A2E28') + r(767, -122, 2, 48, '#6B4B33') + r(742, -99, 52, 2, '#6B4B33') +
        r(818, -126, 60, 56, '#6B4B33') + r(822, -122, 52, 48, '#3A2E28') + r(847, -122, 2, 48, '#6B4B33') + r(822, -99, 52, 2, '#6B4B33') +
        r(598, -236, 42, 46, '#5E7A6A') + r(618, -236, 2, 46, '#48604F') + r(778, -236, 42, 46, '#5E7A6A') + r(798, -236, 2, 46, '#48604F') +
        r(708, -206, 44, 4, '#2E2823') + r(748, -204, 2, 10, '#2E2823') + ell(749, -180, 21, 16, '#2E2823') +
        pg('738,-174 742,-186 748,-190 752,-186 757,-190 760,-184 756,-178 760,-172 752,-170 748,-176 744,-170', '#C9423A') +
        botte(846, -10, 46) + botte(872, -10, 38) + r(556, -34, 60, 5, '#6B4B33') + r(560, -30, 4, 20, '#5E4029') + r(608, -30, 4, 20, '#5E4029');
      /* la scalinata della chiesa */
      s += r(900, -330, 100, 320, '#B9A994') + r(900, -330, 8, 320, '#A39580') + r(992, -330, 8, 320, '#A39580') + r(908, -330, 84, 110, '#9FB6CC') +
        pg('908,-220 992,-220 992,-212 908,-212', '#8C8270') + pg('930,-330 970,-330 962,-236 938,-236', '#C2B49C') + r(946, -300, 8, 22, '#3A342E');
      for (i = 0; i < 12; i++) s += r(908 + i * 2.2, -10 - (i + 1) * 17, 84 - i * 4.4, 17, i % 2 ? '#A89F8E' : '#B7AD9A') + r(908 + i * 2.2, -10 - (i + 1) * 17, 84 - i * 4.4, 3, '#C9BFA8');
      /* il magazzino basso con il banco del pesce */
      s += r(1000, -206, 250, 196, '#B0705A') + r(990, -218, 270, 14, '#7A4636') + r(1000, -44, 250, 34, '#96604C');
      for (i = 0; i < 9; i++) s += r(1000, -200 + i * 18, 250, 1.6, '#9C6250');
      s += r(1146, -156, 88, 146, '#6B4B33') + r(1152, -150, 76, 140, '#5A4030') + r(1189, -150, 2, 140, '#3E2C20') + r(1156, -96, 68, 4, '#3E2C20') +
        r(1008, -150, 4, 140, '#5A4030') + r(1100, -150, 4, 140, '#5A4030');
      for (i = 0; i < 6; i++) s += pg((1000 + i * 18.6) + ',-152 ' + (1018.6 + i * 18.6) + ',-152 ' + (1020 + i * 20.6 - 6.2) + ',-128 ' + (994 + i * 20.6) + ',-128', i % 2 ? '#E6DFCC' : '#C9423A');
      /* il pescivendolo sta dietro il banco: il suo gruppo è in centimetri, quindi annulla la scala del disegno */
      s += r(992, -129, 124, 3, '#8E3B2E') + '<g id="ban-dietroBanco" transform="scale(' + (1 / D) + ')"></g>' +
        '<g id="ban-banco">' + r(1012, -55, 92, 4.5, '#7A5C40') + r(1016, -51, 3, 41, '#5E4530') + r(1097, -51, 3, 41, '#5E4530') + r(1012, -51, 92, 14, '#6B5238') +
        '<g id="ban-pesce">' + cassa(1018, -55, 36, 10, '#8E6E4A') + cassa(1060, -55, 38, 11, '#8E6E4A') +
        ell(1028, -66, 9, 2.4, '#C4CED6') + ell(1042, -66.6, 9, 2.4, '#AEBBC6') + ell(1070, -67.4, 10, 2.6, '#C4CED6') + ell(1086, -68, 9, 2.4, '#D4DCE2') + '</g></g>';
      /* la torre della guardia */
      s += r(1262, -330, 106, 320, '#A9A294') + r(1262, -330, 16, 320, '#98917F') + r(1352, -330, 16, 320, '#BDB6A6') + r(1256, -30, 118, 20, '#8F8878') +
        pg('1286,-10 1286,-104 1296,-122 1315,-130 1334,-122 1344,-104 1344,-10', '#7F786A') + pg('1292,-10 1292,-102 1300,-116 1315,-122 1330,-116 1338,-102 1338,-10', '#3E2C20') +
        r(1312, -236, 6, 36, '#2B2622') + r(1262, -262, 106, 4, '#98917F');
      /* le cose sul molo: reti, gru, botti */
      s += r(1458, -196, 5, 186, '#5A4030') + r(1558, -200, 5, 190, '#5A4030') + r(1668, -196, 5, 186, '#5A4030') +
        '<path d="M1460 -192Q1510 -176 1560 -196Q1615 -174 1670 -192L1670 -80Q1640 -66 1614 -84Q1588 -62 1560 -80Q1534 -60 1508 -82Q1484 -64 1460 -84Z" fill="#7E8C7A" opacity=".55"/>' +
        '<path d="M1460 -160Q1510 -144 1560 -164Q1615 -142 1670 -160M1460 -126Q1510 -110 1560 -130Q1615 -108 1670 -126M1490 -184L1490 -74M1525 -182L1525 -70M1592 -186L1592 -72M1632 -182L1632 -76" stroke="#5E6C5A" stroke-width=".8" fill="none" opacity=".7"/>';
      for (i = 0; i < 7; i++) s += ci(1474 + i * 30, -78 + (i % 2) * 8, 3, '#C9423A');
      s += bitta(1420) + bitta(2140) +
        r(1852, -24, 96, 14, '#5A4030') + r(1894, -300, 12, 280, '#5A4030') + r(1894, -300, 4, 280, '#6B4B33') + pg('1898,-298 2004,-250 2004,-240 1898,-282', '#6B4B33') + pg('1900,-200 1960,-262 1966,-258 1906,-196', '#5A4030') +
        '<circle cx="1862" cy="-78" r="56" fill="none" stroke="#6B4B33" stroke-width="9"/><circle cx="1862" cy="-78" r="56" fill="none" stroke="#7E5C40" stroke-width="2"/>' +
        '<path d="M1862 -134L1862 -22M1806 -78L1918 -78M1822 -118L1902 -38M1822 -38L1902 -118" stroke="#5A4030" stroke-width="4"/>' + ci(1862, -78, 7, '#3E3A36') +
        '<path d="M2002 -246L2002 -132" stroke="#2E2823" stroke-width="1.6"/><g id="ban-carico">' + pg('1986,-132 2018,-132 2026,-96 1978,-96', '#8E7A5A') + r(1978, -116, 48, 3, '#6E5E42') + '</g>' +
        botte(2040, -10, 50) + botte(2078, -10, 50) + botte(2058, -60, 44) + cassa(2180, -10, 60, 40) + cassa(2190, -50, 44, 30, '#7E6040');
      /* la Santa Rita: la poppa verso terra, il resto dello scafo esce di scena. Sta in un gruppo suo: nel finale salpa */
      s += '<g id="ban-nave">';
      s += r(2396, -330, 8, 60, '#3E2C20') + r(2684, -330, 12, 160, '#3E2C20') + r(2686, -330, 4, 160, '#553D2C') +
        r(2326, -324, 150, 5, '#3E2C20') + pg('2332,-319 2470,-319 2462,-304 2340,-304', '#D8CFB8') + r(2590, -300, 200, 6, '#3E2C20') + pg('2598,-294 2784,-294 2774,-274 2608,-274', '#D8CFB8') +
        '<path d="M2400 -330L2352 -284M2400 -330L2448 -276M2690 -330L2630 -182M2690 -330L2750 -180M2690 -330L2660 -182M2690 -330L2722 -180" stroke="#2B2622" stroke-width="1" fill="none"/>' +
        '<path d="M2640 -200L2740 -200M2648 -230L2732 -230M2658 -260L2722 -260" stroke="#2B2622" stroke-width=".8" fill="none"/>' +
        pg('2264,-10 2250,-120 2246,-250 2262,-284 2470,-270 2480,-176 2800,-170 2800,-10', '#4A3526') +
        pg('2250,-120 2800,-104 2800,-94 2250,-110', '#33241A') + pg('2247,-192 2478,-178 2478,-168 2247,-182', '#33241A') + pg('2247,-236 2474,-224 2474,-212 2247,-224', '#B08A4A') +
        pg('2264,-10 2258,-60 2800,-52 2800,-10', '#3A2A1E') +
        r(2262, -294, 208, 4, '#33241A') + r(2480, -188, 320, 4, '#33241A');
      for (i = 0; i < 9; i++) s += r(2268 + i * 24, -292, 3, 12, '#33241A');
      for (i = 0; i < 12; i++) s += r(2500 + i * 26, -186, 3, 12, '#33241A');
      for (i = 0; i < 3; i++) s += r(2272 + i * 27, -216, 18, 22, '#B08A4A') + r(2274 + i * 27, -214, 14, 18, '#2B2622');
      s += r(2364, -214, 100, 18, '#33241A') + '<text x="2414" y="-201" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" letter-spacing="1.4" fill="#D9B56A">SANTA RITA</text>' +
        r(2252, -318, 4, 30, '#33241A') + r(2246, -330, 16, 16, '#3E3A36') + r(2249, -327, 10, 11, '#6A5E4E') +
        r(2700, -150, 22, 26, '#2B2622') + r(2760, -148, 22, 26, '#141210') + pg('2760,-148 2782,-148 2788,-168 2766,-168', '#4A3526') +
        '<path d="M2796 -118Q2799 -40 2800 40" stroke="#C9B892" stroke-width="1.4" fill="none"/>' + r(2790, -122, 10, 6, '#2B2622') +
        pg('2496,-2 2522,-2 2614,-178 2596,-184', '#8E6E4A') + '<path d="M2504 -18L2522 -22M2520 -50L2538 -54M2537 -84L2555 -88M2554 -116L2572 -120M2571 -148L2589 -152" stroke="#6E5236" stroke-width="2.4"/>' +
        '<path d="M2492 -74Q2550 -150 2606 -236" stroke="#3A2E26" stroke-width="1.6" fill="none"/>' + r(2488, -78, 5, 74, '#4A3828') + r(2602, -240, 4, 56, '#33241A');
      s += '</g>';

      /* ----- il bordo della banchina e l'acqua ----- */
      s += r(0, 34, WD, 60, '#4F7FA6') + '<g id="ban-onde" fill="#8FB4D0" opacity=".5" transform="scale(' + (1 / D) + ')"></g>' +
        r(0, -10, MOLO, 36, '#A89F8E') + r(0, 23, MOLO, 3, '#C4BBA8') + r(0, 26, MOLO, 34, '#7C7466') + r(0, 42, MOLO, 1.6, '#6A6256') + r(0, 54, MOLO, 7, '#4E5A48') +
        r(MOLO, -10, WD - MOLO, 36, '#9A7B58') + r(MOLO, 23, WD - MOLO, 11, '#6B5238') + r(MOLO, 34, WD - MOLO, 26, '#1C2530');
      for (x = 30; x < MOLO; x += 62) s += r(x, -10, 1.5, 33, '#978E7D');
      for (x = 60; x < MOLO; x += 124) s += r(x, 34, 1.5, 9, '#6A6256');
      for (x = MOLO + 28; x < WD; x += 30) s += r(x, -10, 1.2, 33, '#7E6446');
      for (x = MOLO + 20; x < WD; x += 140) s += r(x, 30, 14, 60, '#4A3828') + r(x, 30, 4, 60, '#5E4A36');
      for (x = 150; x < MOLO; x += 290) s += '<circle cx="' + x + '" cy="40" r="5" fill="none" stroke="#3E3A36" stroke-width="2"/>';
      L.fondo.innerHTML = inScala(s);

      /* ----- primo piano: ciò che sta fra chi cammina e noi ----- */
      /* tutto ciò che sta qui è sul ciglio della banchina, più avanti di chi cammina */
      s = '<g transform="translate(0 12)">' + cassa(1236, 4, 40, 30, '#7E6040') + botte(1180, 6, 40) +
        '<g id="ban-braciere">' + pg('1196,6 1200,-14 1228,-14 1232,6', '#2E2823') + r(1198, -18, 32, 5, '#3E3A36') + r(1203, 6, 3, 6, '#2E2823') + r(1222, 6, 3, 6, '#2E2823') + '</g>' +
        palo(1620, 214) + palo(2060, 214) + bitta(1760) + bitta(2460) +
        '<path d="M1760 -24Q1700 30 1640 26" stroke="#5E4A36" stroke-width="3" fill="none"/>' + cassa(1500, 8, 54, 36) + cassa(1512, -28, 34, 24, '#7E6040') + '</g>';
      L.primo.innerHTML = inScala(s);

      /* ----- molto vicino: le bricole e una cima, nere ----- */
      s = '';
      [260, 1150, 2010, 2780, 3420].forEach(function (bx, k) {
        s += pg((bx) + ',96 ' + (bx + 2) + ',-34 ' + (bx + 12) + ',-44 ' + (bx + 22) + ',-34 ' + (bx + 24) + ',96', '#0A0D13') + r(bx - 2, -8, 28, 7, '#0A0D13');
        if (k % 2 === 0) s += '<path d="M' + (bx + 24) + ' -4Q' + (bx + 70) + ' 70 ' + (bx + 190) + ' 96" stroke="#0A0D13" stroke-width="4" fill="none"/>';
      });
      L.vicino.innerHTML = inScala(s);

      /* ----- astri ----- */
      L.astri.innerHTML = '<g id="ban-stelle"></g>' + ci(900, K.SUOLO - 96, 30, '#FFF1D0', ' id="ban-sole"') + '<g id="ban-luna">' + ci(930, 150, 22, '#EFE9CF') + ci(938, 144, 19, '#93A8D8', ' id="ban-lunaOmbra"') + '</g>' +
        '<g id="ban-gabbiani" stroke="#F4F1E8" stroke-width="1.6" fill="none" stroke-linecap="round"></g>';
      var st = L.q('#ban-stelle'), rs = K.rng(31);
      for (i = 0; i < 46; i++) el('circle', { cx: (rs() * K.VW).toFixed(0), cy: (K.SU + 6 + rs() * 190).toFixed(0), r: (0.6 + rs() * 0.9).toFixed(1), fill: '#F4F1E8', opacity: (0.4 + rs() * 0.6).toFixed(2) }, st);
      P.gabbiani = [0, 1, 2].map(function (k) { return { n: el('path', {}, L.q('#ban-gabbiani')), fase: k * 2.1, y: K.SU + 50 + k * 34, v: 26 + k * 9 }; });

      /* ----- le luci ----- */
      P.lumi = [
        K.lume(L, cm(304), cm(-150), { raggio: 170, giu: 60, forza: 0.8 }), K.lume(L, cm(724), cm(-168), { raggio: 170, giu: 60, forza: 0.8 }), K.lume(L, cm(1354), cm(-150), { raggio: 160, giu: 60, forza: 0.8 }),
        K.lume(L, cm(1639), cm(-184), { raggio: 200, giu: 150, forza: 0.85, davanti: true }), K.lume(L, cm(2079), cm(-184), { raggio: 200, giu: 150, forza: 0.85, davanti: true }), K.lume(L, cm(2254), cm(-322), { raggio: 140, giu: 30, forza: 0.8 }),
        K.lume(L, cm(2490), cm(-84), { raggio: 160, giu: 50, forza: 0.8 })
      ];
      P.brace = K.lume(L, cm(1214), cm(-8), { raggio: 160, giu: 0, grad: 'gFuoco', senzaFiamma: true, forza: 0.85 });
      /* i sostegni dei lumi a muro e il lume in cima alla passerella */
      L.fondo.firstChild.insertAdjacentHTML('beforeend', r(296, -160, 12, 3, '#3E3A36') + r(299, -158, 10, 16, '#3E3A36') + r(716, -178, 12, 3, '#3E3A36') + r(719, -176, 10, 16, '#3E3A36') +
        r(1346, -160, 12, 3, '#3E3A36') + r(1349, -158, 10, 16, '#3E3A36') + r(2485, -94, 10, 16, '#3E3A36'));
      /* finestre accese della taverna e della poppa, e i riflessi sull'acqua: sopra il velo */
      s = '<g id="ban-vetri" opacity="0">' + r(558, -122, 52, 48, '#FFC56A') + r(742, -122, 52, 48, '#FFC56A') + r(822, -122, 52, 48, '#FFB85A') +
        r(583, -122, 2, 48, '#6B4B33') + r(767, -122, 2, 48, '#6B4B33') + r(847, -122, 2, 48, '#6B4B33') + r(558, -99, 52, 2, '#6B4B33') + r(742, -99, 52, 2, '#6B4B33') + r(822, -99, 52, 2, '#6B4B33');
      for (i = 0; i < 3; i++) s += r(2274 + i * 27, -214, 14, 18, '#FFC56A');
      s += '</g><g id="ban-riflessi" opacity="0">';
      [[304, '#FFD99A'], [584, '#FFC56A'], [724, '#FFD99A'], [768, '#FFC56A'], [848, '#FFC56A'], [1214, '#FF9A4A'], [1354, '#FFD99A'], [1639, '#FFD99A'], [2079, '#FFD99A'], [2298, '#FFC56A'], [2490, '#FFD99A']].forEach(function (c) {
        for (var k = 0; k < 4; k++) s += r(c[0] - 7 - k * 3, 62 + k * 7, 14 + k * 6, 2.6, c[1], ' opacity="' + (0.5 - k * 0.09) + '"');
      });
      s += '</g>';
      L.sopra.insertAdjacentHTML('beforeend', inScala(s));
      L.davanti.insertAdjacentHTML('beforeend', '<g transform="scale(' + D + ') translate(0 12)"><g id="ban-fuoco" opacity="0">' + pg('1204,-18 1208,-30 1212,-22 1216,-36 1220,-24 1224,-30 1226,-18', '#FFB05A') + pg('1210,-18 1214,-27 1219,-18', '#FFE9B0') + '</g></g>');
      /* la luna fa un chiarore largo su tutta la scena, più forte verso il mare */
      P.chiaro = el('rect', { x: 0, y: -520, width: W, height: 680, fill: '#000', opacity: 0 }, L.buchi);

      /* le onde: righe chiare che scivolano */
      var on = L.q('#ban-onde'), ro = K.rng(5);
      P.onde = [];
      for (i = 0; i < 60; i++) P.onde.push({ n: el('rect', { height: 2 }, on), x: ro() * W, y: cm(62) + ro() * cm(26), w: 28 + ro() * 70, v: 6 + ro() * 13, f: ro() * 6 });

      /* ----- la gente del porto ----- */
      var A = P.attori;
      A.pescivendolo = new K.Attore('pescivendolo', Costumi.pescivendolo); A.pescivendolo.entra(P, cm(1058), 1); A.pescivendolo.y = -6;
      A.facchino = new K.Attore('facchino', Costumi.facchino); A.facchino.entra(P, cm(1186), -1);
      A.facchino2 = new K.Attore('facchino2', Costumi.facchino2); A.facchino2.entra(P, cm(1252), -1);
      L.q('#ban-dietroBanco').appendChild(A.pescivendolo.g); A.pescivendolo.ombra.setAttribute('visibility', 'hidden');
      /* Teodoro, per l'agguato; il nostromo (di notte la guardia) ai piedi della passerella, dove conta le casse; i facchini in fila col carico */
      A.teodoro = new K.Attore('ban-teodoro', Costumi.teodoro); A.teodoro.entra(P, cm(1500), -1);
      A.teodoro.gOggetto.innerHTML = '<g id="ban-coltello"><rect x="-1" y="-1.6" width="9" height="3.2" fill="#4A3323"/><polygon points="8,-1.4 24,-0.4 8,1.4" fill="#C9C6BC"/></g>';
      A.nostromo = new K.Attore('ban-nostromo', Costumi.nostromo); A.nostromo.entra(P, cm(2546), -1); A.nostromo.y = 6;
      A.bordo = new K.Attore('ban-bordo', Costumi.marinaio3); A.bordo.entra(P, cm(2546), -1); A.bordo.y = 6;
      A.carico1 = new K.Attore('ban-carico1', Costumi.scaricatore1); A.carico1.entra(P, cm(2420), 1);
      A.carico2 = new K.Attore('ban-carico2', Costumi.scaricatore2); A.carico2.entra(P, cm(2350), 1);
      [A.carico1, A.carico2].forEach(function (a) { a.gOggetto.innerHTML = '<g class="ban-cassa">' + r(-24, -30, 48, 30, '#8E6E4A') + r(-24, -30, 48, 3, '#A88660') + r(-10, -30, 3, 30, '#6E5236') + r(8, -30, 3, 30, '#6E5236') + '</g>'; });
      P.teo = { x: cm(1500), clip: 0 }; P.salpa = 0;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, lamp = lu.lampade, i, A = P.attori;
      for (i = 0; i < P.lumi.length; i++) K.lumeAcceso(P.lumi[i], lamp, t);
      /* il braciere dei facchini: acceso di sera e di notte */
      var br = Math.max(0, (lamp - 0.5) * 2);
      K.lumeAcceso(P.brace, br, t);
      set(L.q('#ban-fuoco'), 'opacity', br.toFixed(2));
      if (br > 0.05) L.q('#ban-fuoco').setAttribute('transform', 'translate(0 ' + (0.8 * Math.sin(t * 13)).toFixed(2) + ')');
      set(L.q('#ban-vetri'), 'opacity', Math.min(1, lamp * 1.25).toFixed(2));
      set(L.q('#ban-riflessi'), 'opacity', (lamp * 0.8).toFixed(2));
      set(P.chiaro, 'opacity', (0.13 * lu.luna).toFixed(3));
      /* il faro gira: si vede solo col buio */
      var fx = cm(1050) - S.cam * 0.1 + S.cam, fy = cm(-159), giro = Math.max(0, Math.sin(t * 0.9));
      P.faro.alone.setAttribute('cx', fx.toFixed(1)); P.faro.alone.setAttribute('cy', fy); P.faro.buco.setAttribute('cx', fx.toFixed(1)); P.faro.buco.setAttribute('cy', fy);
      set(P.faro.alone, 'opacity', (lamp * giro * 0.9).toFixed(2)); set(P.faro.buco, 'opacity', (lamp * giro * 0.5).toFixed(2));
      /* astri */
      set(L.q('#ban-stelle'), 'opacity', lu.stelle.toFixed(2));
      set(L.q('#ban-sole'), 'opacity', lu.sole.toFixed(2));
      set(L.q('#ban-luna'), 'opacity', lu.luna.toFixed(2));
      set(L.q('#ban-lunaOmbra'), 'fill', lu.cielo[0]);
      var giorno = 1 - Math.min(1, lamp * 1.4);
      for (i = 0; i < P.gabbiani.length; i++) {
        var gb = P.gabbiani[i], gx = ((t * gb.v + i * 400) % (K.VW + 200)) - 100, gy = gb.y + 10 * Math.sin(t * 0.6 + gb.fase), al = 5 * Math.sin(t * 5 + gb.fase);
        gb.n.setAttribute('d', 'M' + (gx - 9).toFixed(1) + ' ' + (gy - al).toFixed(1) + 'Q' + (gx - 4).toFixed(1) + ' ' + (gy - 3).toFixed(1) + ' ' + gx.toFixed(1) + ' ' + gy.toFixed(1) + 'Q' + (gx + 4).toFixed(1) + ' ' + (gy - 3).toFixed(1) + ' ' + (gx + 9).toFixed(1) + ' ' + (gy - al).toFixed(1));
        set(gb.n, 'opacity', (giorno * 0.9).toFixed(2));
      }
      /* onde */
      for (i = 0; i < P.onde.length; i++) {
        var o = P.onde[i], ox = (o.x + t * o.v) % W;
        if (ox < S.cam - 120 || ox > S.cam + S.largo + 20) { set(o.n, 'display', 'none'); continue; }
        set(o.n, 'display', 'inline');
        o.n.setAttribute('x', ox.toFixed(1)); o.n.setAttribute('y', (o.y + 0.8 * Math.sin(t * 1.3 + o.f)).toFixed(1)); o.n.setAttribute('width', (o.w * (0.7 + 0.3 * Math.sin(t * 0.8 + o.f))).toFixed(1));
      }
      L.q('#ban-carico').setAttribute('transform', 'rotate(' + (1.6 * Math.sin(t * 0.9)).toFixed(2) + ' 2002 -246)');
      /* il mercato del pesce c'è solo all'alba; di notte resta un facchino solo, accanto al braciere */
      var alba = S.momento === 'alba', notte = S.momento === 'notte';
      set(L.q('#ban-pesce'), 'display', alba ? 'inline' : 'none');
      set(A.pescivendolo.g, 'display', alba ? 'inline' : 'none'); set(A.pescivendolo.ombra, 'display', alba ? 'inline' : 'none');
      set(A.facchino2.g, 'display', notte ? 'none' : 'inline'); set(A.facchino2.ombra, 'display', notte ? 'none' : 'inline');
      if (alba) { A.pescivendolo.posa(SRPose.gesticola(t * 0.8, { fase: 0.3 })); A.pescivendolo.metti(); }
      var gesto = P.scena && P.scena.facchino;   // la regia può far fare un gesto al facchino
      A.facchino.posa(gesto ? gesto(t) : SRPose.fermo(t, { braccia: 'conserte', fase: 0.1, testa: 1 })); A.facchino.metti();
      if (!notte) { A.facchino2.posa(SRPose.fermo(t, { braccia: 'fianchi', fase: 0.6 })); A.facchino2.metti(); }
      var sc = P.scena || {}, salpa = !!sc.salpa;
      /* la nave che salpa: scivola verso il largo, e coi suoi lumi spenti non resta che l'acqua */
      if (salpa) P.salpa = Math.min(1, P.salpa + S.dt / 9); else P.salpa = 0;
      L.q('#ban-nave').setAttribute('transform', P.salpa ? 'translate(' + (Rig.ease(P.salpa) * 700).toFixed(1) + ' 0)' : '');
      if (P.salpa) { set(P.lumi[5].alone, 'opacity', 0); set(P.lumi[5].buco, 'opacity', 0); set(P.lumi[6].alone, 'opacity', 0); set(P.lumi[6].buco, 'opacity', 0); }
      /* a bordo: di giorno il nostromo conta le casse, di notte c'è solo la guardia */
      vedi(A.nostromo, !notte && !salpa); vedi(A.bordo, notte && !salpa);
      if (!notte && !salpa) { A.nostromo.posa(SRPose.fermo(t, { fase: 0.2, testa: -8, braccia: 'conserte' })); A.nostromo.metti(); }
      if (notte && !salpa) { A.bordo.posa(SRPose.fermo(t, { fase: 0.5, braccia: 'conserte' })); A.bordo.metti(); }
      /* i facchini in fila ai piedi della passerella, con la cassa in spalla */
      [A.carico1, A.carico2].forEach(function (a, k) {
        var c = !notte && !salpa; vedi(a, c); if (!c) return;
        var pz = SRPose.fermo(t, { fase: 0.3 + k * 0.4, curvo: 0.25 }), rx = pz.root[0], ry = pz.root[1];
        Rig.armIK(pz, 'N', [rx + 8, ry + 78], 175); Rig.armIK(pz, 'F', [rx + 2, ry + 80], 170);
        a.posa(pz); a.metti();
        a.gOggetto.firstChild.setAttribute('transform', 'translate(' + (rx + 4).toFixed(1) + ' ' + (-(ry + 84)).toFixed(1) + ')');
      });
      /* Teodoro: l'agguato, a terra, che scappa o che se ne va contento */
      var te = A.teodoro, ts = sc.teodoro;
      vedi(te, !!ts && !sc.teodoroVia);
      if (ts && !sc.teodoroVia) {
        var col = L.q('#ban-coltello');
        if (ts === 'a terra') {
          te.posa(SRPose.fermo(0, { testa: -10 }));
          te.g.setAttribute('transform', 'translate(' + (P.teo.x - 90).toFixed(1) + ' -16) rotate(90)');
          te.ombra.setAttribute('cx', P.teo.x.toFixed(1)); te.ombra.setAttribute('rx', 60);
          set(col, 'display', 'none');
        } else if (ts === 'scappa' || ts === 'via') {
          var corre = ts === 'scappa', v = corre ? 300 : 120;
          P.teo.x += v * S.dt; P.teo.clip = (P.teo.clip + v * S.dt / (corre ? 210 : Rig.WALK_LENGTH)) % 1;
          te.x = P.teo.x; te.dir = 1; te.posa(corre ? Rig.CLIPS.run.pose(P.teo.clip) : Rig.CLIPS.walk.pose(P.teo.clip)); te.ombra.setAttribute('rx', 27); te.metti();
          set(col, 'display', 'none');
          if (P.teo.x > S.cam + S.largo + 80) sc.teodoroVia = true;
        } else {
          if (sc.teodoroX != null) { P.teo.x = sc.teodoroX; sc.teodoroX = null; }
          te.x = P.teo.x; te.dir = sc.teodoroDir || -1; te.ombra.setAttribute('rx', 27);
          var pt = SRPose.fermo(t, { fase: 0.4, testa: ts === 'conta' ? -18 : 2 }), tx = pt.root[0], ty = pt.root[1];
          if (ts === 'conta') { Rig.armIK(pt, 'N', [tx + 20, ty + 22], 70); Rig.armIK(pt, 'F', [tx + 22, ty + 20], 80); set(col, 'display', 'none'); }
          else { Rig.armIK(pt, 'N', [tx + 18, ty + 6], 20); set(col, 'display', 'inline'); col.setAttribute('transform', 'translate(' + (tx + 18).toFixed(1) + ' ' + (-(ty + 4)).toFixed(1) + ') rotate(70)'); }
          te.posa(pt); te.metti();
        }
      }
    }
  });
  function vedi(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
})();
