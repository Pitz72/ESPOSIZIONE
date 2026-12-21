/* Pose nuove per la Santa Rita, sopra il rig. Stesse convenzioni: centimetri, x in avanti, y in alto, suolo a y=0.
 * «tempo» è in secondi e serve a respiro e tremolii; «t» va da 0 a 1 lungo un gesto. */
window.SRPose = (function () {
  'use strict';
  var R = Rig, lerp = R.lerp, lerp2 = R.lerp2, ease = R.ease, clamp = R.clamp, PI = Math.PI, DEG = PI / 180;

  function piedi(P, dietro) { R.legIK(P, 'N', [5, 8], 0, 0); R.legIK(P, 'F', [-6 - (dietro || 0), 8], 0, 0); }
  /* sale, resta, scende: l'inviluppo di un gesto */
  function gesto(t, su, giu) { return ease(t / su) * (1 - ease((t - (1 - giu)) / giu)); }

  function braccia(P, modo, b) {
    var rx = P.root[0], ry = P.root[1];
    if (modo === 'conserte') { R.armIK(P, 'F', [rx + 12, ry + 33 + 0.4 * b], 100); R.armIK(P, 'N', [rx + 9, ry + 37 + 0.4 * b], 96); }
    else if (modo === 'dietro') { R.armIK(P, 'F', [rx - 10, ry + 2], -24); R.armIK(P, 'N', [rx - 12, ry + 5], -30); }
    else if (modo === 'fianchi') { R.armIK(P, 'F', [rx + 7, ry + 12], 30); R.armIK(P, 'N', [rx + 5, ry + 13], 26); }
    else { R.arm(P, 'N', -4 - 0.6 * b, 13 + 1.2 * b, 8); R.arm(P, 'F', 4 - 0.6 * b, 11 + 1.2 * b, 8); }
  }

  /* fermo in piedi. o: { fase, curvo: 0..1, testa: gradi (negativo = guarda in basso), braccia: 'conserte' | 'dietro' | 'fianchi' } */
  function fermo(tempo, o) {
    o = o || {};
    var ph = tempo / 3.4 + (o.fase || 0), b = Math.sin(2 * PI * ph), b2 = Math.sin(2 * PI * ph - 1.1), cu = o.curvo || 0;
    var P = R.newPose();
    P.root = [0.5 * b2 - 2 * cu, 92.4 + 0.3 * b - 1.4 * cu];
    P.a.pelvis = -1 - 3 * cu; P.a.chest = -1.5 + 0.7 * b - 10 * cu;
    R.headLook(P, 0.5 - 0.3 * b + (o.testa || 0) - 3 * cu);
    piedi(P);
    braccia(P, o.braccia, b);
    return P;
  }

  /* chi protesta al banco: il braccio vicino batte l'aria */
  function gesticola(tempo, o) {
    var P = fermo(tempo, o), rx = P.root[0], ry = P.root[1];
    var su = 0.5 + 0.5 * Math.sin(tempo * 0.9 + 1);
    R.armIK(P, 'N', [rx + 20 + 6 * Math.sin(tempo * 3.1) * su, ry + 30 + 9 * Math.sin(tempo * 4.3 + 1) * su], 72 + 22 * Math.sin(tempo * 3.1 + 0.6));
    R.headLook(P, 2 + 3 * Math.sin(tempo * 2.2));
    return P;
  }

  /* chino su un banco a leggere. k: 0..1. banco: il bordo del piano, [x, y] nello spazio del personaggio */
  function china(tempo, k, banco) {
    var b = Math.sin(tempo * 1.8), e = ease(k), P = R.newPose();
    P.root = [0.5 + 4 * e, 92.4 - 1.5 * e + 0.2 * b];
    P.a.pelvis = -1 - 6 * e; P.a.chest = -1.5 - 15 * e + 0.5 * b;
    R.headLook(P, 0.5 - 20 * e);
    piedi(P);
    var rN = R.armWrist(P, 'N', -4, 13), rF = R.armWrist(P, 'F', 4, 11);
    R.armIK(P, 'N', lerp2(rN, [banco[0] - 3, banco[1] + 4], e), lerp(17, 78, e));
    R.armIK(P, 'F', lerp2(rF, [banco[0] + 5, banco[1] + 4], e), lerp(23, 80, e));
    return P;
  }

  /* la reazione comune a tutte le prove, una per fascia: 'full', 'success', 'almost', 'failure'. t: 0..1 */
  function reazione(fascia, t, tempo) {
    var k = gesto(t, 0.22, 0.28), b = Math.sin(tempo * 1.9), P = R.newPose();
    var rx = 0, ry = 92.4, pel = -1, che = -1.5, testa = 0.5;
    if (fascia === 'full') { ry += 0.8 * k; che += 4 * k; testa += 7 * k; }
    else if (fascia === 'success') { testa -= 9 * k * (0.5 + 0.5 * Math.cos(t * 4 * PI)); che += 1.5 * k; }
    else if (fascia === 'almost') { rx -= 1.5 * k; che -= 3 * k; testa -= 7 * k; }
    else { rx -= 3.5 * k; ry -= 1.2 * k; pel -= 2 * k; che -= 8 * k; testa -= 20 * k; }
    P.root = [rx, ry + 0.25 * b]; P.a.pelvis = pel; P.a.chest = che + 0.5 * b;
    R.headLook(P, testa);
    piedi(P, fascia === 'non' ? 3 * k : 0);
    var rN = R.armWrist(P, 'N', -4, 13), rF = R.armWrist(P, 'F', 4, 11);
    if (fascia === 'full') R.armIK(P, 'N', lerp2(rN, [rx + 13, ry + 24], k), lerp(17, 120, k));        // il pugno chiuso, a mezz'aria
    else if (fascia === 'almost') R.armIK(P, 'N', lerp2(rN, [rx + 6.5, ry + 50], k), lerp(17, 170, k));   // la mano al mento
    else R.armIK(P, 'N', rN, 17);
    R.armIK(P, 'F', rF, 23);
    return P;
  }

  /* porta la lanterna nella mano vicina: cambia il braccio della posa e restituisce il punto da cui pende.
   * alza: 0 lungo il fianco, 1 all'altezza del viso */
  function conLanterna(P, alza, tempo) {
    var a = ease(alza || 0), hw = lerp(40, 85, a);
    var w = [P.root[0] + lerp(15, 25, a), P.root[1] + lerp(9, 46, a)];
    R.armIK(P, 'N', w, hw);
    var d = R.dirDown(hw * DEG);
    return [w[0] + d[0] * 11 + 0.5 * Math.sin(tempo * 2.1), w[1] + d[1] * 11];
  }

  /* accende la lanterna: la tiene davanti a sé, china il capo, l'altra mano lavora. t: 0..1 */
  function accendi(t, tempo) {
    var k = gesto(t, 0.2, 0.2), b = Math.sin(tempo * 1.9), P = R.newPose();
    P.root = [0, 92.4 - 2 * k]; P.a.pelvis = -1 - 3 * k; P.a.chest = -1.5 - 9 * k + 0.4 * b;
    R.headLook(P, 0.5 - 24 * k);
    piedi(P);
    var rF = R.armWrist(P, 'F', 4, 11), lav = t > 0.3 && t < 0.62 ? 1.4 * Math.sin(tempo * 15) : 0;
    R.armIK(P, 'F', lerp2(rF, [24 + lav, 100], k), lerp(23, 70, k));
    return P;
  }

  /* forza una serratura o un lucchetto. punto: dove sta, [x, y] nello spazio del personaggio. t: 0..1 */
  function forza(t, tempo, punto) {
    var k = gesto(t, 0.18, 0.15), giu = clamp((112 - punto[1]) / 50, 0, 1) * k, P = R.newPose();
    P.root = [2 * k, 92.4 - 22 * giu]; P.a.pelvis = -1 - 12 * giu; P.a.chest = -1.5 - 8 * k - 14 * giu;
    R.headLook(P, 0.5 - 16 * k);
    R.legIK(P, 'N', [7, 8], 0, 0); R.legIK(P, 'F', [-8, 8], 0, 0);
    var tr = k * (0.6 * Math.sin(tempo * 31) + 0.4 * Math.sin(tempo * 17));
    var rN = R.armWrist(P, 'N', -4, 13), rF = R.armWrist(P, 'F', 4, 11);
    R.armIK(P, 'N', lerp2(rN, [punto[0] - 11 + tr, punto[1] + 2], k), lerp(17, 84, k));
    R.armIK(P, 'F', lerp2(rF, [punto[0] - 9, punto[1] - 5 + tr], k), lerp(23, 80, k));
    return P;
  }

  /* seduto a un banco, scrive. L'anca è a x=0, il pavimento a y=0; guarda verso +x.
   * o: { piano: altezza del banco, alza: 0..1 alza gli occhi, gomito: 0..1 posa l'avambraccio sul registro, chiama: 0..1 alza il braccio } */
  function scrivano(tempo, o) {
    o = o || {};
    var al = ease(o.alza || 0), go = ease(o.gomito || 0), ch = ease(o.chiama || 0), piano = o.piano || 80;
    var br = Math.sin(tempo * 1.6), P = R.newPose();
    P.root = [0, 55 + 0.2 * br];
    P.a.pelvis = -5 + 3 * ch; P.a.chest = -17 + 9 * al + 6 * ch + 0.5 * br;
    R.headLook(P, lerp(-26, 3, Math.max(al, ch)));
    R.legIK(P, 'N', [36, 8], 0, 0); R.legIK(P, 'F', [28, 8], 0, 0);
    var scrive = (1 - al) * (1 - go) * (1 - ch);
    var penna = [37 + (2.4 * Math.sin(tempo * 3.7) + 0.5 * Math.sin(tempo * 13)) * scrive, piano + 5 + 0.4 * Math.sin(tempo * 9.1) * scrive];
    var wN = lerp2(penna, [47, piano + 9], go);
    wN = lerp2(wN, [14, 133], ch);
    R.armIK(P, 'N', wN, lerp(lerp(78, 92, go), 150, ch));
    R.armIK(P, 'F', [45, piano + 5], 84);
    return P;
  }

  /* seduto a un tavolo con gli avambracci sul piano; ogni tanto beve. Il personaggio sta in piedi a x=0:
   * seduto, il bacino va a x=-24, quindi la panca va messa lì e il bordo del tavolo verso x=+10.
   * o: { fase, piano: altezza del tavolo, ogni: secondi fra un sorso e l'altro, dorme: la testa sulle braccia, testa: gradi } */
  function alTavolo(tempo, o) {
    o = o || {};
    var f = o.fase || 0, P = Poses.sit(1, 0, tempo + f * 10), rx = P.root[0], ry = P.root[1], piano = o.piano || 76;
    if (o.dorme) {
      P.a.chest = -40 + 0.8 * Math.sin(tempo * 0.9 + f); R.headLook(P, -32);
      R.armIK(P, 'F', [rx + 44, piano + 5], 160); R.armIK(P, 'N', [rx + 40, piano + 7], 165);
      return P;
    }
    var ogni = o.ogni || 9, ph = ((tempo + f * 7) % ogni) / ogni, bv = gesto(clamp((ph - 0.72) / 0.28, 0, 1), 0.3, 0.35);
    P.a.chest += 3 * bv;
    R.headLook(P, (o.testa || 0) + 10 * bv + 2 * Math.sin(tempo * 0.7 + f));
    R.armIK(P, 'F', [rx + 42, piano + 4], 82);
    R.armIK(P, 'N', lerp2([rx + 47, piano + 5], [rx + 22, ry + 64], bv), lerp(84, 160, bv));
    return P;
  }

  /* l'oste dietro il banco: asciuga un boccale; o.sporge: 0..1 si sporge sul banco per parlare a bassa voce.
   * Restituisce la posa con .mano, il punto dove sta il boccale (spazio del personaggio) */
  function asciuga(tempo, o) {
    o = o || {};
    var sp = ease(o.sporge || 0), P = fermo(tempo, { fase: 0.3, testa: -8 + 9 * sp }), rx = P.root[0], ry = P.root[1];
    P.root[0] += 4 * sp; P.a.chest -= 12 * sp; rx = P.root[0];
    var giro = 1 - sp, c = [Math.cos(tempo * 4.4) * 3 * giro, Math.sin(tempo * 4.4) * 2 * giro], base = [rx + 22 + 6 * sp, ry + 16 - 6 * sp];
    R.armIK(P, 'F', [base[0] + 1, base[1] + 1], 88);
    R.armIK(P, 'N', [base[0] + 4 + c[0], base[1] + 3 + c[1]], 80);
    P.mano = [base[0] + 1, base[1] - 4];
    return P;
  }

  /* prega: le mani giunte davanti al petto, la testa china. o: { seduto: sulla panca (bacino a x=-24), fase } */
  function prega(tempo, o) {
    o = o || {};
    var P = o.seduto ? Poses.sit(1, 0, tempo + (o.fase || 0) * 10) : fermo(tempo, { fase: o.fase || 0 }), rx = P.root[0], ry = P.root[1];
    P.a.chest -= o.seduto ? 6 : 3;
    R.headLook(P, -20 + 1.5 * Math.sin(tempo * 0.8 + (o.fase || 0) * 5));
    var mani = o.seduto ? [rx + 20, ry + 40] : [rx + 15, ry + 44];
    R.armIK(P, 'F', [mani[0] + 1, mani[1]], 105); R.armIK(P, 'N', [mani[0] + 2, mani[1] - 1], 100);
    return P;
  }

  /* seduto su una sedia a fumare la pipa: ogni tanto la porta alla bocca. Restituisce la posa con .pipa (spazio del personaggio) */
  function pipa(tempo, o) {
    o = o || {};
    var P = Poses.sit(1, 0, tempo + (o.fase || 0) * 10), rx = P.root[0], ry = P.root[1], ogni = 7;
    var ph = (tempo % ogni) / ogni, su = gesto(clamp((ph - 0.6) / 0.4, 0, 1), 0.25, 0.3);
    P.a.chest += 4; R.headLook(P, 4 + 6 * su);
    var mano = lerp2([rx + 26, ry + 22], [rx + 26, ry + 66], su);
    R.armIK(P, 'N', mano, lerp(40, 150, su));
    R.armIK(P, 'F', [rx + 22, ry + 10], 30);
    P.pipa = [mano[0] + 3, mano[1] + 2]; P.fumata = su;
    return P;
  }

  /* seduto per terra su un basso giaciglio con le ginocchia su e i polsi legati dietro, a un anello sulla trave. o.anello: [x, y] nello spazio del personaggio */
  function incatenato(tempo, o) {
    o = o || {};
    var b = Math.sin(tempo * 1.3), P = R.newPose(), an = o.anello || [-30, 56];
    P.root = [0, 14 + 0.3 * b];
    P.a.pelvis = -10; P.a.chest = 8 + 0.6 * b;
    R.headLook(P, o.alza ? 4 : -22 + 2 * Math.sin(tempo * 0.5));
    R.legIK(P, 'N', [46, 8], 0, 0); R.legIK(P, 'F', [38, 9], 0, 0);
    R.armIK(P, 'N', [an[0] + 2, an[1]], 200); R.armIK(P, 'F', [an[0] + 4, an[1] - 2], 205);
    return P;
  }

  return { fermo: fermo, gesticola: gesticola, china: china, reazione: reazione, conLanterna: conLanterna, accendi: accendi, forza: forza, scrivano: scrivano, alTavolo: alTavolo, asciuga: asciuga, prega: prega, pipa: pipa, incatenato: incatenato, gesto: gesto };
})();
