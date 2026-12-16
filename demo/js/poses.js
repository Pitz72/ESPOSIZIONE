/* Pose di gioco costruite sopra il rig: sedersi, premere l'interruttore, prendere un oggetto da un tavolino.
 * Stesse convenzioni del rig: centimetri, x in avanti, y in alto, suolo a y=0, personaggio rivolto a +x.
 * Tutte le quote sono relative al punto in cui il personaggio è fermo (x=0). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./rig.js'));
  else root.Poses = factory(root.Rig);
})(typeof self !== 'undefined' ? self : this, function (R) {
  'use strict';
  var lerp = R.lerp, lerp2 = R.lerp2, ease = R.ease, DEG = Math.PI / 180, PI = Math.PI;

  /* quote della scena, relative al personaggio */
  var GEO = {
    seatRoot: [-24, 55],        // bacino da seduto: la seduta è a 46 cm
    keysN: [22, 81.5], keysF: [29, 81.5], // polsi sulla tastiera (piano della scrivania a 74 cm)
    switchReach: 40,            // distanza dal muro a cui fermarsi
    switchWrist: [21.5, 126.5], // polso quando il dito tocca l'interruttore
    deviceReach: 34,            // distanza dal dispositivo a cui fermarsi
    device: [34, 44.5]          // centro del dispositivo sul tavolino (piano a 42 cm)
  };

  /* dispositivo: una piccola unità portatile con antenna e led. Poligoni centrati sull'origine */
  var DEVICE = {
    grip: 13,
    parts: [
      { fill: '#C9CBC4', pts: [[-8, -2.5], [8, -2.5], [8, 2.5], [-8, 2.5]] },
      { fill: '#E6E1D5', pts: [[-8, 1.2], [8, 1.2], [8, 2.5], [-8, 2.5]] },
      { fill: '#8C9199', pts: [[-8, -2.5], [8, -2.5], [8, -1.5], [-8, -1.5]] },
      { fill: '#D2835A', pts: [[1.8, -1.5], [4.4, -1.5], [4.4, 1.2], [1.8, 1.2]] },
      { fill: '#2F3542', pts: [[5.4, 2.5], [6.6, 2.5], [6.6, 7.2], [5.4, 7.2]] },
      { fill: '#6CFFB0', pts: [[-5.8, 2.5], [-3.4, 2.5], [-3.4, 3.4], [-5.8, 3.4]] }
    ]
  };

  /* c: 0 in piedi, 1 seduto. u: 0 mani sulle cosce, 1 mani sulla tastiera. time: secondi, per respiro e battitura */
  function sit(c, u, time) {
    var P = R.newPose(), e = ease(c), arc = Math.sin(PI * R.clamp(c, 0, 1)), br = Math.sin(time * 1.8);
    P.root = [lerp(0, GEO.seatRoot[0], e), lerp(92.4, GEO.seatRoot[1], e) + 0.25 * br * e];
    P.a.pelvis = lerp(-1, -3, e) - 15 * arc;
    P.a.chest = lerp(-1.5, -4, e) - 9 * arc - 4 * u * e + 0.6 * br;
    R.headLook(P, lerp(0.5, -3, e) - 12 * arc - 5 * u * e);
    R.legIK(P, 'N', [lerp(5, 14, e), 8], 0, 0);
    R.legIK(P, 'F', [lerp(-6, 5, e), 8], 0, 0);

    var k = u * e;
    var tapN = Math.max(0, Math.sin(time * 17)) * k, tapF = Math.max(0, Math.sin(time * 13 + 1.7)) * k;
    var drift = Math.sin(time * 2.3) * 1.6 * k;
    var restN = lerp2(R.armWrist(P, 'N', -4, 13), [P.root[0] + 25, P.root[1] + 10], e);
    var restF = lerp2(R.armWrist(P, 'F', 4, 11), [P.root[0] + 21, P.root[1] + 10], e);
    var wN = lerp2(restN, [GEO.keysN[0] + drift, GEO.keysN[1] + 1.3 * tapN], k);
    var wF = lerp2(restF, [GEO.keysF[0] - drift, GEO.keysF[1] + 1.3 * tapF], k);
    R.armIK(P, 'N', wN, lerp(lerp(17, 62, e), 80 - 5 * tapN, k));
    R.armIK(P, 'F', wF, lerp(lerp(23, 62, e), 80 - 5 * tapF, k));
    return P;
  }

  /* t: 0..1. Allunga il braccio, preme a t≈0.47, ritira */
  function press(t, wrist, hand) {
    var P = R.newPose();
    var r = t < 0.5 ? ease(t / 0.4) : 1 - ease((t - 0.6) / 0.4);
    var push = Math.max(0, 1 - Math.abs(t - 0.47) / 0.07);
    P.root = [1.5 * r, 92.4];
    P.a.pelvis = -1 - r; P.a.chest = -1.5 - 4 * r;
    R.headLook(P, lerp(0.5, 5, r));
    R.legIK(P, 'N', [5, 8], 0, 0); R.legIK(P, 'F', [-6, 8], 0, 0);
    R.arm(P, 'F', 4 - 3 * r, 11, 8);
    var rest = R.armWrist(P, 'N', -4, 13);
    var w = lerp2(rest, wrist || GEO.switchWrist, r);
    R.armIK(P, 'N', [w[0] + 1.6 * push, w[1]], lerp(17, hand || 92, r));
    return P;
  }

  /* t: 0..1. Si piega sul tavolino, afferra, guarda l'oggetto, lo mette via. Restituisce posa e oggetto in mano */
  function pick(t) {
    var P = R.newPose();
    var c = t < 0.44 ? ease((t - 0.05) / 0.28) : 1 - ease((t - 0.48) / 0.26);
    P.root = [lerp(0, -2, c), lerp(92.4, 67, c)];
    P.a.pelvis = lerp(-1, -18, c); P.a.chest = lerp(-1.5, -34, c);
    R.legIK(P, 'N', [5, 8], 0, 0);
    var fa = -26 * c, TOE = R.JOINTS.toe, ANK = R.JOINTS.foot;
    var piv = [-6 + TOE[0], TOE[1]], an = R.rot([ANK[0] - TOE[0], ANK[1] - TOE[1]], fa * DEG);
    R.legIK(P, 'F', [piv[0] + an[0], piv[1] + an[1]], fa, 0);

    // braccio lontano: da rilassato a mano appoggiata sul ginocchio
    var thF = (P.a.thighF + P.a.pelvis) * DEG, kd = R.dirDown(thF);
    var kneeF = [P.root[0] + R.L1 * kd[0], P.root[1] + R.L1 * kd[1]];
    R.armIK(P, 'F', lerp2(R.armWrist(P, 'F', 4, 11), [kneeF[0] + 5, kneeF[1] + 9.5], c), lerp(23, 62, c));

    P.o.upperArmN = [2.5 * c, 0];
    var rest = R.armWrist(P, 'N', -4, 13), restHand = 17;
    var grabHand = 55, gd = R.dirDown(grabHand * DEG);
    var grab = [GEO.device[0] - gd[0] * DEVICE.grip, GEO.device[1] + 0.8 - gd[1] * DEVICE.grip];
    var show = [P.root[0] + 16, P.root[1] + 22], showHand = 98;
    var w, hw, look, held = false, alpha = 1;
    if (t < 0.44) {
      var r = ease((t - 0.08) / 0.28);
      w = lerp2(rest, grab, r); hw = lerp(restHand, grabHand, r); look = lerp(0.5, -30, ease((t - 0.02) / 0.3));
      held = t >= 0.40;
    } else if (t < 0.84) {
      var u = ease((t - 0.46) / 0.26);
      w = lerp2(grab, show, u); hw = lerp(grabHand, showHand, u); look = lerp(-30, -17, u); held = true;
    } else {
      var v = ease((t - 0.84) / 0.14);
      w = lerp2(show, rest, v); hw = lerp(showHand, restHand, v); look = lerp(-17, 0.5, v); held = true;
      alpha = 1 - ease((t - 0.88) / 0.07);
    }
    R.armIK(P, 'N', w, hw);
    R.headLook(P, look);
    var item = null;
    if (held) { var hd = R.dirDown(hw * DEG); item = { x: w[0] + hd[0] * DEVICE.grip, y: w[1] + hd[1] * DEVICE.grip - 0.8, a: hw - grabHand, alpha: alpha }; }
    return { pose: P, item: item, grabWrist: grab };
  }

  /* fusione fra due pose, per i passaggi da un'animazione all'altra */
  function mix(A, B, k) {
    var P = R.newPose(), n, i;
    P.root = lerp2(A.root, B.root, k);
    for (i = 0; i < R.BONES.length; i++) { n = R.BONES[i][0]; P.a[n] = lerp(A.a[n] || 0, B.a[n] || 0, k); }
    var keys = {}; for (n in A.o) keys[n] = 1; for (n in B.o) keys[n] = 1;
    for (n in keys) P.o[n] = lerp2(A.o[n] || [0, 0], B.o[n] || [0, 0], k);
    return P;
  }

  /* Al volante. Origine propria: l'anca è a x=0 e il pavimento dell'auto, sotto i talloni, è y=0.
   * Schienale reclinato, gambe distese verso i pedali, mano destra (quella vicina) in cima al volante.
   * o: { look: beccheggio della testa in gradi, shift: 0..1 mano destra sulla leva del cambio,
   *      lean: 0..1 busto in avanti, steer: -1..1 piccole correzioni } */
  var CAR = {
    hip: [0, 40],
    wheel: [32, 73], wheelUp: [0.375, 0.927], wheelR: 19,   // centro del volante, direzione del suo piano visto di lato, raggio
    lever: [23, 52]                                          // pomello del cambio
  };
  function drive(time, o) {
    o = o || {};
    var look = o.look || 0, shift = o.shift || 0, lean = o.lean || 0, steer = o.steer || 0;
    var P = R.newPose(), br = Math.sin(time * 1.7), vib = Math.sin(time * 33) * 0.1;
    P.root = [CAR.hip[0] + 1.5 * lean, CAR.hip[1] + 0.2 * br + vib];
    P.a.pelvis = 12 - 5 * lean - 2 * shift;
    P.a.chest = 7 - 6 * lean - 5 * shift + 0.5 * br;
    R.headLook(P, 2 + look - 2 * lean);
    R.legIK(P, 'N', [72, 12], 22, 22);
    R.legIK(P, 'F', [65, 11], 14, 14);
    var C = CAR.wheel, U = CAR.wheelUp;
    function onWheel(s, hand) { // polso per una mano che impugna il volante a distanza s dal centro
      var d = R.dirDown(hand * DEG);
      return [C[0] + s * U[0] - 6 * d[0], C[1] + s * U[1] - 6 * d[1]];
    }
    var sh = ease(shift);
    var wN = lerp2(onWheel(16 + 1.6 * steer, 55), [CAR.lever[0] - 3, CAR.lever[1] + 8], sh);
    wN[1] += 5 * Math.sin(PI * sh);
    R.armIK(P, 'N', wN, lerp(55, 20, sh));
    R.armIK(P, 'F', onWheel(5 - 1.6 * steer, 78), 78);
    return P;
  }

  return { GEO: GEO, DEVICE: DEVICE, CAR: CAR, sit: sit, press: press, pick: pick, drive: drive, mix: mix };
});
