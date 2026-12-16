/* L'archivio della capitaneria: un salone di legno scuro visto in sezione, una scatola nel nero.
 * Misure vere: soffitto a quattro metri, finestre alte, scaffali fino in cima, banco a 84 cm.
 * Di giorno Bressan siede al banco con il registro aperto; all'alba ci sono i capitani che protestano.
 * Di notte è vuoto e buio: resta la luna dalle finestre, e il registro è chiuso nell'armadio. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, el = K.el, set = K.set, lerp = Rig.lerp;
  var W = 1340, X0 = 20, X1 = 1320, TETTO = -400, BASE = -16, FONDO = 112;   // FONDO: fin dove arriva il pavimento, verso di noi
  var FIN = [[380, -384, 104, 236], [640, -384, 104, 236]];   // le due finestre: x, y, larghezza, altezza
  var BANCO = { x0: 770, x1: 1018, alto: 84 };
  /* un fascio di luce scende da una finestra allargandosi: i bordi a una certa altezza */
  function fascioSx(f, y) { return f[0] + 0.42 * (y - f[1]); }
  function fascioDx(f, y) { return f[0] + f[2] + 0.8 * (y - f[1]); }

  K.definisci('archivio', {
    W: W, interno: true, limiti: [72, 1216],
    luci: {
      alba: { tinta: '#6E6A92', forza: 0.5, fasci: 0.75, fascio: '#FFD2A0', fuori: '#F6CFA4', candele: 0.55, luna: 0 },
      giorno: { tinta: '#8A7F74', forza: 0.3, fasci: 0.8, fascio: '#FFF2D8', fuori: '#C4DCEC', candele: 0, luna: 0 },
      sera: { tinta: '#7A5868', forza: 0.62, fasci: 0.55, fascio: '#FFA868', fuori: '#F2A474', candele: 1, luna: 0 },
      notte: { tinta: '#1B2342', forza: 0.93, fasci: 0.62, fascio: '#C9DAFF', fuori: '#8298D0', candele: 0, luna: 1 }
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
      var s = '', i, x, f;
      /* muro, soffitto, boiserie, pavimento di tavole */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, '#B9AC94') + pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',-330 ' + X0 + ',-352', '#AEA189') +
        r(X0, TETTO, X1 - X0, 14, '#4A3323') + r(X0, -136, X1 - X0, 120, '#6B4B33') + r(X0, -140, X1 - X0, 6, '#7E5C40');
      for (x = X0 + 14; x < X1 - 70; x += 104) s += r(x, -126, 88, 102, '#5E4029') + r(x, -126, 88, 3, '#4E3524');
      for (x = X0 + 70; x < X1; x += 130) s += r(x, TETTO + 14, 16, 10, '#3E2C20');
      s += r(X0, BASE, X1 - X0, FONDO - BASE, '#5A4332') + r(X0, BASE, X1 - X0, 3, '#3E2C20');
      for (i = 0; i < 5; i++) s += r(X0, 4 + i * i * 5 + i * 8, X1 - X0, 1.3, '#4E3A2B');                       // le fughe fra le tavole, più rade verso di noi
      for (x = X0 + 90; x < X1; x += 210) s += r(x, BASE + 3, 1.4, 17, '#4E3A2B') + r(x + 104, 12, 1.4, 22, '#4E3A2B') + r(x + 40, 48, 1.6, 34, '#4E3A2B');
      /* la porta d'ingresso */
      s += r(64, -238, 112, 222, '#4A3323') + r(70, -232, 100, 216, '#5A4030') + r(119, -232, 2, 216, '#3E2C20') + r(74, -176, 92, 4, '#3E2C20') + r(74, -84, 92, 4, '#3E2C20') + ci(113, -118, 3, '#B9A56A') + ci(127, -118, 3, '#B9A56A') +
        pg('98,-330 142,-330 142,-298 120,-280 98,-298', '#8E3B2E') + r(117, -326, 6, 36, '#D9B56A') + r(104, -314, 32, 5, '#D9B56A');
      /* la panca */
      s += r(206, -108, 128, 6, '#7E5C40') + r(210, -102, 5, 56, '#5E4029') + r(325, -102, 5, 56, '#5E4029') + r(206, -52, 128, 7, '#7E5C40') + r(212, -45, 5, 41, '#5E4029') + r(323, -45, 5, 41, '#5E4029');
      /* le finestre: il telaio qui, il vetro luminoso sopra il velo */
      for (i = 0; i < FIN.length; i++) { f = FIN[i]; s += r(f[0] - 8, f[1] - 8, f[2] + 16, f[3] + 16, '#4A3323') + r(f[0], f[1], f[2], f[3], '#2B3442') + r(f[0] - 12, f[1] + f[3] + 8, f[2] + 24, 6, '#5E4029'); }
      /* la lavagna delle partenze */
      s += r(508, -294, 108, 98, '#4A3323') + r(514, -288, 96, 86, '#2E3A36') +
        '<g stroke="#D8D8CC" stroke-width="1.3" opacity=".85"><path d="M522 -274H578M522 -260H600M522 -246H568M522 -232H592M522 -218H560"/><path d="M586 -274H602M576 -246H602M568 -218H602" opacity=".6"/></g>';
      /* gli scaffali dei registri, con la scala */
      s += r(836, -390, 348, 374, '#4A3323') + r(842, -384, 336, 362, '#33241A');
      var rnd = K.rng(19), dorsi = ['#7E3B2E', '#5E4029', '#4E5A48', '#6B5238', '#3F4A5E', '#8C6A3A', '#5A2E2A'];
      for (i = 0; i < 7; i++) {
        var sy = -384 + i * 52; x = 846;
        s += r(842, sy + 48, 336, 4, '#4A3323');
        while (x < 1168) { var w = 6 + rnd() * 8, h = 30 + rnd() * 14; if (rnd() > 0.12) s += r(x.toFixed(1), (sy + 48 - h).toFixed(1), w.toFixed(1), h.toFixed(1), dorsi[Math.floor(rnd() * dorsi.length)]) + r(x.toFixed(1), (sy + 56 - h).toFixed(1), w.toFixed(1), 2, '#C9B27A', ' opacity=".5"'); x += w + 1; }
      }
      s += '<path d="M1110 -16L1150 -340M1136 -16L1176 -340" stroke="#7E5C40" stroke-width="4"/><path d="M1116 -60H1142M1122 -108H1148M1128 -156H1154M1134 -204H1160M1140 -252H1166M1146 -300H1172" stroke="#7E5C40" stroke-width="3"/>';
      /* l'armadio col lucchetto */
      s += r(1206, -260, 94, 244, '#5A4030') + r(1206, -260, 94, 7, '#6B4B33') + r(1213, -248, 37, 222, '#4E3524') + r(1256, -248, 37, 222, '#4E3524') + r(1252, -260, 2, 244, '#3E2C20') +
        r(1246, -130, 14, 4, '#8C8270') + '<g id="arc-lucchetto">' + r(1248, -126, 10, 11, '#9A8E72') + '<path d="M1250 -126V-131Q1253 -135 1256 -131V-126" stroke="#8C8270" stroke-width="2" fill="none"/></g>';
      /* le lucerne appese */
      s += r(499, TETTO + 14, 2, 60, '#2E2823') + pg('489,-326 511,-326 507,-310 493,-310', '#3E3A36') + r(929, TETTO + 14, 2, 60, '#2E2823') + pg('919,-326 941,-326 937,-310 923,-310', '#3E3A36');
      /* la sedia di Bressan: alta, di là dal banco */
      s += r(1028, -140, 8, 136, '#4A3323') + r(1000, -50, 36, 7, '#5E4029') + r(1002, -43, 5, 39, '#4A3323') + r(1024, -150, 16, 14, '#5E4029');
      /* gli spigoli della scatola */
      s += r(X0 - 12, TETTO - 12, 12, 540, '#0C0F15') + r(X1, TETTO - 12, 12, 540, '#0C0F15');
      L.fondo.innerHTML = s;

      /* il banco sta davanti a chi ci si avvicina: il piano, il fronte a pannelli, e le cose sopra */
      s = r(BANCO.x0 + 6, -78, BANCO.x1 - BANCO.x0 - 12, 82, '#5E4029') + r(BANCO.x0, -BANCO.alto, BANCO.x1 - BANCO.x0, 8, '#7E5C40') + r(BANCO.x0, -BANCO.alto, BANCO.x1 - BANCO.x0, 2, '#96724F');
      for (x = BANCO.x0 + 14; x < BANCO.x1 - 44; x += 54) s += r(x, -68, 44, 60, '#4E3524') + r(x, -68, 44, 2.5, '#3E2C20');
      s += '<g id="arc-registro">' + pg('892,-84 918,-87 918,-92 892,-90', '#EDE6D2') + pg('918,-87 946,-84 946,-90 918,-92', '#E0D8C2') + r(890, -86, 58, 2.4, '#6B2E24') +
        '<path d="M896 -88.6L914 -90.4M922 -90.4L942 -88.6" stroke="#6A6256" stroke-width=".7"/></g>' +
        r(806, -92, 34, 8, '#E6DFCC') + r(808, -95, 30, 3, '#D8D0BA') + r(854, -91, 9, 7, '#2E2823') + '<path d="M858 -92L868 -112" stroke="#E9E3D2" stroke-width="1.4"/>' +
        r(966, -86, 24, 2, '#E9E3D2') + r(786, -98, 5, 14, '#E9E3D2') + r(783, -86, 11, 3, '#8C8270');
      L.primo.innerHTML = s;

      /* le luci: i vetri, i fasci, le lucerne, la candela sul banco */
      s = '';
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        s += '<g>' + r(f[0], f[1], f[2], f[3], '#fff', ' class="arc-fuori"') + r(f[0] + f[2] / 2 - 2, f[1], 4, f[3], '#4A3323') + r(f[0], f[1] + f[3] * 0.25, f[2], 3, '#4A3323') + r(f[0], f[1] + f[3] * 0.5, f[2], 3, '#4A3323') + r(f[0], f[1] + f[3] * 0.75, f[2], 3, '#4A3323') + '</g>';
      }
      L.sopra.insertAdjacentHTML('beforeend', s);
      P.fasci = FIN.map(function (f) {
        var pts = f[0] + ',' + f[1] + ' ' + (f[0] + f[2]) + ',' + f[1] + ' ' + fascioDx(f, FONDO).toFixed(0) + ',' + FONDO + ' ' + fascioSx(f, FONDO).toFixed(0) + ',' + FONDO;
        var macchia = fascioSx(f, BASE).toFixed(0) + ',' + BASE + ' ' + fascioDx(f, BASE).toFixed(0) + ',' + BASE + ' ' + fascioDx(f, FONDO).toFixed(0) + ',' + FONDO + ' ' + fascioSx(f, FONDO).toFixed(0) + ',' + FONDO;
        return {
          buco: el('polygon', { points: pts, fill: '#000', opacity: 0 }, L.buchi), terra: el('polygon', { points: macchia, fill: '#000', opacity: 0 }, L.buchi),
          vetro: el('rect', { x: f[0], y: f[1], width: f[2], height: f[3], fill: '#000', opacity: 0 }, L.buchi),
          luce: el('polygon', { points: pts, fill: '#fff', opacity: 0 }, L.bagliori)
        };
      });
      P.lumi = [K.lume(L, 500, -308, { raggio: 290, giu: 130 }), K.lume(L, 930, -308, { raggio: 290, giu: 130 })];
      P.candela = K.lume(L, 788.5, -103, { raggio: 120, giu: 10, davanti: true });
      /* il pulviscolo nei fasci */
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(3);
      for (i = 0; i < 30; i++) P.polvere.push({ n: el('circle', { r: (0.6 + rp() * 0.7).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.01 + rp() * 0.016, f: rp() * 6.28, k: i % 2 });

      /* la gente */
      var A = P.attori;
      A.cap2 = new K.Attore('cap2', Costumi.capitano2); A.cap2.entra(P, 798, 1);
      A.cap1 = new K.Attore('cap1', Costumi.capitano1); A.cap1.entra(P, 852, 1);
      A.bressan = new K.Attore('bressan', Costumi.bressan); A.bressan.entra(P, 1010, -1);
      P.gesti = { alza: 0, gomito: 0, chiama: 0 };
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, i, A = P.attori, p = S.partita, notte = S.momento === 'notte', alba = S.momento === 'alba';
      var vetri = L.g.querySelectorAll('.arc-fuori');
      for (i = 0; i < vetri.length; i++) set(vetri[i], 'fill', lu.fuori);
      for (i = 0; i < P.fasci.length; i++) {
        var f = P.fasci[i];
        set(f.buco, 'opacity', (lu.fasci * 0.42).toFixed(3)); set(f.terra, 'opacity', (lu.fasci * 0.34).toFixed(3)); set(f.vetro, 'opacity', 0.9);
        set(f.luce, 'fill', lu.fascio); set(f.luce, 'opacity', (lu.fasci * 0.13).toFixed(3));
      }
      K.lumeAcceso(P.lumi[0], lu.candele, t); K.lumeAcceso(P.lumi[1], lu.candele, t);
      K.lumeAcceso(P.candela, notte ? 0 : Math.max(0.35, lu.candele), t);
      for (i = 0; i < P.polvere.length; i++) {
        var m = P.polvere[i], fin = FIN[m.k], v = (m.v + t * m.vel) % 1, u = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.04, 0.96), y = lerp(fin[1], FONDO, v);
        m.n.setAttribute('cx', lerp(fascioSx(fin, y), fascioDx(fin, y), u).toFixed(1)); m.n.setAttribute('cy', y.toFixed(1));
        m.n.setAttribute('opacity', (lu.fasci * (0.1 + 0.4 * Math.pow(Math.sin(t * 0.9 + m.f), 2) * Math.sin(Math.PI * v))).toFixed(2));
      }
      /* chi c'è: Bressan di giorno, i capitani all'alba */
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
