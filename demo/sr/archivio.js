/* L'archivio della capitaneria: un salone di legno scuro visto in sezione, una scatola nel nero.
 * Di giorno Bressan siede al banco con il registro aperto; all'alba ci sono i capitani che protestano.
 * Di notte è vuoto e buio: resta la luna dalle finestre, e il registro è chiuso nell'armadio. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, ci = K.ci, el = K.el, set = K.set, lerp = Rig.lerp;
  var W = 980, X0 = 20, X1 = 960, TETTO = -306, BASE = -16;
  var FIN = [[250, -282, 80, 142], [450, -282, 80, 142]];   // le due finestre: x, y, larghezza, altezza
  var BANCO = { x0: 570, x1: 808, alto: 84 };

  K.definisci('archivio', {
    W: W, interno: true, limiti: [72, 742],
    luci: {
      alba: { tinta: '#6E6A92', forza: 0.5, fasci: 0.75, fascio: '#FFD2A0', fuori: '#F6CFA4', candele: 0.55, luna: 0 },
      giorno: { tinta: '#8A7F74', forza: 0.3, fasci: 0.8, fascio: '#FFF2D8', fuori: '#C4DCEC', candele: 0, luna: 0 },
      sera: { tinta: '#7A5868', forza: 0.62, fasci: 0.55, fascio: '#FFA868', fuori: '#F2A474', candele: 1, luna: 0 },
      notte: { tinta: '#1B2342', forza: 0.93, fasci: 0.62, fascio: '#C9DAFF', fuori: '#8298D0', candele: 0, luna: 1 }
    },
    punti: {
      porta: { x: 64, y: -206, w: 92, h: 206, nome: 'La porta', sta: 112 },
      panca: { x: 176, y: -108, w: 100, h: 108, nome: 'La panca', sta: 250, dir: 1 },
      lavagna: { x: 352, y: -240, w: 88, h: 78, nome: 'La lavagna delle partenze', sta: 396 },
      finestra: { x: 446, y: -286, w: 88, h: 150, nome: 'La finestra sul cortile', sta: 490 },
      capitani: { x: 566, y: -200, w: 96, h: 116, nome: 'I capitani', sta: 536, dir: 1 },
      registro: { x: 680, y: -112, w: 74, h: 30, nome: 'Il registro degli imbarchi', sta: 540, dir: 1 },
      bressan: { x: 762, y: -196, w: 84, h: 110, nome: 'L\'archivista', sta: 676, dir: 1 },
      scaffali: { x: 604, y: -300, w: 260, h: 100, nome: 'I registri', sta: 640 },
      armadio: { x: 878, y: -232, w: 72, h: 220, nome: 'L\'armadio', sta: 742, dir: 1 },
      banco: { x: 574, y: -84, w: 212, h: 80, nome: 'Il banco', sta: 540, dir: 1 }
    },
    entra: { porta: [112, 1], finestra: [490, -1], banco: [540, 1] },

    costruisci: function (L, P) {
      var s = '', i, x, f;
      /* muro, soffitto, boiserie, pavimento */
      s += r(X0, TETTO, X1 - X0, BASE - TETTO, '#B9AC94') + pg(X0 + ',' + TETTO + ' ' + X1 + ',' + TETTO + ' ' + X1 + ',-250 ' + X0 + ',-268', '#AEA189') +
        r(X0, TETTO, X1 - X0, 12, '#4A3323') + r(X0, -130, X1 - X0, 114, '#6B4B33') + r(X0, -134, X1 - X0, 6, '#7E5C40');
      for (x = X0 + 14; x < X1 - 60; x += 94) s += r(x, -120, 80, 96, '#5E4029') + r(x, -120, 80, 3, '#4E3524');
      for (x = X0 + 60; x < X1; x += 120) s += r(x, TETTO + 12, 14, 9, '#3E2C20');
      s += r(X0, BASE, X1 - X0, 110, '#5A4332') + r(X0, BASE, X1 - X0, 3, '#3E2C20') + r(X0, 12, X1 - X0, 1.2, '#6B5240') + r(X0, 46, X1 - X0, 1.6, '#6B5240');
      /* la porta d'ingresso */
      s += r(64, -206, 92, 190, '#4A3323') + r(70, -200, 80, 184, '#5A4030') + r(109, -200, 2, 184, '#3E2C20') + r(74, -150, 72, 4, '#3E2C20') + r(74, -70, 72, 4, '#3E2C20') + ci(103, -106, 3, '#B9A56A') + ci(117, -106, 3, '#B9A56A');
      /* la panca */
      s += r(176, -108, 100, 6, '#7E5C40') + r(180, -102, 5, 56, '#5E4029') + r(267, -102, 5, 56, '#5E4029') + r(176, -52, 100, 7, '#7E5C40') + r(182, -45, 5, 41, '#5E4029') + r(265, -45, 5, 41, '#5E4029');
      /* le finestre: il telaio qui, il vetro luminoso sopra il velo */
      for (i = 0; i < FIN.length; i++) { f = FIN[i]; s += r(f[0] - 7, f[1] - 7, f[2] + 14, f[3] + 14, '#4A3323') + r(f[0], f[1], f[2], f[3], '#2B3442') + r(f[0] - 10, f[1] + f[3] + 7, f[2] + 20, 5, '#5E4029'); }
      /* la lavagna delle partenze */
      s += r(352, -240, 88, 78, '#4A3323') + r(357, -235, 78, 68, '#2E3A36') +
        '<g stroke="#D8D8CC" stroke-width="1.2" opacity=".85"><path d="M363 -224H410M363 -212H428M363 -200H402M363 -188H422M363 -176H396"/><path d="M416 -224H430M408 -200H430M402 -176H430" opacity=".6"/></g>';
      /* lo stemma fra le finestre */
      s += pg('548,-250 592,-250 592,-218 570,-200 548,-218', '#8E3B2E') + r(567, -246, 6, 36, '#D9B56A') + r(554, -234, 32, 5, '#D9B56A');
      /* gli scaffali dei registri */
      s += r(600, -300, 268, 284, '#4A3323') + r(606, -294, 256, 272, '#33241A');
      var rnd = K.rng(19), dorsi = ['#7E3B2E', '#5E4029', '#4E5A48', '#6B5238', '#3F4A5E', '#8C6A3A', '#5A2E2A'];
      for (i = 0; i < 6; i++) {
        var sy = -294 + i * 45; x = 610;
        s += r(606, sy + 41, 256, 4, '#4A3323');
        while (x < 852) { var w = 6 + rnd() * 8, h = 28 + rnd() * 11; if (rnd() > 0.12) s += r(x.toFixed(1), (sy + 41 - h).toFixed(1), w.toFixed(1), h.toFixed(1), dorsi[Math.floor(rnd() * dorsi.length)]) + r(x.toFixed(1), (sy + 48 - h).toFixed(1), w.toFixed(1), 2, '#C9B27A', ' opacity=".5"'); x += w + 1; }
      }
      /* l'armadio col lucchetto */
      s += r(878, -232, 72, 216, '#5A4030') + r(878, -232, 72, 6, '#6B4B33') + r(884, -222, 28, 196, '#4E3524') + r(916, -222, 28, 196, '#4E3524') + r(913, -232, 2, 216, '#3E2C20') +
        r(908, -128, 12, 4, '#8C8270') + '<g id="arc-lucchetto">' + r(909, -124, 10, 11, '#9A8E72') + '<path d="M911 -124V-129Q914 -133 917 -129V-124" stroke="#8C8270" stroke-width="2" fill="none"/></g>';
      /* le lucerne appese */
      s += r(399, TETTO + 12, 2, 50, '#2E2823') + pg('390,-240 410,-240 406,-226 394,-226', '#3E3A36') + r(709, TETTO + 12, 2, 50, '#2E2823') + pg('700,-240 720,-240 716,-226 704,-226', '#3E3A36');
      /* la sedia di Bressan: alta, di là dal banco */
      s += '<g id="arc-sedia">' + r(818, -140, 8, 136, '#4A3323') + r(790, -50, 36, 7, '#5E4029') + r(792, -43, 5, 39, '#4A3323') + r(814, -150, 16, 14, '#5E4029') + '</g>';
      /* gli spigoli della scatola */
      s += r(X0 - 12, TETTO - 12, 12, 420, '#0C0F15') + r(X1, TETTO - 12, 12, 420, '#0C0F15');
      L.fondo.innerHTML = s;

      /* il pavimento lucido: tutto si specchia, sbiadito */
      el('clipPath', { id: 'arc-pav' }, L.riflessi).innerHTML = r(X0, BASE, X1 - X0, 110, '#000');
      L.riflessi.insertAdjacentHTML('beforeend', '<g clip-path="url(#arc-pav)"><g opacity=".2" transform="translate(0 ' + (2 * BASE) + ') scale(1 -1)"><use href="#fondo-archivio"/></g>' +
        '<g opacity=".22" transform="scale(1 -1)"><use href="#attori-archivio"/></g>' + r(X0, 30, X1 - X0, 64, '#5A4332', ' opacity=".55"') + '</g>');

      /* il banco sta davanti a chi ci si avvicina: il piano, il fronte a pannelli, e le cose sopra */
      s = r(BANCO.x0 + 6, -78, BANCO.x1 - BANCO.x0 - 12, 82, '#5E4029') + r(BANCO.x0, -BANCO.alto, BANCO.x1 - BANCO.x0, 8, '#7E5C40') + r(BANCO.x0, -BANCO.alto, BANCO.x1 - BANCO.x0, 2, '#96724F');
      for (x = BANCO.x0 + 14; x < BANCO.x1 - 40; x += 50) s += r(x, -68, 40, 60, '#4E3524') + r(x, -68, 40, 2.5, '#3E2C20');
      s += '<g id="arc-registro">' + pg('690,-84 716,-87 716,-92 690,-90', '#EDE6D2') + pg('716,-87 744,-84 744,-90 716,-92', '#E0D8C2') + r(688, -86, 58, 2.4, '#6B2E24') +
        '<path d="M694 -88.6L712 -90.4M720 -90.4L740 -88.6" stroke="#6A6256" stroke-width=".7"/></g>' +
        r(604, -92, 34, 8, '#E6DFCC') + r(606, -95, 30, 3, '#D8D0BA') + r(652, -91, 9, 7, '#2E2823') + '<path d="M656 -92L666 -112" stroke="#E9E3D2" stroke-width="1.4"/>' +
        r(766, -86, 20, 2, '#E9E3D2') + r(586, -98, 5, 14, '#E9E3D2') + r(583, -86, 11, 3, '#8C8270');
      L.primo.innerHTML = s;

      /* le luci: i vetri, i fasci, le lucerne, la candela sul banco */
      s = '';
      for (i = 0; i < FIN.length; i++) {
        f = FIN[i];
        s += '<g class="arc-vetro">' + r(f[0], f[1], f[2], f[3], '#fff', ' class="arc-fuori"') + r(f[0] + f[2] / 2 - 1.5, f[1], 3, f[3], '#4A3323') + r(f[0], f[1] + f[3] * 0.33, f[2], 3, '#4A3323') + r(f[0], f[1] + f[3] * 0.66, f[2], 3, '#4A3323') + '</g>';
      }
      L.sopra.insertAdjacentHTML('beforeend', s);
      P.fasci = FIN.map(function (f) {
        var pts = f[0] + ',' + f[1] + ' ' + (f[0] + f[2]) + ',' + f[1] + ' ' + (f[0] + f[2] + 300) + ',90 ' + (f[0] + 150) + ',90';
        var macchia = (f[0] + 150) + ',-16 ' + (f[0] + f[2] + 236) + ',-16 ' + (f[0] + f[2] + 300) + ',90 ' + (f[0] + 190) + ',90';
        return {
          buco: el('polygon', { points: pts, fill: '#000', opacity: 0 }, L.buchi), terra: el('polygon', { points: macchia, fill: '#000', opacity: 0 }, L.buchi),
          vetro: el('rect', { x: f[0], y: f[1], width: f[2], height: f[3], fill: '#000', opacity: 0 }, L.buchi),
          luce: el('polygon', { points: pts, fill: '#fff', opacity: 0 }, L.bagliori)
        };
      });
      P.lumi = [K.lume(L, 400, -224, { raggio: 230, giu: 90 }), K.lume(L, 710, -224, { raggio: 230, giu: 90 })];
      P.candela = K.lume(L, 588.5, -103, { raggio: 110, giu: 10, davanti: true });
      /* il pulviscolo nei fasci */
      P.polvere = [];
      var gp = el('g', { fill: '#FFF6E0' }, L.bagliori), rp = K.rng(3);
      for (i = 0; i < 26; i++) P.polvere.push({ n: el('circle', { r: (0.5 + rp() * 0.6).toFixed(2) }, gp), u: rp(), v: rp(), vel: 0.012 + rp() * 0.02, f: rp() * 6.28, k: i % 2 });

      /* la gente */
      var A = P.attori;
      A.cap2 = new K.Attore('cap2', Costumi.capitano2); A.cap2.entra(P, 592, 1);
      A.cap1 = new K.Attore('cap1', Costumi.capitano1); A.cap1.entra(P, 640, 1);
      A.bressan = new K.Attore('bressan', Costumi.bressan); A.bressan.entra(P, 800, -1);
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
        var m = P.polvere[i], fin = FIN[m.k], v = (m.v + t * m.vel) % 1, u = Rig.clamp(m.u + 0.05 * Math.sin(t * 0.5 + m.f), 0.04, 0.96);
        var xl = lerp(fin[0], fin[0] + 150, v), xr = lerp(fin[0] + fin[2], fin[0] + fin[2] + 300, v);
        m.n.setAttribute('cx', lerp(xl, xr, u).toFixed(1)); m.n.setAttribute('cy', lerp(fin[1], 90, v).toFixed(1));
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
