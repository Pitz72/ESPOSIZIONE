/* Il corpo di guardia, nella torre in fondo alla banchina: una stanza di pietra con la volta bassa, una feritoia,
 * la rastrelliera con le alabarde e i moschetti, la scala che sale alla torre, e il tavolo dell'ufficiale di turno.
 * L'ufficiale ascolta seduto; quando capisce che cosa c'è sotto, si alza in piedi.
 * Misure vere, in centimetri: volta a tre metri, porta di due, tavolo a 76. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set;
  var W = 1150, X0 = 20, X1 = 1130, TETTO = -300, BASE = -24, FONDO = 112, TAVOLO = [520, 650];

  K.definisci('torre', {
    W: W, interno: true, limiti: [110, 900],
    luci: {
      alba: { tinta: '#5A5670', forza: 0.6, fuori: '#F2C9A0', lume: 0.7 },
      giorno: { tinta: '#7A7268', forza: 0.45, fuori: '#DCE6EE', lume: 0.4 },
      sera: { tinta: '#5A4250', forza: 0.65, fuori: '#E8A070', lume: 1 },
      notte: { tinta: '#141A30', forza: 0.88, fuori: '#7A8CC0', lume: 1 }
    },
    punti: {
      porta: { x: 40, y: -230, w: 120, h: 230, nome: 'La porta', sta: 110 },
      rastrelliera: { x: 250, y: -230, w: 150, h: 210, nome: 'La rastrelliera', sta: 320 },
      feritoia: { x: 440, y: -250, w: 40, h: 110, nome: 'La feritoia', sta: 460 },
      ufficiale: { x: 600, y: -190, w: 120, h: 190, nome: 'L\'ufficiale', sta: 470, dir: 1 },
      scala: { x: 860, y: -300, w: 200, h: 290, nome: 'La scala della torre', sta: 880 }
    },
    entra: { porta: [120, 1] },

    costruisci: function (L, P) {
      var s = '', i, x, rnd = K.rng(17);
      /* la pietra, la volta, il pavimento di lastre */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, '#8E8676');
      for (i = 0; i < 9; i++) for (x = X0 + (i % 2) * 40; x < X1; x += 80) s += r(x, TETTO + 30 + i * 30, 78, 28, rnd() > 0.5 ? '#968E7E' : '#88806F', ' opacity=".55"');
      s += pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',' + (TETTO + 40) + ' ' + X0 + ',' + (TETTO + 40), '#6E6858') + '<path d="M' + X0 + ' ' + (TETTO + 40) + 'Q' + (W / 2) + ' ' + (TETTO - 60) + ' ' + X1 + ' ' + (TETTO + 40) + '" fill="none" stroke="#5E5848" stroke-width="10"/>';
      s += r(X0, BASE, X1 - X0, FONDO - BASE, '#7A7264') + r(X0, BASE, X1 - X0, 3, '#5E584A');
      for (i = 0; i < 5; i++) s += r(X0, BASE + 10 + i * i * 5 + i * 9, X1 - X0, 1.4, '#6A6256');
      /* la porta sulla banchina */
      s += pg('40,' + BASE + ' 40,' + (BASE - 190) + ' 100,' + (BASE - 226) + ' 160,' + (BASE - 190) + ' 160,' + BASE, '#5E5848') + pg('50,' + BASE + ' 50,' + (BASE - 184) + ' 100,' + (BASE - 214) + ' 150,' + (BASE - 184) + ' 150,' + BASE, '#4A3323') + r(99, BASE - 212, 2, 212, '#33241A') + ci(118, BASE - 100, 3, '#9A8E72');
      /* la rastrelliera: alabarde e moschetti */
      s += r(250, -40, 150, 8, '#5E4029') + r(250, -200, 150, 6, '#5E4029');
      for (i = 0; i < 4; i++) { x = 266 + i * 36; s += r(x, -228, 3, 196, '#6B4B33') + pg((x - 6) + ',-236 ' + (x + 9) + ',-236 ' + (x + 12) + ',-222 ' + (x - 2) + ',-216', '#9A9A92') + pg((x + 1) + ',-244 ' + (x + 3) + ',-244 ' + (x + 2) + ',-256', '#9A9A92'); }
      [[270, 0], [304, 1], [338, 0], [372, 1]].forEach(function (m) { s += '<path d="M' + (m[0] + 4) + ' -44L' + (m[0] + 10) + ' -150" stroke="#2E2823" stroke-width="3"/>' + pg((m[0]) + ',-44 ' + (m[0] + 10) + ',-44 ' + (m[0] + 12) + ',-70 ' + (m[0] + 4) + ',-70', '#6B4B33'); });
      /* la feritoia: il vetro lo accende la luce di fuori */
      s += pg('446,-254 474,-254 482,-140 438,-140', '#6E6858') + r(452, -246, 16, 100, '#2B3442');
      /* il tavolo dell'ufficiale: le carte, il calamaio, la candela; la sedia di là */
      s += r(TAVOLO[0], BASE - 76, TAVOLO[1] - TAVOLO[0], 7, '#6B4B33') + r(TAVOLO[0] + 6, BASE - 69, 6, 69, '#4E3524') + r(TAVOLO[1] - 12, BASE - 69, 6, 69, '#4E3524') +
        r(540, BASE - 80, 36, 4, '#E6DFCC') + r(582, BASE - 79, 14, 3, '#E6DFCC') + r(604, BASE - 86, 8, 10, '#2E2823') + r(626, BASE - 92, 6, 16, '#E6DFCC');
      s += r(668, BASE - 46, 34, 5, '#5E4029') + r(670, BASE - 41, 4, 41, '#4E3524') + r(696, BASE - 41, 4, 41, '#4E3524') + r(698, BASE - 120, 5, 120, '#4E3524');
      /* la scala di pietra che sale alla torre */
      for (i = 0; i < 12; i++) s += r(880 + i * 18, BASE - (i + 1) * 22, 250 - i * 18, 22, i % 2 ? '#7E7666' : '#867E6E');
      s += r(X0 - 12, TETTO - 60, 12, 480, '#0C0F15') + r(X1, TETTO - 60, 12, 480, '#0C0F15');
      L.fondo.innerHTML = s;
      L.sopra.insertAdjacentHTML('beforeend', r(452, -246, 16, 100, '#fff', ' id="tor-fuori"'));
      P.feritoia = el('rect', { x: 452, y: -246, width: 16, height: 100, fill: '#000', opacity: 0.9 }, L.buchi);
      P.candela = K.lume(L, 629, BASE - 98, { raggio: 220, giu: 40 });
      L.fondo.insertAdjacentHTML('beforeend', r(799, TETTO + 40, 2, 70, '#2E2823') + pg('790,' + (TETTO + 110) + ' 810,' + (TETTO + 110) + ' 806,' + (TETTO + 128) + ' 794,' + (TETTO + 128), '#3E3A36'));
      P.lume = K.lume(L, 800, TETTO + 122, { raggio: 260, giu: 120 });
      var u = P.attori.ufficiale = new K.Attore('tor-ufficiale', Costumi.ufficiale);
      u.entra(P, 662, -1); u.y = -6;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, u = P.attori.ufficiale, sc = P.scena || {};
      set(L.q('#tor-fuori'), 'fill', lu.fuori);
      K.lumeAcceso(P.candela, Math.max(0.5, lu.lume), t); K.lumeAcceso(P.lume, lu.lume, t);
      /* seduto ad ascoltare; in piedi quando capisce */
      var k = P.alzato || 0; k += Rig.clamp((sc.alzato ? 1 : 0) - k, -S.dt / 0.6, S.dt / 0.6); P.alzato = k;
      if (k > 0.5) { u.x = 640; u.posa(SRPose.fermo(t, { fase: 0.3, braccia: 'dietro', testa: 2 })); }
      else { u.x = 662; u.posa(SRPose.alTavolo(t, { fase: 0.2, ogni: 1000, testa: -4 })); }
      u.dir = -1; u.metti();
    }
  });
})();
