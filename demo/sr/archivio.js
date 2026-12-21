/* L'archivio della capitaneria: un salone di legno scuro visto in sezione, una scatola nel nero.
 * Misure vere: soffitto a quattro metri, finestre alte, scaffali fino in cima, banco a 84 cm.
 * Chiaroscuro alla Vermeer / Rembrandt: lame di luce dalle vetrate piombate, caldi riflessi di legno e candele.
 * Di giorno Bressan siede al banco con il registro aperto; all'alba ci sono i capitani che protestano.
 * Di notte è vuoto e buio: resta la luna dalle finestre, e il registro è chiuso nell'armadio. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;
  var W = 1340, X0 = 20, X1 = 1320, TETTO = -400, BASE = -16, FONDO = 112;
  var FIN = [[380, -384, 104, 236], [640, -384, 104, 236]];
  var BANCO = { x0: 770, x1: 1018, alto: 84 };
  function fascioSx(f, y) { return f[0] + 0.42 * (y - f[1]); }
  function fascioDx(f, y) { return f[0] + f[2] + 0.8 * (y - f[1]); }

  K.definisci('archivio', {
    W: W, interno: true, scatola: [X0, TETTO, X1 - X0, FONDO - TETTO], limiti: [72, 1216],
    luci: {
      alba: { tinta: '#585278', forza: 0.56, fasci: 0.86, fascioGrad: 'gFascioCaldo', fuori: '#F8CE96', candele: 0.72, luna: 0 },
      giorno: { tinta: '#7C6E60', forza: 0.34, fasci: 0.92, fascioGrad: 'gFascioGiorno', fuori: '#D0E4F4', candele: 0, luna: 0 },
      sera: { tinta: '#5E3D4E', forza: 0.68, fasci: 0.64, fascioGrad: 'gFascioSera', fuori: '#EE9564', candele: 1, luna: 0 },
      notte: { tinta: '#121834', forza: 0.93, fasci: 0.72, fascioGrad: 'gFascioNotte', fuori: '#7892CE', candele: 0, luna: 1 }
    },
    punti: {
      porta: { x: 64, y: -238, w: 112, h: 238, nome: 'La porta', sta: 120 },
      panca: { x: 206, y: -112, w: 128, h: 112, nome: 'La panca', sta: 296, dir: 1 },
      lavagna: { x: 508, y: -294, w: 108, h: 98, nome: 'La lavagna delle partenze', sta: 562 },
      finestra: { x: 634, y: -390, w: 116, h: 248, nome: 'La finestra sul cortile', sta: 692 },
      capitani: { x: 772, y: -205, w: 106, h: 118, nome: 'I capitani', sta: 738, dir: 1 },
      registro: { x: 846, y: -124, w: 122, h: 62, nome: 'Il registro degli imbarchi', sta: 738, dir: 1 },
      bressan: { x: 972, y: -200, w: 84, h: 114, nome: 'L\'archivista', sta: 884, dir: 1 },
      scaffali: { x: 840, y: -384, w: 340, h: 176, nome: 'I registri', sta: 700, dir: 1 },
      armadio: { x: 1206, y: -260, w: 94, h: 244, nome: 'L\'armadio', sta: 1214, dir: 1 },
      banco: { x: 774, y: -84, w: 240, h: 80, nome: 'Il banco', sta: 738, dir: 1 }
    },
    entra: { porta: [120, 1], finestra: [692, -1], banco: [738, 1] },

    costruisci: function (L, P) {
      var s = '', i, j, x, y, f;
      /* 1. Gradienti dedicati e muro intonacato con zoccolatura in noce e pavimento prospettico */
      s += '<defs>' +
        '<linearGradient id="arc-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#786954"/>' +
          '<stop offset=".24" stop-color="#A8987E"/>' +
          '<stop offset=".68" stop-color="#BEB097"/>' +
          '<stop offset="1" stop-color="#8B785F"/>' +
        '</linearGradient>' +
        '<linearGradient id="arc-legnoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#5E402A"/>' +
          '<stop offset=".5" stop-color="#472E1D"/>' +
          '<stop offset="1" stop-color="#291A0F"/>' +
        '</linearGradient>' +
        '<linearGradient id="arc-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#4B3626"/>' +
          '<stop offset=".45" stop-color="#3B291C"/>' +
          '<stop offset="1" stop-color="#21160E"/>' +
        '</linearGradient>' +
        '<linearGradient id="arc-ombraTrave" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0E0905" stop-opacity=".75"/>' +
          '<stop offset="1" stop-color="#0E0905" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="arc-tappetoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#6E1E1A"/>' +
          '<stop offset=".55" stop-color="#531512"/>' +
          '<stop offset="1" stop-color="#360D0B"/>' +
        '</linearGradient>' +
        '<radialGradient id="arc-cartaBg" cx=".5" cy=".48" r=".62">' +
          '<stop offset="0" stop-color="#EFE3C2"/>' +
          '<stop offset=".68" stop-color="#D9C69D"/>' +
          '<stop offset="1" stop-color="#B0986C"/>' +
        '</radialGradient>' +
        '<linearGradient id="arc-vetroLuc" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#FFFFFF" stop-opacity=".18"/>' +
          '<stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '<stop offset="1" stop-color="#141A24" stop-opacity=".22"/>' +
        '</linearGradient>' +
      '</defs>';

      /* parete con intonaco a calce caldo, fascia d'ombra dal soffitto e fascia decorativa superiore */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#arc-muroG)') +
        r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#patIntonaco)', ' opacity=".92"') +
        pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',-342 ' + X0 + ',-360', '#8D7E67', ' opacity=".35"') +
        r(X0, TETTO + 15, X1 - X0, 42, 'url(#arc-ombraTrave)') +
        r(X0, TETTO + 19, X1 - X0, 3, '#5C4430', ' opacity=".55"') +
        r(X0, TETTO + 24, X1 - X0, 1.5, '#C4A05C', ' opacity=".32"');

      /* soffitto a travi massicce + mensole intagliate con ombra portata */
      s += r(X0, TETTO, X1 - X0, 16, '#3B2618') +
        r(X0, TETTO, X1 - X0, 3, '#5B3D27', ' opacity=".65"') +
        r(X0, TETTO + 15, X1 - X0, 5, '#1D120B');
      for (x = X0 + 68; x < X1; x += 130) {
        s += r(x + 3, TETTO + 20, 18, 13, '#0D0804', ' opacity=".38"') +
          r(x, TETTO + 16, 18, 12, '#4A3120') +
          pg((x + 2) + ',' + (TETTO + 28) + ' ' + (x + 16) + ',' + (TETTO + 28) + ' ' + (x + 13) + ',' + (TETTO + 37) + ' ' + (x + 5) + ',' + (TETTO + 37), '#322014') +
          r(x, TETTO + 16, 18, 2, '#6E4C34', ' opacity=".6"');
      }

      /* boiserie in noce scuro con filetti dorati, pannelli incorniciati e battiscopa */
      s += r(X0, -142, X1 - X0, 126, 'url(#arc-legnoG)') +
        r(X0, -142, X1 - X0, 126, 'url(#patLegnoV)', ' opacity=".28"') +
        r(X0, -148, X1 - X0, 7, '#755338') +
        r(X0, -148, X1 - X0, 2, '#A07B56', ' opacity=".6"') +
        r(X0, -141, X1 - X0, 2.5, '#1D120B', ' opacity=".6"') +
        r(X0, -138, X1 - X0, 1.4, '#B99554', ' opacity=".38"') +
        r(X0, -24, X1 - X0, 8, '#281A10') + r(X0, -24, X1 - X0, 2, '#5D4029', ' opacity=".6"');
      for (x = X0 + 14; x < X1 - 70; x += 104) {
        s += r(x, -128, 88, 98, '#3B2618') +
          r(x + 4, -124, 80, 90, '#4E3422') +
          r(x + 9, -119, 70, 80, '#5A3D28') +
          r(x + 9, -119, 70, 2, '#2B1B11') +
          r(x + 9, -41, 70, 2, '#866244', ' opacity=".45"') +
          '<rect x="' + (x + 12) + '" y="-116" width="64" height="74" fill="none" stroke="#9B7748" stroke-width=".7" opacity=".28"/>';
      }

      /* pavimento di assi di rovere prospettiche + passatoia persiana cremisi e oro */
      s += r(X0, BASE, X1 - X0, FONDO - BASE, 'url(#arc-pavG)') +
        r(X0, BASE, X1 - X0, FONDO - BASE, 'url(#patLegnoH)', ' opacity=".42"') +
        r(X0, BASE, X1 - X0, 4.5, '#191009', ' opacity=".85"');
      for (i = 0; i < 6; i++) s += r(X0, -4 + i * i * 3.8 + i * 7, X1 - X0, 1.5, '#1E140C', ' opacity=".7"');
      for (x = X0 + 84; x < X1; x += 196) {
        s += r(x, BASE + 4, 1.4, 16, '#1E140C', ' opacity=".65"') +
          r(x + 96, 12, 1.5, 22, '#1E140C', ' opacity=".65"') +
          r(x + 38, 44, 1.8, 36, '#1E140C', ' opacity=".65"') +
          ell(x + 62, 62, 6, 2, '#1C120A', ' opacity=".35"');
      }
      /* tappeto guida centrale con bordo dorato */
      s += pg('250,12 850,12 890,94 218,94', '#160A08', ' opacity=".45"') +
        pg('254,10 846,10 886,90 222,90', 'url(#arc-tappetoG)') +
        pg('268,16 832,16 866,82 238,82', 'none', ' stroke="#C9A255" stroke-width="2.2" opacity=".72"') +
        pg('276,22 824,22 854,76 248,76', 'none', ' stroke="#8E6E35" stroke-width="1" opacity=".55"');
      for (x = 308; x < 810; x += 72) {
        s += pg(x + ',40 ' + (x + 22) + ',28 ' + (x + 44) + ',40 ' + (x + 22) + ',52', '#7E2A22', ' stroke="#C9A255" stroke-width=".9" opacity=".65"');
      }

      /* 2. Portale d'ingresso con frontone modanato, doppia anta e stemma della Capitaneria */
      s += r(52, -252, 136, 236, '#2A1B12') +
        pg('44,-252 120,-282 196,-252', '#493120') + pg('52,-254 120,-278 188,-254', '#6E4C34', ' opacity=".55"') +
        r(50, -254, 140, 8, '#5C3E28') +
        r(60, -242, 120, 226, '#3D291C') +
        r(68, -234, 104, 218, '#523827') + r(68, -234, 104, 218, 'url(#patLegnoV)', ' opacity=".35"') +
        r(119, -234, 2.5, 218, '#24170F') +
        r(75, -222, 38, 86, '#432D1E') + r(78, -219, 32, 80, '#503726') +
        r(127, -222, 38, 86, '#432D1E') + r(130, -219, 32, 80, '#503726') +
        r(75, -122, 38, 92, '#432D1E') + r(78, -119, 32, 86, '#503726') +
        r(127, -122, 38, 92, '#432D1E') + r(130, -119, 32, 86, '#503726') +
        /* cerniere in ferro e maniglie ad anello in ottone */
        r(68, -206, 18, 3.5, '#262320') + r(68, -76, 18, 3.5, '#262320') +
        r(154, -206, 18, 3.5, '#262320') + r(154, -76, 18, 3.5, '#262320') +
        r(108, -126, 7, 16, '#8A6F3B') + ci(111.5, -116, 3.8, '#D7B76B') +
        r(125, -126, 7, 16, '#8A6F3B') + ci(128.5, -116, 3.8, '#D7B76B') +
        /* stemma scolpito sopra il frontone */
        pg('94,-346 146,-346 146,-306 120,-284 94,-306', '#160E09', ' opacity=".4"') +
        pg('92,-348 144,-348 144,-308 118,-286 92,-308', '#7A2920') +
        pg('96,-344 140,-344 140,-310 118,-291 96,-310', 'none', ' stroke="#DFBA6A" stroke-width="1.6"') +
        r(115, -339, 6, 40, '#E6C372') + r(101, -326, 34, 5.5, '#E6C372') +
        ci(118, -323, 4.5, '#FFF0BA', ' opacity=".45"');

      /* 3. Carta portolanica incorniciata (Block 1) + astrolabio appeso + pergamene arrotolate */
      s += r(216, -280, 112, 84, '#0A0705', ' opacity=".42"') +
        r(212, -284, 112, 84, '#422C1D') +
        '<rect x="215" y="-281" width="106" height="78" fill="none" stroke="#C49F58" stroke-width="1.2"/>' +
        '<image href="img/carta_portolanica.png" x="218" y="-278" width="100" height="72" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect x="218" y="-278" width="100" height="72" fill="none" stroke="#22170E" stroke-width="1.5" opacity=".68"/>' +
        /* astrolabio in ottone e tubo pergamene a destra della carta */
        r(344, -278, 2, 16, '#4B3A26') + ci(345, -252, 12, 'none', ' stroke="#C9A45A" stroke-width="2.4"') +
        ci(345, -252, 7, 'none', ' stroke="#8E7038" stroke-width="1"') +
        '<path d="M335 -258L355 -246M345 -264V-240" stroke="#D9B768" stroke-width="1.1"/>' +
        ci(345, -252, 2.2, '#E8C87A') +
        r(334, -220, 26, 7, '#DFD2B0') + r(343, -221, 3, 9, '#942822') +
        r(336, -210, 24, 6, '#D0C19A') + r(345, -211, 3, 8, '#942822');

      /* 4. Panca da attesa tornita con cuscino di velluto cremisi */
      s += ell(270, -10, 68, 7, '#0D0805', ' opacity=".45"') +
        r(200, -110, 140, 8, '#6B4B33') + r(200, -110, 140, 2.5, '#9A7656') +
        r(208, -102, 7, 54, '#4E3422') + r(325, -102, 7, 54, '#4E3422') +
        r(222, -97, 96, 40, '#5E4029') + '<rect x="226" y="-93" width="88" height="32" fill="none" stroke="#8C6747" stroke-width="1" opacity=".5"/>' +
        /* cuscino velluto + braccioli sagomati + gambe tornite */
        r(206, -58, 128, 7, '#6F1E1A') + r(206, -58, 128, 2.2, '#9D3B32', ' opacity=".75"') +
        r(202, -52, 136, 8, '#6B4B33') +
        r(208, -44, 7, 40, '#4E3422') + r(325, -44, 7, 40, '#4E3422') +
        r(210, -24, 120, 4, '#3D281A');

      /* 5. Finestre alla Vermeer con strombature profonde e drappi bordeaux */
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        s += r(f[0] - 14, f[1] - 14, f[2] + 28, f[3] + 28, '#382518') +
          pg((f[0] - 12) + ',' + (f[1] - 12) + ' ' + f[0] + ',' + f[1] + ' ' + f[0] + ',' + (f[1] + f[3]) + ' ' + (f[0] - 12) + ',' + (f[1] + f[3] + 12), '#523926') +
          pg((f[0] + f[2] + 12) + ',' + (f[1] - 12) + ' ' + (f[0] + f[2]) + ',' + f[1] + ' ' + (f[0] + f[2]) + ',' + (f[1] + f[3]) + ' ' + (f[0] + f[2] + 12) + ',' + (f[1] + f[3] + 12), '#26180E') +
          r(f[0] - 3, f[1] - 3, f[2] + 6, f[3] + 6, '#21150D') +
          r(f[0], f[1], f[2], f[3], '#222B3A') +
          r(f[0] - 18, f[1] + f[3] + 12, f[2] + 36, 9, '#64462D') +
          r(f[0] - 18, f[1] + f[3] + 12, f[2] + 36, 2.5, '#9A7656', ' opacity=".65"');
      }

      /* 6. Lavagna delle partenze con cornice modanata, avviso sigillato e gessi */
      s += r(504, -298, 118, 108, '#120C08', ' opacity=".38"') +
        r(500, -302, 118, 106, '#483020') +
        pg('496,-302 559,-315 622,-302', '#5A3D28') +
        r(508, -294, 102, 90, '#222E2A') +
        r(511, -291, 96, 84, '#2A3833') +
        r(498, -196, 122, 7, '#64452C') +
        r(520, -200, 14, 4, '#ECE6D4') + r(538, -200, 9, 4, '#D6C8A4') + r(554, -201, 18, 5, '#7A674B') +
        '<g stroke="#DFDAC8" stroke-width="1.2" opacity=".82">' +
          '<path d="M518 -278H574M518 -263H598M518 -248H566M518 -233H590M518 -218H558"/>' +
          '<path d="M582 -278H602M574 -248H602M566 -218H602" opacity=".52"/>' +
        '</g>' +
        /* foglio di editto appuntato in basso a destra con sigillo di ceralacca */
        r(580, -234, 24, 30, '#EAE0C6', ' stroke="#8E7952" stroke-width=".7"') +
        '<path d="M584 -227H600M584 -221H598M584 -215H594" stroke="#5A4630" stroke-width=".8" opacity=".7"/>' +
        ci(596, -210, 3.2, '#9A2B22');

      /* 7. Scaffali alti dei registri + scala scorrevole su binario in ottone */
      s += r(832, -396, 356, 380, '#26180F') + r(836, -392, 348, 374, '#442E1F') + r(842, -384, 336, 362, '#1F150F');
      var rnd = K.rng(19), dorsi = ['#7E3427', '#5C3C26', '#3F4F3C', '#6B4E34', '#333F54', '#8A6734', '#582825', '#4B4036'];
      for (i = 0; i < 7; i++) {
        var sy = -384 + i * 52; x = 846;
        s += r(842, sy + 48, 336, 5, '#4A3323') + r(842, sy + 48, 336, 1.5, '#785539', ' opacity=".55"') +
          r(842, sy, 336, 10, '#120B07', ' opacity=".5"');
        while (x < 1168) {
          var bw = 6 + rnd() * 8.5, bh = 31 + rnd() * 14;
          if (rnd() > 0.14) {
            var col = dorsi[Math.floor(rnd() * dorsi.length)];
            s += r(x.toFixed(1), (sy + 48 - bh).toFixed(1), bw.toFixed(1), bh.toFixed(1), col) +
              r(x.toFixed(1), (sy + 48 - bh).toFixed(1), 1.6, bh.toFixed(1), '#FFF4DE', ' opacity=".18"') +
              r((x + bw - 1.5).toFixed(1), (sy + 48 - bh).toFixed(1), 1.5, bh.toFixed(1), '#000', ' opacity=".25"') +
              r(x.toFixed(1), (sy + 54 - bh).toFixed(1), bw.toFixed(1), 1.8, '#CFAF6B', ' opacity=".65"') +
              r(x.toFixed(1), (sy + 43).toFixed(1), bw.toFixed(1), 1.8, '#CFAF6B', ' opacity=".5"') +
              r((x + 1.5).toFixed(1), (sy + 61 - bh).toFixed(1), Math.max(2, bw - 3).toFixed(1), 4, '#2A1D15', ' opacity=".4"');
          } else if (rnd() > 0.45 && x < 1152) {
            /* rotolo di pergamena adagiato nello scomparto */
            s += r(x.toFixed(1), sy + 38, 13, 6, '#D9CBA6') + r((x + 5).toFixed(1), sy + 37, 2.5, 8, '#8E2822');
          }
          x += bw + 1;
        }
      }
      /* binario superiore in ottone e scala a pioli appoggiata */
      s += r(840, -349, 342, 3, '#A68444') + ci(1163, -347.5, 4, '#CFAF6B') +
        '<path d="M1110 -16L1150 -347M1136 -16L1176 -347" stroke="#0E0906" stroke-width="6" opacity=".32"/>' +
        '<path d="M1108 -16L1148 -347M1134 -16L1174 -347" stroke="#7E5C40" stroke-width="4.4"/>' +
        '<path d="M1114 -60H1140M1120 -108H1146M1126 -156H1152M1132 -204H1158M1138 -252H1164M1144 -300H1170" stroke="#96704D" stroke-width="3.2"/>';

      /* 8. Armadio chiuso con lucchetto e sfera armillare in ottone sopra il cappello */
      s += r(1204, -264, 98, 248, '#4E3626') + r(1198, -270, 110, 9, '#6B4B33') +
        r(1198, -270, 110, 2.5, '#96704D', ' opacity=".6"') +
        r(1212, -250, 38, 224, '#3D291C') + r(1256, -250, 38, 224, '#3D291C') +
        r(1216, -242, 30, 96, '#503726') + r(1260, -242, 30, 96, '#503726') +
        r(1216, -134, 30, 100, '#503726') + r(1260, -134, 30, 100, '#503726') +
        r(1252, -260, 2.4, 244, '#24170F') +
        r(1244, -130, 18, 5, '#686056') +
        '<g id="arc-lucchetto">' + r(1247, -126, 12, 13, '#B59B5C') + r(1247, -126, 4.5, 13, '#DFC37E') +
        '<path d="M1250 -126V-132Q1253 -137 1256 -132V-126" stroke="#9A9282" stroke-width="2" fill="none"/>' +
        ci(1253, -120, 1.5, '#241B14') + '</g>' +
        /* sfera armillare + faldoni sull'armadio */
        r(1242, -274, 22, 4, '#6A5236') + r(1251, -284, 4, 10, '#A88644') +
        ci(1253, -300, 16, 'none', ' stroke="#CFAF6B" stroke-width="2"') +
        ell(1253, -300, 16, 6, 'none', ' stroke="#B08E48" stroke-width="1.4"') +
        ell(1253, -300, 6, 16, 'none', ' stroke="#B08E48" stroke-width="1.3"') +
        '<path d="M1239 -312L1267 -288" stroke="#E0BE74" stroke-width="1.5"/>' +
        ci(1253, -300, 2.5, '#E8CA7F') +
        r(1208, -284, 24, 14, '#5E3826') + r(1210, -296, 20, 12, '#3D4838');

      /* 9. Lucerne appese in ferro battuto + sedia alta di Bressan */
      s += r(499, TETTO + 15, 2.2, 42, '#241F1B') + '<g transform="translate(500 ' + (TETTO + 57) + ')">' + K.lanternaSvg({ scala: 0.88 }) + '</g>' +
        r(929, TETTO + 15, 2.2, 42, '#241F1B') + '<g transform="translate(930 ' + (TETTO + 57) + ')">' + K.lanternaSvg({ scala: 0.88 }) + '</g>';
      /* sedia di Bressan con schienale in cuoio cremisi borchiato */
      s += r(1027, -148, 9, 144, '#3D281A') + r(1021, -158, 18, 13, '#6B4B33') +
        r(1018, -142, 14, 72, '#6A1E1A') + ci(1024, -134, 1.5, '#C9A45A') + ci(1024, -108, 1.5, '#C9A45A') + ci(1024, -82, 1.5, '#C9A45A') +
        r(998, -51, 38, 8, '#5E4029') + r(1002, -43, 5.5, 39, '#3D281A');

      s += K.aoStanza(X0, TETTO, BASE, X1 - X0, FONDO - BASE, 'arc');
      L.fondo.innerHTML = s;

      /* 10. Il banco (L.primo): noce lucido, panno verde, registro aperto, ceralacca, clessidra e candela */
      s = r(BANCO.x0 + 4, -76, BANCO.x1 - BANCO.x0 - 8, 84, '#0D0805', ' opacity=".42"') +
        r(BANCO.x0 + 6, -78, BANCO.x1 - BANCO.x0 - 12, 82, '#4E3422') +
        r(BANCO.x0 + 6, -78, BANCO.x1 - BANCO.x0 - 12, 82, 'url(#patLegnoH)', ' opacity=".38"') +
        r(BANCO.x0, -BANCO.alto, BANCO.x1 - BANCO.x0, 10, '#755338') +
        r(BANCO.x0, -BANCO.alto, BANCO.x1 - BANCO.x0, 3, '#A6805C') +
        /* sottomano in panno verde */
        r(882, -BANCO.alto - 1.5, 76, 2.5, '#2A4A36');
      for (x = BANCO.x0 + 14; x < BANCO.x1 - 44; x += 54) {
        s += r(x, -68, 44, 60, '#3B2618') + r(x + 4, -64, 36, 52, '#523825') +
          r(x + 4, -64, 36, 2.5, '#2B1B10') + r(x + 4, -14, 36, 2, '#785539', ' opacity=".45"');
      }
      s += '<g id="arc-registro">' + pg('892,-84 918,-87 918,-93 892,-90', '#EFE8D4') + pg('918,-87 946,-84 946,-90 918,-93', '#E2DAC2') + r(890, -86, 58, 2.6, '#6B2E24') +
        '<path d="M896 -88.8L914 -90.6M922 -90.6L942 -88.8" stroke="#6A6256" stroke-width=".75"/>' + r(922, -88, 6, 1.2, '#9E382C') + '</g>' +
        /* pila di faldoni, calamaio con piuma, timbro & ceralacca, clessidra */
        r(804, -92, 34, 8, '#E4DCC6') + r(806, -95, 30, 3, '#D5CCB2') + r(808, -98, 24, 3, '#C4B99B') +
        r(852, -92, 10, 8, '#2C2722') + r(854, -94, 6, 2, '#C4A45E') + '<path d="M857 -92Q863 -105 871 -115" stroke="#F4EDD9" stroke-width="1.6" fill="none"/>' +
        r(868, -87, 11, 2.5, '#A22B22') + r(960, -90, 5, 6, '#3C281B') + r(959, -86, 7, 2, '#C4A45E') +
        r(970, -86, 24, 2.5, '#E9E3D2') +
        /* clessidra in ottone a destra */
        r(998, -86, 12, 2, '#A88644') + r(998, -102, 12, 2, '#A88644') +
        pg('1000,-100 1008,-100 1004,-93', '#D9C28E') + pg('1004,-93 1000,-86 1008,-86', '#E4CC96') +
        r(999, -100, 1.2, 14, '#A88644') + r(1007.8, -100, 1.2, 14, '#A88644') +
        /* piattino e candela di sego */
        r(781, -86, 15, 3, '#C4A45E') + r(786, -100, 5.5, 14, '#EFE8D4') + r(789.2, -98, 1.8, 6, '#D9CFB4') + r(788.3, -102, 1, 2.5, '#2E2218');
      L.primo.innerHTML = s;

      /* 11. Vetrate piombate, tendaggi bordeaux, fasci di luce morbidi e riflessi a terra */
      s = '';
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        s += '<g>' +
          r(f[0], f[1], f[2], f[3], '#fff', ' class="arc-fuori"') +
          r(f[0], f[1], f[2], f[3], 'url(#patVetro)', ' opacity=".58"') +
          r(f[0], f[1], f[2], f[3], 'url(#arc-vetroLuc)') +
          r(f[0] + f[2] / 2 - 2, f[1], 4, f[3], '#3D291C') +
          r(f[0], f[1] + f[3] * 0.25, f[2], 3, '#3D291C') +
          r(f[0], f[1] + f[3] * 0.5, f[2], 3, '#3D291C') +
          r(f[0], f[1] + f[3] * 0.75, f[2], 3, '#3D291C') +
          /* drappi bordeaux raccolti ai lati dell'architrave */
          r(f[0] - 18, f[1] - 14, f[2] + 36, 4, '#A68444') +
          pg((f[0] - 16) + ',' + (f[1] - 10) + ' ' + (f[0] + 18) + ',' + (f[1] - 10) + ' ' + (f[0] + 2) + ',' + (f[1] + f[3] * 0.48) + ' ' + (f[0] - 12) + ',' + (f[1] + f[3] * 0.96) + ' ' + (f[0] - 20) + ',' + (f[1] + f[3] * 0.96), '#5E1A18') +
          pg((f[0] + f[2] + 16) + ',' + (f[1] - 10) + ' ' + (f[0] + f[2] - 18) + ',' + (f[1] - 10) + ' ' + (f[0] + f[2] - 2) + ',' + (f[1] + f[3] * 0.48) + ' ' + (f[0] + f[2] + 12) + ',' + (f[1] + f[3] * 0.96) + ' ' + (f[0] + f[2] + 20) + ',' + (f[1] + f[3] * 0.96), '#5E1A18') +
          r(f[0] - 15, f[1] + f[3] * 0.46, 18, 3.5, '#C9A45A') +
          r(f[0] + f[2] - 3, f[1] + f[3] * 0.46, 18, 3.5, '#C9A45A') +
        '</g>';
      }
      L.sopra.insertAdjacentHTML('beforeend', s);

      P.fasci = FIN.map(function (f) {
        var fc = K.fascio(L, f[0], f[1], f[2], fascioSx(f, FONDO), fascioDx(f, FONDO), FONDO);
        set(fc.luce, 'filter', 'url(#fBloom)');
        var macchia = fascioSx(f, BASE).toFixed(0) + ',' + BASE + ' ' + fascioDx(f, BASE).toFixed(0) + ',' + BASE + ' ' + fascioDx(f, FONDO).toFixed(0) + ',' + FONDO + ' ' + fascioSx(f, FONDO).toFixed(0) + ',' + FONDO;
        fc.terra = el('polygon', { points: macchia, fill: '#000', opacity: 0 }, L.buchi);
        fc.vetro = el('rect', { x: f[0], y: f[1], width: f[2], height: f[3], fill: '#000', opacity: 0 }, L.buchi);
        return fc;
      });
      /* proiezione morbida della croce piombata delle vetrate sul pavimento */
      var griglie = '<g id="arc-griglie" filter="url(#fRiflesso)" opacity="0">';
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        var x0b = fascioSx(f, 4), x1b = fascioDx(f, 4), x0c = fascioSx(f, 84), x1c = fascioDx(f, 84);
        var mxB = (x0b + x1b) * 0.5, mxC = (x0c + x1c) * 0.5;
        griglie += pg((x0b + 6).toFixed(0) + ',4 ' + (mxB - 5).toFixed(0) + ',4 ' + (mxC - 5).toFixed(0) + ',40 ' + (x0c + 6).toFixed(0) + ',40', '#FFF0D2', ' opacity=".34"') +
          pg((mxB + 5).toFixed(0) + ',4 ' + (x1b - 6).toFixed(0) + ',4 ' + (x1c - 6).toFixed(0) + ',40 ' + (mxC + 5).toFixed(0) + ',40', '#FFF0D2', ' opacity=".34"') +
          pg((x0b + 12).toFixed(0) + ',46 ' + (mxB - 5).toFixed(0) + ',46 ' + (mxC - 5).toFixed(0) + ',84 ' + (x0c + 12).toFixed(0) + ',84', '#FFF0D2', ' opacity=".26"') +
          pg((mxB + 5).toFixed(0) + ',46 ' + (x1b - 12).toFixed(0) + ',46 ' + (x1c - 12).toFixed(0) + ',84 ' + (mxC + 5).toFixed(0) + ',84', '#FFF0D2', ' opacity=".26"');
      }
      griglie += '</g>';
      L.bagliori.insertAdjacentHTML('beforeend', griglie);

      /* lucerne + candela con aloni caldi additivi */
      P.lumi = [
        K.lume(L, 500, TETTO + 76, { raggio: 295, giu: 120 }),
        K.lume(L, 930, TETTO + 76, { raggio: 295, giu: 120 })
      ];
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="500" cy="-240" rx="220" ry="150" fill="url(#gSpillCaldo)" opacity=".22"/>' +
        '<ellipse cx="930" cy="-240" rx="230" ry="160" fill="url(#gSpillCaldo)" opacity=".24"/>' +
        '<ellipse cx="830" cy="40" rx="220" ry="42" fill="url(#gSpillCaldo)" opacity=".18"/>'
      );
      P.candela = K.lume(L, 788.8, -105, { raggio: 150, giu: 14, davanti: true });
      L.bagliori.insertAdjacentHTML('beforeend',
        '<g id="arc-candela-fiamma" filter="url(#fBloom)">' +
        '<ellipse cx="788.8" cy="-106" rx="3.4" ry="6.2" fill="#FFAE3E" opacity=".88"/>' +
        '<ellipse cx="788.8" cy="-104.5" rx="1.6" ry="3.2" fill="#FFF8DC"/>' +
        '</g>'
      );

      /* pulviscolo dorato nei fasci di luce (50 granelli) */
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(3);
      for (i = 0; i < 50; i++) P.polvere.push({ n: el('circle', { r: (0.65 + rp() * 0.9).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.009 + rp() * 0.016, f: rp() * 6.28, k: i % 2 });

      /* la gente */
      var A = P.attori;
      A.cap2 = new K.Attore('cap2', Costumi.capitano2); A.cap2.entra(P, 796, 1); A.cap2.y = -10;
      A.cap1 = new K.Attore('cap1', Costumi.capitano1); A.cap1.entra(P, 854, 1); A.cap1.y = -10;
      A.bressan = new K.Attore('bressan', Costumi.bressan); A.bressan.entra(P, 1010, -1); A.bressan.y = -6;
      P.gesti = { alza: 0, gomito: 0, chiama: 0 };
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, i, A = P.attori, p = S.memoria, notte = S.momento === 'notte', alba = S.momento === 'alba';
      var vetri = L.g.querySelectorAll('.arc-fuori');
      for (i = 0; i < vetri.length; i++) set(vetri[i], 'fill', lu.fuori);
      for (i = 0; i < P.fasci.length; i++) {
        var f = P.fasci[i];
        K.fasciaColore(f, lu.fascioGrad || 'gFascioCaldo', lu.fasci);
        set(f.terra, 'opacity', (lu.fasci * 0.36).toFixed(3));
        set(f.vetro, 'opacity', 0.92);
      }
      var gr = L.q('#arc-griglie');
      if (gr) {
        set(gr, 'opacity', (lu.fasci * 0.72).toFixed(2));
        var gp = gr.querySelectorAll('polygon');
        for (i = 0; i < gp.length; i++) set(gp[i], 'fill', lu.fuori);
      }
      K.lumeAcceso(P.lumi[0], lu.candele, t); K.lumeAcceso(P.lumi[1], lu.candele, t);
      var cand = notte ? 0 : Math.max(0.38, lu.candele);
      K.lumeAcceso(P.candela, cand, t);
      var cf = L.q('#arc-candela-fiamma');
      if (cf) {
        set(cf, 'display', notte ? 'none' : 'inline');
        set(cf, 'opacity', (0.78 + 0.2 * Math.sin(t * 7.2)).toFixed(2));
      }
      for (i = 0; i < P.polvere.length; i++) {
        var m = P.polvere[i], fin = FIN[m.k], v = (m.v + t * m.vel) % 1, u = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.04, 0.96), y = lerp(fin[1], FONDO, v);
        m.n.setAttribute('cx', lerp(fascioSx(fin, y), fascioDx(fin, y), u).toFixed(1)); m.n.setAttribute('cy', y.toFixed(1));
        m.n.setAttribute('opacity', (lu.fasci * (0.12 + 0.44 * Math.pow(Math.sin(t * 0.9 + m.f), 2) * Math.sin(Math.PI * v))).toFixed(2));
      }
      var preso = !!(p && p.fatti.registro_preso);
      mostra(A.bressan, !notte); mostra(A.cap1, alba); mostra(A.cap2, alba);
      set(L.q('#arc-registro'), 'display', notte || preso ? 'none' : 'inline');
      set(L.q('#arc-lucchetto'), 'display', preso && notte ? 'none' : 'inline');
      var vuole = (P.scena && P.scena.bressan) || {}, g = P.gesti, k;
      for (k in g) g[k] += Rig.clamp((vuole[k] || 0) - g[k], -S.dt / 0.45, S.dt / 0.45);
      if (!notte) { A.bressan.posa(SRPose.scrivano(t, { piano: 88, alza: g.alza, gomito: g.gomito, chiama: g.chiama })); A.bressan.metti(); }
      if (alba) {
        A.cap1.posa(SRPose.gesticola(t, { fase: 0.2 })); A.cap1.metti();
        A.cap2.posa(SRPose.fermo(t, { braccia: 'conserte', fase: 0.7, testa: 2 })); A.cap2.metti();
      }
    }
  });
  function mostra(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
})();
