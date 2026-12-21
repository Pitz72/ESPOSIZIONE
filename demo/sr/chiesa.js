/* La chiesa dei marinai: piccola, vista in sezione come gli altri interni.
 * Chiaroscuro sacro alla Caravaggio: luce radente dalla monofora gotica, ori barocchi sull'altare, lampada rubino e ceri votivi.
 * Volte costolonate visibili in [-408, -308], acquasantiera, nave votiva, San Nicola, 8 ex voto, altare con la Madonna. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;
  var W = 1500, X0 = 20, X1 = 1480, TETTO = -408, BASE = -30, FONDO = 112;
  var PANCHE = [420, 532, 644, 756, 868];
  var FIN = [[296, -390, 74, 146]];
  var LUCIA = 300;
  function fascioSx(f, y) { return f[0] + 0.52 * (y - f[1]); }
  function fascioDx(f, y) { return f[0] + f[2] + 0.92 * (y - f[1]); }

  function panca(x) {
    return ell(x + 8, -5, 36, 5.5, '#0D0805', ' opacity=".38"') +
      r(x - 19, -49, 40, 7, '#5E4029') + r(x - 19, -49, 40, 2.2, '#866346') +
      r(x - 16, -42, 6, 34, '#442D1E') + r(x + 12, -42, 6, 34, '#442D1E') +
      pg((x - 20) + ',-49 ' + (x - 12) + ',-49 ' + (x - 20) + ',-101 ' + (x - 28) + ',-101', '#543824') +
      r(x - 30, -103, 12, 5, '#78563B') +
      /* inginocchiatoio con cuscino cremisi */
      r(x + 25, -20, 22, 5, '#543824') + r(x + 26, -23, 20, 3.5, '#6B1F1B') +
      r(x + 41, -15, 4, 8, '#3E281A');
  }

  var CORNICI = ['#5E4029', '#96723A', '#442D1E', '#AA843C'], CIELI = ['#6D7C8B', '#8F806E', '#5F6E7F', '#9B8A76'];
  function f1(v) { return (+v).toFixed(1); }
  function barca(cx, cy, w, ang, spezzata) {
    var L = w * 0.36, s = '<g transform="rotate(' + ang + ' ' + f1(cx) + ' ' + f1(cy) + ')">';
    s += pg(f1(cx - L / 2) + ',' + f1(cy - 4) + ' ' + f1(cx + L / 2) + ',' + f1(cy - 4) + ' ' + f1(cx + L * 0.38) + ',' + f1(cy + 2.5) + ' ' + f1(cx - L * 0.38) + ',' + f1(cy + 2.5), '#3E2C20');
    if (spezzata) s += r(f1(cx - 0.8), f1(cy - 12), 1.6, 8, '#3E2C20') + '<path d="M' + f1(cx) + ' ' + f1(cy - 12) + 'l' + f1(L * 0.42) + ' 7" stroke="#3E2C20" stroke-width="1.6"/>';
    else s += r(f1(cx - 0.8), f1(cy - 4 - L * 0.7), 1.6, f1(L * 0.7), '#3E2C20') + pg(f1(cx) + ',' + f1(cy - 4 - L * 0.66) + ' ' + f1(cx + L * 0.32) + ',' + f1(cy - 4 - L * 0.2) + ' ' + f1(cx) + ',' + f1(cy - 6), '#EDE6D2');
    return s + '</g>';
  }
  function exvoto(x, y, w, h, tipo, k) {
    var mare = h * 0.58, sotto = h * 0.8, i, s = '<g transform="translate(' + x + ' ' + y + ')">';
    s += r(-1, -1, w + 7, h + 7, '#090705', ' opacity=".35"') +
      r(w * 0.5 - 1, -8, 2, 6, '#962E24') + ci(w * 0.5, -8, 1.5, '#C9A45A') +
      r(-3, -3, w + 6, h + 6, CORNICI[k % 4]) + '<rect x="-1" y="-1" width="' + (w + 2) + '" height="' + (h + 2) + '" fill="none" stroke="#C9A85E" stroke-width=".7" opacity=".7"/>' +
      r(0, 0, w, f1(sotto), CIELI[(k + 1) % 4]);
    var onde = '0,' + f1(mare + 2);
    for (i = 1; i <= 5; i++) onde += ' ' + f1(w * (i - 0.5) / 5) + ',' + f1(mare - 3 - (i % 2) * 2) + ' ' + f1(w * i / 5) + ',' + f1(mare + 2);
    s += pg(onde + ' ' + w + ',' + f1(sotto) + ' 0,' + f1(sotto), '#304958');
    for (i = 1; i <= 5; i++) s += ell(f1(w * (i - 0.5) / 5), f1(mare - 2.4 - (i % 2) * 2), 2.6, 1.1, '#E2E8E6');
    var dx = k % 2, mx = dx ? w * 0.78 : w * 0.22, my = h * 0.17, sx = dx ? w * 0.4 : w * 0.6;
    s += ell(f1(mx), f1(my), f1(w * 0.19), f1(h * 0.12), '#F5E4A4') +
      pg(f1(mx) + ',' + f1(my - h * 0.07) + ' ' + f1(mx + w * 0.06) + ',' + f1(my + h * 0.08) + ' ' + f1(mx - w * 0.06) + ',' + f1(my + h * 0.08), '#4E6A9A') +
      ci(f1(mx), f1(my - h * 0.075), f1(Math.max(1.4, w * 0.03)), '#D8B898');
    if (tipo === 0) s += barca(sx, mare, w, dx ? 16 : -16);
    else if (tipo === 1) {
      var rx = dx ? w * 0.72 : 0;
      s += pg(f1(rx) + ',' + f1(sotto) + ' ' + f1(rx + w * 0.08) + ',' + f1(mare - 9) + ' ' + f1(rx + w * 0.2) + ',' + f1(mare - 4) + ' ' + f1(rx + w * 0.28) + ',' + f1(sotto), '#5A5450') + barca(dx ? w * 0.55 : w * 0.45, mare, w, dx ? 30 : -30);
    } else if (tipo === 2) {
      s += barca(dx ? w * 0.2 : w * 0.8, mare - 2, w * 0.4, 0) + r(f1(sx - w * 0.14), f1(mare + 1), f1(w * 0.28), 2.4, '#6B4B33') + ci(f1(sx), f1(mare - 1), 2.4, '#D8B898') +
        '<path d="M' + f1(sx + 1.5) + ' ' + f1(mare - 1) + 'l3 -6" stroke="#D8B898" stroke-width="1.4"/>';
    } else s += barca(sx, mare, w, 0, true);
    s += r(0, f1(sotto), w, f1(h - sotto), '#E6DCC2') + '<text x="' + f1(w / 2) + '" y="' + f1(h - (h - sotto) * 0.22) + '" font-size="' + f1((h - sotto) * 0.72) + '" font-family="Georgia,serif" text-anchor="middle" fill="#3E2C20">P.G.R.</text>';
    return s + '</g>';
  }
  function cuore(x, y) {
    return r(x - 0.6, y - 10, 1.2, 10, '#8C2E24') +
      '<path transform="translate(' + (x + 1.2) + ' ' + (y + 1.2) + ') scale(1.22)" d="M0 3C-4 -1 -7 3 0 9C7 3 4 -1 0 3Z" fill="#0B0907" opacity=".32"/>' +
      '<path transform="translate(' + x + ' ' + y + ') scale(1.22)" d="M0 3C-4 -1 -7 3 0 9C7 3 4 -1 0 3Z" fill="#DCD9CF" stroke="#8C8A80" stroke-width=".45"/>' +
      ci(x - 2, y + 3.8, 1.4, '#FFFFFF', ' opacity=".75"');
  }

  K.definisci('chiesa', {
    W: W, interno: true, scatola: [X0, TETTO, X1 - X0, FONDO - TETTO], limiti: [80, 1420],
    luci: {
      alba: { tinta: '#585276', forza: 0.56, fuori: '#F5C998', candele: 0.85, fasci: 0.78, fascioGrad: 'gFascioCaldo' },
      giorno: { tinta: '#7E7260', forza: 0.36, fuori: '#DCE8F2', candele: 0.62, fasci: 0.92, fascioGrad: 'gFascioGiorno' },
      sera: { tinta: '#5C3A4C', forza: 0.66, fuori: '#ED9868', candele: 1, fasci: 0.58, fascioGrad: 'gFascioSera' },
      notte: { tinta: '#111632', forza: 0.92, fuori: '#768EC8', candele: 1, fasci: 0.48, fascioGrad: 'gFascioNotte' }
    },
    punti: {
      portale: { x: 40, y: -290, w: 130, h: 290, nome: 'Il portale', sta: 105 },
      fonte: { x: 206, y: -122, w: 56, h: 122, nome: 'L\'acquasantiera', sta: 196, dir: 1 },
      lucia: { x: 278, y: -182, w: 60, h: 182, nome: 'Lucia', sta: 236, dir: 1 },
      nave: { x: 386, y: -394, w: 164, h: 124, nome: 'La nave appesa', sta: 470 },
      panche: { x: 396, y: -100, w: 300, h: 100, nome: 'Le panche in fondo', sta: 556, dir: 1 },
      quadro: { x: 556, y: -380, w: 172, h: 214, nome: 'Il quadro di San Nicola', sta: 640 },
      exvoto: { x: 824, y: -358, w: 236, h: 190, nome: 'Gli ex voto', sta: 950 },
      candele: { x: 996, y: -152, w: 86, h: 152, nome: 'Le candele', sta: 984, dir: 1 },
      altare: { x: 1110, y: -340, w: 232, h: 340, nome: 'L\'altare', sta: 1086, dir: 1 },
      sagrestia: { x: 1368, y: -224, w: 80, h: 224, nome: 'La porta della sagrestia', sta: 1360, dir: 1 }
    },
    entra: { portale: [105, 1] },
    posizioneDi: function (id) { return id === 'lucia' ? LUCIA : null; },

    costruisci: function (L, P) {
      var s = '', i, x, f;
      /* 1. Gradienti sacri alla Caravaggio + preservazione San Nicola & Madonna */
      s += '<defs>' +
        '<linearGradient id="chi-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#665A46"/>' +
          '<stop offset=".26" stop-color="#9B8A6D"/>' +
          '<stop offset=".68" stop-color="#B5A486"/>' +
          '<stop offset="1" stop-color="#7E6E56"/>' +
        '</linearGradient>' +
        '<linearGradient id="chi-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#6C604F"/>' +
          '<stop offset=".5" stop-color="#51463A"/>' +
          '<stop offset="1" stop-color="#312921"/>' +
        '</linearGradient>' +
        '<linearGradient id="chi-altareG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#ACA088"/>' +
          '<stop offset=".55" stop-color="#8B7E68"/>' +
          '<stop offset="1" stop-color="#695E4C"/>' +
        '</linearGradient>' +
        '<linearGradient id="chi-ombraAlto" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0C0906" stop-opacity=".76"/>' +
          '<stop offset="1" stop-color="#0C0906" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="chi-tappetoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#6D1B18"/>' +
          '<stop offset="1" stop-color="#48110F"/>' +
        '</linearGradient>' +
        '<radialGradient id="chi-nicolaBg" cx=".5" cy=".34" r=".68"><stop offset="0" stop-color="#6A5024"/><stop offset=".45" stop-color="#2D2216"/><stop offset="1" stop-color="#17120C"/></radialGradient>' +
        '<radialGradient id="chi-madonnaBg" cx=".5" cy=".32" r=".7"><stop offset="0" stop-color="#354C80"/><stop offset=".55" stop-color="#1A2644"/><stop offset="1" stop-color="#0D1426"/></radialGradient>' +
        '<clipPath id="chi-clipNicola"><rect x="564" y="-372" width="156" height="198"/></clipPath>' +
        '<clipPath id="chi-clipMadonna"><polygon points="1180,-156 1270,-156 1270,-326 1225,-366 1180,-326"/></clipPath>' +
      '</defs>';

      /* parete in pietra antica, zoccolo modanato, volte costolonate in penombra */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#chi-muroG)') +
        r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#patIntonaco)', ' opacity=".94"') +
        r(X0, -114, X1 - X0, BASE + 114, '#796A53') +
        r(X0, -114, X1 - X0, BASE + 114, 'url(#patPietra)', ' opacity=".18"') +
        r(X0, -119, X1 - X0, 6, '#A6967A') + r(X0, -119, X1 - X0, 2, '#C8BA9E', ' opacity=".5"') +
        r(X0, TETTO, X1 - X0, 74, 'url(#chi-ombraAlto)');

      /* lesene scanalate con capitelli e zoccoli */
      for (x = X0 + 160; x < X1; x += 300) {
        s += r(x + 3, -308, 36, 278, '#0D0906', ' opacity=".2"') +
          r(x, -308, 34, 278, '#A69678') + r(x, -308, 9, 278, '#C2B394') + r(x + 27, -308, 7, 278, '#7A6C54') +
          r(x + 12, -302, 2, 180, '#6B5E49', ' opacity=".45"') + r(x + 20, -302, 2, 180, '#6B5E49', ' opacity=".45"') +
          r(x - 6, -320, 46, 13, '#8F7F63') + r(x - 3, -310, 40, 5, '#B2A384') +
          r(x - 5, -124, 44, 10, '#8E7E62') + r(x - 4, BASE - 10, 42, 10, '#6A5E4B');
      }

      /* volte gotiche ribassate e chiavi di volta scolpite */
      var volte = '';
      for (x = X0 + 177; x < X1 + 300; x += 300) volte += 'M' + (x - 300) + ' -314Q' + (x - 150) + ' -446 ' + x + ' -314';
      s += pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',-348 ' + X0 + ',-348', '#4F4435', ' opacity=".52"') +
        '<path d="' + volte + '" fill="none" stroke="#8E7E60" stroke-width="12"/>' +
        '<path d="' + volte + '" fill="none" stroke="#4F4435" stroke-width="2.2" opacity=".6"/>';
      for (x = X0 + 177; x < X1; x += 300) {
        s += ci(x - 150, -380, 7, '#9B8B6C', ' stroke="#5E503D" stroke-width="1.2"');
      }

      /* 2. Pavimento a scacchiera veneziana consumata + corsia per l'altare */
      s += r(X0, BASE, X1 - X0, FONDO - BASE, 'url(#chi-pavG)') + r(X0, BASE, X1 - X0, 4, '#3D342A');
      var ys = [BASE, -8, 18, 48, 80, FONDO];
      for (i = 0; i < ys.length - 1; i++) {
        var yTop = ys[i], yBot = ys[i + 1], passo = 56 + i * 11, alt = (i % 2 === 0);
        for (x = X0; x < X1; x += passo) {
          if ((Math.floor((x - X0) / passo) + i) % 2 === 0) {
            s += r(x, yTop, Math.min(passo, X1 - x), yBot - yTop, alt ? '#393129' : '#433A30', ' opacity=".42"');
          }
        }
        s += r(X0, yBot, X1 - X0, 1.4, '#3A3127', ' opacity=".6"');
      }

      /* 3. Portale ogivale strombato, portiera bordeaux e bandelle in ferro */
      s += pg('34,' + BASE + ' 34,' + (BASE - 224) + ' 58,' + (BASE - 274) + ' 105,' + (BASE - 296) + ' 152,' + (BASE - 274) + ' 176,' + (BASE - 224) + ' 176,' + BASE, '#7D705F') +
        pg('42,' + BASE + ' 42,' + (BASE - 218) + ' 64,' + (BASE - 262) + ' 105,' + (BASE - 282) + ' 146,' + (BASE - 262) + ' 168,' + (BASE - 218) + ' 168,' + BASE, '#584E40') +
        pg('48,' + BASE + ' 48,' + (BASE - 214) + ' 68,' + (BASE - 256) + ' 105,' + (BASE - 274) + ' 142,' + (BASE - 256) + ' 162,' + (BASE - 214) + ' 162,' + BASE, '#452E1F') +
        r(104, BASE - 270, 2.4, 270, '#2A1B12') +
        r(56, BASE - 182, 34, 4, '#24201C') + r(120, BASE - 182, 34, 4, '#24201C') +
        r(56, BASE - 76, 34, 4, '#24201C') + r(120, BASE - 76, 34, 4, '#24201C') +
        ci(96, BASE - 120, 3.6, '#CFA95E') + ci(114, BASE - 120, 3.6, '#CFA95E') +
        /* drappo portiera bordeaux raccolto a destra */
        pg('136,' + (BASE - 224) + ' 166,' + (BASE - 214) + ' 166,' + BASE + ' 146,' + BASE + ' 142,' + (BASE - 110), '#5B1917') +
        r(143, BASE - 112, 22, 3.5, '#C9A45A');

      /* 4. Acquasantiera baccellata + piccolo crocifisso devozionale a muro */
      s += r(225, BASE - 84, 16, 84, '#928770') + r(225, BASE - 84, 5, 84, '#B2A78E') +
        r(215, BASE - 8, 36, 8, '#7D7362') + r(220, BASE - 14, 26, 6, '#928770') +
        pg('203,' + (BASE - 96) + ' 263,' + (BASE - 96) + ' 251,' + (BASE - 79) + ' 215,' + (BASE - 79), '#B6AC94') +
        ell(233, BASE - 96, 22, 2.5, '#648E96', ' opacity=".85"') +
        r(231.5, BASE - 142, 3, 24, '#4A3020') + r(225, BASE - 134, 16, 3, '#4A3020') + r(232, BASE - 136, 2, 7, '#DFC496');

      /* 5. Cornice a sesto acuto della monofora gotica */
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        s += pg((f[0] - 9) + ',' + (f[1] + f[3] + 9) + ' ' + (f[0] - 9) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2] / 2) + ',' + (f[1] - 18) + ' ' + (f[0] + f[2] + 9) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2] + 9) + ',' + (f[1] + f[3] + 9), '#7C705F');
      }

      /* 6. Quadro di San Nicola: cornice dorata barocca con 4 rosette angolari + tela preservata */
      s += r(558, -378, 176, 218, '#080604', ' opacity=".46"') +
        r(554, -382, 176, 218, '#7A5B24') +
        '<rect x="557" y="-379" width="170" height="212" fill="none" stroke="#DFBD6E" stroke-width="2.2"/>' +
        '<rect x="561" y="-375" width="162" height="204" fill="none" stroke="#A68238" stroke-width="1"/>' +
        ci(557, -379, 4.2, '#E8C978') + ci(727, -379, 4.2, '#E8C978') + ci(557, -167, 4.2, '#E8C978') + ci(727, -167, 4.2, '#E8C978') +
        '<g clip-path="url(#chi-clipNicola)">' +
        '<image href="img/san_nicola.png" x="564" y="-372" width="156" height="198" preserveAspectRatio="xMidYMid slice"/>' +
        '</g>' +
        '<rect x="564" y="-372" width="156" height="198" fill="none" stroke="#18120B" stroke-width="2" opacity=".7"/>';

      /* 7. Gli 8 ex voto marittimi e i 6 cuori d'argento */
      [[836, -348, 44, 50, 0], [904, -342, 52, 40, 1], [976, -350, 40, 48, 2], [852, -280, 40, 44, 3], [918, -284, 48, 38, 2], [990, -278, 44, 40, 0], [880, -214, 44, 36, 1], [954, -218, 40, 42, 3]]
        .forEach(function (e, k) { s += exvoto(e[0], e[1], e[2], e[3], e[4], k); });
      [[1156, -322], [1156, -282], [1156, -242], [1294, -318], [1294, -278], [1294, -238]].forEach(function (c) { s += cuore(c[0], c[1]); });

      PANCHE.forEach(function (p) { s += panca(p); });
      s += '<g id="chi-dorme">' + pg('400,-49 446,-49 448,-61 430,-69 404,-65', '#4E443D') + ci(447, -57, 6.5, '#B08361') + '</g>';

      /* 8. Portacandele votivo in ferro battuto a due ordini con 10 ceri gocciolanti */
      s += r(1036, -112, 4.5, 112, '#2B2724') + r(1004, -112, 68, 4, '#2B2724') +
        r(1010, -136, 56, 3.5, '#2B2724') + r(1014, -3, 48, 3.5, '#2B2724');
      for (i = 0; i < 6; i++) s += r(1007 + i * 11, -124, 3.4, 12, '#EFE8D4') + r(1007 + i * 11, -122, 1.2, 6, '#D6CCB0');
      for (i = 0; i < 4; i++) s += r(1016 + i * 14, -147, 3.4, 11, '#EFE8D4') + r(1016 + i * 14, -145, 1.2, 5, '#D6CCB0');

      /* 9. Altare barocco, paliotto broccato, tabernacolo, 4 candelabri, gigli e nicchia della Madonna */
      s += r(1098, -14, 254, 14, '#92856D') + r(1114, -28, 222, 14, '#A4967B') +
        /* guida cremisi e oro sui gradini */
        r(1196, -28, 58, 28, 'url(#chi-tappetoG)') + r(1198, -28, 2, 28, '#C9A45A', ' opacity=".75"') + r(1250, -28, 2, 28, '#C9A45A', ' opacity=".75"') +
        r(1144, -126, 162, 98, 'url(#chi-altareG)') +
        /* paliotto centrale broccato cremisi-oro */
        r(1158, -112, 134, 76, '#621B17') + '<rect x="1162" y="-108" width="126" height="68" fill="none" stroke="#CFA95E" stroke-width="1.4" opacity=".75"/>' +
        ci(1225, -74, 13, 'none', ' stroke="#CFA95E" stroke-width="1.4" opacity=".8"') +
        /* tovaglia con merletto e croce dorata */
        r(1138, -133, 174, 9, '#F2EBDC') + r(1138, -124, 9, 44, '#F2EBDC') + r(1303, -124, 9, 44, '#F2EBDC') +
        r(1156, -120, 138, 4, '#C9A45A', ' opacity=".68"') +
        /* tabernacolo + crocifisso d'altare + 2 vasi con gigli bianchi */
        r(1206, -158, 38, 25, '#8A6732') + '<rect x="1210" y="-154" width="30" height="19" fill="none" stroke="#E2C070" stroke-width="1"/>' +
        r(1223, -180, 4, 22, '#DFBC6B') + r(1217, -173, 16, 4, '#DFBC6B') +
        pg('1190,-133 1198,-133 1196,-146 1192,-146', '#B5944E') +
        ci(1191, -150, 2.5, '#F4EFE0') + ci(1195, -152, 2.5, '#F4EFE0') + ci(1198, -148, 2.2, '#F4EFE0') +
        pg('1252,-133 1260,-133 1258,-146 1254,-146', '#B5944E') +
        ci(1253, -148, 2.2, '#F4EFE0') + ci(1256, -152, 2.5, '#F4EFE0') + ci(1260, -150, 2.5, '#F4EFE0');

      /* nicchia ogivale con colonne scanalate che incornicia la tela preservata della Madonna */
      s += r(1162, -330, 8, 180, '#786750') + r(1280, -330, 8, 180, '#786750') +
        pg('1170,-150 1280,-150 1280,-330 1225,-378 1170,-330', '#5E4D38') +
        '<g clip-path="url(#chi-clipMadonna)">' +
        '<image href="img/madonna_marinai.png" x="1176" y="-370" width="98" height="218" preserveAspectRatio="xMidYMid slice"/>' +
        '</g>' +
        '<polygon points="1180,-156 1270,-156 1270,-326 1225,-366 1180,-326" fill="none" stroke="#CFA95E" stroke-width="1.6" opacity=".82"/>' +
        /* 4 candelieri d'altare in ottone */
        r(1152, -150, 4.5, 17, '#C9A45A') + r(1151, -159, 6.5, 9, '#EFE8D4') +
        r(1176, -150, 4, 15, '#C9A45A') + r(1175, -158, 6, 8, '#EFE8D4') +
        r(1270, -150, 4, 15, '#C9A45A') + r(1269, -158, 6, 8, '#EFE8D4') +
        r(1294, -150, 4.5, 17, '#C9A45A') + r(1293, -159, 6.5, 9, '#EFE8D4');

      /* 10. Porta della sagrestia con architrave in pietra */
      s += r(1368, BASE - 202, 80, 202, '#645847') +
        r(1376, BASE - 190, 64, 190, '#4E3423') + r(1376, BASE - 190, 64, 190, 'url(#patLegnoV)', ' opacity=".3"') +
        r(1382, BASE - 180, 52, 68, '#412B1C') + r(1382, BASE - 102, 52, 74, '#412B1C') +
        r(1376, BASE - 120, 64, 3, '#2D1D13') + ci(1432, BASE - 96, 2.8, '#C9A45A');

      /* 11. Nave votiva appesa con ombra sul muro */
      var naveOmbra = '<path d="M578,-432 730,-432 712,-404 596,-404Z" fill="#0B0907" opacity=".28"/>';
      var nave = '<path d="M600 -520V-430M690 -520V-436" stroke="#36322E" stroke-width="1.6" stroke-dasharray="4 2"/>' +
        pg('572,-432 724,-432 706,-404 590,-404', '#563924') + r(572, -436, 152, 5, '#7E5C40') +
        r(576, -434, 144, 1.8, '#CFA95E', ' opacity=".65"') +
        r(646, -520, 3.2, 88, '#3E2C20') + r(616, -500, 3.2, 68, '#3E2C20') +
        pg('650,-516 700,-490 650,-446', '#EFE8D4') + pg('619,-496 660,-476 619,-446', '#E0D8C2') +
        pg('646,-524 662,-520 646,-516', '#B8463A');
      s += '<g transform="translate(476 -292) scale(0.7) translate(-648 404)">' + naveOmbra + '</g>' +
        '<g transform="translate(470 -296) scale(0.7) translate(-648 404)">' + nave + '</g>';
      s += K.aoStanza(X0, TETTO, BASE, X1 - X0, FONDO - BASE, 'chi');
      L.fondo.innerHTML = s;

      /* 12. Monofora con traforo trifogliato, fascio Caravaggio morbido, macchia sul pavimento, ceri, lampada rubino e incenso */
      s = '';
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        var mx = f[0] + f[2] / 2;
        s += pg(f[0] + ',' + (f[1] + f[3]) + ' ' + f[0] + ',' + (f[1] + 20) + ' ' + mx + ',' + (f[1] - 6) + ' ' + (f[0] + f[2]) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2]) + ',' + (f[1] + f[3]), '#fff', ' class="chi-fuori"') +
          pg(f[0] + ',' + (f[1] + f[3]) + ' ' + f[0] + ',' + (f[1] + 20) + ' ' + mx + ',' + (f[1] - 6) + ' ' + (f[0] + f[2]) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2]) + ',' + (f[1] + f[3]), 'url(#patVetro)', ' opacity=".58"') +
          r(mx - 1.5, f[1] - 4, 3, f[3] + 4, '#5E5344') +
          r(f[0], f[1] + f[3] * 0.34, f[2], 3, '#5E5344') + r(f[0], f[1] + f[3] * 0.67, f[2], 3, '#5E5344') +
          ci(mx, f[1] + 15, 7, 'none', ' stroke="#5E5344" stroke-width="2.4"');
      }
      L.sopra.insertAdjacentHTML('beforeend', s);
      P.fasci = FIN.map(function (f) {
        var fc = K.fascio(L, f[0], f[1], f[2], fascioSx(f, FONDO), fascioDx(f, FONDO), FONDO);
        set(fc.luce, 'filter', 'url(#fBloom)');
        fc.vetro = el('rect', { x: f[0], y: f[1] - 10, width: f[2], height: f[3] + 10, fill: '#000', opacity: 0.9 }, L.buchi);
        return fc;
      });
      /* proiezione morbida del fascio sul pavimento davanti a Lucia e alle panche */
      L.bagliori.insertAdjacentHTML('beforeend',
        '<polygon id="chi-macchia" points="480,-12 690,-12 752,82 512,82" fill="#FFF0D2" filter="url(#fRiflesso)" opacity="0"/>'
      );

      P.lumi = [
        K.lume(L, 1154, -162, { raggio: 185, giu: 44 }),
        K.lume(L, 1296, -162, { raggio: 185, giu: 44 }),
        K.lume(L, 1038, -138, { raggio: 245, giu: 75, senzaFiamma: true })
      ];
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="1038" cy="-115" rx="165" ry="95" fill="url(#gSpillCaldo)" opacity=".24"/>' +
        '<ellipse cx="1225" cy="-145" rx="170" ry="110" fill="url(#gSpillCaldo)" opacity=".22"/>' +
        '<ellipse cx="1350" cy="-215" rx="85" ry="70" fill="url(#gRubino)" opacity=".28"/>'
      );

      P.fiammelle = [];
      var gf = el('g', { fill: '#FFEDBE', filter: 'url(#fBloom)' }, L.sopra);
      for (i = 0; i < 6; i++) P.fiammelle.push(el('ellipse', { cx: 1008.7 + i * 11, cy: -127, rx: 1.8, ry: 3.9 }, gf));
      for (i = 0; i < 4; i++) P.fiammelle.push(el('ellipse', { cx: 1017.7 + i * 14, cy: -150, rx: 1.8, ry: 3.9 }, gf));

      L.fondo.insertAdjacentHTML('beforeend',
        r(1349, TETTO + 20, 2, 160, '#2E2A26') +
        pg('1339,-239 1361,-239 1357,-220 1343,-220', '#963228') +
        pg('1342,-238 1358,-238 1355,-222 1345,-222', '#C9483B', ' opacity=".6"')
      );
      P.lampada = K.lume(L, 1350, -226, { raggio: 112, giu: 14, grad: 'gRubino', gradCalore: 'gFuoco' });

      /* fili sottili di incenso sopra l'altare e pulviscolo dorato nel fascio della monofora */
      L.bagliori.insertAdjacentHTML('beforeend',
        '<g id="chi-incenso" stroke="#EDE4D2" stroke-width="1.3" fill="none" opacity=".24">' +
          '<path d="M1200 -164Q1194 -192 1203 -220Q1210 -248 1199 -276"/>' +
          '<path d="M1250 -164Q1256 -194 1246 -222Q1239 -250 1250 -278"/>' +
          '<path d="M1225 -184Q1219 -212 1228 -242Q1234 -270 1222 -298"/>' +
        '</g>'
      );
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(11);
      for (i = 0; i < 42; i++) {
        P.polvere.push({ n: el('circle', { r: (0.65 + rp() * 0.85).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.008 + rp() * 0.015, f: rp() * 6.28 });
      }

      var A = P.attori;
      A.lucia = new K.Attore('chi-lucia', Costumi.lucia); A.lucia.entra(P, LUCIA, 1); A.lucia.y = -6;
      A.vecchio = new K.Attore('chi-vecchio', Costumi.pescatore); A.vecchio.entra(P, PANCHE[4] + 24, 1); A.vecchio.y = -4;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, m = S.momento, p = S.memoria || { facts: {}, companions: {} }, sc = P.scena || {}, i, notte = m === 'notte';
      var vetri = L.g.querySelectorAll('.chi-fuori');
      for (i = 0; i < vetri.length; i++) set(vetri[i], 'fill', lu.fuori);
      for (i = 0; i < P.fasci.length; i++) K.fasciaColore(P.fasci[i], lu.fascioGrad || 'gFascioCaldo', lu.fasci * 0.88);
      var mac = L.q('#chi-macchia');
      if (mac) {
        set(mac, 'fill', lu.fuori);
        set(mac, 'opacity', (lu.fasci * 0.28).toFixed(2));
      }
      for (i = 0; i < P.lumi.length; i++) K.lumeAcceso(P.lumi[i], lu.candele, t);
      K.lumeAcceso(P.lampada, 0.86, t);
      for (i = 0; i < P.fiammelle.length; i++) set(P.fiammelle[i], 'opacity', (0.76 + 0.24 * Math.sin(t * 9 + i * 1.9)).toFixed(2));
      var inc = L.q('#chi-incenso');
      if (inc) {
        set(inc, 'opacity', (0.14 + 0.08 * Math.sin(t * 1.4)).toFixed(2));
        inc.setAttribute('transform', 'translate(' + (2.5 * Math.sin(t * 0.7)).toFixed(1) + ' 0)');
      }
      if (P.polvere) {
        var fin = FIN[0];
        for (i = 0; i < P.polvere.length; i++) {
          var mv = P.polvere[i], v = (mv.v + t * mv.vel) % 1, u = Rig.clamp(mv.u + 0.05 * Math.sin(t * 0.5 + mv.f), 0.05, 0.95), y = lerp(fin[1], FONDO, v);
          mv.n.setAttribute('cx', lerp(fascioSx(fin, y), fascioDx(fin, y), u).toFixed(1));
          mv.n.setAttribute('cy', y.toFixed(1));
          mv.n.setAttribute('opacity', (lu.fasci * (0.1 + 0.4 * Math.pow(Math.sin(t * 0.8 + mv.f), 2) * Math.sin(Math.PI * v))).toFixed(2));
        }
      }
      set(L.q('#chi-dorme'), 'display', notte ? 'inline' : 'none');
      var lucia = !notte && !(p.companions && p.companions.lucia);
      mostra(A.lucia, lucia);
      if (lucia) {
        if (sc.lucia === 'parla') { A.lucia.dir = -1; A.lucia.posa(SRPose.fermo(t, { fase: 0.2, testa: -2 })); }
        else { A.lucia.dir = 1; A.lucia.posa(SRPose.prega(t, { fase: 0.1 })); }
        A.lucia.metti();
      }
      var vecchio = m === 'alba' || m === 'giorno';
      mostra(A.vecchio, vecchio);
      if (vecchio) { A.vecchio.posa(SRPose.prega(t, { seduto: true, fase: 0.7 })); A.vecchio.metti(); }
    }
  });
  function mostra(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
})();
