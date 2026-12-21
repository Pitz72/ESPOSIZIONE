/* La taverna del Gallo: una stanza bassa e fumosa, vista in sezione come l'archivio. Misure vere, in centimetri:
 * soffitto a 2 metri e 90 con le travi più in basso, porta di 2 metri, banco a 105 cm, tavoli a 76, panche a 46.
 * Chiaroscuro alla Rembrandt: focolare ruggente a sinistra, fumo caldo sotto le travi e ombre fitte sugli angoli. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set;
  var W = 1460, X0 = 20, X1 = 1440, TETTO = -290, BASE = -30, FONDO = 112, DIETRO = -16;
  var BANCO = { x0: 556, x1: 846, alto: 105, y: -8 };
  var T1 = { x: 1014, y: -12 }, T2 = { x: 1292, y: -12 };
  var LANTERNE = [270, 720, 1130, 1300];

  function tavolo(t) {
    var x = t.x, y = t.y, s = '';
    s += ell(x + 46, y + 2, 74, 8, '#0D0805', ' opacity=".42"') +
      r(x - 36, y - 47, 28, 6.5, '#66462E') + r(x - 36, y - 47, 28, 2, '#926E4E', ' opacity=".6"') +
      r(x - 33, y - 40.5, 5, 40.5, '#462E1E') + r(x - 15, y - 40.5, 5, 40.5, '#462E1E') +
      r(x + 100, y - 47, 28, 6.5, '#66462E') + r(x + 100, y - 47, 28, 2, '#926E4E', ' opacity=".6"') +
      r(x + 103, y - 40.5, 5, 40.5, '#462E1E') + r(x + 121, y - 40.5, 5, 40.5, '#462E1E') +
      r(x - 2, y - 77, 96, 8.5, '#765339') + r(x - 2, y - 77, 96, 2.6, '#9F7957') +
      r(x + 7, y - 68.5, 7, 68.5, '#4F3523') + r(x + 78, y - 68.5, 7, 68.5, '#4F3523') +
      r(x + 12, y - 31, 68, 5, '#3E281A') + r(x + 12, y - 31, 68, 1.5, '#684730', ' opacity=".55"');
    return s;
  }
  function boccale(x, y, k) {
    var col = k || '#8C8270';
    return r(x - 4.2, y - 11.5, 8.4, 11.5, col) + r(x - 3, y - 11.5, 2.2, 11.5, '#C4B9A5', ' opacity=".48"') +
      r(x + 4, y - 9.5, 3.2, 6.5, 'none', ' stroke="' + col + '" stroke-width="1.6"') +
      r(x - 4.2, y - 11.5, 8.4, 2.5, '#EFE8D4', ' opacity=".78"');
  }
  function candelaTavolo(x, y) {
    return r(x - 4.5, y - 2, 9, 2, '#B5944E') + r(x - 1.8, y - 11, 3.6, 9, '#EAE0C8') + r(x - 0.5, y - 13, 1, 2, '#2B1E14');
  }

  K.definisci('gallo', {
    W: W, interno: true, scatola: [X0, TETTO, X1 - X0, FONDO - TETTO], limiti: [80, 1400],
    luci: {
      alba: { tinta: '#58485C', forza: 0.62, fuori: '#F2C595', fuoco: 0.68, lanterne: 0.56, fumo: '#94867E' },
      giorno: { tinta: '#766554', forza: 0.46, fuori: '#D0E0EC', fuoco: 0.55, lanterne: 0.34, fumo: '#A29486' },
      sera: { tinta: '#50343A', forza: 0.66, fuori: '#E2925E', fuoco: 1.0, lanterne: 1.0, fumo: '#847066' },
      notte: { tinta: '#131628', forza: 0.90, fuori: '#7286BE', fuoco: 1.0, lanterne: 0.90, fumo: '#5A5060' }
    },
    punti: {
      porta: { x: 40, y: -250, w: 116, h: 250, nome: 'La porta', sta: 98 },
      camino: { x: 296, y: -210, w: 170, h: 200, nome: 'Il camino', sta: 384 },
      teodoro: { x: 476, y: -206, w: 64, h: 194, nome: 'L\'uomo con la cicatrice', sta: 430, dir: 1 },
      zeno: { x: 650, y: -214, w: 104, h: 116, nome: 'Zeno', sta: 640, dir: 1 },
      botti: { x: 858, y: -190, w: 104, h: 168, nome: 'Le botti', sta: 880 },
      tavolo: { x: 974, y: -160, w: 172, h: 160, nome: 'Un tavolo', sta: 960, dir: 1 },
      angolo: { x: 1150, y: -150, w: 70, h: 150, nome: 'L\'angolo', sta: 1164, dir: 1 },
      marinai: { x: 1252, y: -200, w: 176, h: 200, nome: 'Il tavolo in fondo', sta: 1224, dir: 1 }
    },
    entra: { porta: [98, 1] },

    costruisci: function (L, P) {
      var s = '', i, x, rnd = K.rng(23);
      /* 1. Gradienti Rembrandt e muro affumicato con mattoni a vista, boiserie scura e lastricato */
      s += '<defs>' +
        '<linearGradient id="gal-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#42352A"/>' +
          '<stop offset=".26" stop-color="#76604A"/>' +
          '<stop offset=".68" stop-color="#91765A"/>' +
          '<stop offset="1" stop-color="#65503C"/>' +
        '</linearGradient>' +
        '<linearGradient id="gal-boiserieG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#563B28"/>' +
          '<stop offset=".5" stop-color="#3C281B"/>' +
          '<stop offset="1" stop-color="#22150D"/>' +
        '</linearGradient>' +
        '<linearGradient id="gal-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#534436"/>' +
          '<stop offset=".5" stop-color="#3D3126"/>' +
          '<stop offset="1" stop-color="#231B15"/>' +
        '</linearGradient>' +
        '<linearGradient id="gal-caminoG" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#4B4138"/>' +
          '<stop offset=".45" stop-color="#796B5C"/>' +
          '<stop offset="1" stop-color="#5E5247"/>' +
        '</linearGradient>' +
        '<radialGradient id="gal-braceG" cx=".5" cy=".62" r=".62">' +
          '<stop offset="0" stop-color="#FFE88A"/>' +
          '<stop offset=".38" stop-color="#FF721C"/>' +
          '<stop offset=".75" stop-color="#8C1D08"/>' +
          '<stop offset="1" stop-color="#1A0804"/>' +
        '</radialGradient>' +
      '</defs>';

      /* muro d'intonaco caldo e fuligginoso + due brecce di mattoni nudi */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#gal-muroG)') +
        r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#patIntonaco)', ' opacity=".9"') +
        r(244, -226, 48, 34, 'url(#patMattoni)', ' opacity=".42"') +
        r(1038, -236, 78, 42, 'url(#patMattoni)', ' opacity=".38"');
      for (i = 0; i < 24; i++) {
        s += ell((X0 + rnd() * (X1 - X0)).toFixed(0), (TETTO + 110 + rnd() * 115).toFixed(0), (16 + rnd() * 30).toFixed(0), (6 + rnd() * 11).toFixed(0), '#6C543E', ' opacity=".26"');
      }
      /* fascia alta di fuliggine sotto il soffitto */
      s += r(X0, TETTO, X1 - X0, 46, '#140D08', ' opacity=".28"');

      /* boiserie a doghe di quercia + avviso/tariffario appuntato */
      s += r(X0, -116, X1 - X0, BASE + 116, 'url(#gal-boiserieG)') +
        r(X0, -116, X1 - X0, BASE + 116, 'url(#patLegnoV)', ' opacity=".3"') +
        r(X0, -120, X1 - X0, 6, '#76553B') + r(X0, -120, X1 - X0, 2, '#9E7855', ' opacity=".55"') +
        r(X0, -114, X1 - X0, 2.5, '#1D120B', ' opacity=".6"');
      for (x = X0 + 10; x < X1 - 40; x += 58) s += r(x, -108, 1.8, BASE + 108, '#2D1D12', ' opacity=".75"');
      /* editto dei prezzi appuntato sulla parete tra la porta e il camino */
      s += r(176, -108, 22, 28, '#DFD2B2', ' stroke="#7D6846" stroke-width=".8"') +
        '<path d="M180 -101H194M180 -95H192M180 -89H193" stroke="#5A452D" stroke-width=".8" opacity=".7"/>' +
        ci(187, -105, 2.2, '#8E251E');

      /* travi massicce, saette diagonali e dispensa appesa (prosciutti, treccia d'aglio, padella di rame) */
      s += r(X0, TETTO, X1 - X0, 14, '#24170E');
      for (x = X0 + 40; x < X1; x += 170) {
        s += r(x + 2, TETTO + 16, 26, 22, '#0D0804', ' opacity=".38"') +
          r(x, TETTO + 14, 24, 22, '#3B2819') + r(x, TETTO + 33, 24, 3, '#1E120A') +
          pg((x - 12) + ',' + (TETTO + 14) + ' ' + x + ',' + (TETTO + 14) + ' ' + x + ',' + (TETTO + 28), '#2E1E12') +
          pg((x + 24) + ',' + (TETTO + 14) + ' ' + (x + 36) + ',' + (TETTO + 14) + ' ' + (x + 24) + ',' + (TETTO + 28), '#2E1E12') +
          r(x + 2, TETTO + 20, 20, 3, '#1C1917');
      }
      /* due prosciutti, treccia d'aglio e padella in rame */
      [626, 662].forEach(function (px, k) {
        s += r(px, TETTO + 36, 1.5, 14 + k * 4, '#2E2823') + ell(px, TETTO + 58 + k * 4, 8.5, 13, '#5E2D22') +
          ell(px - 2, TETTO + 55 + k * 4, 3, 6, '#884B3C', ' opacity=".5"') + ci(px, TETTO + 48 + k * 4, 3.2, '#DDD0B6');
      });
      /* treccia d'aglio vicino al camino + padella di rame */
      s += r(486, TETTO + 34, 1.4, 16, '#8E7D5C') +
        ci(486.5, TETTO + 53, 3.6, '#E6DBC2') + ci(484, TETTO + 59, 3.5, '#D8CCB0') + ci(489, TETTO + 60, 3.5, '#E6DBC2') + ci(486.5, TETTO + 66, 3.2, '#D8CCB0') +
        r(512, TETTO + 34, 2, 22, '#2B241E') + ci(513, TETTO + 62, 7.5, '#9E532E') + ci(511.5, TETTO + 60.5, 4.5, '#C87846', ' opacity=".55"');

      /* pavimento in lastre di pietra scura con fuga calda e lastra del focolare */
      s += r(X0, BASE, X1 - X0, FONDO - BASE, 'url(#gal-pavG)') +
        r(X0, BASE, X1 - X0, FONDO - BASE, 'url(#patSelciato)', ' opacity=".22"') +
        r(X0, BASE, X1 - X0, 4, '#261D15', ' opacity=".85"');
      for (i = 0; i < 6; i++) s += r(X0, BASE + 8 + i * i * 3.8 + i * 7.5, X1 - X0, 1.4, '#362A1F', ' opacity=".75"');
      for (x = X0 + 30; x < X1; x += 116) {
        s += r(x, BASE + 3, 1.4, 14, '#362A1F') + r(x + 56, BASE + 19, 1.6, 22, '#362A1F') +
          r(x + 20, BASE + 48, 1.8, 30, '#362A1F') + r(x + 82, BASE + 80, 2, 34, '#362A1F');
      }
      /* pietra di focolare sporgente davanti al camino */
      s += pg('304,' + BASE + ' 458,' + BASE + ' 476,' + (BASE + 28) + ' 286,' + (BASE + 28), '#4E443B') +
        pg('304,' + BASE + ' 458,' + BASE + ' 476,' + (BASE + 28) + ' 286,' + (BASE + 28), 'none', ' stroke="#2B231C" stroke-width="1.4"');

      /* 2. Porta robusta in quercia e targa dipinta del Gallo Rosso (img/insegna_gallo.png preservata) */
      s += r(38, BASE - 214, 120, 214, '#2D1E14') +
        r(46, BASE - 206, 104, 206, '#563B2A') + r(46, BASE - 206, 104, 206, 'url(#patLegnoV)', ' opacity=".35"') +
        r(97, BASE - 206, 2, 206, '#2E1E14') +
        r(48, BASE - 168, 98, 4.5, '#26211D') + r(48, BASE - 58, 98, 4.5, '#26211D') +
        ci(56, BASE - 166, 1.4, '#6A6258') + ci(136, BASE - 166, 1.4, '#6A6258') +
        ci(56, BASE - 56, 1.4, '#6A6258') + ci(136, BASE - 56, 1.4, '#6A6258') +
        ci(138, BASE - 104, 3.6, '#D0B06A') +
        r(64, BASE - 252, 68, 30, '#221811') + '<rect x="65" y="' + (BASE - 251) + '" width="66" height="28" fill="none" stroke="#5A3D28" stroke-width="1.5"/>' +
        '<rect x="67" y="' + (BASE - 249) + '" width="62" height="24" fill="none" stroke="#8C6E42" stroke-width="1"/>' +
        '<image href="img/insegna_gallo.png" x="67" y="' + (BASE - 249) + '" width="62" height="24" preserveAspectRatio="xMidYMid meet"/>';

      /* 3. Finestrella incassata con scuri verdi aperti e davanzale */
      s += r(178, -214, 18, 60, '#26382D') + r(180, -210, 14, 52, '#354D3E') +
        r(272, -214, 18, 60, '#26382D') + r(274, -210, 14, 52, '#354D3E') +
        r(194, -220, 80, 74, '#362418') + r(198, -216, 72, 66, '#23160E') +
        r(202, -212, 64, 58, '#232D3B') +
        r(186, -150, 96, 7, '#583B26') + r(186, -150, 96, 2, '#7D583B', ' opacity=".6"');

      /* 4. Monumentale camino alla Rembrandt: cappa affumicata, arco a conci, brace ardente, paiolo fumante, cesta legna */
      s += pg('298,' + (BASE - 152) + ' 464,' + (BASE - 152) + ' 442,' + TETTO + ' 320,' + TETTO, 'url(#gal-caminoG)') +
        pg('298,' + (BASE - 152) + ' 464,' + (BASE - 152) + ' 442,' + TETTO + ' 320,' + TETTO, 'url(#patPietra)', ' opacity=".45"') +
        r(292, BASE - 160, 178, 11, '#5C402B') + r(292, BASE - 160, 178, 3, '#886545') +
        r(304, BASE - 149, 154, 149, 'url(#gal-caminoG)') + r(304, BASE - 149, 154, 149, 'url(#patPietra)', ' opacity=".48"') +
        /* fuliggine sopra l'arco e cavità focolare incandescente */
        ell(381, BASE - 134, 48, 14, '#140D09', ' opacity=".45"') +
        r(326, BASE - 108, 110, 108, '#100805') +
        ell(381, BASE - 34, 44, 34, 'url(#gal-braceG)', ' opacity=".7" id="gal-focolare-luce"') +
        /* conci dell'archivolto in pietra */
        pg('324,' + (BASE - 108) + ' 438,' + (BASE - 108) + ' 424,' + (BASE - 126) + ' 338,' + (BASE - 126), '#6F6254') +
        '<path d="M348 ' + (BASE - 126) + 'L344 ' + (BASE - 108) + 'M366 ' + (BASE - 126) + 'L364 ' + (BASE - 108) + 'M381 ' + (BASE - 127) + 'V' + (BASE - 108) + 'M396 ' + (BASE - 126) + 'L398 ' + (BASE - 108) + 'M414 ' + (BASE - 126) + 'L418 ' + (BASE - 108) + '" stroke="#2B231D" stroke-width="1.3" opacity=".75"/>' +
        /* alari in ferro, ceppi spaccati incandescenti e letto di brace */
        r(344, BASE - 24, 3, 24, '#24201E') + r(415, BASE - 24, 3, 24, '#24201E') +
        r(339, BASE - 10, 84, 8, '#2C1B12') + r(348, BASE - 15, 66, 6.5, '#4A2614') +
        ell(381, BASE - 5, 40, 5.5, '#FF5C1E', ' opacity=".85"') + ell(381, BASE - 4, 24, 3, '#FFE078', ' opacity=".85"') +
        /* catena, paiolo panciuto in ghisa e fili di vapore */
        '<path d="M381 ' + (BASE - 108) + 'V' + (BASE - 68) + '" stroke="#2E2823" stroke-width="2"/>' +
        pg('364,' + (BASE - 68) + ' 398,' + (BASE - 68) + ' 393,' + (BASE - 39) + ' 369,' + (BASE - 39), '#201C19') +
        ell(381, BASE - 68, 17, 3, '#38312C') +
        '<path d="M375 ' + (BASE - 72) + 'Q372 ' + (BASE - 84) + ' 376 ' + (BASE - 95) + 'M387 ' + (BASE - 73) + 'Q391 ' + (BASE - 85) + ' 386 ' + (BASE - 97) + '" stroke="#E8E2D4" stroke-width="1.4" fill="none" opacity=".28"/>' +
        /* mensola del camino: piatti di peltro, boccale, candeliere e anfora smaltata */
        ell(322, BASE - 172, 11, 13, '#847C70', ' stroke="#504A42" stroke-width="1"') +
        ell(342, BASE - 170, 9, 11, '#7A7266', ' stroke="#4A443C" stroke-width="1"') +
        candelaTavolo(394, BASE - 160) +
        pg('418,' + (BASE - 160) + ' 434,' + (BASE - 160) + ' 430,' + (BASE - 179) + ' 422,' + (BASE - 179), '#5A6D4A') +
        r(422, BASE - 184, 8, 5, '#4A5B3C') +
        /* cesto di vimini con ceppi di legna e attizzatoio a destra del focolare */
        pg('456,' + BASE + ' 478,' + BASE + ' 482,' + (BASE - 22) + ' 452,' + (BASE - 22), '#6B4B2F') +
        ci(460, BASE - 24, 5, '#4D321D') + ci(468, BASE - 25, 5.5, '#5E3E26') + ci(474, BASE - 23, 4.5, '#442A17') +
        '<path d="M446 ' + BASE + 'L452 ' + (BASE - 52) + '" stroke="#282320" stroke-width="2.2"/>';

      /* 5. Mensole dietro il banco e bottiglie/fiaschi con riflessi di vetro */
      s += r(562, -216, 286, 7, '#583B26') + r(562, -216, 286, 2, '#825B3D', ' opacity=".6"') +
        r(562, -170, 286, 7, '#583B26') + r(562, -170, 286, 2, '#825B3D', ' opacity=".6"');
      for (x = 574; x < 838; x += 24 + rnd() * 10) {
        var alta = rnd() > 0.45;
        if (alta) {
          var bc = rnd() > 0.5 ? '#3E523A' : '#6A3E24';
          s += r(x.toFixed(0), -246, 10, 30, bc) + r((x + 3).toFixed(0), -254, 4, 8, bc) +
            r((x + 1.5).toFixed(0), -243, 1.8, 23, '#E8F2E2', ' opacity=".28"') +
            r((x + 1).toFixed(0), -234, 8, 6, '#DFD2B0', ' opacity=".8"');
        } else {
          s += ci((x + 8).toFixed(0), -226, 9, '#9C744F') + r((x + 5.5).toFixed(0), -242, 5, 10, '#465840') +
            r((x + 1).toFixed(0), -224, 14, 7, '#B58D5E', ' opacity=".55"');
        }
        s += boccale(x + 10, -170, rnd() > 0.5 ? '#8C8270' : '#7A6E5E');
      }

      /* 6. Tre botti coricate su cavalletto con rubinetti in ottone e secchio di raccolta */
      s += r(854, -34, 122, 7, '#422B1B') + r(866, -27, 8, 27, '#342215') + r(956, -27, 8, 27, '#342215');
      [[884, -62], [944, -62], [914, -118]].forEach(function (b) {
        s += ci(b[0], b[1], 30, '#5E4029') + ci(b[0], b[1], 24, '#79573B') +
          ci(b[0], b[1], 30, 'none', ' stroke="#2E2925" stroke-width="3.2"') +
          ci(b[0], b[1], 17, 'none', ' stroke="#4E3422" stroke-width="1.4"') +
          r(b[0] - 2.5, b[1] + 16, 5, 10, '#CFA85C') + ci(b[0], b[1] + 16, 3, '#A6803B');
      });
      /* secchiello in legno sotto la botte sinistra */
      s += pg('876,' + BASE + ' 892,' + BASE + ' 894,' + (BASE - 14) + ' 874,' + (BASE - 14), '#583B26') + r(874, BASE - 11, 20, 2, '#2B2622');

      /* 7. Angolo destro: botte, mensola, stampa marinaresca incorniciata e rete da pesca appesa */
      s += K.botte(1146, 0, 46) +
        r(1186, -152, 60, 6, '#583B26') + boccale(1206, -152) + r(1224, -172, 10, 20, '#56362B') +
        /* stampa marinara incorniciata sopra l'angolo */
        r(1178, -240, 64, 48, '#3B2618') + r(1183, -235, 54, 38, '#D8C7A2') +
        pg('1183,-206 1237,-206 1237,-197 1183,-197', '#4B5B64') +
        '<path d="M1202 -208H1220L1216 -203H1204Z M1211 -208V-226L1219 -212H1211" fill="#3B2E22" stroke="#3B2E22" stroke-width=".7"/>' +
        /* rete da pesca drappeggiata sotto le travi */
        '<path d="M1060 ' + (TETTO + 16) + 'Q1170 ' + (TETTO + 78) + ' 1310 ' + (TETTO + 24) + 'Q1375 ' + (TETTO + 56) + ' 1420 ' + (TETTO + 20) + '" fill="none" stroke="#8C7E66" stroke-width="1.2" stroke-dasharray="5 4" opacity=".45"/>' +
        '<path d="M1080 ' + (TETTO + 18) + 'Q1190 ' + (TETTO + 62) + ' 1300 ' + (TETTO + 22) + '" fill="none" stroke="#6E624E" stroke-width="1" stroke-dasharray="4 4" opacity=".4"/>';

      s += K.aoStanza(X0, TETTO, BASE, X1 - X0, FONDO - BASE, 'gal');
      L.fondo.innerHTML = s;

      /* 8. Banco (P.gMobili) con panno/fiasco/boccali e tavoli con candele tremolanti */
      P.gDietro = el('g', {}, L.attori); P.gMobili = el('g', {}, L.attori); P.gDavanti = el('g', {}, L.attori);
      var B = BANCO;
      s = ell((B.x0 + B.x1) * 0.5, B.y + 4, (B.x1 - B.x0) * 0.48, 8, '#0D0805', ' opacity=".45"') +
        r(B.x0 + 4, B.y - B.alto + 8, B.x1 - B.x0 - 8, B.alto - 8, '#4E3422') +
        r(B.x0 + 4, B.y - B.alto + 8, B.x1 - B.x0 - 8, B.alto - 8, 'url(#patLegnoV)', ' opacity=".38"') +
        r(B.x0, B.y - B.alto, B.x1 - B.x0, 10, '#78563B') + r(B.x0, B.y - B.alto, B.x1 - B.x0, 3, '#A47D59');
      for (x = B.x0 + 12; x < B.x1 - 8; x += 22) s += r(x, B.y - B.alto + 12, 1.8, B.alto - 14, '#362316');
      s += r(B.x0 + 4, B.y - 12, B.x1 - B.x0 - 8, 4.5, '#CFA85C', ' opacity=".72"') +
        boccale(600, B.y - B.alto) + boccale(614, B.y - B.alto, '#7A6E5E') +
        candelaTavolo(642, B.y - B.alto) +
        pg('778,' + (B.y - B.alto) + ' 798,' + (B.y - B.alto) + ' 794,' + (B.y - B.alto - 26) + ' 782,' + (B.y - B.alto - 26), '#9E7553') +
        r(781, B.y - B.alto - 32, 14, 6, '#506444') + r(818, B.y - B.alto - 2.5, 18, 2.5, '#C9C0A8');
      s += tavolo(T1) + tavolo(T2) + boccale(T1.x + 28, T1.y - 77) + boccale(T1.x + 62, T1.y - 77, '#7A6E5E') +
        candelaTavolo(T1.x + 45, T1.y - 77) +
        ell(T1.x + 12, T1.y - 80, 6, 3.2, '#B68952') +
        boccale(T2.x + 22, T2.y - 77) + boccale(T2.x + 50, T2.y - 77, '#7A6E5E') + boccale(T2.x + 74, T2.y - 77) +
        candelaTavolo(T2.x + 36, T2.y - 77) +
        '<g id="gal-carte">' + r(T2.x + 54, T2.y - 79, 10, 2, '#EDE6D2') + r(T2.x + 60, T2.y - 79.5, 3, 3, '#F4EFE0') + '</g>';
      P.gMobili.innerHTML = s;

      /* 9. Luci, vetri piombati, fascio della finestrella, fiamme e scintille del camino, lanterne */
      L.sopra.insertAdjacentHTML('beforeend',
        '<g>' + r(202, -212, 64, 58, '#fff', ' class="gal-fuori"') +
        r(202, -212, 64, 58, 'url(#patVetro)', ' opacity=".6"') +
        r(232, -212, 4, 58, '#362418') + r(202, -185, 64, 3, '#362418') + '</g>'
      );
      P.vetro = el('rect', { x: 202, y: -212, width: 64, height: 58, fill: '#000', opacity: 0.9 }, L.buchi);
      L.bagliori.insertAdjacentHTML('beforeend',
        '<polygon id="gal-fascio" points="202,-212 266,-212 344,-30 222,-30" fill="url(#gFascioCaldo)" filter="url(#fBloom)" opacity=".28"/>'
      );

      /* fuoco del camino: 6 lingue di fiamma in #fBloom + 18 scintille animate + riverbero caldo */
      P.fiamme = [];
      var gf = el('g', { filter: 'url(#fBloom)' }, L.sopra);
      for (i = 0; i < 6; i++) {
        P.fiamme.push({ n: el('path', { fill: i % 2 ? '#FF8F2E' : '#FFE7A0' }, gf), x: 348 + i * 13, h: 24 + (i % 3) * 10, f: i * 1.45 });
      }
      P.scintille = [];
      var gsc = el('g', { fill: '#FFC85C' }, L.bagliori), rsc = K.rng(71);
      for (i = 0; i < 18; i++) {
        P.scintille.push({
          n: el('circle', { r: (0.7 + rsc() * 0.9).toFixed(2) }, gsc),
          x0: 346 + rsc() * 70, vel: 14 + rsc() * 20, f: rsc() * 6.28, amp: 5 + rsc() * 7
        });
      }
      P.fuoco = K.lume(L, 381, BASE - 28, { raggio: 380, giu: 0, grad: 'gFuoco', gradCalore: 'gFuoco', senzaFiamma: true, schiaccia: 0.7 });
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse id="gal-fuoco-spill" cx="381" cy="-26" rx="340" ry="185" fill="url(#gSpillCaldo)" opacity=".36"/>'
      );
      L.bagliori.insertAdjacentHTML('beforeend',
        '<ellipse cx="381" cy="-42" rx="85" ry="52" fill="url(#gFuoco)" opacity=".28"/>' +
        '<g id="gal-candele-fiamme" filter="url(#fBloom)">' +
          '<ellipse cx="642" cy="-129" rx="2.6" ry="5" fill="#FFAE3E" opacity=".9"/>' +
          '<ellipse cx="' + (T1.x + 45) + '" cy="' + (T1.y - 92) + '" rx="2.6" ry="5" fill="#FFAE3E" opacity=".9"/>' +
          '<ellipse cx="' + (T2.x + 36) + '" cy="' + (T2.y - 92) + '" rx="2.6" ry="5" fill="#FFAE3E" opacity=".9"/>' +
        '</g>'
      );

      var gl = el('g', {}, L.fondo);
      gl.innerHTML = LANTERNE.map(function (lx) {
        return r(lx - 1, TETTO + 34, 2, 30, '#241F1B') + '<g transform="translate(' + lx + ' ' + (TETTO + 64) + ')">' + K.lanternaSvg({ scala: 0.84 }) + '</g>';
      }).join('');
      P.lumi = LANTERNE.map(function (lx) { return K.lume(L, lx, TETTO + 82, { raggio: 250, giu: 112 }); });
      L.calore.insertAdjacentHTML('beforeend', LANTERNE.map(function (lx) {
        return '<ellipse cx="' + lx + '" cy="-170" rx="150" ry="95" fill="url(#gSpillCaldo)" opacity=".15"/>';
      }).join(''));

      /* 10. Coltri di fumo a 8 strati sotto le travi */
      P.fumo = [];
      var gm = el('g', {}, L.davanti);
      for (i = 0; i < 8; i++) {
        P.fumo.push({
          n: el('ellipse', { rx: 210 + i * 26, ry: 30 + (i % 3) * 10, cy: TETTO + 58 + (i % 3) * 22, fill: 'url(#gFumo)', opacity: 0 }, gm),
          x0: i * 210, v: 5 + i * 1.4, a: 0.20 + (i % 2) * 0.09
        });
      }

      var A = P.attori, chi = [
        ['zeno', 'zeno', 702, -1], ['teodoro', 'teodoro', 508, 1],
        ['t1a', 'scaricatore1', T1.x - 2, 1], ['t1b', 'scaricatore2', T1.x + 94, -1], ['ubriaco', 'ubriaco', T1.x - 2, 1],
        ['m1', 'marinaio1', T2.x - 2, 1], ['m2', 'marinaio2', T2.x + 94, -1], ['m3', 'marinaio3', T2.x + 46, 1]
      ];
      chi.forEach(function (c) { var a = A[c[0]] = new K.Attore('gal-' + c[0], Costumi[c[1]]); a.entra(P, c[2], c[3]); a.y = DIETRO; P.gDietro.appendChild(a.g); });
      A.m3.y = DIETRO - 10;
      A.avventore = new K.Attore('gal-avventore', Costumi.avventore); A.avventore.entra(P, 832, -1); A.avventore.y = -4; P.gDavanti.appendChild(A.avventore.g);
      A.zeno.gOggetto.innerHTML = '<g id="gal-boccale">' + boccale(0, 0) + '</g>';
      P.teo = { x: 508, clip: 0 };
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, m = S.momento, p = S.memoria || { facts: {} }, sc = P.scena || {}, i;
      var vetri = L.g.querySelectorAll('.gal-fuori');
      for (i = 0; i < vetri.length; i++) set(vetri[i], 'fill', lu.fuori);
      var fs = L.q('#gal-fascio');
      if (fs) set(fs, 'opacity', (m === 'giorno' ? 0.34 : m === 'alba' ? 0.28 : 0.16).toFixed(2));
      K.lumeAcceso(P.fuoco, lu.fuoco, t);
      var fSpill = L.q('#gal-fuoco-spill');
      if (fSpill) set(fSpill, 'opacity', (0.38 * lu.fuoco * (0.94 + 0.06 * Math.sin(t * 7.5))).toFixed(2));
      var foc = L.q('#gal-focolare-luce');
      if (foc) set(foc, 'opacity', (0.55 + 0.32 * lu.fuoco + 0.08 * Math.sin(t * 8.4)).toFixed(2));
      for (i = 0; i < P.lumi.length; i++) K.lumeAcceso(P.lumi[i], lu.lanterne, t);
      for (i = 0; i < P.fiamme.length; i++) {
        var f = P.fiamme[i], h = f.h * (0.76 + 0.24 * Math.sin(t * 9 + f.f) * Math.sin(t * 4.1 + f.f * 2)), y0 = BASE - 6;
        var sw = (4 * Math.sin(t * 6.5 + f.f)).toFixed(1), tipX = (f.x + 2 * Math.sin(t * 5.2 + f.f)).toFixed(1), tipY = (y0 - h).toFixed(1);
        set(f.n, 'd', 'M' + (f.x - 9) + ' ' + y0 + 'Q' + (f.x - 10 + +sw * 0.4).toFixed(1) + ' ' + (y0 - h * 0.55).toFixed(1) + ' ' + tipX + ' ' + tipY + 'Q' + (f.x + 10 + +sw * 0.4).toFixed(1) + ' ' + (y0 - h * 0.55).toFixed(1) + ' ' + (f.x + 9) + ' ' + y0 + 'Z');
        set(f.n, 'opacity', (0.85 * Math.min(1, lu.fuoco + 0.2)).toFixed(2));
      }
      if (P.scintille) {
        for (i = 0; i < P.scintille.length; i++) {
          var sp = P.scintille[i], cy = (t * sp.vel + sp.f * 15) % 92, y = BASE - 10 - cy;
          var cx = sp.x0 + sp.amp * Math.sin(t * 3.2 + sp.f);
          set(sp.n, 'cx', cx.toFixed(1)); set(sp.n, 'cy', y.toFixed(1));
          set(sp.n, 'opacity', (lu.fuoco * (1 - cy / 92) * 0.85).toFixed(2));
        }
      }
      var cf = L.q('#gal-candele-fiamme');
      if (cf) set(cf, 'opacity', (0.65 + 0.3 * Math.min(1, lu.lanterne + 0.2) * (0.85 + 0.15 * Math.sin(t * 8.1))).toFixed(2));
      for (i = 0; i < P.fumo.length; i++) {
        var fu = P.fumo[i], cx2 = ((fu.x0 + t * fu.v) % (W + 600)) - 300;
        set(fu.n, 'cx', cx2.toFixed(0)); set(fu.n, 'opacity', fu.a.toFixed(2));
      }

      var c = { alba: { ubriaco: 1 }, giorno: { t1a: 1, t1b: 1, m1: 1, m2: 1 }, sera: { t1a: 1, t1b: 1, m1: 1, m2: 1, m3: 1, avventore: 1 }, notte: { ubriaco: 1, t1b: 1, m1: 1, m2: 1 } }[m] || {};
      c.zeno = 1;
      var teoQui = p.facts.teodoro_cerca && !p.facts.teodoro_fuori && !sc.teodoroVia;
      if (teoQui) c.teodoro = 1;
      ['zeno', 'teodoro', 't1a', 't1b', 'ubriaco', 'm1', 'm2', 'm3', 'avventore'].forEach(function (k) { mostra(A[k], !!c[k]); });
      set(L.q('#gal-carte'), 'display', c.m1 ? 'inline' : 'none');

      var zv = sc.zeno || {}, z = P.zenoK || 0;
      z += Rig.clamp((zv.sporge || 0) - z, -S.dt / 0.5, S.dt / 0.5); P.zenoK = z;
      var pz = SRPose.asciuga(t, { sporge: z });
      A.zeno.posa(pz); A.zeno.metti();
      L.q('#gal-boccale').setAttribute('transform', 'translate(' + pz.mano[0].toFixed(1) + ' ' + (-pz.mano[1]).toFixed(1) + ')');

      if (teoQui) {
        var a = A.teodoro;
        if (sc.teodoro === 'esce') {
          P.teo.x -= 118 * S.dt; P.teo.clip = (P.teo.clip + S.dt * 1.05) % 1;
          a.x = P.teo.x; a.dir = -1; a.posa(Rig.CLIPS.walk.pose(P.teo.clip));
          if (P.teo.x <= 98) sc.teodoroVia = true;
        } else { P.teo.x = 508; a.x = 508; a.dir = 1; a.posa(SRPose.fermo(t, { braccia: 'conserte', fase: 0.5, testa: 3 })); }
        a.metti();
      }
      if (c.ubriaco) { A.ubriaco.posa(SRPose.alTavolo(t, { dorme: true, fase: 0.2 })); A.ubriaco.metti(); }
      if (c.t1a) { A.t1a.posa(SRPose.alTavolo(t, { fase: 0.1, ogni: 8 })); A.t1a.metti(); }
      if (c.t1b) { A.t1b.posa(SRPose.alTavolo(t, { fase: 0.6, ogni: 11 })); A.t1b.metti(); }
      if (c.m1) { A.m1.posa(SRPose.alTavolo(t, { fase: 0.35, ogni: 7, testa: 2 })); A.m1.metti(); }
      if (c.m2) { A.m2.posa(SRPose.alTavolo(t, { fase: 0.8, ogni: 10 })); A.m2.metti(); }
      if (c.m3) { A.m3.posa(SRPose.gesticola(t, { fase: 0.4 })); A.m3.metti(); }
      if (c.avventore) { A.avventore.posa(SRPose.fermo(t, { fase: 0.9, braccia: 'fianchi' })); A.avventore.metti(); }
    }
  });
  function mostra(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
})();
