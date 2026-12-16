/* I luoghi piccoli: il cortile della capitaneria (di notte l'archivio si vede da fuori), la cella,
 * e il sipario, cioè il palco vuoto su cui si recitano le scene che non hanno ancora un luogo disegnato. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, ell = K.ell, el = K.el, set = K.set;

  /* ---------------- il cortile ---------------- */
  /* Come la banchina, il cortile è scritto in unità di disegno: una vale DC centimetri (il portone è alto due metri e mezzo). */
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
      /* il muro di fondo della capitaneria, i due muri ai lati */
      s += r(180, -360, 760, 350, '#C4BAA3') + r(180, -52, 760, 42, '#A59B84') + r(180, -206, 760, 8, '#B0A58C');
      for (i = 0; i < 4; i++) s += r(180, -112 - i * 60, 760, 2, '#B8AE96');
      s += r(0, -360, 180, 350, '#A99F88') + r(940, -360, 180, 350, '#A39982') + r(172, -360, 8, 350, '#8F8670') + r(940, -360, 8, 350, '#8F8670') +
        pg('34,-10 34,-170 46,-196 68,-210 90,-214 112,-210 134,-196 146,-170 146,-10', '#1E2230') + pg('34,-10 146,-10 130,-36 50,-36', '#6E675A') + r(60, -120, 60, 84, '#2A3046') +
        /* il portone, con la serratura pesante */
        pg('406,-10 406,-152 416,-174 440,-188 470,-192 500,-188 524,-174 534,-152 534,-10', '#8C8270') +
        '<g id="cor-battenti">' + pg('418,-16 418,-150 426,-166 446,-178 470,-181 494,-178 514,-166 522,-150 522,-16', '#4A3323') + r(469, -180, 2, 164, '#2E1F16') + r(424, -120, 92, 4, '#33241A') + r(424, -60, 92, 4, '#33241A') +
        r(474, -100, 14, 18, '#57524C') + ci(481, -89, 2.4, '#1E1A17') + '</g>' +
        r(396, -16, 148, 6, '#B7AD95') + r(388, -10, 164, 6, '#A59B84') +
        /* le finestre: imposte chiuse; quella a destra ha il chiavistello rotto */
        r(244, -196, 72, 100, '#8F8670') + r(250, -190, 29, 88, '#5E7A6A') + r(281, -190, 29, 88, '#5E7A6A') + r(250, -150, 60, 2, '#48604F') +
        r(634, -196, 72, 100, '#8F8670') + r(640, -190, 29, 88, '#5E7A6A') + pg('671,-190 698,-186 698,-106 671,-102', '#557060') + r(669, -190, 2.4, 88, '#1E2230') +
        r(250, -300, 60, 70, '#2B3442') + r(440, -300, 60, 70, '#2B3442') + r(640, -300, 60, 70, '#2B3442') + r(244, -306, 72, 6, '#8F8670') + r(434, -306, 72, 6, '#8F8670') + r(634, -306, 72, 6, '#8F8670') +
        /* la grondaia */
        r(730, -360, 8, 348, '#6E6A60') + r(730, -360, 3, 348, '#807C70') + r(726, -250, 16, 5, '#57524C') + r(726, -150, 16, 5, '#57524C') + r(726, -60, 16, 5, '#57524C') + pg('728,-12 742,-12 750,-4 736,-4', '#6E6A60') +
        /* il pozzo */
        r(846, -52, 76, 42, '#9C917A') + r(842, -58, 84, 8, '#B7AD95') + r(850, -122, 5, 66, '#3E3A36') + r(913, -122, 5, 66, '#3E3A36') + r(848, -126, 72, 6, '#3E3A36') + '<path d="M884 -120V-76" stroke="#2E2823" stroke-width="1.6"/>' + r(876, -78, 16, 16, '#6B4B33') +
        /* l'acciottolato */
        r(0, -10, 1120, 104, '#8E8676') + r(0, -10, 1120, 3, '#7A7264');
      var rnd = K.rng(11);
      for (i = 0; i < 90; i++) s += ell((rnd() * 1120).toFixed(0), (rnd() * 92 - 2).toFixed(0), (5 + rnd() * 7).toFixed(1), (2 + rnd() * 2).toFixed(1), rnd() > 0.5 ? '#9A9282' : '#827A6C');
      L.fondo.innerHTML = inScala(s);
      L.astri.innerHTML = '<g id="cor-stelle"></g>' + ci(250, 140, 22, '#EFE9CF') + ci(258, 134, 19, '#5C74B8', ' id="cor-lunaOmbra"');
      var st = L.q('#cor-stelle'), rs = K.rng(8);
      for (i = 0; i < 40; i++) el('circle', { cx: (rs() * K.VW).toFixed(0), cy: (K.SU + 6 + rs() * 120).toFixed(0), r: (0.6 + rs() * 0.9).toFixed(1), fill: '#F4F1E8', opacity: (0.4 + rs() * 0.6).toFixed(2) }, st);
      L.vicino.innerHTML = pg('-60,130 -60,-460 200,-460 158,-270 174,-50 146,130', '#0A0D13') + pg('1800,130 1800,-460 1404,-460 1424,-250 1412,130', '#0A0D13');
      /* la luna entra di sbieco: metà cortile resta in ombra */
      P.luna = el('polygon', { points: '250,-360 1120,-360 1120,94 420,94 330,-10', fill: '#000', opacity: 0, transform: 'scale(' + DC + ')' }, L.buchi);
      P.chiaro = el('rect', { x: 0, y: -360, width: 1120, height: 460, fill: '#000', opacity: 0, transform: 'scale(' + DC + ')' }, L.buchi);
      P.ronda = K.lume(L, cm(60), cm(-70), { raggio: 320, giu: 20 });
    },
    aggiorna: function (S, L, P) {
      var lu = S.luce;
      set(P.luna, 'opacity', (0.34 * lu.luna).toFixed(3)); set(P.chiaro, 'opacity', (0.09 * lu.luna).toFixed(3));
      set(L.q('#cor-stelle'), 'opacity', lu.stelle.toFixed(2)); set(L.q('#cor-lunaOmbra'), 'fill', lu.cielo[0]);
      L.astri.setAttribute('opacity', Math.max(lu.luna, 0.001));
      var forzato = S.partita && S.partita.mondo.portone && S.partita.mondo.portone.valore === 'forzato';
      set(L.q('#cor-battenti'), 'transform', forzato ? 'translate(470 0) scale(.82 1) translate(-470 0) rotate(1.5 470 -16)' : '');
      /* la ronda: una lanterna che arriva dall'arco, quando la regia la chiama */
      K.lumeAcceso(P.ronda, (P.scena && P.scena.ronda) || 0, S.t);
    }
  });

  /* ---------------- la cella ---------------- */
  K.definisci('cella', {
    W: 560, interno: true, limiti: [150, 400],
    luci: {
      alba: { tinta: '#3A3C5A', forza: 0.8, grata: 0.5, fascio: '#FFD2A0' }, giorno: { tinta: '#4A4A5A', forza: 0.72, grata: 0.75, fascio: '#FFF2D8' },
      sera: { tinta: '#3E3348', forza: 0.82, grata: 0.4, fascio: '#FFA868' }, notte: { tinta: '#1B2342', forza: 0.92, grata: 0.4, fascio: '#C9DAFF' }
    },
    punti: {
      pancaCella: { x: 60, y: -70, w: 170, h: 70, nome: 'La panca', sta: 190, dir: 1 },
      sbarre: { x: 420, y: -210, w: 100, h: 210, nome: 'Le sbarre', sta: 400, dir: 1 },
      grata: { x: 250, y: -250, w: 70, h: 50, nome: 'La grata', sta: 290 }
    },
    entra: { dentro: [330, -1] },
    costruisci: function (L, P) {
      var s = '', i, rnd = K.rng(4);
      s += r(30, -280, 500, 264, '#8F8878') + r(30, -280, 500, 10, '#57524C') + r(30, -16, 500, 110, '#6E675A') + r(30, -16, 500, 3, '#57524C');
      for (i = 0; i < 26; i++) { var bx = 30 + rnd() * 460, by = -270 + rnd() * 240; s += r(bx.toFixed(0), by.toFixed(0), (30 + rnd() * 30).toFixed(0), 2, '#7F786A'); }
      s += r(250, -250, 70, 50, '#57524C') + r(256, -244, 58, 38, '#2B3442') + r(60, -52, 170, 8, '#6B4B33') + r(66, -44, 6, 40, '#5A4030') + r(218, -44, 6, 40, '#5A4030') + pg('60,-10 240,-10 250,6 50,6', '#A8935E', ' opacity=".5"') +
        r(420, -210, 100, 194, '#2A2622') + r(18, -292, 12, 400, '#0C0F15') + r(530, -292, 12, 400, '#0C0F15');
      L.fondo.innerHTML = s;
      s = r(414, -216, 112, 8, '#3E3A36');
      for (i = 0; i < 7; i++) s += r(424 + i * 14.6, -210, 4, 196, '#3E3A36');
      s += r(420, -120, 100, 5, '#3E3A36');
      L.primo.innerHTML = s;
      L.sopra.insertAdjacentHTML('beforeend', '<g>' + r(256, -244, 58, 38, '#fff', ' id="cel-fuori"') + r(268, -244, 3, 38, '#3E3A36') + r(283, -244, 3, 38, '#3E3A36') + r(298, -244, 3, 38, '#3E3A36') + '</g>');
      P.fascio = el('polygon', { points: '256,-244 314,-244 300,90 150,90', fill: '#000', opacity: 0 }, L.buchi);
      P.fascioLuce = el('polygon', { points: '256,-244 314,-244 300,90 150,90', fill: '#fff', opacity: 0 }, L.bagliori);
      P.corridoio = K.lume(L, 500, -110, { raggio: 190, giu: 40 });
    },
    aggiorna: function (S, L, P) {
      var lu = S.luce;
      set(L.q('#cel-fuori'), 'fill', lu.fascio); set(P.fascio, 'opacity', (lu.grata * 0.5).toFixed(3)); set(P.fascioLuce, 'fill', lu.fascio); set(P.fascioLuce, 'opacity', (lu.grata * 0.12).toFixed(3));
      K.lumeAcceso(P.corridoio, 0.8, S.t);
    }
  });

  /* ---------------- il sipario: il palco vuoto ---------------- */
  K.definisci('sipario', {
    W: 1120, interno: true, limiti: [560, 900],
    luci: { alba: { tinta: '#10131C', forza: 0.9 }, giorno: { tinta: '#10131C', forza: 0.9 }, sera: { tinta: '#10131C', forza: 0.9 }, notte: { tinta: '#10131C', forza: 0.9 } },
    punti: {}, entra: { dentro: [760, 1] },
    costruisci: function (L, P) {
      L.fondo.innerHTML = r(0, -330, 1120, 320, '#2A2E3A') + r(0, -10, 1120, 104, '#3A3E4A') + r(0, -10, 1120, 2, '#4A4E5C') +
        '<path d="M120 -330V-10M1000 -330V-10" stroke="#1E2230" stroke-width="40"/>';
      P.faro = K.lume(L, 760, -190, { raggio: 330, giu: 150, senzaFiamma: true, grad: 'gFreddo' });
    },
    aggiorna: function (S, L, P) { K.lumeAcceso(P.faro, 0.85, 0); }
  });
})();
