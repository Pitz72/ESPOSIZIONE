/* La taverna del Gallo: una stanza bassa e fumosa, vista in sezione come l'archivio. Misure vere, in centimetri:
 * soffitto a 2 metri e 90 con le travi più in basso, porta di 2 metri, banco a 105 cm, tavoli a 76, panche a 46.
 * Da sinistra: la porta sulla banchina, la finestrella, il camino, il banco di Zeno con le mensole e le botti,
 * il tavolo degli scaricatori, l'angolo, e il tavolo in fondo dove bevono i marinai della Santa Rita.
 * La gente cambia col momento: all'alba c'è solo un ubriaco che dorme, di sera è piena.
 *
 * Profondità: la gente seduta e Zeno stanno un poco indietro (y negativo); il banco e i tavoli stanno davanti
 * a loro e dietro il protagonista, che passa sempre davanti a tutto. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set;
  var W = 1460, X0 = 20, X1 = 1440, TETTO = -290, BASE = -30, FONDO = 112, DIETRO = -16;
  var BANCO = { x0: 556, x1: 846, alto: 105, y: -8 };
  var T1 = { x: 1014, y: -12 }, T2 = { x: 1292, y: -12 };   // i due tavoli: bordo sinistro del piano
  var LANTERNE = [270, 720, 1130, 1300];

  /* un tavolo visto di lato, con le due panche: piano largo 92, alto 76 */
  function tavolo(t) {
    var x = t.x, y = t.y, s = '';
    s += r(x - 34, y - 46, 26, 6, '#6B4B33') + r(x - 32, y - 40, 4, 40, '#4E3524') + r(x - 14, y - 40, 4, 40, '#4E3524');            // panca di qua
    s += r(x + 100, y - 46, 26, 6, '#6B4B33') + r(x + 104, y - 40, 4, 40, '#4E3524') + r(x + 120, y - 40, 4, 40, '#4E3524');       // panca di là
    s += r(x, y - 76, 92, 7, '#7E5C40') + r(x, y - 76, 92, 2, '#96724F') + r(x + 8, y - 69, 6, 69, '#5E4029') + r(x + 78, y - 69, 6, 69, '#5E4029') + r(x + 12, y - 30, 68, 4, '#4E3524');
    return s;
  }
  /* un boccale: x al centro del fondo, y del piano */
  function boccale(x, y, k) { return r(x - 4, y - 11, 8, 11, k || '#8C8270') + r(x + 4, y - 9, 3, 6, 'none', ' stroke="' + (k || '#8C8270') + '" stroke-width="1.6"') + r(x - 4, y - 11, 8, 2, '#EDE6D2', ' opacity=".7"'); }

  K.definisci('gallo', {
    W: W, interno: true, limiti: [80, 1400],
    luci: {
      alba: { tinta: '#6E5E72', forza: 0.55, fuori: '#F2C9A0', fuoco: 0.55, lanterne: 0.45, fumo: '#9A8E86' },
      giorno: { tinta: '#8A7A6A', forza: 0.42, fuori: '#D4E2EC', fuoco: 0.45, lanterne: 0.25, fumo: '#A89C90' },
      sera: { tinta: '#6A4A52', forza: 0.62, fuori: '#E8A070', fuoco: 0.9, lanterne: 1, fumo: '#8E7C74' },
      notte: { tinta: '#1C2034', forza: 0.88, fuori: '#7A8CC0', fuoco: 1, lanterne: 0.8, fumo: '#6A6070' }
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
      /* muro affumicato, travi, boiserie bassa, pavimento di lastre */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, '#9C8466') + r(X0, TETTO, X1 - X0, 70, '#5E4C3C', ' opacity=".45"') + r(X0, TETTO + 70, X1 - X0, 40, '#5E4C3C', ' opacity=".2"');
      for (i = 0; i < 26; i++) s += ell((X0 + rnd() * (X1 - X0)).toFixed(0), (TETTO + 120 + rnd() * 110).toFixed(0), (14 + rnd() * 30).toFixed(0), (6 + rnd() * 10).toFixed(0), '#8A7258', ' opacity=".35"');
      s += r(X0, -112, X1 - X0, BASE + 112, '#5A4030') + r(X0, -116, X1 - X0, 5, '#6E5038');
      for (x = X0 + 10; x < X1 - 40; x += 62) s += r(x, -104, 1.6, BASE + 104, '#4A3323');
      s += r(X0, TETTO, X1 - X0, 12, '#2E2015');
      for (x = X0 + 40; x < X1; x += 170) s += r(x, TETTO + 12, 24, 22, '#3A2818') + r(x, TETTO + 32, 24, 3, '#2E2015');
      s += r(X0, BASE, X1 - X0, FONDO - BASE, '#6A5A48') + r(X0, BASE, X1 - X0, 3, '#4A3E30');
      for (i = 0; i < 5; i++) s += r(X0, BASE + 10 + i * i * 5 + i * 9, X1 - X0, 1.4, '#5A4A3A');
      for (x = X0 + 30; x < X1; x += 120) s += r(x, BASE + 3, 1.4, 14, '#5A4A3A') + r(x + 60, BASE + 20, 1.6, 22, '#5A4A3A') + r(x + 20, BASE + 48, 1.8, 30, '#5A4A3A') + r(x + 85, BASE + 82, 2, 34, '#5A4A3A');
      /* la porta sulla banchina, con l'insegna del gallo sopra */
      s += r(40, BASE - 212, 116, 212, '#3E2C20') + r(46, BASE - 206, 104, 206, '#5A4030') + r(97, BASE - 206, 2, 206, '#3E2C20') + r(50, BASE - 150, 96, 4, '#3E2C20') + r(50, BASE - 64, 96, 4, '#3E2C20') + ci(138, BASE - 104, 3, '#B9A56A') +
        r(64, BASE - 252, 68, 30, '#4A3323') + '<path d="M80 ' + (BASE - 228) + 'q8 -14 18 -8q6 -8 12 0l-4 6q8 2 4 8h-24z" fill="#B8463A"/>';
      /* la finestrella */
      s += r(196, -218, 76, 70, '#3E2C20') + r(202, -212, 64, 58, '#2B3442') + r(190, -150, 88, 6, '#4A3323');
      /* il camino: pietra, la bocca nera, la cappa che sale al soffitto, la pentola appesa */
      s += pg('300,' + (BASE - 150) + ' 462,' + (BASE - 150) + ' 440,' + TETTO + ' 322,' + TETTO, '#7E7262') + r(300, BASE - 158, 162, 10, '#6B5238') +
        r(306, BASE - 148, 150, 148, '#8C7E6C') + r(328, BASE - 106, 106, 106, '#1A120C') + pg('328,' + (BASE - 106) + ' 434,' + (BASE - 106) + ' 424,' + (BASE - 118) + ' 338,' + (BASE - 118), '#8C7E6C');
      for (i = 0; i < 6; i++) s += r(306, BASE - 140 + i * 24, 150, 1.4, '#7A6E5E');
      s += r(342, BASE - 8, 78, 8, '#2E2420') + '<path d="M381 ' + (BASE - 106) + 'V' + (BASE - 64) + '" stroke="#2E2823" stroke-width="1.6"/>' + pg('366,' + (BASE - 64) + ' 396,' + (BASE - 64) + ' 392,' + (BASE - 40) + ' 370,' + (BASE - 40), '#2E2823') +
        r(316, BASE - 172, 12, 14, '#8C8270') + r(420, BASE - 174, 16, 16, '#6E7A52');
      /* le mensole dietro il banco, con brocche e bottiglie */
      s += r(566, -214, 280, 6, '#5E4029') + r(566, -168, 280, 6, '#5E4029');
      for (x = 576; x < 836; x += 26 + rnd() * 10) {
        var alta = rnd() > 0.5;
        s += alta ? r(x.toFixed(0), -244, 9, 30, rnd() > 0.5 ? '#4E5A48' : '#5A3A2E') + r((x + 3).toFixed(0), -252, 3, 8, '#4E5A48') : pg(x.toFixed(0) + ',-214 ' + (x + 16).toFixed(0) + ',-214 ' + (x + 13).toFixed(0) + ',-236 ' + (x + 3).toFixed(0) + ',-236', '#A07858');
        s += boccale(x + 10, -168, rnd() > 0.5 ? '#8C8270' : '#7A6E5E');
      }
      /* le botti coricate, una sull'altra, coi rubinetti */
      [[884, -62], [944, -62], [914, -118]].forEach(function (b) {
        s += ci(b[0], b[1], 30, '#6B4B33') + ci(b[0], b[1], 25, '#7E5C40') + ci(b[0], b[1], 30, 'none', ' stroke="#3E3A36" stroke-width="3"') + ci(b[0], b[1], 18, 'none', ' stroke="#5E4029" stroke-width="1.4"') + r(b[0] - 2, b[1] + 18, 4, 9, '#8C8270');
      });
      s += r(856, -32, 118, 6, '#4E3524');
      /* l'angolo: una botticella per sedersi e un ripiano a muro */
      s += r(1146, -44, 34, 44, '#6B4B33') + r(1144, -48, 38, 6, '#7E5C40') + r(1146, -30, 34, 3, '#3E3A36') + r(1146, -14, 34, 3, '#3E3A36') + r(1188, -150, 54, 5, '#5E4029') + boccale(1206, -150) + r(1222, -166, 9, 16, '#5A3A2E');
      /* il fondo della stanza: la parete che chiude */
      s += r(X0 - 12, TETTO - 12, 12, 440, '#0C0F15') + r(X1, TETTO - 12, 12, 440, '#0C0F15');
      L.fondo.innerHTML = s;

      /* la gente sta in tre gruppi: dietro (seduti, Zeno, Teodoro), i mobili davanti a loro, e chi sta in piedi davanti al banco */
      P.gDietro = el('g', {}, L.attori); P.gMobili = el('g', {}, L.attori); P.gDavanti = el('g', {}, L.attori);
      /* il banco: il piano, il fronte a doghe; i boccali e la brocca sopra */
      var B = BANCO;
      s = r(B.x0 + 4, B.y - B.alto + 8, B.x1 - B.x0 - 8, B.alto - 8, '#5E4029') + r(B.x0, B.y - B.alto, B.x1 - B.x0, 9, '#7E5C40') + r(B.x0, B.y - B.alto, B.x1 - B.x0, 2, '#96724F');
      for (x = B.x0 + 12; x < B.x1 - 8; x += 22) s += r(x, B.y - B.alto + 12, 1.6, B.alto - 14, '#4A3323');
      s += r(B.x0 + 4, B.y - 12, B.x1 - B.x0 - 8, 4, '#4A3323') + boccale(600, B.y - B.alto) + boccale(614, B.y - B.alto, '#7A6E5E') + pg('778,' + (B.y - B.alto) + ' 798,' + (B.y - B.alto) + ' 794,' + (B.y - B.alto - 26) + ' 782,' + (B.y - B.alto - 26), '#A07858') + r(781, B.y - B.alto - 32, 14, 6, '#A07858') +
        r(818, B.y - B.alto - 2, 18, 2, '#C9C0A8');
      s += tavolo(T1) + tavolo(T2) + boccale(T1.x + 30, T1.y - 76) + boccale(T1.x + 62, T1.y - 76, '#7A6E5E') + boccale(T2.x + 24, T2.y - 76) + boccale(T2.x + 50, T2.y - 76, '#7A6E5E') + boccale(T2.x + 72, T2.y - 76) +
        '<g id="gal-carte">' + r(T2.x + 34, T2.y - 78, 10, 2, '#EDE6D2') + r(T2.x + 58, T2.y - 78, 10, 2, '#EDE6D2') + '</g>';
      P.gMobili.innerHTML = s;

      /* le luci: il vetro della finestrella, il fuoco, le lanterne appese alle travi */
      L.sopra.insertAdjacentHTML('beforeend', '<g>' + r(202, -212, 64, 58, '#fff', ' class="gal-fuori"') + r(232, -212, 4, 58, '#3E2C20') + r(202, -185, 64, 3, '#3E2C20') + '</g>');
      P.vetro = el('rect', { x: 202, y: -212, width: 64, height: 58, fill: '#000', opacity: 0.9 }, L.buchi);
      P.fiamme = [];
      var gf = el('g', {}, L.sopra);
      for (i = 0; i < 5; i++) P.fiamme.push({ n: el('polygon', { fill: i % 2 ? '#FFB050' : '#FFE0A0' }, gf), x: 350 + i * 16, h: 26 + (i % 3) * 8, f: i * 1.7 });
      P.fuoco = K.lume(L, 381, BASE - 30, { raggio: 360, giu: 0, grad: 'gFuoco', senzaFiamma: true, schiaccia: 0.7 });
      var gl = el('g', {}, L.fondo);
      gl.innerHTML = LANTERNE.map(function (x) { return r(x - 1, TETTO + 34, 2, 40, '#2E2823') + pg((x - 10) + ',' + (TETTO + 74) + ' ' + (x + 10) + ',' + (TETTO + 74) + ' ' + (x + 7) + ',' + (TETTO + 92) + ' ' + (x - 7) + ',' + (TETTO + 92), '#3E3A36'); }).join('');
      P.lumi = LANTERNE.map(function (x) { return K.lume(L, x, TETTO + 86, { raggio: 230, giu: 110 }); });
      /* il fumo che resta sotto le travi */
      P.fumo = [];
      var gm = el('g', {}, L.davanti);
      for (i = 0; i < 6; i++) P.fumo.push({ n: el('ellipse', { rx: 260 + i * 30, ry: 26 + (i % 3) * 8, cy: TETTO + 60 + (i % 3) * 28, opacity: 0 }, gm), x0: i * 260, v: 6 + i * 1.5, a: 0.05 + (i % 2) * 0.03 });

      /* la gente. x è dove starebbe in piedi: seduto, il bacino va 24 cm indietro, sulla panca */
      var A = P.attori, chi = [
        ['zeno', 'zeno', 702, -1], ['teodoro', 'teodoro', 508, 1],
        ['t1a', 'scaricatore1', T1.x - 2, 1], ['t1b', 'scaricatore2', T1.x + 94, -1], ['ubriaco', 'ubriaco', T1.x - 2, 1],
        ['m1', 'marinaio1', T2.x - 2, 1], ['m2', 'marinaio2', T2.x + 94, -1], ['m3', 'marinaio3', T2.x + 46, 1]
      ];
      chi.forEach(function (c) { var a = A[c[0]] = new K.Attore('gal-' + c[0], Costumi[c[1]]); a.entra(P, c[2], c[3]); a.y = DIETRO; P.gDietro.appendChild(a.g); });
      A.m3.y = DIETRO - 10;
      A.avventore = new K.Attore('gal-avventore', Costumi.avventore); A.avventore.entra(P, 832, -1); A.avventore.y = -4; P.gDavanti.appendChild(A.avventore.g);
      /* il boccale in mano a Zeno */
      A.zeno.gOggetto.innerHTML = '<g id="gal-boccale">' + boccale(0, 0) + '</g>';
      P.teo = { x: 508, clip: 0 };
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, A = P.attori, m = S.momento, p = S.partita || { fatti: {} }, sc = P.scena || {}, i;
      var vetri = L.g.querySelectorAll('.gal-fuori');
      for (i = 0; i < vetri.length; i++) set(vetri[i], 'fill', lu.fuori);
      K.lumeAcceso(P.fuoco, lu.fuoco, t);
      for (i = 0; i < P.lumi.length; i++) K.lumeAcceso(P.lumi[i], lu.lanterne, t);
      for (i = 0; i < P.fiamme.length; i++) {
        var f = P.fiamme[i], h = f.h * (0.75 + 0.25 * Math.sin(t * 9 + f.f) * Math.sin(t * 4.1 + f.f * 2)), y0 = BASE - 6;
        set(f.n, 'points', (f.x - 9) + ',' + y0 + ' ' + (f.x + 9) + ',' + y0 + ' ' + (f.x + 2 + 3 * Math.sin(t * 6 + f.f)).toFixed(1) + ',' + (y0 - h).toFixed(1));
        set(f.n, 'opacity', (0.85 * Math.min(1, lu.fuoco + 0.2)).toFixed(2));
      }
      for (i = 0; i < P.fumo.length; i++) {
        var fu = P.fumo[i], cx = ((fu.x0 + t * fu.v) % (W + 600)) - 300;
        set(fu.n, 'cx', cx.toFixed(0)); set(fu.n, 'fill', lu.fumo); set(fu.n, 'opacity', fu.a.toFixed(3));
      }

      /* chi c'è, col momento */
      var c = { alba: { ubriaco: 1 }, giorno: { t1a: 1, t1b: 1, m1: 1, m2: 1 }, sera: { t1a: 1, t1b: 1, m1: 1, m2: 1, m3: 1, avventore: 1 }, notte: { ubriaco: 1, t1b: 1, m1: 1, m2: 1 } }[m] || {};
      c.zeno = 1;
      var teoQui = p.fatti.teodoro_cerca && !p.fatti.teodoro_fuori && !sc.teodoroVia;
      if (teoQui) c.teodoro = 1;
      ['zeno', 'teodoro', 't1a', 't1b', 'ubriaco', 'm1', 'm2', 'm3', 'avventore'].forEach(function (k) { mostra(A[k], !!c[k]); });
      set(L.q('#gal-carte'), 'display', c.m1 ? 'inline' : 'none');

      /* Zeno asciuga, o si sporge sul banco per parlare */
      var zv = sc.zeno || {}, z = P.zenoK || 0;
      z += Rig.clamp((zv.sporge || 0) - z, -S.dt / 0.5, S.dt / 0.5); P.zenoK = z;
      var pz = SRPose.asciuga(t, { sporge: z });
      A.zeno.posa(pz); A.zeno.metti();
      L.q('#gal-boccale').setAttribute('transform', 'translate(' + pz.mano[0].toFixed(1) + ' ' + (-pz.mano[1]).toFixed(1) + ')');

      /* Teodoro: appoggiato al muro accanto al camino; quando esce, va alla porta e sparisce */
      if (teoQui) {
        var a = A.teodoro;
        if (sc.teodoro === 'esce') {
          P.teo.x -= 118 * S.dt; P.teo.clip = (P.teo.clip + S.dt * 1.05) % 1;
          a.x = P.teo.x; a.dir = -1; a.posa(Rig.CLIPS.walk.pose(P.teo.clip));
          if (P.teo.x <= 98) sc.teodoroVia = true;
        } else { P.teo.x = 508; a.x = 508; a.dir = 1; a.posa(SRPose.fermo(t, { braccia: 'conserte', fase: 0.5, testa: 3 })); }
        a.metti();
      }
      /* i seduti */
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
