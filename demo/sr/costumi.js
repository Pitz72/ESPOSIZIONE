/* Costumi del Seicento e corporature, sopra il rig.
 * Stesse convenzioni del rig: centimetri, x in avanti, y in alto, figura in piedi a riposo.
 * Aggiunge al rig un quarto posto, la testa (capelli lunghi, cappelli), e alcune varianti del corpo. */
(function () {
  'use strict';
  var R = Rig, J = R.JOINTS, S = R.SHAPES, arc = R.arc, join = R.join;
  var SH = J.upperArm, E = J.forearm, H = J.thigh, K = J.shin;

  if (R.SLOTS.indexOf('head') < 0) R.SLOTS.push('head');
  R.GARMENTS.head = R.GARMENTS.head || {};

  /* ---------------- corpi ---------------- */
  function corpo(pal, senza) { var p = {}, k; for (k in R.BODY_PAL) p[k] = R.BODY_PAL[k]; for (k in pal) p[k] = pal[k]; return { pal: p, senza: senza || [] }; }
  R.BODIES.anziano = corpo({ skin: '#D2A483', skinLight: '#DFB698', skinDark: '#B08361', hair: '#D9D6CC', hairLight: '#ECEAE2', hairDark: '#B4B0A4', lip: '#A87868' }, ['capelli']);
  R.BODIES.grigio = corpo({ hair: '#8C8A84', hairLight: '#A9A7A0', hairDark: '#6A6862' });
  R.BODIES.nero = corpo({ skin: '#BD8A62', skinLight: '#CB9B74', skinDark: '#9C6C47', hair: '#2A211C', hairLight: '#3E322A', hairDark: '#17110E' });
  R.BODIES.rasato = corpo({ skin: '#B9825A', skinLight: '#C7936B', skinDark: '#976641', hair: '#3A2A1E', hairLight: '#4E3A2A', hairDark: '#241A12' }, ['barba']);

  /* ---------------- giubba: chiusa davanti, falde corte, colletto bianco ---------------- */
  var gChest = [[-10.2, 108], [-10.6, 114], [-12, 123], [-13.2, 134], [-12.6, 144], [-10.6, 150], [-6.5, 152.6], [2.6, 151], [7.4, 147], [11.4, 140.5], [12.8, 133], [12.4, 124], [11.2, 114], [10.4, 108], [7.2, 101], [0, 98], [-7.2, 101]];
  var gChestDark = [[-10.9, 116], [-12, 123], [-13.2, 134], [-12.6, 141], [-8.4, 140], [-8.4, 130], [-7.4, 120]];
  var gChestLight = [[12.4, 124], [12.8, 133], [11.4, 140.5], [7.4, 147], [6, 141], [8, 131]];
  var gColletto = [[-10, 149], [-8.4, 153.6], [-2.4, 155.2], [4, 153.4], [8.8, 148.6], [9.8, 144.4], [5.6, 146.2], [0.6, 149.4], [-5, 150.2]];
  var gFalda = [[10.4, 108], [7.2, 115.6], [0, 118.4], [-7.2, 115.6], [-10.2, 108], [-12.2, 100], [-13.4, 92], [-13.2, 84], [11.8, 83.2], [12.4, 94], [11.4, 102]];
  var gFaldaDark = [[-10.4, 106], [-12.2, 100], [-13.4, 92], [-13.2, 84], [-7.8, 83.8], [-6.6, 96]];
  var gCintura = [[-11.2, 103.6], [-10.6, 107.4], [10.7, 107.2], [11.3, 103.4]];
  var gFibbia = [[7.6, 103.2], [11.3, 103.2], [11, 107.4], [7.4, 107.4]];
  var gSpallino = join(arc(SH[0], SH[1], 8.2, 180, 0, 4), [6.6, 140], [-9.6, 140]);
  var gMantello = [[-8.6, 151.6], [-13.8, 146.4], [-16.4, 134], [-18, 118], [-19.2, 100], [-19.8, 84], [-18.6, 68], [-9.8, 66.6], [-7.6, 84], [-6.8, 100], [-7.2, 118], [-8.2, 134]];
  var gMantelloDark = [[-13.8, 146.4], [-16.4, 134], [-18, 118], [-19.2, 100], [-19.8, 84], [-18.6, 68], [-15.2, 67.4], [-15.4, 84], [-14.6, 104], [-13.4, 124], [-12, 140]];

  function giubba(label, pal, o) {
    o = o || {};
    var parts = [];
    if (o.mantello) parts.push({ bone: 'chest', g: 'cloth', fill: 'mantello', pts: gMantello }, { bone: 'chest', g: 'cloth', fill: 'mantelloDark', pts: gMantelloDark });
    parts.push(
      { bone: 'chest', g: 'cloth', fill: 'main', pts: gChest },
      { bone: 'chest', g: 'cloth', fill: 'dark', pts: gChestDark },
      { bone: 'chest', g: 'cloth', fill: 'light', pts: gChestLight },
      { bone: 'chest', g: 'cloth', fill: 'trim', pts: gColletto },
      { bone: 'pelvis', g: 'hem', fill: 'main', pts: gFalda },
      { bone: 'pelvis', g: 'hem', fill: 'dark', pts: gFaldaDark },
      { bone: 'pelvis', g: 'hem', fill: 'cintura', pts: gCintura },
      { bone: 'pelvis', g: 'hem', fill: 'fibbia', pts: gFibbia },
      { bone: 'upperArm', g: 'cloth', fill: 'main', pts: S.sleeveUp },
      { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: S.sleeveUpBack },
      { bone: 'upperArm', g: 'cloth', fill: 'light', pts: gSpallino },
      { bone: 'forearm', g: 'cloth', fill: 'main', pts: S.sleeveFore },
      { bone: 'forearm', g: 'cloth', fill: 'dark', pts: S.sleeveForeBack },
      { bone: 'forearm', g: 'cloth', fill: 'trim', pts: S.cuff }
    );
    return { label: label, pal: pal, parts: parts };
  }
  function palGiubba(main, dark, light, extra) {
    var p = { main: main, dark: dark, light: light, trim: '#E6DFCC', cintura: '#33261C', fibbia: '#C9B27A', mantello: '#2A2C36', mantelloDark: '#1D1F27' };
    for (var k in extra || {}) p[k] = extra[k];
    return p;
  }
  R.GARMENTS.top.giubba = giubba('Giubba rossa', palGiubba('#A8402B', '#7E2D1F', '#C4583C'));
  R.GARMENTS.top.giubba_blu = giubba('Giubba blu', palGiubba('#33466A', '#24334F', '#465C86'));
  R.GARMENTS.top.giubba_verde = giubba('Giubba verde col mantello', palGiubba('#4A5A45', '#364334', '#5F7158', { trim: '#D8D2BF' }), { mantello: true });

  /* ---------------- toga dell'archivista: nera, maniche larghe, bavero bianco ---------------- */
  var tBavero = [[-10.4, 148.6], [-8.8, 154], [-2.4, 155.8], [4.4, 154], [9.6, 148.2], [11.6, 141], [6.4, 143.6], [0.8, 148.6], [-5, 149.8]];
  var tFalda = [[10.4, 108], [7.2, 115.6], [0, 118.4], [-7.2, 115.6], [-10.2, 108], [-12.6, 100], [-13.6, 90], [-13.4, 80], [12.6, 79.2], [12.8, 92], [11.6, 102]];
  var tFaldaDark = [[-10.4, 106], [-12.6, 100], [-13.6, 90], [-13.4, 80], [-8, 79.8], [-6.8, 96]];
  var tManicaSu = join(arc(SH[0], SH[1], 7.8, 180, 0, 4), [6.6, 136], [6.4, 124], arc(E[0], E[1], 6.6, 0, -180, 3), [-8.4, 122], [-9.4, 134]);
  var tManicaGiu = join(arc(E[0], E[1], 6.6, 180, 0, 3), [6.2, 107], [6.8, 97], [7.4, 91.5], [-8.4, 91.5], [-8, 97], [-8.2, 107]);
  var tManicaGiuDark = [[-8.2, 114], [-8.2, 107], [-8, 97], [-8.4, 91.5], [-5.2, 91.5], [-5, 104], [-5.4, 113]];
  var tPolsino = [[7.5, 93.8], [7.4, 91], [-8.4, 91], [-8.5, 93.8]];
  R.GARMENTS.top.toga = {
    label: 'Toga nera', pal: { main: '#2E2933', dark: '#1F1B24', light: '#40394A', trim: '#E9E3D2' },
    parts: [
      { bone: 'chest', g: 'cloth', fill: 'main', pts: gChest }, { bone: 'chest', g: 'cloth', fill: 'dark', pts: gChestDark }, { bone: 'chest', g: 'cloth', fill: 'light', pts: gChestLight },
      { bone: 'chest', g: 'cloth', fill: 'trim', pts: tBavero },
      { bone: 'pelvis', g: 'hem', fill: 'main', pts: tFalda }, { bone: 'pelvis', g: 'hem', fill: 'dark', pts: tFaldaDark },
      { bone: 'upperArm', g: 'cloth', fill: 'main', pts: tManicaSu }, { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: S.sleeveUpBack },
      { bone: 'forearm', g: 'cloth', fill: 'main', pts: tManicaGiu }, { bone: 'forearm', g: 'cloth', fill: 'dark', pts: tManicaGiuDark }, { bone: 'forearm', g: 'cloth', fill: 'trim', pts: tPolsino }
    ]
  };
  /* la parte bassa della toga: larga sulle cosce e sugli stinchi, così regge anche da seduto */
  R.GARMENTS.bottom.gonna = {
    label: 'Toga, parte bassa', pal: { main: '#2E2933', dark: '#1F1B24' },
    parts: [
      { bone: 'pelvis', g: 'cloth', fill: 'main', pts: S.trPelvis },
      { bone: 'shin', g: 'cloth', fill: 'main', pts: join(arc(K[0], K[1], 10.4, 180, 0, 3), [10.8, 40], [11.4, 22], [11.8, 7], [-10.2, 7], [-10.4, 22], [-10.8, 40]) },
      { bone: 'shin', g: 'cloth', fill: 'dark', pts: [[-10.6, 48], [-10.8, 40], [-10.4, 22], [-10.2, 7], [-5.4, 7], [-5.6, 24], [-6, 44]] },
      { bone: 'thigh', g: 'cloth', fill: 'main', pts: join(arc(H[0], H[1], 11, 180, 0, 4), [11.4, 82], [11.6, 66], [11.4, 50], [11, 44], [-10.6, 44], [-10.8, 50], [-11, 66], [-11.6, 84]) },
      { bone: 'thigh', g: 'cloth', fill: 'dark', pts: [[-11, 93], [-11.6, 84], [-11, 66], [-10.8, 50], [-10.6, 44], [-5.6, 44], [-5.8, 64], [-6, 92]] }
    ]
  };

  /* ---------------- camiciotto da facchino: lino, maniche rimboccate, gilè di cuoio, fascia in vita ---------------- */
  var fGile = [[-10, 108], [-10.2, 113], [-11.6, 122], [-12.8, 134], [-12, 144], [-9.4, 150.6], [-6, 152.8], [1, 152.4], [4.8, 149.6], [6.4, 140], [7.6, 128], [7.8, 116], [7.4, 108], [6.6, 101.2], [0, 98.4], [-6.8, 101]];
  var fGileDark = [[-10.6, 116], [-11.6, 122], [-12.8, 134], [-12, 144], [-9.4, 150.6], [-7, 147], [-8.2, 134], [-7.2, 122]];
  function camiciotto(label, pal) {
    return {
      label: label, pal: pal,
      parts: [
        { bone: 'chest', g: 'cloth', fill: 'lino', pts: S.teeChest },
        { bone: 'pelvis', g: 'hem', fill: 'lino', pts: S.teeHem },
        { bone: 'chest', g: 'cloth', fill: 'main', pts: fGile }, { bone: 'chest', g: 'cloth', fill: 'dark', pts: fGileDark },
        { bone: 'pelvis', g: 'hem', fill: 'fascia', pts: [[-11.6, 99.4], [-10.6, 108.6], [10.8, 108.4], [11.6, 99.2]] },
        { bone: 'pelvis', g: 'hem', fill: 'fasciaDark', pts: [[-11.6, 99.4], [-11, 103], [11.2, 102.8], [11.6, 99.2]] },
        { bone: 'upperArm', g: 'cloth', fill: 'lino', pts: join(arc(SH[0], SH[1], 7.2, 180, 0, 4), [5.8, 136], [5.4, 122.4], [-7.6, 121.6], [-8.6, 134]) },
        { bone: 'upperArm', g: 'cloth', fill: 'linoDark', pts: [[5.7, 125], [5.4, 121], [-7.6, 120.2], [-7.7, 124.2]] }
      ]
    };
  }
  R.GARMENTS.top.camiciotto = camiciotto('Camiciotto e gilè', { lino: '#CFC7B2', linoDark: '#AFA791', main: '#6B4B33', dark: '#4F3725', fascia: '#8E3B2E', fasciaDark: '#6C2B21' });
  R.GARMENTS.top.camiciotto_blu = camiciotto('Camiciotto e gilè scuro', { lino: '#C4BDAA', linoDark: '#A39C89', main: '#3E4654', dark: '#2C323E', fascia: '#3F5F7A', fasciaDark: '#2E475C' });

  /* ---------------- brache al ginocchio, con le calze o da infilare negli stivali ---------------- */
  var bCoscia = join(arc(H[0], H[1], 10.4, 180, 0, 4), [10.6, 82], [10.2, 66], [8.6, 52], [7.8, 47], [-7.6, 46.4], [-8.2, 52], [-9.8, 66], [-10.8, 84]);
  var bCosciaDark = [[-10.4, 93], [-10.8, 84], [-9.8, 66], [-8.2, 52], [-7.6, 46.4], [-4.2, 46.6], [-4.6, 62], [-5.2, 80], [-5, 92]];
  var bFascetta = [[8, 50], [7.8, 46.8], [-7.6, 46.2], [-7.9, 49.4]];
  var bCalza = join(arc(K[0], K[1], 5.9, 180, 0, 3), [5.5, 42], [4.5, 24], [3.7, 10], [3.5, 5], [-3.5, 5], [-3.9, 12], [-5.9, 24], [-7.7, 36], [-7.3, 44]);
  var bCalzaDark = [[-7.3, 44], [-7.7, 36], [-5.9, 24], [-3.9, 12], [-3.5, 5], [-1.2, 5], [-1.8, 20], [-3.6, 36], [-3.8, 46]];
  function brache(label, pal, calze) {
    var parts = [{ bone: 'pelvis', g: 'cloth', fill: 'main', pts: S.trPelvis }, { bone: 'pelvis', g: 'cloth', fill: 'dark', pts: S.trPelvisBack }];
    if (calze) parts.push({ bone: 'shin', g: 'cloth', fill: 'calza', pts: bCalza }, { bone: 'shin', g: 'cloth', fill: 'calzaDark', pts: bCalzaDark });
    parts.push({ bone: 'thigh', g: 'cloth', fill: 'main', pts: bCoscia }, { bone: 'thigh', g: 'cloth', fill: 'dark', pts: bCosciaDark }, { bone: 'thigh', g: 'cloth', fill: 'light', pts: bFascetta });
    return { label: label, pal: pal, parts: parts };
  }
  R.GARMENTS.bottom.brache = brache('Brache e calze', { main: '#4E4335', dark: '#3B3227', light: '#655846', calza: '#C9C0A8', calzaDark: '#A8A08A' }, true);
  R.GARMENTS.bottom.brache_stivali = brache('Brache scure', { main: '#3A3A44', dark: '#2A2A33', light: '#4C4C58' }, false);
  R.GARMENTS.bottom.brache_ocra = brache('Brache ocra', { main: '#7A6442', dark: '#5E4C31', light: '#927A54' }, false);
  /* braghe larghe da lavoro, a metà polpaccio: sotto, la gamba nuda */
  R.GARMENTS.bottom.braghe = {
    label: 'Braghe da lavoro', pal: { main: '#6E6A5C', dark: '#565245', light: '#858170' },
    parts: [
      { bone: 'pelvis', g: 'cloth', fill: 'main', pts: S.trPelvis }, { bone: 'pelvis', g: 'cloth', fill: 'dark', pts: S.trPelvisBack },
      { bone: 'shin', g: 'cloth', fill: 'main', pts: join(arc(K[0], K[1], 6.8, 180, 0, 3), [6.8, 40], [7, 26], [-7, 25], [-8, 36], [-7.6, 45]) },
      { bone: 'shin', g: 'cloth', fill: 'dark', pts: [[-7.6, 45], [-8, 36], [-7, 25], [-3.6, 25.4], [-4, 38], [-4.4, 47]] },
      { bone: 'thigh', g: 'cloth', fill: 'main', pts: S.trThigh }, { bone: 'thigh', g: 'cloth', fill: 'dark', pts: S.trThighBack }
    ]
  };

  /* ---------------- scarpe basse con la fibbia, stivali alti col risvolto ---------------- */
  var sPunta = [[10.6, 2.2], [10.4, 7.6], [14.8, 6.8], [19, 5], [20.9, 3.2], [20.9, 2.2]];
  var sPuntaSuola = [[10.6, 0], [10.6, 2.5], [21.1, 2.5], [20.8, 0.5], [20, 0]];
  var sSuola = [[-7, 0], [-7.2, 2.5], [13.6, 2.5], [13.2, 0], [2, 0], [1.4, 1], [-0.6, 1], [-1, 0]];
  var sTallone = [[-6.8, 2.5], [-7.4, 6], [-6.4, 9.6], [-3.8, 9], [-4.4, 2.5]];
  function scarpe(label, pal) {
    return {
      label: label, pal: pal,
      parts: [
        { bone: 'toe', g: 'shoe', fill: 'main', pts: sPunta }, { bone: 'toe', g: 'shoe', fill: 'sole', pts: sPuntaSuola },
        { bone: 'foot', g: 'shoe', fill: 'main', pts: [[-6.8, 2.2], [-7.4, 6], [-6.2, 11], [-2, 12.6], [4.4, 12.2], [8, 9.8], [12.5, 7.3], [13.8, 4.2], [13.4, 2.2]] },
        { bone: 'foot', g: 'shoe', fill: 'dark', pts: sTallone },
        { bone: 'foot', g: 'shoe', fill: 'fibbia', pts: [[2.4, 9.6], [6, 8.2], [7, 10.6], [3.4, 12.2]] },
        { bone: 'foot', g: 'shoe', fill: 'sole', pts: sSuola }
      ]
    };
  }
  R.GARMENTS.shoes.scarpe = scarpe('Scarpe con la fibbia', { main: '#2E2823', dark: '#1E1A17', sole: '#15110F', fibbia: '#C9B27A' });
  R.GARMENTS.shoes.zoccoli = scarpe('Scarpe da lavoro', { main: '#5E4530', dark: '#463322', sole: '#2A1F16', fibbia: '#5E4530' });
  R.GARMENTS.shoes.stivali = {
    label: 'Stivali col risvolto', pal: { main: '#4A3323', dark: '#362418', light: '#6A4B35', sole: '#1E1510' },
    parts: [
      { bone: 'toe', g: 'shoe', fill: 'main', pts: sPunta }, { bone: 'toe', g: 'shoe', fill: 'sole', pts: sPuntaSuola },
      { bone: 'shin', g: 'shoe', fill: 'main', pts: [[6.4, 40], [6.2, 22], [6, 9], [-5.8, 9], [-6.6, 22], [-7.6, 36], [-7.2, 41]] },
      { bone: 'shin', g: 'shoe', fill: 'dark', pts: [[-7.2, 41], [-7.6, 36], [-6.6, 22], [-5.8, 9], [-3, 9], [-3.4, 22], [-4.2, 38]] },
      { bone: 'shin', g: 'shoe', fill: 'light', pts: [[7.8, 44.4], [7.4, 37.6], [-8.4, 36.6], [-8.8, 43.4]] },
      { bone: 'foot', g: 'shoe', fill: 'main', pts: [[-6.8, 2.2], [-7.4, 6], [-6, 12], [-5.6, 17.6], [4.6, 18], [5, 12.6], [8, 9.8], [12.5, 7.3], [13.8, 4.2], [13.4, 2.2]] },
      { bone: 'foot', g: 'shoe', fill: 'dark', pts: sTallone },
      { bone: 'foot', g: 'shoe', fill: 'sole', pts: sSuola }
    ]
  };

  /* ---------------- la testa: capelli sulla nuca, zucchetto, cappello a tesa larga, berretto ---------------- */
  function nuca(pal) {
    return {
      label: 'Capelli sulla nuca', pal: pal,
      parts: [
        { bone: 'head', g: 'skin', fill: 'hair', pts: [[-11.6, 170], [-12.6, 163], [-11.8, 156.4], [-8.8, 152.8], [-5.4, 154.4], [-5.2, 160], [-6.9, 161.8], [-9.7, 163]] },
        { bone: 'head', g: 'skin', fill: 'hairDark', pts: [[-12.6, 163], [-11.8, 156.4], [-8.8, 152.8], [-7.6, 155.6], [-9.8, 159], [-10.6, 164]] }
      ]
    };
  }
  R.GARMENTS.head.nuca = nuca({ hair: '#5B3A22', hairDark: '#3A2515' });
  R.GARMENTS.head.zucchetto = {
    label: 'Zucchetto', pal: { main: '#221E26', light: '#3A3441' },
    parts: [
      { bone: 'head', g: 'skin', fill: 'main', pts: [[7.9, 177], [8.6, 179.4], [4.6, 182], [-2, 182.6], [-8.2, 180], [-11.8, 174.2], [-11.6, 171.2], [-4, 174.6], [3, 176.4]] },
      { bone: 'head', g: 'skin', fill: 'light', pts: [[8.6, 179.4], [4.6, 182], [-2, 182.6], [-3, 180.6], [3.6, 179.6], [7.9, 177.6]] }
    ]
  };
  function cappello(label, pal, piuma) {
    var parts = [];
    if (piuma) parts.push({ bone: 'head', g: 'skin', fill: 'piuma', pts: [[-7, 183], [-13, 190], [-21, 193], [-27, 191], [-20, 188.6], [-13, 183.6], [-8.6, 180.6]] });
    parts.push(
      { bone: 'head', g: 'skin', fill: 'main', pts: [[-9.5, 176.4], [-8.6, 186], [-5, 190.4], [3, 190.2], [6.8, 186.4], [7.6, 177.6]] },
      { bone: 'head', g: 'skin', fill: 'trim', pts: [[-9.3, 179.4], [-9, 182.4], [7.2, 182.8], [7.6, 180]] },
      { bone: 'head', g: 'skin', fill: 'dark', pts: [[-21, 176.2], [-18, 178.6], [-9.5, 179.4], [7.6, 180], [18, 178.4], [23.6, 175.2], [18, 174.6], [7.6, 176], [-9.5, 175.4], [-18, 174.6]] }
    );
    return { label: label, pal: pal, parts: parts };
  }
  R.GARMENTS.head.cappello = cappello('Cappello a tesa larga', { main: '#2B2A30', dark: '#1D1C21', trim: '#5E4A2E' }, false);
  R.GARMENTS.head.cappello_piuma = cappello('Cappello con la piuma', { main: '#3B2E26', dark: '#2A201A', trim: '#B9A56A', piuma: '#D8D2BF' }, true);
  function berretto(label, pal) {
    return {
      label: label, pal: pal,
      parts: [
        { bone: 'head', g: 'skin', fill: 'main', pts: [[8, 176.6], [8.8, 179.4], [5, 182.6], [-2, 183.6], [-8.6, 181.2], [-12.4, 175], [-13.6, 171.4], [-11, 170.6], [-4, 174.8], [3, 176.6]] },
        { bone: 'head', g: 'skin', fill: 'dark', pts: [[8, 176.6], [8.5, 178.4], [3, 178.6], [-4, 176.8], [-11.4, 172.4], [-11, 170.6], [-4, 174.8], [3, 176.6]] }
      ]
    };
  }
  R.GARMENTS.head.berretto = berretto('Berretto rosso', { main: '#8A3A2C', dark: '#6A2A20' });
  R.GARMENTS.head.berretto_blu = berretto('Berretto blu', { main: '#46586E', dark: '#344355' });

  /* ---------------- chi indossa che cosa ---------------- */
  /* abito, scala [larghezza, altezza]. `body` è la variante del corpo: quelle col nome del personaggio hanno una
   * testa propria, copricapo compreso, e sono disegnate in sr/teste.js (da caricare dopo questo file).
   * Le varianti anziano, grigio, nero, rasato e i cappelli del posto `head` non li porta più nessuno: restano
   * per la riga «com'erano» di teste.html. */
  window.Costumi = {
    io: { abito: { top: 'giubba', bottom: 'brache', shoes: 'scarpe', head: 'nuca', body: 'base' }, scala: [1, 1] },
    bressan: { abito: { top: 'toga', bottom: 'gonna', shoes: 'scarpe', body: 'bressan' }, scala: [0.97, 0.95] },
    capitano1: { abito: { top: 'giubba_blu', bottom: 'brache_stivali', shoes: 'stivali', body: 'capitano1' }, scala: [1.05, 1.02] },
    capitano2: { abito: { top: 'giubba_verde', bottom: 'brache_ocra', shoes: 'stivali', body: 'capitano2' }, scala: [1, 0.99] },
    facchino: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'zoccoli', body: 'facchino' }, scala: [1.14, 1.03] },
    facchino2: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'facchino2' }, scala: [1.06, 0.98] },
    /* veste e misure sono quelle che aveva quando usava il costume del secondo facchino */
    pescivendolo: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'pescivendolo' }, scala: [1.06, 0.98] },
    carceriere: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'carceriere' }, scala: [1, 0.96] },
    /* non ancora in scena: la testa è la loro, abito e misure sono provvisori, presi da quelli che ci sono */
    /* prigioniero da giorni: in camicia, senza giubba */
    matteo: { abito: { top: 'camiciotto', bottom: 'brache', shoes: 'scarpe', body: 'matteo' }, scala: [0.93, 0.98] },
    lucia: { abito: { top: 'camiciotto', bottom: 'gonna', shoes: 'scarpe', body: 'lucia' }, scala: [0.9, 0.93] },
    zeno: { abito: { top: 'camiciotto', bottom: 'brache', shoes: 'scarpe', body: 'zeno' }, scala: [1.14, 0.98] },
    teodoro: { abito: { top: 'giubba_verde', bottom: 'brache_stivali', shoes: 'stivali', body: 'teodoro' }, scala: [0.97, 1] },
    serra: { abito: { top: 'giubba_blu', bottom: 'brache_stivali', shoes: 'stivali', body: 'serra' }, scala: [1.02, 1] },
    nostromo: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'nostromo' }, scala: [1.08, 1] },
    /* le comparse: gente di sfondo senza una testa propria (usano le varianti vecchie del corpo); non parlano da vicino */
    marinaio1: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', head: 'berretto', body: 'rasato' }, scala: [1.08, 1] },
    marinaio2: { abito: { top: 'camiciotto', bottom: 'brache_ocra', shoes: 'scarpe', head: 'berretto_blu', body: 'nero' }, scala: [1, 0.97] },
    marinaio3: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'stivali', head: 'zucchetto', body: 'grigio' }, scala: [1.04, 1.01] },
    scaricatore1: { abito: { top: 'camiciotto_blu', bottom: 'brache', shoes: 'zoccoli', head: 'cappello', body: 'nero' }, scala: [1.12, 1.02] },
    scaricatore2: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'zoccoli', body: 'rasato' }, scala: [1.06, 0.98] },
    ubriaco: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'zoccoli', body: 'anziano' }, scala: [1.02, 0.96] },
    pescatore: { abito: { top: 'camiciotto_blu', bottom: 'brache_ocra', shoes: 'zoccoli', head: 'zucchetto', body: 'anziano' }, scala: [1, 0.95] },
    guardiano: { abito: { top: 'giubba_blu', bottom: 'brache_stivali', shoes: 'stivali', head: 'cappello', body: 'anziano' }, scala: [1.06, 0.97] },
    ufficiale: { abito: { top: 'giubba_blu', bottom: 'brache_stivali', shoes: 'stivali', head: 'cappello_piuma', body: 'grigio' }, scala: [1, 1.01] },
    avventore: { abito: { top: 'giubba_verde', bottom: 'brache', shoes: 'scarpe', head: 'cappello', body: 'grigio' }, scala: [1, 1] }
  };
})();
