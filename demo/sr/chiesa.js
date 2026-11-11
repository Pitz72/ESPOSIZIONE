/* La chiesa dei marinai: piccola, vista in sezione come gli altri interni. Misure vere, in centimetri:
 * muri di 5 metri con le volte, portale di 2,80, acquasantiera a 95 cm, panche a 45, altare su due gradini.
 * Da sinistra: il portale, l'acquasantiera dove prega Lucia sotto la finestra, la nave votiva appesa sopra le panche,
 * il quadro di San Nicola, gli ex voto accanto all'altare sopra le candele, l'altare con la Madonna e i cuori d'argento,
 * la porta della sagrestia. Ogni cosa ha la sua ragione: gli ex voto stanno vicino all'immagine a cui si è fatto il voto.
 * Di giorno c'è un vecchio pescatore che prega; di notte uno dorme sulla prima panca. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;
  var W = 1500, X0 = 20, X1 = 1480, TETTO = -560, BASE = -30, FONDO = 112;
  var PANCHE = [420, 532, 644, 756, 868];             // il centro della seduta di ogni panca
  var FIN = [[300, -440, 72, 150]];
  var LUCIA = 300;
  function fascioSx(f, y) { return f[0] + 0.55 * (y - f[1]); }
  function fascioDx(f, y) { return f[0] + f[2] + 0.95 * (y - f[1]); }

  /* una panca vista di fianco: la seduta a 45 cm, lo schienale inclinato, l'inginocchiatoio */
  function panca(x) {
    return r(x - 18, -48, 38, 6, '#6B4B33') + r(x - 16, -42, 5, 34, '#4E3524') + r(x + 12, -42, 5, 34, '#4E3524') +
      pg((x - 20) + ',-48 ' + (x - 14) + ',-48 ' + (x - 20) + ',-96 ' + (x - 26) + ',-96', '#5E4029') + r(x - 28, -98, 10, 4, '#6B4B33') +
      r(x + 26, -20, 20, 5, '#5E4029') + r(x + 41, -15, 3, 7, '#4E3524');
  }
  /* Un ex voto marinaro: la tavoletta dipinta da chi è scampato al mare, appesa vicino alla Madonna a cui ha fatto il voto.
   * In un angolo la Madonna appare fra le nuvole; in mezzo la disgrazia (0 la tempesta, 1 gli scogli, 2 l'uomo in acqua,
   * 3 l'albero spezzato); sotto, sul cartiglio, P.G.R.: per grazia ricevuta. Cornici e cieli cambiano: le ha dipinte gente diversa. */
  var CORNICI = ['#6B4B33', '#8C6A3A', '#4E3524', '#A0803A'], CIELI = ['#7E8A96', '#9A8E7E', '#6E7A8A', '#A89A86'];
  function f1(v) { return (+v).toFixed(1); }
  function barca(cx, cy, w, ang, spezzata) {
    var L = w * 0.36, s = '<g transform="rotate(' + ang + ' ' + f1(cx) + ' ' + f1(cy) + ')">';
    s += pg(f1(cx - L / 2) + ',' + f1(cy - 4) + ' ' + f1(cx + L / 2) + ',' + f1(cy - 4) + ' ' + f1(cx + L * 0.38) + ',' + f1(cy + 2) + ' ' + f1(cx - L * 0.38) + ',' + f1(cy + 2), '#3E2C20');
    if (spezzata) s += r(f1(cx - 0.8), f1(cy - 12), 1.6, 8, '#3E2C20') + '<path d="M' + f1(cx) + ' ' + f1(cy - 12) + 'l' + f1(L * 0.42) + ' 7" stroke="#3E2C20" stroke-width="1.6"/>';
    else s += r(f1(cx - 0.8), f1(cy - 4 - L * 0.7), 1.6, f1(L * 0.7), '#3E2C20') + pg(f1(cx) + ',' + f1(cy - 4 - L * 0.66) + ' ' + f1(cx + L * 0.32) + ',' + f1(cy - 4 - L * 0.2) + ' ' + f1(cx) + ',' + f1(cy - 6), '#EDE6D2');
    return s + '</g>';
  }
  function exvoto(x, y, w, h, tipo, k) {
    var mare = h * 0.58, sotto = h * 0.8, i, s = '<g transform="translate(' + x + ' ' + y + ')">';
    s += r(-2.5, -2.5, w + 5, h + 5, CORNICI[k % 4]) + r(0, 0, w, f1(sotto), CIELI[(k + 1) % 4]);
    var onde = '0,' + f1(mare + 2);
    for (i = 1; i <= 5; i++) onde += ' ' + f1(w * (i - 0.5) / 5) + ',' + f1(mare - 3 - (i % 2) * 2) + ' ' + f1(w * i / 5) + ',' + f1(mare + 2);
    s += pg(onde + ' ' + w + ',' + f1(sotto) + ' 0,' + f1(sotto), '#3E5A6A');
    for (i = 1; i <= 5; i++) s += ell(f1(w * (i - 0.5) / 5), f1(mare - 2.4 - (i % 2) * 2), 2.6, 1.1, '#E2E8E6');   // la schiuma sulle creste
    var dx = k % 2, mx = dx ? w * 0.78 : w * 0.22, my = h * 0.17, sx = dx ? w * 0.4 : w * 0.6;
    s += ell(f1(mx), f1(my), f1(w * 0.18), f1(h * 0.11), '#F2DFA0') +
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
  /* un cuore d'argento votivo, appeso a un chiodo */
  function cuore(x, y) { return r(x - 0.4, y - 10, 0.8, 10, '#8C8270') + '<path transform="translate(' + x + ' ' + y + ') scale(1.1)" d="M0 3C-4 -1 -7 3 0 9C7 3 4 -1 0 3Z" fill="#C8C6BC"/>'; }

  K.definisci('chiesa', {
    W: W, interno: true, limiti: [80, 1420],
    luci: {
      alba: { tinta: '#7A7698', forza: 0.45, fuori: '#F4CDA8', candele: 0.75, fasci: 0.6, fascio: '#FFD6AA' },
      giorno: { tinta: '#9A9080', forza: 0.25, fuori: '#E4ECF2', candele: 0.45, fasci: 0.8, fascio: '#FFF4DE' },
      sera: { tinta: '#7A5868', forza: 0.56, fuori: '#F0A878', candele: 1, fasci: 0.45, fascio: '#FFAA70' },
      notte: { tinta: '#1A2040', forza: 0.9, fuori: '#7E92CC', candele: 1, fasci: 0.32, fascio: '#C9DAFF' }
    },
    punti: {
      portale: { x: 40, y: -290, w: 130, h: 290, nome: 'Il portale', sta: 105 },
      fonte: { x: 206, y: -122, w: 56, h: 122, nome: 'L\'acquasantiera', sta: 196, dir: 1 },
      lucia: { x: 278, y: -182, w: 60, h: 182, nome: 'Lucia', sta: 236, dir: 1 },
      nave: { x: 386, y: -404, w: 164, h: 124, nome: 'La nave appesa', sta: 470 },
      panche: { x: 396, y: -100, w: 300, h: 100, nome: 'Le panche in fondo', sta: 556, dir: 1 },
      quadro: { x: 556, y: -388, w: 172, h: 222, nome: 'Il quadro di San Nicola', sta: 640 },
      exvoto: { x: 824, y: -364, w: 236, h: 196, nome: 'Gli ex voto', sta: 950 },
      candele: { x: 996, y: -152, w: 86, h: 152, nome: 'Le candele', sta: 984, dir: 1 },
      altare: { x: 1110, y: -340, w: 232, h: 340, nome: 'L\'altare', sta: 1086, dir: 1 },
      sagrestia: { x: 1378, y: -224, w: 80, h: 224, nome: 'La porta della sagrestia', sta: 1366, dir: 1 }
    },
    entra: { portale: [105, 1] },
    /* dove sta un compagno quando lo si incontra qui: Lucia, quando decide di venire, parte da dove pregava */
    posizioneDi: function (id) { return id === 'lucia' ? LUCIA : null; },

    costruisci: function (L, P) {
      var s = '', i, x, f, rnd = K.rng(41);
      /* i muri, lo zoccolo, le lesene, le volte */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, '#C8B898') + r(X0, -112, X1 - X0, BASE + 112, '#9A8A70') + r(X0, -116, X1 - X0, 5, '#B0A084');
      for (x = X0 + 160; x < X1; x += 300) s += r(x, -430, 34, 400 + BASE, '#B8A888') + r(x - 4, -440, 42, 12, '#A89878') + r(x - 4, -124, 42, 10, '#A89878');
      var volte = '';
      for (x = X0 + 177; x < X1 + 300; x += 300) volte += 'M' + (x - 300) + ' -434Q' + (x - 150) + ' -620 ' + x + ' -434';
      s += pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',-470 ' + X0 + ',-470', '#B4A486') + '<path d="' + volte + '" fill="none" stroke="#A08E70" stroke-width="10"/>';
      s += r(X0, BASE, X1 - X0, FONDO - BASE, '#8A7C68') + r(X0, BASE, X1 - X0, 3, '#6E6250');
      for (i = 0; i < 5; i++) s += r(X0, BASE + 10 + i * i * 5 + i * 9, X1 - X0, 1.4, '#7A6E5C');
      for (x = X0 + 50; x < X1; x += 140) s += r(x, BASE + 3, 1.4, 14, '#7A6E5C') + r(x + 70, BASE + 20, 1.6, 22, '#7A6E5C') + r(x + 30, BASE + 48, 1.8, 30, '#7A6E5C');
      /* il portale ad arco */
      s += pg('36,' + BASE + ' 36,' + (BASE - 220) + ' 60,' + (BASE - 268) + ' 105,' + (BASE - 290) + ' 150,' + (BASE - 268) + ' 174,' + (BASE - 220) + ' 174,' + BASE, '#8C7E6C') +
        pg('48,' + BASE + ' 48,' + (BASE - 214) + ' 68,' + (BASE - 256) + ' 105,' + (BASE - 274) + ' 142,' + (BASE - 256) + ' 162,' + (BASE - 214) + ' 162,' + BASE, '#4A3323') +
        r(104, BASE - 270, 2, 270, '#33241A') + r(56, BASE - 170, 98, 4, '#33241A') + r(56, BASE - 80, 98, 4, '#33241A') + ci(96, BASE - 120, 3, '#9A8E72') + ci(114, BASE - 120, 3, '#9A8E72');
      /* l'acquasantiera */
      s += r(224, BASE - 84, 18, 84, '#9C917A') + r(218, BASE - 6, 30, 6, '#8C8270') + pg('206,' + (BASE - 96) + ' 260,' + (BASE - 96) + ' 252,' + (BASE - 80) + ' 214,' + (BASE - 80), '#B7AD95') + r(210, BASE - 98, 46, 3, '#5E7A80');
      /* le finestre alte: il telaio qui, il vetro sopra il velo */
      for (i = 0; i < FIN.length; i++) { f = FIN[i]; s += pg((f[0] - 8) + ',' + (f[1] + f[3] + 8) + ' ' + (f[0] - 8) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2] / 2) + ',' + (f[1] - 18) + ' ' + (f[0] + f[2] + 8) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2] + 8) + ',' + (f[1] + f[3] + 8), '#8C7E6C'); }
      /* il quadro di San Nicola, protettore dei marinai: benedice con una mano, con l'altra tiene il pastorale; sotto, il mare */
      s += r(556, -388, 172, 222, '#A0803A') + r(564, -380, 156, 206, '#3A3428') + r(564, -214, 156, 40, '#3E5A6A') + barca(600, -196, 120, -8) +
        ci(642, -330, 19, '#E8C86A', ' opacity=".45"') + pg('614,-196 670,-196 662,-312 622,-312', '#8E3B2E') + r(638, -312, 8, 116, '#E6DCC2') + pg('622,-312 662,-312 656,-296 628,-296', '#E6DCC2') +
        ci(642, -324, 10, '#D8B898') + ell(642, -316, 7.5, 7, '#E6DCC2') + pg('632,-332 652,-332 642,-360', '#C9A45A') + '<path d="M682 -356V-200M682 -356q10 0 8 10" stroke="#C9A45A" stroke-width="2.4" fill="none"/>' + ci(616, -282, 3.4, '#D8B898');
      /* gli ex voto, accanto all'altare e sopra le candele: chi è tornato dal mare li ha appesi vicino alla Madonna */
      [[836, -352, 44, 50, 0], [904, -346, 52, 40, 1], [976, -354, 40, 48, 2], [852, -282, 40, 44, 3], [918, -286, 48, 38, 2], [990, -280, 44, 40, 0], [880, -216, 44, 36, 1], [954, -220, 40, 42, 3]]
        .forEach(function (e, k) { s += exvoto(e[0], e[1], e[2], e[3], e[4], k); });
      /* i cuori d'argento attorno alla nicchia della Madonna */
      [[1156, -322], [1156, -282], [1156, -242], [1294, -318], [1294, -278], [1294, -238]].forEach(function (c) { s += cuore(c[0], c[1]); });
      /* le panche */
      PANCHE.forEach(function (p) { s += panca(p); });
      /* chi dorme sulla prima panca, di notte: un mucchio sotto una coperta */
      s += '<g id="chi-dorme">' + pg('400,-48 446,-48 448,-60 430,-68 404,-64', '#5A5048') + ci(447, -56, 6.5, '#B08361') + '</g>';
      /* il portacandele davanti all'altare */
      s += r(1036, -112, 4, 112, '#3E3A36') + r(1006, -112, 64, 4, '#3E3A36') + r(1012, -136, 52, 3, '#3E3A36') + r(1016, -2, 44, 3, '#3E3A36');
      for (i = 0; i < 6; i++) s += r(1009 + i * 10, -128 + (i % 2) * 18 - 2, 3, 10 + (i % 3) * 3, '#EDE6D2');
      /* l'altare: due gradini, la mensa con la tovaglia, la nicchia con la Madonna */
      s += r(1100, -14, 250, 14, '#A89878') + r(1116, -28, 218, 14, '#B4A486') + r(1146, -126, 158, 98, '#9C8E74') + r(1140, -132, 170, 8, '#EDE6D2') + r(1140, -124, 8, 40, '#EDE6D2') + r(1302, -124, 8, 40, '#EDE6D2') +
        r(1208, -110, 34, 26, '#8C6A3A') + r(1222, -118, 6, 10, '#C9A45A');
      s += pg('1170,-150 1280,-150 1280,-330 1225,-380 1170,-330', '#7E6A50') + pg('1180,-156 1270,-156 1270,-326 1225,-368 1180,-326', '#3A3E58');
      s += pg('1225,-336 1250,-300 1258,-176 1192,-176 1200,-300', '#5E7AA8') + ci(1225, -322, 11, '#D8B898') + pg('1214,-334 1236,-334 1248,-318 1225,-344 1202,-318', '#5E7AA8') + ell(1225, -346, 16, 4, '#E8C86A', ' opacity=".8"');
      s += r(1156, -150, 4, 18, '#C9A45A') + r(1155, -158, 6, 8, '#EDE6D2') + r(1290, -150, 4, 18, '#C9A45A') + r(1289, -158, 6, 8, '#EDE6D2');
      /* la porta della sagrestia */
      s += r(1380, BASE - 196, 76, 196, '#6E6250') + r(1386, BASE - 190, 64, 190, '#5A4030') + r(1386, BASE - 120, 64, 3, '#3E2C20') + ci(1442, BASE - 96, 2.6, '#9A8E72');
      s += r(X0 - 12, TETTO - 12, 12, 720, '#0C0F15') + r(X1, TETTO - 12, 12, 720, '#0C0F15');
      L.fondo.innerHTML = s;

      /* la nave appesa alle catene, in alto */
      var nave = '<path d="M600 -760V-430M690 -760V-436" stroke="#3E3A36" stroke-width="1.6" stroke-dasharray="4 2"/>' +
        pg('572,-432 724,-432 706,-404 590,-404', '#5E4029') + r(572, -436, 152, 5, '#7E5C40') + r(646, -520, 3, 88, '#3E2C20') + r(616, -500, 3, 68, '#3E2C20') +
        pg('650,-516 700,-490 650,-446', '#EDE6D2') + pg('619,-496 660,-476 619,-446', '#E0D8C2') + pg('646,-524 660,-520 646,-516', '#B8463A');
      L.fondo.insertAdjacentHTML('beforeend', '<g transform="translate(470 -296) scale(0.7) translate(-648 404)">' + nave + '</g>');

      /* le luci: i vetri, i fasci, le candele, la lampada rossa */
      s = '';
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        s += pg(f[0] + ',' + (f[1] + f[3]) + ' ' + f[0] + ',' + (f[1] + 20) + ' ' + (f[0] + f[2] / 2) + ',' + (f[1] - 8) + ' ' + (f[0] + f[2]) + ',' + (f[1] + 20) + ' ' + (f[0] + f[2]) + ',' + (f[1] + f[3]), '#fff', ' class="chi-fuori"') +
          r(f[0] + f[2] / 2 - 1.5, f[1] - 6, 3, f[3] + 6, '#6E6250') + r(f[0], f[1] + f[3] * 0.5, f[2], 3, '#6E6250');
      }
      L.sopra.insertAdjacentHTML('beforeend', s);
      P.fasci = FIN.map(function (f) {
        var pts = f[0] + ',' + f[1] + ' ' + (f[0] + f[2]) + ',' + f[1] + ' ' + fascioDx(f, FONDO).toFixed(0) + ',' + FONDO + ' ' + fascioSx(f, FONDO).toFixed(0) + ',' + FONDO;
        return { buco: el('polygon', { points: pts, fill: '#000', opacity: 0 }, L.buchi), vetro: el('rect', { x: f[0], y: f[1] - 10, width: f[2], height: f[3] + 10, fill: '#000', opacity: 0.9 }, L.buchi), luce: el('polygon', { points: pts, fill: '#fff', opacity: 0 }, L.bagliori) };
      });
      P.lumi = [K.lume(L, 1158, -164, { raggio: 170, giu: 40 }), K.lume(L, 1292, -164, { raggio: 170, giu: 40 }), K.lume(L, 1038, -138, { raggio: 210, giu: 60, senzaFiamma: true })];
      P.fiammelle = [];
      var gf = el('g', { fill: '#FFEDBE' }, L.sopra);
      for (i = 0; i < 6; i++) P.fiammelle.push(el('ellipse', { cx: 1010.5 + i * 10, cy: -128 + (i % 2) * 18 - 6, rx: 1.6, ry: 3.4 }, gf));
      L.fondo.insertAdjacentHTML('beforeend', r(1349, TETTO + 20, 2, 300, '#3E3A36') + pg('1340,-238 1360,-238 1356,-222 1344,-222', '#8E3B2E'));
      P.lampada = K.lume(L, 1350, -226, { raggio: 90, giu: 10, grad: 'gFuoco' });

      /* la gente: Lucia che prega, un vecchio pescatore sulla panca davanti */
      var A = P.attori;
      A.lucia = new K.Attore('chi-lucia', Costumi.lucia); A.lucia.entra(P, LUCIA, 1); A.lucia.y = -6;
      A.vecchio = new K.Attore('chi-vecchio', Costumi.pescatore); A.vecchio.entra(P, PANCHE[4] + 24, 1); A.vecchio.y = -4;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, m = S.momento, p = S.partita || { fatti: {}, compagni: {} }, sc = P.scena || {}, i, notte = m === 'notte';
      var vetri = L.g.querySelectorAll('.chi-fuori');
      for (i = 0; i < vetri.length; i++) set(vetri[i], 'fill', lu.fuori);
      for (i = 0; i < P.fasci.length; i++) { set(P.fasci[i].buco, 'opacity', (lu.fasci * 0.36).toFixed(3)); set(P.fasci[i].luce, 'fill', lu.fascio); set(P.fasci[i].luce, 'opacity', (lu.fasci * 0.1).toFixed(3)); }
      for (i = 0; i < P.lumi.length; i++) K.lumeAcceso(P.lumi[i], lu.candele, t);
      K.lumeAcceso(P.lampada, 0.8, t);
      for (i = 0; i < P.fiammelle.length; i++) set(P.fiammelle[i], 'opacity', (0.75 + 0.25 * Math.sin(t * 9 + i * 1.9)).toFixed(2));
      set(L.q('#chi-dorme'), 'display', notte ? 'inline' : 'none');
      /* Lucia c'è di giorno, finché non viene con me */
      var lucia = !notte && !(p.compagni && p.compagni.lucia);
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
