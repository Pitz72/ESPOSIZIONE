/* I luoghi piccoli: il cortile della capitaneria, la cella, e il sipario.
 * Chiaroscuro olandese/Caravaggio: selciato lucido e pozzo in ferro battuto nel cortile,
 * lama di luce dura nella cella, e velluto cremisi con frange dorate sul palco del sipario. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set, lerp = Rig.lerp;

  /* ---------------- il cortile ---------------- */
  var DC = 1.3;
  function cm(v) { return Math.round(v * DC); }
  function inScala(html) { return '<g transform="scale(' + DC + ')">' + html + '</g>'; }
  function puntiCm(o) { var q = {}, k, p; for (k in o) { p = o[k]; q[k] = { x: cm(p.x), y: cm(p.y), w: cm(p.w), h: cm(p.h), nome: p.nome, sta: cm(p.sta), dir: p.dir }; } return q; }
  K.definisci('cortile', {
    W: cm(1120), limiti: [cm(130), cm(990)], suolo: 14,
    punti: puntiCm({
      arco: { x: 34, y: -210, w: 112, h: 210, nome: 'L\'arco verso la banchina', sta: 150, dir: -1 },
      portone: { x: 412, y: -186, w: 116, h: 168, nome: 'Il portone dell\'archivio', sta: 452, dir: 1 },
      gradini: { x: 392, y: -18, w: 156, h: 30, nome: 'I gradini', sta: 372, dir: 1 },
      finestraCortile: { x: 634, y: -196, w: 72, h: 100, nome: 'La finestra', sta: 690 },
      grondaia: { x: 716, y: -330, w: 36, h: 322, nome: 'La grondaia', sta: 700, dir: 1 },
      pozzo: { x: 836, y: -120, w: 96, h: 120, nome: 'Il pozzo', sta: 810, dir: 1 }
    }),
    entra: { arco: [cm(170), 1], portone: [cm(452), -1], grondaia: [cm(700), -1] },
    costruisci: function (L, P) {
      var s = '', i;
      s += '<defs>' +
        '<linearGradient id="cor-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#968B74"/><stop offset=".35" stop-color="#C2B69C"/><stop offset="1" stop-color="#988D76"/>' +
        '</linearGradient>' +
        '<linearGradient id="cor-latoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#786F5D"/><stop offset=".5" stop-color="#968C77"/><stop offset="1" stop-color="#7A715E"/>' +
        '</linearGradient>' +
        '<linearGradient id="cor-selcG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#7A7263"/><stop offset=".5" stop-color="#5E574B"/><stop offset="1" stop-color="#3C362F"/>' +
        '</linearGradient>' +
      '</defs>';

      /* facciata centrale con marcapiano modanato, ombre e chiazza di mattoni */
      s += r(180, -360, 760, 350, 'url(#cor-muroG)') + r(180, -360, 760, 350, 'url(#patIntonaco)') +
        r(776, -86, 54, 34, 'url(#patMattoni)', ' opacity=".25"') +
        r(180, -54, 760, 44, '#8A7F6A') + r(180, -56, 760, 3, '#685F4D') +
        r(180, -208, 760, 9, '#A69A80') + r(180, -199, 760, 3.5, '#0E0B07', ' opacity=".24"');
      for (i = 0; i < 4; i++) s += r(180, -112 - i * 60, 760, 2, '#9E937B', ' opacity=".55"');

      /* ali laterali con pilastri angolari in ombra */
      s += r(0, -360, 180, 350, 'url(#cor-latoG)') + r(940, -360, 180, 350, 'url(#cor-latoG)') +
        r(170, -360, 10, 350, '#78705D') + r(180, -360, 4, 350, '#0D0A06', ' opacity=".22"') +
        r(940, -360, 10, 350, '#78705D') + r(936, -360, 4, 350, '#0D0A06', ' opacity=".22"');

      /* arco verso la banchina a conci */
      s += pg('28,-10 28,-174 42,-202 66,-218 90,-222 114,-218 138,-202 152,-174 152,-10', '#6E6655') +
        pg('34,-10 34,-170 46,-196 68,-210 90,-214 112,-210 134,-196 146,-170 146,-10', '#181C28') +
        pg('34,-10 146,-10 130,-36 50,-36', '#565046') + r(60, -120, 60, 84, '#242B3E');

      /* portone dell'archivio con archivolto a conci, stemma in pietra, battenti e gradini */
      s += pg('404,-10 404,-154 415,-178 440,-192 470,-196 500,-192 525,-178 536,-154 536,-10', '#7D7463') +
        pg('412,-10 412,-152 422,-172 444,-184 470,-188 496,-184 518,-172 528,-152 528,-10', '#5E5649') +
        pg('456,-218 484,-218 484,-202 470,-194 456,-202', '#8D8472') + r(468, -214, 4, 14, '#5E5648') + r(462, -209, 16, 4, '#5E5648') +
        '<g id="cor-battenti">' + pg('418,-16 418,-150 426,-166 446,-178 470,-181 494,-178 514,-166 522,-150 522,-16', '#463020') +
        r(469, -180, 2.2, 164, '#24170F') + r(424, -120, 92, 4.5, '#2A1D14') + r(424, -60, 92, 4.5, '#2A1D14') +
        r(474, -100, 14, 18, '#57524C') + ci(481, -89, 2.6, '#1E1A17') + ci(462, -96, 2.8, '#B59B5C') + '</g>' +
        r(396, -16, 148, 6, '#B0A68E') + r(396, -12, 148, 2, '#6A6152') +
        r(388, -10, 164, 6, '#9B917A') + r(388, -5, 164, 2, '#5E5548');

      /* finestre piano terra con persiane verdi a lamelle e finestra superiore */
      s += r(244, -196, 72, 100, '#78705D') + r(250, -190, 29, 88, '#4F695A') + r(281, -190, 29, 88, '#4F695A') +
        r(250, -190, 58, 88, 'url(#patLegnoH)', ' opacity=".25"') + r(250, -150, 60, 2.4, '#3A4F42') +
        r(634, -196, 72, 100, '#78705D') + r(640, -190, 29, 88, '#4F695A') + pg('671,-190 698,-186 698,-106 671,-102', '#445C4E') + r(669, -190, 2.6, 88, '#181C28');
      [250, 440, 640].forEach(function (fx) {
        s += r(fx - 6, -306, 72, 76, '#78705D') + r(fx, -300, 60, 70, '#222A38') +
          r(fx, -300, 60, 70, 'url(#patVetro)', ' opacity=".45"') +
          r(fx + 29, -300, 2, 70, '#585044') + r(fx, -266, 60, 2, '#585044') +
          r(fx - 8, -231, 76, 5, '#9A9078');
      });

      /* grondaia in zinco con collari, ombra portata e ciuffo d'edera */
      s += r(735, -360, 6, 348, '#0E0B07', ' opacity=".2"') +
        r(730, -360, 8, 348, '#5E5A51') + r(730, -360, 3, 348, '#858074') +
        r(726, -250, 16, 5, '#46413C') + r(726, -150, 16, 5, '#46413C') + r(726, -60, 16, 5, '#46413C') +
        pg('728,-12 742,-12 750,-4 736,-4', '#5E5A51') +
        ell(774, -18, 16, 12, '#344732', ' opacity=".75"') + ell(790, -14, 14, 9, '#2B3B29', ' opacity=".75"');

      /* pozzo in pietra con vera a conci, armatura ad arco ricurvo in ferro battuto e secchio */
      s += ell(886, -6, 48, 7, '#0E0A06', ' opacity=".38"') +
        r(846, -52, 76, 42, '#8D836E') + r(846, -52, 76, 42, 'url(#patPietra)', ' opacity=".5"') +
        r(842, -58, 84, 8, '#ACA28B') + r(842, -52, 84, 3, '#685F4D') +
        '<path d="M852 -58V-108Q852 -130 884 -130Q916 -130 916 -108V-58" fill="none" stroke="#2C2824" stroke-width="4"/>' +
        ci(884, -124, 5, '#3E3A36') +
        '<path d="M884 -120V-76" stroke="#2E2823" stroke-width="1.8"/>' + r(876, -78, 16, 16, '#5E4029') + r(876, -74, 16, 2, '#2B2622');

      /* selciato prospettico scuro con ciottoli e piccola pozzanghera */
      s += r(0, -10, 1120, 104, 'url(#cor-selcG)') + r(0, -10, 1120, 104, 'url(#patSelciato)', ' opacity=".52"') + r(0, -10, 1120, 3.5, '#524B40');
      var rnd = K.rng(11);
      for (i = 0; i < 90; i++) s += ell((rnd() * 1120).toFixed(0), (rnd() * 92 - 2).toFixed(0), (5 + rnd() * 7).toFixed(1), (2 + rnd() * 2).toFixed(1), rnd() > 0.5 ? '#8D8574' : '#6A6256', ' opacity=".55"');
      s += ell(884, 24, 36, 6, '#2A333E', ' opacity=".42" filter="url(#fRiflesso)"');

      L.fondo.innerHTML = inScala(s);
      L.astri.innerHTML = '<g id="cor-stelle"></g>' + K.luna(250, 140, 22, 'cor-luna');
      P.nuvole = K.nuvole(L, 'cor-nuvole', K.SU + 10, K.SU + 80, 4, 29);
      var st = L.q('#cor-stelle'), rs = K.rng(8);
      for (i = 0; i < 40; i++) el('circle', { cx: (rs() * K.VW).toFixed(0), cy: (K.SU + 6 + rs() * 120).toFixed(0), r: (0.6 + rs() * 0.9).toFixed(1), fill: '#F4F1E8', opacity: (0.4 + rs() * 0.6).toFixed(2) }, st);
      L.vicino.innerHTML = pg('-60,130 -60,-460 200,-460 158,-270 174,-50 146,130', '#0A0D13') + pg('1800,130 1800,-460 1404,-460 1424,-250 1412,130', '#0A0D13');
      P.luna = el('polygon', { points: '250,-360 1120,-360 1120,94 420,94 330,-10', fill: '#000', opacity: 0, transform: 'scale(' + DC + ')' }, L.buchi);
      P.chiaro = el('rect', { x: 0, y: -360, width: 1120, height: 460, fill: '#000', opacity: 0, transform: 'scale(' + DC + ')' }, L.buchi);
      P.ronda = K.lume(L, cm(60), cm(-70), { raggio: 320, giu: 20 });
    },
    aggiorna: function (S, L, P) {
      var lu = S.luce;
      set(P.luna, 'opacity', (0.34 * lu.luna).toFixed(3)); set(P.chiaro, 'opacity', (0.1 * lu.luna).toFixed(3));
      set(L.q('#cor-stelle'), 'opacity', lu.stelle.toFixed(2));
      L.astri.setAttribute('opacity', Math.max(lu.luna, 0.001));
      var forzato = S.memoria && S.memoria.mondo.portone && S.memoria.mondo.portone.valore === 'forzato';
      set(L.q('#cor-battenti'), 'transform', forzato ? 'translate(470 0) scale(.82 1) translate(-470 0) rotate(1.5 470 -16)' : '');
      K.lumeAcceso(P.ronda, (P.scena && P.scena.ronda) || 0, S.t);
    }
  });

  /* ---------------- la cella ---------------- */
  K.definisci('cella', {
    W: 560, interno: true, scatola: [30, -280, 500, 374], limiti: [150, 400],
    luci: {
      alba: { tinta: '#2E304C', forza: 0.82, grata: 0.62, fascio: '#FFD2A0', fascioGrad: 'gFascioCaldo' },
      giorno: { tinta: '#3E3E4E', forza: 0.74, grata: 0.86, fascio: '#FFF2D8', fascioGrad: 'gFascioGiorno' },
      sera: { tinta: '#32283C', forza: 0.84, grata: 0.50, fascio: '#FFA868', fascioGrad: 'gFascioSera' },
      notte: { tinta: '#121934', forza: 0.92, grata: 0.45, fascio: '#C9DAFF', fascioGrad: 'gFascioNotte' }
    },
    punti: {
      pancaCella: { x: 60, y: -70, w: 170, h: 70, nome: 'La panca', sta: 190, dir: 1 },
      sbarre: { x: 420, y: -210, w: 100, h: 210, nome: 'Le sbarre', sta: 400, dir: 1 },
      grata: { x: 250, y: -250, w: 70, h: 50, nome: 'La grata', sta: 290 }
    },
    entra: { dentro: [330, -1] },
    costruisci: function (L, P) {
      var s = '', i, rnd = K.rng(4);
      s += '<defs>' +
        '<linearGradient id="cel-muroG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#524C42"/><stop offset=".45" stop-color="#827A6A"/><stop offset="1" stop-color="#5E574C"/>' +
        '</linearGradient>' +
        '<linearGradient id="cel-pavG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#5E574B"/><stop offset=".55" stop-color="#423C34"/><stop offset="1" stop-color="#28241F"/>' +
        '</linearGradient>' +
      '</defs>';

      /* pietra umida, segni di conteggio dei giorni, ragnatela, brocca e pagliericcio */
      s += r(30, -280, 500, 264, 'url(#cel-muroG)') + r(30, -280, 500, 264, 'url(#patPietra)', ' opacity=".48"') +
        r(30, -280, 500, 12, '#3E3934') + r(30, -16, 500, 110, 'url(#cel-pavG)') + r(30, -16, 500, 3.5, '#322D27');
      for (i = 0; i < 26; i++) { var bx = 30 + rnd() * 460, by = -270 + rnd() * 240; s += r(bx.toFixed(0), by.toFixed(0), (30 + rnd() * 30).toFixed(0), 2, '#6A6256', ' opacity=".65"'); }
      /* colature d'umidità + tacche dei giorni graffiate sul muro + ragnatela */
      s += r(110, -270, 16, 74, '#3A342C', ' opacity=".22"') + r(360, -270, 20, 90, '#3A342C', ' opacity=".2"') +
        '<path d="M116 -108V-96M121 -108V-96M126 -108V-96M131 -108V-96M113 -99L134 -105" stroke="#463E34" stroke-width="1.2" opacity=".7"/>' +
        '<path d="M32 -270Q52 -254 68 -270" stroke="#B4AC9A" stroke-width=".7" fill="none" opacity=".28"/>';

      /* grata strombata, panca con pagliericcio & coperta, brocca di terracotta e vano delle sbarre */
      s += r(246, -254, 78, 58, '#46413B') + r(250, -250, 70, 50, '#35312C') + r(256, -244, 58, 38, '#1E2530') +
        ell(144, -2, 86, 5, '#0C0906', ' opacity=".42"') +
        r(60, -52, 170, 8, '#66462E') + r(60, -52, 170, 2.5, '#8A6345') +
        r(66, -44, 6, 40, '#462E1E') + r(218, -44, 6, 40, '#462E1E') +
        pg('60,-10 240,-10 250,6 50,6', '#A8935E', ' opacity=".55"') +
        r(74, -60, 76, 8.5, '#4A3D35') + r(78, -63, 40, 4, '#5E4B3E') +
        /* brocca di terracotta */
        pg('246,-10 258,-10 260,-24 244,-24', '#8C4E32') + r(248, -28, 8, 4, '#753F27') +
        r(420, -210, 100, 194, '#1F1C18') + K.aoStanza(30, -280, -16, 500, 110, 'cel');
      L.fondo.innerHTML = s;

      /* sbarre in L.primo con serratura e filo luce verso la torcia del corridoio */
      s = r(414, -216, 112, 8, '#36322E');
      for (i = 0; i < 7; i++) {
        var sx = 424 + i * 14.6;
        s += r(sx, -210, 4, 196, '#36322E') + r(sx + 3, -210, 1, 196, '#847B6A', ' opacity=".32"');
      }
      s += r(420, -120, 100, 5.5, '#36322E') + r(424, -126, 14, 16, '#24201C');
      L.primo.innerHTML = s;

      L.sopra.insertAdjacentHTML('beforeend',
        '<g>' + r(256, -244, 58, 38, '#fff', ' id="cel-fuori"') +
        r(268, -244, 3, 38, '#36322E') + r(283, -244, 3, 38, '#36322E') + r(298, -244, 3, 38, '#36322E') + '</g>'
      );
      P.fascio = K.fascio(L, 256, -244, 58, 150, 300, 90);
      set(P.fascio.luce, 'filter', 'url(#fBloom)');
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(19);
      for (i = 0; i < 14; i++) P.polvere.push({ n: el('circle', { r: (0.6 + rp() * 0.7).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.012 + rp() * 0.015, f: rp() * 6.28 });

      P.corridoio = K.lume(L, 500, -110, { raggio: 205, giu: 40 });
      L.calore.insertAdjacentHTML('beforeend',
        '<ellipse cx="465" cy="-100" rx="115" ry="95" fill="url(#gSpillCaldo)" opacity=".26"/>'
      );
    },
    aggiorna: function (S, L, P) {
      var lu = S.luce, t = S.t;
      set(L.q('#cel-fuori'), 'fill', lu.fascio);
      K.fasciaColore(P.fascio, lu.fascioGrad || 'gFascioCaldo', lu.grata);
      if (P.polvere) {
        for (var i = 0; i < P.polvere.length; i++) {
          var m = P.polvere[i], v = (m.v + t * m.vel) % 1, u = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.04, 0.96), y = lerp(-244, 90, v);
          m.n.setAttribute('cx', lerp(lerp(256, 150, v), lerp(314, 300, v), u).toFixed(1));
          m.n.setAttribute('cy', y.toFixed(1));
          m.n.setAttribute('opacity', (lu.grata * (0.1 + 0.4 * Math.pow(Math.sin(t * 0.9 + m.f), 2) * Math.sin(Math.PI * v))).toFixed(2));
        }
      }
      K.lumeAcceso(P.corridoio, 0.85, t);
    }
  });

  /* ---------------- il sipario: palco teatrale in velluto ---------------- */
  K.definisci('sipario', {
    W: 1120, interno: true, scatola: [0, -330, 1120, 424], limiti: [560, 900],
    luci: { alba: { tinta: '#10131C', forza: 0.88 }, giorno: { tinta: '#10131C', forza: 0.88 }, sera: { tinta: '#10131C', forza: 0.88 }, notte: { tinta: '#10131C', forza: 0.88 } },
    punti: {}, entra: { dentro: [760, 1] },
    costruisci: function (L, P) {
      var s = '<defs>' +
        '<radialGradient id="sip-fondoG" cx=".68" cy=".55" r=".65">' +
          '<stop offset="0" stop-color="#282E42"/><stop offset=".6" stop-color="#1A1E2B"/><stop offset="1" stop-color="#0C0E16"/>' +
        '</radialGradient>' +
        '<linearGradient id="sip-palcoG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#483D32"/><stop offset=".5" stop-color="#352C23"/><stop offset="1" stop-color="#1D1712"/>' +
        '</linearGradient>' +
      '</defs>';
      s += r(0, -330, 1120, 320, 'url(#sip-fondoG)') +
        r(0, -10, 1120, 104, 'url(#sip-palcoG)') + r(0, -10, 1120, 104, 'url(#patLegnoH)', ' opacity=".4"') +
        r(0, -10, 1120, 3, '#635648');
      for (var i = 0; i < 4; i++) s += r(0, 6 + i * i * 6 + i * 10, 1120, 1.4, '#241D17', ' opacity=".6"');
      /* drappi laterali di velluto cremisi con embrasse dorata */
      for (var x = 0; x < 150; x += 30) {
        s += r(x, -330, 12, 320, '#4E2228') + r(x + 12, -330, 10, 320, '#36161A') + r(x + 22, -330, 8, 320, '#220C0F');
      }
      for (x = 970; x < 1120; x += 30) {
        s += r(x, -330, 12, 320, '#4E2228') + r(x + 12, -330, 10, 320, '#36161A') + r(x + 22, -330, 8, 320, '#220C0F');
      }
      s += r(0, -120, 152, 5, '#C9A45A') + ci(148, -117.5, 4, '#DFBC6B') +
        r(968, -120, 152, 5, '#C9A45A') + ci(972, -117.5, 4, '#DFBC6B');
      /* mantovana superiore drappeggiata con frangia dorata */
      for (x = 0; x < 1120; x += 140) {
        s += '<path d="M' + x + ' -330H' + (x + 140) + 'V-296Q' + (x + 70) + ' -278 ' + x + ' -296Z" fill="#3D1A1F"/>' +
          '<path d="M' + x + ' -296Q' + (x + 70) + ' -278 ' + (x + 140) + ' -296" fill="none" stroke="#C9A45A" stroke-width="2.2" opacity=".8"/>';
      }
      L.fondo.innerHTML = s;
      P.faro = K.lume(L, 760, -190, { raggio: 330, giu: 150, senzaFiamma: true, grad: 'gFreddo' });
      L.bagliori.insertAdjacentHTML('beforeend',
        '<ellipse id="sip-spot" cx="760" cy="24" rx="135" ry="30" fill="#DCE8F8" filter="url(#fRiflesso)" opacity=".14"/>'
      );
    },
    aggiorna: function (S, L, P) { K.lumeAcceso(P.faro, 0.88, S.t); }
  });
})();
