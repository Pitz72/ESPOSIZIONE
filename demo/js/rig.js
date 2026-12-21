/* Rig poligonale 2D — uomo, vista laterale.
 * Unità: centimetri. Spazio di authoring: x in avanti (il personaggio guarda a +x), y verso l'alto, suolo a y=0.
 * Angoli in gradi, antiorari. Per gli arti che pendono, angolo positivo = l'estremità va in avanti. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rig = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PI = Math.PI, DEG = PI / 180;

  /* ---------------- scheletro ---------------- */
  var JOINTS = {
    pelvis: [0, 93], chest: [0, 108], neck: [-2.5, 150], head: [-1, 159],
    upperArm: [-1.5, 145.5], forearm: [-1.5, 115], hand: [-1.5, 89.5],
    thigh: [0, 93], shin: [0, 50.5], foot: [0, 8], toe: [12.5, 1.5]
  };
  var L1 = 42.5, L2 = 42.5, A1 = 30.5, A2 = 25.5, HEAD_UNIT = 24, HEIGHT = 180;

  // [nome, genitore, chiave giunto, chiave giunto del genitore]
  var BONES = [
    ['pelvis', null, 'pelvis', null],
    ['chest', 'pelvis', 'chest', 'pelvis'],
    ['neck', 'chest', 'neck', 'chest'],
    ['head', 'neck', 'head', 'neck']
  ];
  ['F', 'N'].forEach(function (s) {
    BONES.push(['upperArm' + s, 'chest', 'upperArm', 'chest']);
    BONES.push(['forearm' + s, 'upperArm' + s, 'forearm', 'upperArm']);
    BONES.push(['hand' + s, 'forearm' + s, 'hand', 'forearm']);
    BONES.push(['thigh' + s, 'pelvis', 'thigh', 'pelvis']);
    BONES.push(['shin' + s, 'thigh' + s, 'shin', 'thigh']);
    BONES.push(['foot' + s, 'shin' + s, 'foot', 'shin']);
    BONES.push(['toe' + s, 'foot' + s, 'toe', 'foot']);
  });

  function rot(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerp2(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function dirDown(a) { return [Math.sin(a), -Math.cos(a)]; } // direzione di un arto che a 0° pende verso il basso

  function newPose() { return { root: [0, 93], a: {}, o: {} }; }

  /* cinematica diretta: per ogni osso posizione del giunto e angolo assoluto */
  function solve(pose) {
    var W = {};
    for (var i = 0; i < BONES.length; i++) {
      var b = BONES[i], name = b[0], local = (pose.a[name] || 0) * DEG;
      if (!b[1]) { W[name] = { x: pose.root[0], y: pose.root[1], a: local }; continue; }
      var P = W[b[1]], j = JOINTS[b[2]], pj = JOINTS[b[3]];
      var off = [j[0] - pj[0], j[1] - pj[1]], extra = pose.o[name];
      if (extra) off = [off[0] + extra[0], off[1] + extra[1]];
      var o = rot(off, P.a);
      W[name] = { x: P.x + o[0], y: P.y + o[1], a: P.a + local };
    }
    return W;
  }

  /* cinematica inversa a due ossa. bend=+1 ginocchio avanti, -1 gomito indietro */
  function twoBone(origin, target, la, lb, bend) {
    var dx = target[0] - origin[0], dy = target[1] - origin[1];
    var d = Math.sqrt(dx * dx + dy * dy), max = la + lb - 0.02, stretched = d > max;
    var dd = clamp(d, Math.abs(la - lb) + 0.02, max);
    var base = Math.atan2(dx, -dy);
    var alpha = Math.acos(clamp((la * la + dd * dd - lb * lb) / (2 * la * dd), -1, 1));
    var a1 = base + bend * alpha;
    var k = [origin[0] + la * Math.sin(a1), origin[1] - la * Math.cos(a1)];
    var tx = origin[0] + dx * dd / d, ty = origin[1] + dy * dd / d;
    var a2 = Math.atan2(tx - k[0], -(ty - k[1]));
    return { a1: a1, a2: a2, stretched: stretched, over: d - max };
  }

  var diag = { stretch: 0 };

  function legIK(P, side, ankle, footW, toeW) {
    var pel = (P.a.pelvis || 0) * DEG;
    var r = twoBone(P.root, ankle, L1, L2, 1);
    if (r.stretched) diag.stretch = Math.max(diag.stretch, r.over);
    P.a['thigh' + side] = (r.a1 - pel) / DEG;
    P.a['shin' + side] = (r.a2 - r.a1) / DEG;
    P.a['foot' + side] = footW - r.a2 / DEG;
    P.a['toe' + side] = toeW - footW;
  }
  function chestWorld(P) { return ((P.a.pelvis || 0) + (P.a.chest || 0)) * DEG; }
  function shoulderPos(P, side) {
    var pel = (P.a.pelvis || 0) * DEG, cw = chestWorld(P);
    var c = rot([JOINTS.chest[0] - JOINTS.pelvis[0], JOINTS.chest[1] - JOINTS.pelvis[1]], pel);
    var off = [JOINTS.upperArm[0] - JOINTS.chest[0], JOINTS.upperArm[1] - JOINTS.chest[1]];
    var ex = P.o['upperArm' + side]; if (ex) off = [off[0] + ex[0], off[1] + ex[1]];
    var s = rot(off, cw);
    return [P.root[0] + c[0] + s[0], P.root[1] + c[1] + s[1]];
  }
  /* braccio in cinematica diretta: angolo assoluto dell'omero, flessione del gomito, flessione del polso */
  function arm(P, side, upperW, elbow, wrist) {
    P.a['upperArm' + side] = upperW - chestWorld(P) / DEG;
    P.a['forearm' + side] = elbow;
    P.a['hand' + side] = wrist || 0;
  }
  function armWrist(P, side, upperW, elbow) {
    var s = shoulderPos(P, side), u = upperW * DEG, f = (upperW + elbow) * DEG;
    var d1 = dirDown(u), d2 = dirDown(f);
    return [s[0] + A1 * d1[0] + A2 * d2[0], s[1] + A1 * d1[1] + A2 * d2[1]];
  }
  /* braccio in cinematica inversa: il polso raggiunge un punto, la mano ha un angolo assoluto */
  function armIK(P, side, wrist, handW) {
    var s = shoulderPos(P, side), r = twoBone(s, wrist, A1, A2, -1);
    P.a['upperArm' + side] = (r.a1 - chestWorld(P)) / DEG;
    P.a['forearm' + side] = (r.a2 - r.a1) / DEG;
    P.a['hand' + side] = handW - r.a2 / DEG;
  }
  function headLook(P, headW) { // distribuisce la rotazione fra collo e testa
    var d = headW - chestWorld(P) / DEG;
    P.a.neck = d * 0.45; P.a.head = d * 0.55;
  }

  /* spline di Hermite su nodi [s, v] con pendenze agli estremi date */
  function spline(knots, m0, m1) {
    var n = knots.length, m = [];
    for (var i = 0; i < n; i++) {
      if (i === 0) m.push(m0);
      else if (i === n - 1) m.push(m1);
      else m.push((knots[i + 1][1] - knots[i - 1][1]) / (knots[i + 1][0] - knots[i - 1][0]));
    }
    return function (s) {
      var i = 0; while (i < n - 2 && s > knots[i + 1][0]) i++;
      var a = knots[i], b = knots[i + 1], h = b[0] - a[0], u = clamp((s - a[0]) / h, 0, 1);
      var u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * m[i + 1];
    };
  }

  /* ---------------- andature ---------------- */
  var HEEL = [-6.5, 0], ANK = JOINTS.foot, TOEJ = JOINTS.toe;

  /* Costruisce la traiettoria di un piede nel sistema del corpo. In appoggio il punto di contatto
   * arretra a velocità costante (L per ciclo): se il corpo avanza di L per ciclo, il piede non slitta. */
  function makeGait(G) {
    function stance(p) {
      var xh = G.xh0 - G.L * p, ang, piv, an;
      if (p < G.a) {
        var s = p / G.a; ang = G.strike * (1 - s) * (1 - s);
        piv = [xh, 0]; an = rot([ANK[0] - HEEL[0], ANK[1] - HEEL[1]], ang * DEG);
        return { x: piv[0] + an[0], y: piv[1] + an[1], ang: ang, toe: 0 };
      }
      if (p < G.b) return { x: xh - HEEL[0], y: ANK[1], ang: 0, toe: 0 };
      var s2 = (p - G.b) / (G.c - G.b); ang = G.off * s2 * s2;
      piv = [xh - HEEL[0] + TOEJ[0], TOEJ[1]];
      an = rot([ANK[0] - TOEJ[0], ANK[1] - TOEJ[1]], ang * DEG);
      return { x: piv[0] + an[0], y: piv[1] + an[1], ang: ang, toe: -ang };
    }
    var e = 1e-4, w = 1 - G.c;
    var s0 = stance(G.c), s0b = stance(G.c - e), s1 = stance(0), s1b = stance(e);
    function slope0(k) { return (s0[k] - s0b[k]) / e * w; }
    function slope1(k) { return (s1b[k] - s1[k]) / e * w; }
    function chan(k) {
      var kn = [[0, s0[k]]].concat(G.swing[k] || []).concat([[1, s1[k]]]);
      return spline(kn, slope0(k), slope1(k));
    }
    var cx = chan('x'), cy = chan('y'), ca = chan('ang'), ct = chan('toe');
    return function (p) {
      p = ((p % 1) + 1) % 1;
      if (p <= G.c) { var st = stance(p); st.contact = true; return st; }
      var s = (p - G.c) / w;
      return { x: cx(s), y: cy(s), ang: ca(s), toe: ct(s), contact: false };
    };
  }
  function reachY(P, f) { var R = (L1 + L2) * 0.996, dx = f.x - P.root[0]; return f.y + Math.sqrt(Math.max(0, R * R - dx * dx)); }

  var WALK = {
    L: 124, xh0: 26.2, a: 0.10, b: 0.36, c: 0.62, strike: 18, off: -58,
    swing: { y: [[0.22, 22], [0.5, 18], [0.78, 12.5]], ang: [[0.22, -60], [0.5, -26], [0.78, 4]], toe: [[0.25, 16], [0.5, 0], [0.78, 0]] }
  };
  var RUN = {
    L: 210, xh0: 14, a: 0.04, b: 0.12, c: 0.32, strike: 6, off: -62,
    swing: { y: [[0.16, 33], [0.36, 43], [0.58, 36], [0.8, 21]], ang: [[0.16, -88], [0.36, -78], [0.58, -38], [0.8, -8]], toe: [[0.16, 10], [0.36, 0], [0.58, 0], [0.8, 0]] }
  };
  var walkFoot = makeGait(WALK), runFoot = makeGait(RUN);

  function idlePose(t) {
    var P = newPose(), b = Math.sin(2 * PI * t), b2 = Math.sin(2 * PI * t - 1.1);
    P.root = [0.5 * b2, 92.4 + 0.3 * b];
    P.a.pelvis = -1; P.a.chest = -1.5 + 0.7 * b;
    headLook(P, 0.5 - 0.3 * b);
    arm(P, 'N', -4 - 0.6 * b, 13 + 1.2 * b, 8);
    arm(P, 'F', 4 - 0.6 * b, 11 + 1.2 * b, 8);
    legIK(P, 'N', [5, 8], 0, 0); legIK(P, 'F', [-6, 8], 0, 0);
    return P;
  }

  function walkPose(t) {
    var P = newPose(), fN = walkFoot(t), fF = walkFoot(t + 0.5);
    P.root = [0, 0];
    P.root[1] = Math.min(90.2 + 1.8 * Math.cos(4 * PI * (t - 0.27)), reachY(P, fN), reachY(P, fF));
    var sw = -Math.cos(2 * PI * (t + 0.03));
    P.a.pelvis = -2; P.a.chest = -3.5 + 0.8 * Math.sin(4 * PI * (t - 0.05));
    headLook(P, -0.5);
    P.o.upperArmN = [1.5 * sw, 0]; P.o.upperArmF = [-1.5 * sw, 0];
    arm(P, 'N', 1 + 17 * sw, 13 + 8 * sw, 6);
    arm(P, 'F', 1 - 17 * sw, 13 - 8 * sw, 6);
    legIK(P, 'N', [fN.x, fN.y], fN.ang, fN.ang + fN.toe);
    legIK(P, 'F', [fF.x, fF.y], fF.ang, fF.ang + fF.toe);
    return P;
  }

  function runPose(t) {
    var P = newPose(), fN = runFoot(t), fF = runFoot(t + 0.5);
    P.root = [0, 0];
    P.root[1] = Math.min(89.5 - 3.6 * Math.cos(4 * PI * (t - 0.13)), reachY(P, fN), reachY(P, fF));
    var sw = -Math.cos(2 * PI * (t + 0.02));
    P.a.pelvis = -6; P.a.chest = -9 + 1.5 * Math.sin(4 * PI * (t - 0.05));
    headLook(P, -3);
    P.o.upperArmN = [2.2 * sw, 0]; P.o.upperArmF = [-2.2 * sw, 0];
    arm(P, 'N', -4 + 36 * sw, 86 + 10 * sw, 4);
    arm(P, 'F', -4 - 36 * sw, 86 - 10 * sw, 4);
    legIK(P, 'N', [fN.x, fN.y], fN.ang, fN.ang + fN.toe);
    legIK(P, 'F', [fF.x, fF.y], fF.ang, fF.ang + fF.toe);
    return P;
  }

  /* oggetto da raccogliere: una torcia. Poligoni centrati sull'origine, asse lungo x */
  var ITEM = {
    ground: [36, 2.8], grip: 13,
    parts: [
      { fill: '#D7A038', pts: [[-7.5, -2.8], [5, -2.8], [5, 2.8], [-7.5, 2.8]] },
      { fill: '#EBC267', pts: [[-7.5, 1], [5, 1], [5, 2.8], [-7.5, 2.8]] },
      { fill: '#343946', pts: [[5, -3.3], [8.4, -3.6], [8.4, 3.6], [5, 3.3]] },
      { fill: '#F2EBD2', pts: [[8.4, -3], [9.2, -3], [9.2, 3], [8.4, 3]] }
    ]
  };
  function pickupFrame(t) {
    var P = newPose();
    var c = t < 0.46 ? ease((t - 0.08) / 0.30) : 1 - ease((t - 0.46) / 0.28); // quanto è accovacciato
    P.root = [lerp(0, -18, c), lerp(92.4, 39, c)];
    P.a.pelvis = lerp(-1, -30, c); P.a.chest = lerp(-1.5, -40, c);
    legIK(P, 'N', [5, 8], 0, 0);
    var fa = -38 * c, piv = [-6 + TOEJ[0], TOEJ[1]], an = rot([ANK[0] - TOEJ[0], ANK[1] - TOEJ[1]], fa * DEG);
    legIK(P, 'F', [piv[0] + an[0], piv[1] + an[1]], fa, 0);

    // braccio lontano: da rilassato a mano appoggiata sul ginocchio
    var thF = (P.a.thighF + P.a.pelvis) * DEG, kd = dirDown(thF);
    var kneeF = [P.root[0] + L1 * kd[0], P.root[1] + L1 * kd[1]];
    armIK(P, 'F', lerp2(armWrist(P, 'F', 4, 11), [kneeF[0] + 5, kneeF[1] + 9.5], c), lerp(23, 62, c));

    P.o.upperArmN = [2.5 * c, 0];
    var rest = armWrist(P, 'N', -4, 13), restHand = 17;
    var grabHand = 55, gdir = dirDown(grabHand * DEG);
    var grab = [ITEM.ground[0] - gdir[0] * ITEM.grip, ITEM.ground[1] + 0.8 - gdir[1] * ITEM.grip];
    var show = [P.root[0] + 16, P.root[1] + 22], showHand = 98;
    var w, hw, look, held = false, alpha = 1;
    if (t < 0.46) {
      var r = ease((t - 0.10) / 0.28);
      w = lerp2(rest, grab, r); hw = lerp(restHand, grabHand, r); look = lerp(0.5, -34, ease((t - 0.03) / 0.3));
      held = t >= 0.41;
    } else if (t < 0.86) {
      var u = ease((t - 0.46) / 0.28);
      w = lerp2(grab, show, u); hw = lerp(grabHand, showHand, u); look = lerp(-34, -17, u); held = true;
    } else {
      var v = ease((t - 0.86) / 0.12);
      w = lerp2(show, rest, v); hw = lerp(showHand, restHand, v); look = lerp(-17, 0.5, v); held = true;
      alpha = 1 - ease((t - 0.90) / 0.06);
    }
    armIK(P, 'N', w, hw);
    headLook(P, look);
    var item;
    if (held) { var hd = dirDown(hw * DEG); item = { x: w[0] + hd[0] * ITEM.grip, y: w[1] + hd[1] * ITEM.grip - 0.8, a: hw - grabHand, alpha: alpha, held: true }; }
    else item = { x: ITEM.ground[0], y: ITEM.ground[1], a: 0, alpha: ease(t / 0.05), held: false };
    return { pose: P, item: item };
  }

  var CLIPS = {
    idle: { label: 'Fermo', duration: 3.4, speed: 0, pose: idlePose },
    walk: { label: 'Cammina', duration: 1.06, speed: WALK.L, pose: walkPose },
    run: { label: 'Corri', duration: 0.66, speed: RUN.L, pose: runPose },
    pickup: { label: 'Raccogli', duration: 3.0, speed: 0, pose: function (t) { return pickupFrame(t).pose; }, frame: pickupFrame }
  };

  /* ---------------- geometria ---------------- */
  function arc(cx, cy, r, a0, a1, n) {
    var out = [];
    for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n) * DEG; out.push([+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)]); }
    return out;
  }
  function P_() { var out = []; for (var i = 0; i < arguments.length; i++) { var v = arguments[i]; if (typeof v[0] === 'number') out.push(v); else out = out.concat(v); } return out; }
  var H = JOINTS.thigh, K = JOINTS.shin, S = JOINTS.upperArm, E = JOINTS.forearm, Wr = JOINTS.hand, C = JOINTS.chest;

  /* corpo: sempre disegnato, gli abiti si sovrappongono */
  var BODY = [
    { bone: 'upperArm', g: 'skin', fill: 'skin', pts: P_(arc(S[0], S[1], 6.2, 180, 0, 4), [4.8, 136], [3.8, 124], arc(E[0], E[1], 4.5, 0, -180, 3), [-6.4, 122], [-7.6, 134]) },
    { bone: 'forearm', g: 'skin', fill: 'skin', pts: P_(arc(E[0], E[1], 4.5, 180, 0, 3), [3.3, 108], [2.3, 98], arc(Wr[0], Wr[1], 2.95, 0, -180, 3), [-4.9, 98], [-5.9, 108]) },
    { bone: 'forearm', g: 'skin', fill: 'skinDark', pts: [[-6, 115], [-5.9, 108], [-4.9, 98], [-4.45, 89.5], [-2.6, 90], [-3, 100], [-3.4, 112]] },
    { bone: 'hand', g: 'skin', fill: 'skin', pts: P_(arc(Wr[0], Wr[1], 2.95, 180, 0, 3), [2.4, 86.5], [4.3, 83.2], [4.5, 80], [3.4, 78.6], [2.2, 80.6], [2.4, 77], [1.8, 73.6], [0.2, 71.4], [-2.2, 71.8], [-4, 74.8], [-5, 80], [-5, 86]) },
    { bone: 'hand', g: 'skin', fill: 'skinDark', pts: [[2.2, 80.6], [2.4, 77], [1.8, 73.6], [0.2, 71.4], [-2.2, 71.8], [-4, 74.8], [-4.7, 79.4], [-1, 80.8]] },

    { bone: 'thigh', g: 'skin', fill: 'skin', pts: P_(arc(H[0], H[1], 8.6, 180, 0, 4), [8.4, 82], [7.2, 66], arc(K[0], K[1], 5.6, 0, -180, 3), [-6, 58], [-8, 72], [-9, 84]) },
    { bone: 'shin', g: 'skin', fill: 'skin', pts: P_(arc(K[0], K[1], 5.6, 180, 0, 3), [5.2, 42], [4.2, 24], [3.4, 10], [3.2, 5], [-3.2, 5], [-3.6, 12], [-5.6, 24], [-7.4, 36], [-7, 44]) },
    { bone: 'shin', g: 'skin', fill: 'skinDark', pts: [[-7, 44], [-7.4, 36], [-5.6, 24], [-3.6, 12], [-3.2, 5], [-1, 5], [-1.6, 20], [-3.4, 36], [-3.6, 46]] },

    { bone: 'pelvis', g: 'skin', fill: 'skin', pts: [[-8.8, 108], [-10.4, 99], [-10.8, 92.5], [-9.6, 87.4], [-4, 85.4], [3, 85.4], [8.4, 88], [9.4, 96], [9, 108]] },
    { bone: 'chest', g: 'skin', fill: 'skin', pts: P_(arc(C[0], C[1], 8.9, 180, 360, 4), [10, 116], [11.2, 126], [11.6, 133], [10.2, 140.5], [6.4, 146.6], [3.6, 149.4], [-7.4, 150.6], [-10.6, 143.5], [-11.4, 134], [-10.2, 122], [-9, 113]) },
    { bone: 'neck', g: 'skin', fill: 'skinDark', pts: [[-8.8, 146], [-8.2, 155], [-7.6, 163.5], [1.8, 163.5], [2.8, 157], [3.6, 151.5], [4.2, 146]] },

    { bone: 'head', g: 'skin', fill: 'skin', pts: [[6.4, 176.6], [8.6, 172.2], [9.5, 169.7], [8.7, 168.3], [12.3, 163.5], [9.7, 162.3], [10.2, 161], [9.3, 160.2], [9.9, 159.1], [8.9, 157.9], [9.5, 156.2], [7.2, 154.4], [2, 156], [-2.4, 158.6], [-8.2, 161.4], [-10.6, 169.8], [-7.2, 177.4], [-1, 180]] },
    { bone: 'head', g: 'skin', fill: 'skinLight', pts: [[6.4, 176.6], [8.6, 172.2], [9.5, 169.7], [5, 169.7], [2.9, 172.4], [5.6, 174.4]] },
    { bone: 'head', g: 'skin', fill: 'skinDark', pts: [[-3.2, 169.4], [-0.6, 169.8], [0.3, 167.6], [-0.5, 164.8], [-2, 163.6], [-3.5, 166]] },
    { bone: 'head', g: 'skin', fill: 'skinDark', pts: [[5.2, 169.7], [9.5, 169.7], [8.7, 168.3], [9, 167.3], [5.9, 167.2]] },
    { bone: 'head', g: 'skin', fill: 'eye', pts: [[6.5, 169], [8.6, 169.1], [8.3, 168], [6.8, 167.9]] },
    { bone: 'head', g: 'skin', fill: 'hairDark', t: 'sopracciglio', pts: [[4.6, 170.6], [8.9, 170.9], [9.7, 169.9], [5, 169.7]] },
    { bone: 'head', g: 'skin', fill: 'skinDark', pts: [[9.7, 162.3], [12.3, 163.5], [10.3, 164.5]] },
    { bone: 'head', g: 'skin', fill: 'lip', pts: [[8.5, 160.6], [10.3, 160.6], [10.1, 159.1], [8.6, 159.3]] },
    { bone: 'head', g: 'skin', fill: 'hair', t: 'barba', pts: [[0.1, 168.6], [2.3, 168.6], [2.6, 164.8], [5.4, 162.9], [9.3, 162.9], [10.7, 161.4], [10.3, 160.5], [8.4, 160.5], [8.6, 159.3], [10.1, 159.1], [9.7, 158.2], [10.4, 156], [7.8, 153.6], [2.2, 155], [-2.8, 158], [-3, 161.4], [-0.9, 164.4]] },
    { bone: 'head', g: 'skin', fill: 'hairDark', t: 'barba', pts: [[7.8, 153.6], [2.2, 155], [-2.8, 158], [-2.4, 160.2], [2.6, 157.6], [7.8, 155.9], [10.4, 156]] },
    { bone: 'head', g: 'skin', fill: 'hair', t: 'capelli', pts: [[7.5, 176.2], [8.4, 178.8], [4.6, 181.4], [-2, 181.9], [-7.9, 179.3], [-11.5, 173.6], [-11.7, 168], [-9.7, 163], [-6.9, 161.8], [-5.2, 165.8], [-3.9, 170.4], [0.4, 170.9], [0.1, 168.2], [2.3, 168.2], [2.9, 172.4], [5.6, 174.4]] },
    { bone: 'head', g: 'skin', fill: 'hairDark', t: 'capelli', pts: [[-11.5, 173.6], [-11.7, 168], [-9.7, 163], [-6.9, 161.8], [-5.2, 165.8], [-7.4, 170.2], [-8.6, 175.4]] },
    { bone: 'head', g: 'skin', fill: 'hairLight', t: 'capelli', pts: [[8.4, 178.8], [4.6, 181.4], [-2, 181.9], [-3.2, 179.2], [3.4, 177.8], [7.5, 176.2]] }
  ];
  var BODY_PAL = {
    skin: '#C8956E', skinLight: '#D6A780', skinDark: '#A8744F',
    hair: '#5B3A22', hairLight: '#7A5131', hairDark: '#3A2515',
    eye: '#1D1411', lip: '#A66B58'
  };
  /* varianti del corpo: una tavolozza propria e le parti da non disegnare ('barba', 'capelli', 'sopracciglio').
   * Una variante può avere una testa propria: `testa` è un elenco di poligoni (osso 'head') che prende il posto
   * di quelli di base, `collo` fa lo stesso per l'osso 'neck'. Stesso formato di BODY; un colore che comincia
   * con '#' vale così com'è, senza passare dalla tavolozza.
   * Un abito sceglie la sua variante con outfit.body; altre si aggiungono da fuori in Rig.BODIES. */
  var BODIES = { base: { pal: BODY_PAL, senza: [] } };

  /* pezzi riusati da più capi */
  var teeChest = P_(arc(C[0], C[1], 9.3, 180, 360, 4), [10.4, 116], [11.6, 126], [12.2, 133], [11, 140.5], [7.4, 146.8], [3.2, 150.4], [-5.6, 152], [-8.8, 150], [-11.2, 143.5], [-12, 134], [-10.8, 122], [-9.4, 113]);
  var teeHem = P_(arc(C[0], C[1], 9.3, 0, 180, 4), [-10.9, 100], [-11.6, 93], [-11.2, 89.4], [10.4, 88.6], [10.6, 95], [10.2, 102]);
  var sleeveUp = P_(arc(S[0], S[1], 7.2, 180, 0, 4), [5.8, 136], [4.9, 124], arc(E[0], E[1], 5.6, 0, -180, 3), [-7.4, 122], [-8.6, 134]);
  var sleeveUpBack = [[-8.7, 145.5], [-8.6, 134], [-7.4, 122], [-7.1, 116], [-4.2, 120], [-4.8, 134], [-4.6, 146]];
  var sleeveFore = P_(arc(E[0], E[1], 5.6, 180, 0, 3), [4.3, 107], [3.2, 97], [2.6, 90], [-5.4, 90], [-5.9, 97], [-7, 107]);
  var sleeveForeBack = [[-7.1, 115], [-7, 107], [-5.9, 97], [-5.4, 92.6], [-3.4, 93], [-3.8, 104], [-4.4, 114]];
  var cuff = [[2.75, 92.6], [2.6, 89.6], [-5.4, 89.6], [-5.5, 92.6]];
  var trThigh = P_(arc(H[0], H[1], 9.4, 180, 0, 4), [9.2, 82], [8, 66], arc(K[0], K[1], 6.6, 0, -180, 3), [-6.9, 58], [-8.6, 72], [-9.6, 84]);
  var trThighBack = [[-9.4, 93], [-9.6, 84], [-8.6, 72], [-6.9, 58], [-6.6, 52], [-3.6, 60], [-4.6, 78], [-4.6, 92]];
  var trShin = P_(arc(K[0], K[1], 6.6, 180, 0, 3), [6.4, 40], [6, 22], [6.2, 6.5], [-5.8, 6.5], [-6.6, 20], [-7.8, 36], [-7.4, 45]);
  var trShinBack = [[-7.4, 45], [-7.8, 36], [-6.6, 20], [-5.8, 9.6], [-2.7, 9.6], [-3.2, 22], [-4, 38], [-4.4, 47]];
  var trCuff = [[-5.8, 6.5], [-6, 9.6], [6.15, 9.6], [6.2, 6.5]];
  var trPelvis = P_(arc(C[0], C[1], 9.3, 0, 180, 4), [-10.9, 99], [-11.3, 92.5], [-10, 87], [-5, 84.6], [2, 84.4], [7.4, 86.4], [9.8, 91], [10, 99]);
  var trPelvisBack = [[-9.6, 105], [-10.9, 99], [-11.3, 92.5], [-10, 87], [-6, 85.2], [-5, 93], [-5, 104]];

  var GARMENTS = {
    top: {
      shirt: {
        label: 'Camicia aperta', pal: { main: '#9B4F36', dark: '#7B3C28', light: '#B5664B', under: '#C9CBC4', underDark: '#A9ACA6' },
        parts: [
          { bone: 'chest', g: 'cloth', fill: 'under', pts: teeChest },
          { bone: 'pelvis', g: 'hem', fill: 'under', pts: teeHem },
          { bone: 'pelvis', g: 'hem', fill: 'underDark', pts: [[10.4, 88.6], [10.6, 95], [8.4, 95], [8.4, 88.7]] },
          { bone: 'chest', g: 'cloth', fill: 'main', pts: P_([-10, 108], [-10.2, 113], [-11.6, 122], [-12.8, 134], [-12, 144], [-9.4, 150.6], [-6, 152.8], [1, 152.4], [4.8, 149.6], [6.4, 140], [7.6, 128], [7.8, 116], [7.4, 108], [6.6, 101.2], [0, 98.4], [-6.8, 101]) },
          { bone: 'chest', g: 'cloth', fill: 'dark', pts: [[-10.6, 116], [-11.6, 122], [-12.8, 134], [-12, 144], [-9.4, 150.6], [-7, 147], [-8.2, 134], [-7.2, 122]] },
          { bone: 'chest', g: 'cloth', fill: 'light', pts: [[4.8, 149.6], [6.4, 140], [7.6, 128], [7.8, 116], [7.4, 108], [5.6, 108], [6, 116], [5.8, 128], [4.6, 140], [3.4, 146.6]] },
          { bone: 'chest', g: 'cloth', fill: 'light', pts: [[-6, 152.8], [1, 152.4], [4.8, 149.6], [3.4, 146.6], [-0.6, 150], [-5.4, 150.4]] },
          { bone: 'pelvis', g: 'hem', fill: 'main', pts: [[7.6, 108], [6.2, 114.8], [0, 118], [-7, 115], [-10, 108], [-11.8, 100], [-12.6, 92], [-12.4, 86], [8.4, 85.2], [8.2, 96]] },
          { bone: 'pelvis', g: 'hem', fill: 'dark', pts: [[-10.2, 106], [-11.8, 100], [-12.6, 92], [-12.4, 86], [-7.4, 85.8], [-6.4, 96]] },
          { bone: 'pelvis', g: 'hem', fill: 'light', pts: [[7.6, 108], [8.2, 96], [8.4, 85.2], [6.6, 85.3], [6.4, 96], [5.8, 108]] },
          { bone: 'upperArm', g: 'cloth', fill: 'main', pts: sleeveUp },
          { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: sleeveUpBack },
          { bone: 'forearm', g: 'cloth', fill: 'main', pts: sleeveFore },
          { bone: 'forearm', g: 'cloth', fill: 'dark', pts: sleeveForeBack },
          { bone: 'forearm', g: 'cloth', fill: 'light', pts: cuff }
        ]
      },
      tee: {
        label: 'T-shirt', pal: { main: '#C9CBC4', dark: '#A9ACA6', light: '#DBDCD6' },
        parts: [
          { bone: 'chest', g: 'cloth', fill: 'main', pts: teeChest },
          { bone: 'chest', g: 'cloth', fill: 'dark', pts: [[-9.9, 116], [-10.8, 122], [-12, 134], [-11.2, 143.5], [-8.8, 150], [-6.4, 146], [-7.4, 134], [-6.6, 122]] },
          { bone: 'chest', g: 'cloth', fill: 'light', pts: [[11.6, 126], [12.2, 133], [11, 140.5], [7.4, 146.8], [5.8, 141], [7.6, 131]] },
          { bone: 'pelvis', g: 'hem', fill: 'main', pts: teeHem },
          { bone: 'pelvis', g: 'hem', fill: 'dark', pts: [[-9.6, 106], [-10.9, 100], [-11.6, 93], [-11.2, 89.4], [-6.4, 89.2], [-5.6, 98]] },
          { bone: 'upperArm', g: 'cloth', fill: 'main', pts: P_(arc(S[0], S[1], 7, 180, 0, 4), [5.7, 135], [5.5, 130.2], [-8.3, 131.4], [-8.6, 136]) },
          { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: [[5.6, 132.4], [5.5, 130.2], [-8.3, 131.4], [-8.4, 133.6]] }
        ]
      },
      hoodie: {
        label: 'Felpa', pal: { main: '#58714F', dark: '#435840', light: '#6D8862', trim: '#DAD7C8' },
        parts: [
          { bone: 'chest', g: 'cloth', fill: 'main', pts: [[-10.2, 108], [-10.6, 114], [-12, 123], [-13.2, 134], [-12.6, 144], [-10.6, 150], [-6.5, 152.6], [2.6, 151], [7.4, 147], [11.4, 140.5], [12.8, 133], [12.4, 124], [11.2, 114], [10.4, 108], [7.2, 101], [0, 98], [-7.2, 101]] },
          { bone: 'chest', g: 'cloth', fill: 'dark', pts: [[-10.9, 116], [-12, 123], [-13.2, 134], [-12.6, 141], [-8.4, 140], [-8.4, 130], [-7.4, 120]] },
          { bone: 'chest', g: 'cloth', fill: 'light', pts: [[12.4, 124], [12.8, 133], [11.4, 140.5], [7.4, 147], [6, 141], [8, 131]] },
          { bone: 'chest', g: 'cloth', fill: 'dark', pts: [[-14.6, 141], [-15.4, 148], [-11.6, 147.4], [-6.4, 150.4], [-9.4, 144.6], [-11.8, 141.2]] },
          { bone: 'chest', g: 'cloth', fill: 'light', pts: [[-15.4, 148], [-12.6, 154.6], [-7.4, 157], [-3.4, 154], [-6.4, 150.4], [-11.6, 147.4]] },
          { bone: 'chest', g: 'cloth', fill: 'trim', pts: [[5.4, 147.8], [6.4, 147.2], [7.4, 137.4], [6.5, 137.2]] },
          { bone: 'pelvis', g: 'hem', fill: 'main', pts: [[10.4, 108], [7.2, 115.6], [0, 118.4], [-7.2, 115.6], [-10.2, 108], [-11.8, 100], [-12.2, 93], [-11.4, 86.4], [10.8, 85.8], [11.4, 96], [11, 102]] },
          { bone: 'pelvis', g: 'hem', fill: 'dark', pts: [[4, 105], [11, 102], [11.4, 96], [11.2, 91.6], [6.4, 91.6], [2.4, 97]] },
          { bone: 'pelvis', g: 'hem', fill: 'dark', pts: [[-11.9, 90.4], [-11.4, 86.4], [10.8, 85.8], [11.2, 89.6]] },
          { bone: 'upperArm', g: 'cloth', fill: 'main', pts: sleeveUp },
          { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: sleeveUpBack },
          { bone: 'forearm', g: 'cloth', fill: 'main', pts: sleeveFore },
          { bone: 'forearm', g: 'cloth', fill: 'dark', pts: sleeveForeBack },
          { bone: 'forearm', g: 'cloth', fill: 'dark', pts: cuff }
        ]
      }
    },
    bottom: {
      jeans: {
        label: 'Jeans', pal: { main: '#405479', dark: '#304162', light: '#5C729C' },
        parts: [
          { bone: 'pelvis', g: 'cloth', fill: 'main', pts: trPelvis }, { bone: 'pelvis', g: 'cloth', fill: 'dark', pts: trPelvisBack },
          { bone: 'shin', g: 'cloth', fill: 'main', pts: trShin }, { bone: 'shin', g: 'cloth', fill: 'dark', pts: trShinBack }, { bone: 'shin', g: 'cloth', fill: 'light', pts: trCuff },
          { bone: 'thigh', g: 'cloth', fill: 'main', pts: trThigh }, { bone: 'thigh', g: 'cloth', fill: 'dark', pts: trThighBack }
        ]
      },
      chino: {
        label: 'Chino', pal: { main: '#B39A6C', dark: '#927C53', light: '#C7B086' },
        parts: [
          { bone: 'pelvis', g: 'cloth', fill: 'main', pts: trPelvis }, { bone: 'pelvis', g: 'cloth', fill: 'dark', pts: trPelvisBack },
          { bone: 'shin', g: 'cloth', fill: 'main', pts: trShin }, { bone: 'shin', g: 'cloth', fill: 'dark', pts: trShinBack },
          { bone: 'thigh', g: 'cloth', fill: 'main', pts: trThigh }, { bone: 'thigh', g: 'cloth', fill: 'dark', pts: trThighBack }
        ]
      },
      shorts: {
        label: 'Bermuda', pal: { main: '#6F7459', dark: '#585D46', light: '#878C6F' },
        parts: [
          { bone: 'pelvis', g: 'cloth', fill: 'main', pts: trPelvis }, { bone: 'pelvis', g: 'cloth', fill: 'dark', pts: trPelvisBack },
          { bone: 'thigh', g: 'cloth', fill: 'main', pts: P_(arc(H[0], H[1], 9.6, 180, 0, 4), [9.6, 82], [9, 68], [8.6, 57.4], [-8, 56.4], [-8.8, 70], [-9.8, 84]) },
          { bone: 'thigh', g: 'cloth', fill: 'dark', pts: [[-9.6, 93], [-9.8, 84], [-8.8, 70], [-8.1, 59], [-4.4, 59.4], [-4.8, 78], [-4.6, 92]] },
          { bone: 'thigh', g: 'cloth', fill: 'dark', pts: [[8.7, 59.6], [8.6, 57.4], [-8, 56.4], [-8.1, 58.6]] }
        ]
      }
    },
    shoes: {
      sneakers: {
        label: 'Sneakers', pal: { main: '#D7D3C5', dark: '#8C9199', sole: '#F1EEE5' },
        parts: [
          { bone: 'toe', g: 'shoe', fill: 'main', pts: [[10.6, 1.6], [10.4, 6.9], [14.6, 6], [18.6, 4.4], [20.6, 2.6], [20.6, 1.6]] },
          { bone: 'toe', g: 'shoe', fill: 'sole', pts: [[10.6, 0], [10.6, 1.9], [20.9, 1.9], [20.5, 0.4], [19.8, 0]] },
          { bone: 'foot', g: 'shoe', fill: 'main', pts: [[-6.6, 1.6], [-7.2, 5], [-5.6, 11.2], [-1, 12.4], [4.4, 12], [7.6, 9.2], [12.5, 6.6], [13.6, 3.6], [13.2, 1.6]] },
          { bone: 'foot', g: 'shoe', fill: 'dark', pts: [[-1.4, 4], [3.4, 9.6], [5.8, 8.4], [2, 3.4]] },
          { bone: 'foot', g: 'shoe', fill: 'dark', pts: [[-6.6, 1.9], [-7.2, 5], [-6.2, 8.6], [-4.2, 8.2], [-4.6, 1.9]] },
          { bone: 'foot', g: 'shoe', fill: 'sole', pts: [[-6.8, 0], [-7, 1.9], [13.4, 1.9], [13, 0]] }
        ]
      },
      boots: {
        label: 'Stivaletti', pal: { main: '#6C4A2E', dark: '#52371F', sole: '#2A211A' },
        parts: [
          { bone: 'toe', g: 'shoe', fill: 'main', pts: [[10.6, 2.2], [10.4, 7.6], [14.8, 6.8], [19, 5], [20.9, 3.2], [20.9, 2.2]] },
          { bone: 'toe', g: 'shoe', fill: 'sole', pts: [[10.6, 0], [10.6, 2.5], [21.1, 2.5], [20.8, 0.5], [20, 0]] },
          { bone: 'foot', g: 'shoe', fill: 'main', pts: [[-6.8, 2.2], [-7.4, 6], [-6, 12], [-5.6, 17.6], [4.6, 18], [5, 12.6], [8, 9.8], [12.5, 7.3], [13.8, 4.2], [13.4, 2.2]] },
          { bone: 'foot', g: 'shoe', fill: 'dark', pts: [[-5.6, 17.6], [4.6, 18], [4.7, 15.6], [-5.7, 15.2]] },
          { bone: 'foot', g: 'shoe', fill: 'dark', pts: [[-6.8, 2.5], [-7.4, 6], [-6.4, 9.6], [-3.8, 9], [-4.4, 2.5]] },
          { bone: 'foot', g: 'shoe', fill: 'sole', pts: [[-7, 0], [-7.2, 2.5], [13.6, 2.5], [13.2, 0], [2, 0], [1.4, 1], [-0.6, 1], [-1, 0]] }
        ]
      }
    }
  };
  var SLOTS = ['top', 'bottom', 'shoes'];
  var DEFAULT_OUTFIT = { top: 'shirt', bottom: 'jeans', shoes: 'sneakers' };

  /* ordine di disegno, da dietro in avanti */
  var LAYERS = ['armF:skin', 'armF:cloth', 'legF:skin', 'legF:shoe', 'legF:cloth', 'pelvis:skin', 'pelvis:cloth', 'chest:skin', 'neck:skin', 'chest:cloth',
    'legN:skin', 'legN:shoe', 'legN:cloth', 'pelvis:hem', 'head:skin', 'armN:skin', 'armN:cloth'];
  var REGION = { upperArm: 'arm', forearm: 'arm', hand: 'arm', thigh: 'leg', shin: 'leg', foot: 'leg', toe: 'leg', pelvis: 'pelvis', chest: 'chest', neck: 'neck', head: 'head' };
  var FRONT_LAYER = LAYERS.indexOf('armN:skin');
  var FAR_TINT = [31, 39, 62], FAR_MIX = 0.36;

  function hexRgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function rgbHex(c) { return '#' + c.map(function (v) { v = Math.round(clamp(v, 0, 255)).toString(16); return v.length < 2 ? '0' + v : v; }).join('').toUpperCase(); }
  function farColor(h) { var c = hexRgb(h); return rgbHex(c.map(function (v, i) { return lerp(v, FAR_TINT[i], FAR_MIX); })); }

  /* espande corpo + abiti in una lista ordinata di poligoni in coordinate locali dell'osso */
  var buildCache = {};
  function build(outfit) {
    var key = SLOTS.map(function (s) { return outfit[s]; }).join('|') + '|' + (outfit.body || 'base');
    var body = BODIES[outfit.body] || BODIES.base, bodyPal = body.pal || BODY_PAL, senza = body.senza || [];
    if (buildCache[key]) return buildCache[key];
    var list = [], seq = 0;
    function add(part, pal) {
      var region = REGION[part.bone], limb = region === 'arm' || region === 'leg';
      var sides = limb ? ['F', 'N'] : [''];
      sides.forEach(function (s) {
        var layer = LAYERS.indexOf(region + s + ':' + part.g);
        if (layer < 0) throw new Error('layer mancante: ' + region + s + ':' + part.g);
        var col = part.fill.charAt(0) === '#' ? part.fill : pal[part.fill]; if (!col) throw new Error('colore mancante: ' + part.fill);
        var j = JOINTS[part.bone];
        list.push({
          bone: part.bone + s, layer: layer, seq: seq++, fill: s === 'F' ? farColor(col) : col,
          pts: part.pts.map(function (p) { return [+(p[0] - j[0]).toFixed(2), +(p[1] - j[1]).toFixed(2)]; })
        });
      });
    }
    function tolta(p) { return p.t && senza.indexOf(p.t) >= 0; }
    BODY.forEach(function (p) {
      if ((body.testa && p.bone === 'head') || (body.collo && p.bone === 'neck') || (body.busto && p.bone === 'chest') || (body.bacino && p.bone === 'pelvis') || tolta(p)) return;
      add(p, bodyPal);
    });
    (body.bacino || []).concat(body.busto || [], body.collo || [], body.testa || []).forEach(function (p) { if (!tolta(p)) add(p, bodyPal); });
    SLOTS.forEach(function (s) { var g = GARMENTS[s] && GARMENTS[s][outfit[s]]; if (g) g.parts.forEach(function (p) { add(p, g.pal); }); });
    list.sort(function (a, b) { return a.layer - b.layer || a.seq - b.seq; });
    return (buildCache[key] = list);
  }

  /* poligoni in coordinate mondo (y in alto) per una posa */
  function polys(pose, outfit) {
    var W = solve(pose), parts = build(outfit || DEFAULT_OUTFIT), out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], b = W[p.bone], c = Math.cos(b.a), s = Math.sin(b.a), pts = [];
      for (var k = 0; k < p.pts.length; k++) { var q = p.pts[k]; pts.push([b.x + q[0] * c - q[1] * s, b.y + q[0] * s + q[1] * c]); }
      out.push({ fill: p.fill, pts: pts, bone: p.bone, front: p.layer >= FRONT_LAYER });
    }
    return out;
  }
  function pointsAttr(pts, sx) { // y verso il basso per SVG
    var s = '';
    for (var i = 0; i < pts.length; i++) s += (i ? ' ' : '') + (pts[i][0] * (sx || 1)).toFixed(2) + ',' + (-pts[i][1]).toFixed(2);
    return s;
  }
  function itemPolys(item) {
    var a = item.a * DEG;
    return ITEM.parts.map(function (p) { return { fill: p.fill, pts: p.pts.map(function (q) { var r = rot(q, a); return [item.x + r[0], item.y + r[1]]; }) }; });
  }
  /* un fotogramma come stringa SVG; l'oggetto, se c'è, va sotto il braccio vicino */
  function svgFrame(pose, outfit, item) {
    function tag(p, extra) { return '<polygon fill="' + p.fill + '"' + (extra || '') + ' points="' + pointsAttr(p.pts) + '"/>'; }
    var out = '', done = !item;
    polys(pose, outfit).forEach(function (p) {
      if (!done && p.front) { out += itemPolys(item).map(function (q) { return tag(q, ' opacity="' + item.alpha.toFixed(2) + '"'); }).join(''); done = true; }
      out += tag(p);
    });
    return out;
  }

  /* campiona un'animazione in fotogrammi: radice + angoli locali, pronto per qualunque motore */
  function bake(name, frames) {
    var clip = CLIPS[name], out = [];
    for (var i = 0; i < frames; i++) {
      var P = clip.pose(i / frames), a = {};
      BONES.forEach(function (b) { a[b[0]] = +((P.a[b[0]] || 0)).toFixed(2); });
      var f = { root: [+P.root[0].toFixed(2), +P.root[1].toFixed(2)], a: a };
      var o = {}; Object.keys(P.o).forEach(function (k) { o[k] = P.o[k].map(function (v) { return +v.toFixed(2); }); });
      if (Object.keys(o).length) f.o = o;
      out.push(f);
    }
    return out;
  }
  function exportData(frames) {
    var clips = {};
    Object.keys(CLIPS).forEach(function (k) { clips[k] = { label: CLIPS[k].label, duration: CLIPS[k].duration, distancePerCycle: CLIPS[k].speed, frames: bake(k, frames || 24) }; });
    var garments = {};
    SLOTS.forEach(function (s) { garments[s] = {}; Object.keys(GARMENTS[s]).forEach(function (k) { var g = GARMENTS[s][k]; garments[s][k] = { label: g.label, palette: g.pal, parts: g.parts.map(function (p) { return { bone: p.bone, group: p.g, fill: p.fill, points: p.pts }; }) }; }); });
    return {
      units: 'cm, x avanti, y in alto, suolo a y=0; angoli in gradi antiorari, locali rispetto al genitore',
      height: HEIGHT, joints: JOINTS,
      bones: BONES.map(function (b) { return { name: b[0], parent: b[1], joint: b[2] }; }),
      drawOrder: LAYERS, farSide: { tint: rgbHex(FAR_TINT), mix: FAR_MIX },
      body: { palette: BODY_PAL, parts: BODY.map(function (p) { return { bone: p.bone, group: p.g, fill: p.fill, points: p.pts }; }) },
      garments: garments, defaultOutfit: DEFAULT_OUTFIT, clips: clips
    };
  }

  return {
    JOINTS: JOINTS, BONES: BONES, CLIPS: CLIPS, GARMENTS: GARMENTS, SLOTS: SLOTS, DEFAULT_OUTFIT: DEFAULT_OUTFIT, BODY: BODY,
    HEAD_UNIT: HEAD_UNIT, HEIGHT: HEIGHT, ITEM: ITEM,
    solve: solve, polys: polys, itemPolys: itemPolys, FRONT_LAYER: FRONT_LAYER, build: build, pointsAttr: pointsAttr, svgFrame: svgFrame, exportData: exportData, bake: bake,
    newPose: newPose, diag: diag, farColor: farColor,
    /* aggiunti per il gioco: gli strumenti di posa, per scrivere nuove animazioni fuori dal rig */
    legIK: legIK, arm: arm, armIK: armIK, armWrist: armWrist, headLook: headLook, shoulderPos: shoulderPos,
    lerp: lerp, lerp2: lerp2, ease: ease, clamp: clamp, rot: rot, dirDown: dirDown,
    A1: A1, A2: A2, L1: L1, L2: L2, WALK_LENGTH: WALK.L,
    /* per scrivere abiti e corpi fuori dal rig */
    BODIES: BODIES, BODY_PAL: BODY_PAL, arc: arc, join: P_,
    SHAPES: { teeChest: teeChest, teeHem: teeHem, sleeveUp: sleeveUp, sleeveUpBack: sleeveUpBack, sleeveFore: sleeveFore, sleeveForeBack: sleeveForeBack, cuff: cuff,
      trThigh: trThigh, trThighBack: trThighBack, trShin: trShin, trShinBack: trShinBack, trCuff: trCuff, trPelvis: trPelvis, trPelvisBack: trPelvisBack }
  };
});

