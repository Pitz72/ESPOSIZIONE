/* Il corpo di guardia, nella torre in fondo alla banchina: pietra bugnata, volta ribassata, rastrelliera, feritoia,
 * tavolo dell'ufficiale e scala di pietra. Chiaroscuro caravaggesco: luce radente dalla feritoia, acciaio, pietra e candela. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;
  var W = 1150, X0 = 20, X1 = 1130, TETTO = -340, BASE = -24, FONDO = 112, TAVOLO = [520, 650];

  K.definisci('torre', {
    W: W, interno: true, scatola: [X0, TETTO, X1 - X0, FONDO - TETTO], limiti: [110, 900],
    luci: {
      alba: { tinta: '#4A4660', forza: 0.64, fuori: '#F2C9A0', lume: 0.78, fascioGrad: 'gFascioCaldo' },
      giorno: { tinta: '#6A6156', forza: 0.48, fuori: '#DCE6EE', lume: 0.48, fascioGrad: 'gFascioGiorno' },
      sera: { tinta: '#4C3440', forza: 0.68, fuori: '#E8A070', lume: 1, fascioGrad: 'gFascioSera' },
      notte: { tinta: '#0E1326', forza: 0.90, fuori: '#7A8CC0', lume: 1, fascioGrad: 'gFascioNotte' }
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
      s += '<defs>' +
        '<linearGradient id="tor-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#4E483C"/><stop offset=".38" stop-color="#847B6A"/><stop offset="1" stop-color="#635B4E"/>' +
        '</linearGradient>' +
        '<linearGradient id="tor-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#686053"/><stop offset=".5" stop-color="#4C453B"/><stop offset="1" stop-color="#2E2923"/>' +
        '</linearGradient>' +
        '<linearGradient id="tor-ombraVolta" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0B0907" stop-opacity=".75"/><stop offset="1" stop-color="#0B0907" stop-opacity="0"/>' +
        '</linearGradient>' +
      '</defs>';

      /* muratura in pietra calcarea bugnata, basamento umido e volta ribassata con costoloni */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#tor-muroG)') +
        r(X0, TETTO, X1 - X0, BASE - TETTO, 'url(#patPietra)', ' opacity=".48"');
      for (i = 0; i < 10; i++) {
        for (x = X0 + (i % 2) * 40; x < X1; x += 80) {
          var wB = Math.min(78, X1 - x);
          if (wB > 4) {
            s += r(x, TETTO + 30 + i * 30, wB, 28, rnd() > 0.5 ? '#8C8373' : '#7A7262', ' opacity=".52"') +
              r(x, TETTO + 30 + i * 30, 2, 28, '#B8AF9B', ' opacity=".22"') +
              r(x, TETTO + 56 + i * 30, wB, 2, '#3B352D', ' opacity=".35"');
          }
        }
      }
      s += r(X0, -76, X1 - X0, 52, '#585146', ' opacity=".45"') +
        r(X0, TETTO, X1 - X0, 74, 'url(#tor-ombraVolta)') +
        pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',' + (TETTO + 62) + ' ' + X0 + ',' + (TETTO + 62), '#4B4539', ' opacity=".75"') +
        '<path d="M' + X0 + ' ' + (TETTO + 62) + 'Q' + (W / 2) + ' ' + (TETTO - 30) + ' ' + X1 + ' ' + (TETTO + 62) + '" fill="none" stroke="#6E6656" stroke-width="11"/>' +
        '<path d="M' + X0 + ' ' + (TETTO + 62) + 'Q' + (W / 2) + ' ' + (TETTO - 30) + ' ' + X1 + ' ' + (TETTO + 62) + '" fill="none" stroke="#2B261F" stroke-width="2" opacity=".65"/>' +
        ci(W / 2, TETTO + 16, 7.5, '#7A7262', ' stroke="#3B352D" stroke-width="1.4"');

      /* pavimento di lastre consunte */
      s += r(X0, BASE, X1 - X0, FONDO - BASE, 'url(#tor-pavG)') + r(X0, BASE, X1 - X0, 4, '#363029');
      for (i = 0; i < 6; i++) s += r(X0, BASE + 8 + i * i * 3.8 + i * 7.5, X1 - X0, 1.4, '#443E35', ' opacity=".7"');
      for (x = X0 + 48; x < X1; x += 130) s += r(x, BASE + 3, 1.4, 15, '#443E35') + r(x + 64, BASE + 22, 1.6, 24, '#443E35');

      /* bacheca ordini & stendardo militare cremisi e oro */
      s += r(524, -220, 46, 56, '#3D291A') + r(528, -216, 38, 48, '#DFD2B2') +
        '<path d="M532 -208H560M532 -200H556M532 -192H562M532 -184H550" stroke="#5A452E" stroke-width=".9" opacity=".75"/>' +
        ci(558, -176, 3, '#962B22') +
        /* gagliardetto cremisi accanto alla scala */
        r(740, -258, 34, 3, '#A88644') +
        pg('742,-255 772,-255 772,-190 757,-174 742,-190', '#6E1C18') +
        pg('745,-252 769,-252 769,-192 757,-179 745,-192', 'none', ' stroke="#CFA95E" stroke-width="1.2"') +
        r(755, -242, 4, 24, '#CFA95E') + r(749, -234, 16, 4, '#CFA95E');

      /* portale sulla banchina con conci radiali doppi, borchie, batacchio e grata spioncino */
      s += pg('34,' + BASE + ' 34,' + (BASE - 194) + ' 100,' + (BASE - 234) + ' 166,' + (BASE - 194) + ' 166,' + BASE, '#645D4E') +
        pg('42,' + BASE + ' 42,' + (BASE - 190) + ' 100,' + (BASE - 224) + ' 158,' + (BASE - 190) + ' 158,' + BASE, '#4B4539') +
        pg('50,' + BASE + ' 50,' + (BASE - 184) + ' 100,' + (BASE - 214) + ' 150,' + (BASE - 184) + ' 150,' + BASE, '#422C1D') +
        r(99, BASE - 212, 2.4, 212, '#24170F') +
        r(52, BASE - 156, 96, 4.5, '#24201C') + r(52, BASE - 62, 96, 4.5, '#24201C') +
        r(70, BASE - 144, 16, 16, '#1A1613') + r(74, BASE - 144, 2, 16, '#5A554E') + r(80, BASE - 144, 2, 16, '#5A554E') +
        ci(118, BASE - 100, 3.6, '#C9A45A');

      /* rastrelliera con 4 alabarde dettagliate, 4 moschetti e morione appoggiato */
      s += r(246, -42, 158, 9, '#543824') + r(246, -42, 158, 2.5, '#7A563B') +
        r(246, -200, 158, 6.5, '#543824');
      for (i = 0; i < 4; i++) {
        x = 266 + i * 36;
        s += r(x, -228, 3.2, 196, '#66462E') +
          pg((x - 7) + ',-238 ' + (x + 10) + ',-238 ' + (x + 13) + ',-222 ' + (x - 2) + ',-216', '#9CA4AC') +
          pg((x + 1) + ',-246 ' + (x + 4) + ',-246 ' + (x + 2.5) + ',-260', '#C4CCD4') +
          r(x - 1.5, -216, 6, 4.5, '#8E2822');
      }
      [[270, 0], [304, 1], [338, 0], [372, 1]].forEach(function (m) {
        s += '<path d="M' + (m[0] + 4) + ' -44L' + (m[0] + 10) + ' -150" stroke="#24201C" stroke-width="3.2"/>' +
          '<path d="M' + (m[0] + 5) + ' -60L' + (m[0] + 9) + ' -148" stroke="#6E7680" stroke-width=".9" opacity=".6"/>' +
          pg(m[0] + ',-44 ' + (m[0] + 10) + ',-44 ' + (m[0] + 12) + ',-70 ' + (m[0] + 4) + ',-70', '#66462E');
      });
      /* morione d'acciaio e sgabello accanto alla rastrelliera */
      s += r(216, -42, 22, 18, '#4E3422') +
        pg('218,-42 236,-42 234,-54 227,-58 220,-54', '#5A6068') + r(214, -44, 26, 3, '#7C848E');

      /* feritoia strombata asimmetrica */
      s += pg('444,-256 476,-256 486,-138 434,-138', '#585144') +
        pg('444,-256 452,-246 452,-146 434,-138', '#787061') +
        r(452, -246, 16, 100, '#222A38');

      /* tavolo dell'ufficiale: noce lucido, fogli, calamaio, boccale di peltro, candeliere e sedia alta */
      s += ell(588, BASE + 2, 74, 6, '#0C0805', ' opacity=".45"') +
        r(TAVOLO[0], BASE - 76, TAVOLO[1] - TAVOLO[0], 8.5, '#6B4B33') +
        r(TAVOLO[0], BASE - 76, TAVOLO[1] - TAVOLO[0], 2.5, '#96704D') +
        r(TAVOLO[0] + 6, BASE - 67.5, 6.5, 67.5, '#462E1E') + r(TAVOLO[1] - 12.5, BASE - 67.5, 6.5, 67.5, '#462E1E') +
        r(540, BASE - 80, 36, 4, '#EAE2CE') + r(552, BASE - 83, 28, 3, '#DDD3B8') +
        r(582, BASE - 79, 14, 3, '#E6DFCC') + ci(592, BASE - 79, 2.2, '#9A2E22') +
        r(604, BASE - 86, 8, 10, '#28231E') + '<path d="M608 -110L615 -126" stroke="#F0E9D6" stroke-width="1.4"/>' +
        r(526, BASE - 87, 8, 11, '#847C70') +
        r(621, BASE - 79, 16, 3.2, '#C4A45E') + r(626, BASE - 95, 6, 16, '#EFE8D4') + r(628.5, -121, 1, 2.5, '#2E2218');
      s += r(666, BASE - 47, 36, 5.5, '#583B26') + r(666, BASE - 47, 36, 2, '#7E5C40') +
        r(670, BASE - 41.5, 4.5, 41.5, '#462E1E') + r(696, BASE - 41.5, 4.5, 41.5, '#462E1E') +
        r(697, BASE - 126, 6, 126, '#462E1E') + r(694, BASE - 130, 11, 5, '#6B4B33');

      /* scala di pietra a 12 gradini con sottoscala ad arco in ombra e ringhiera in ferro */
      s += pg('960,' + BASE + ' 1130,' + BASE + ' 1130,-170 960,-60', '#24201B') +
        r(994, BASE - 24, 24, 24, '#4E3422');
      for (i = 0; i < 12; i++) {
        s += r(880 + i * 18, BASE - (i + 1) * 22, 250 - i * 18, 22, i % 2 ? '#6E6658' : '#7E7666') +
          r(880 + i * 18, BASE - (i + 1) * 22, 250 - i * 18, 3.2, '#A49B88') +
          r(880 + i * 18, BASE - (i + 1) * 22, 4, 22, '#4A433A', ' opacity=".55"');
      }
      s += '<path d="M880 -64L1096 -324" stroke="#24201C" stroke-width="3.6"/><path d="M880 -64V-24M988 -194V-134M1096 -324V-284" stroke="#24201C" stroke-width="2.8"/>' +
        ci(879, -64, 4, '#46413C');
      s += K.aoStanza(X0, TETTO, BASE, X1 - X0, FONDO - BASE, 'tor');
      L.fondo.innerHTML = s;

      /* luci, feritoia, fascio #fBloom, 18 granelli di polvere, candela, lanterna e spill caldi */
      L.sopra.insertAdjacentHTML('beforeend',
        '<g>' + r(452, -246, 16, 100, '#fff', ' id="tor-fuori"') +
        r(452, -246, 16, 100, 'url(#patVetro)', ' opacity=".4"') + '</g>'
      );
      P.feritoia = el('rect', { x: 452, y: -246, width: 16, height: 100, fill: '#000', opacity: 0.9 }, L.buchi);
      P.fascio = K.fascio(L, 452, -246, 16, 420, 560, BASE);
      set(P.fascio.luce, 'filter', 'url(#fBloom)');
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(29);
      for (i = 0; i < 18; i++) P.polvere.push({ n: el('circle', { r: (0.6 + rp() * 0.7).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.011 + rp() * 0.015, f: rp() * 6.28 });

      P.candela = K.lume(L, 629, BASE - 100, { raggio: 235, giu: 40 });
      L.bagliori.insertAdjacentHTML('beforeend',
        '<g id="tor-candela-fiamma" filter="url(#fBloom)">' +
        '<ellipse cx="629" cy="-124" rx="3.2" ry="5.8" fill="#FFAE3E" opacity=".9"/>' +
        '<ellipse cx="629" cy="-122.8" rx="1.5" ry="3" fill="#FFF8DC"/>' +
        '</g>'
      );
      L.fondo.insertAdjacentHTML('beforeend', r(799, TETTO + 36, 2.2, 58, '#24201C') + '<g transform="translate(800 ' + (TETTO + 94) + ')">' + K.lanternaSvg({ scala: 0.85 }) + '</g>');
      P.lume = K.lume(L, 800, TETTO + 114, { raggio: 275, giu: 120 });
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="629" cy="-110" rx="150" ry="95" fill="url(#gSpillCaldo)" opacity=".22"/>' +
        '<ellipse cx="800" cy="-190" rx="190" ry="130" fill="url(#gSpillCaldo)" opacity=".2"/>'
      );

      var u = P.attori.ufficiale = new K.Attore('tor-ufficiale', Costumi.ufficiale);
      u.entra(P, 662, -1); u.y = -6;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, u = P.attori.ufficiale, sc = P.scena || {}, i;
      set(L.q('#tor-fuori'), 'fill', lu.fuori);
      K.fasciaColore(P.fascio, lu.fascioGrad || 'gFascioCaldo', 0.5);
      if (P.polvere) {
        for (i = 0; i < P.polvere.length; i++) {
          var m = P.polvere[i], v = (m.v + t * m.vel) % 1, u2 = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.05, 0.95), y = lerp(-246, BASE, v);
          m.n.setAttribute('cx', lerp(lerp(452, 420, v), lerp(468, 560, v), u2).toFixed(1));
          m.n.setAttribute('cy', y.toFixed(1));
          m.n.setAttribute('opacity', (0.12 + 0.36 * Math.pow(Math.sin(t * 0.9 + m.f), 2) * Math.sin(Math.PI * v)).toFixed(2));
        }
      }
      K.lumeAcceso(P.candela, Math.max(0.55, lu.lume), t); K.lumeAcceso(P.lume, lu.lume, t);
      var cf = L.q('#tor-candela-fiamma');
      if (cf) set(cf, 'opacity', (0.78 + 0.22 * Math.sin(t * 7.6)).toFixed(2));
      var k = P.alzato || 0; k += Rig.clamp((sc.alzato ? 1 : 0) - k, -S.dt / 0.6, S.dt / 0.6); P.alzato = k;
      if (k > 0.5) { u.x = 640; u.posa(SRPose.fermo(t, { fase: 0.3, braccia: 'dietro', testa: 2 })); }
      else { u.x = 662; u.posa(SRPose.alTavolo(t, { fase: 0.2, ogni: 1000, testa: -4 })); }
      u.dir = -1; u.metti();
    }
  });
})();
