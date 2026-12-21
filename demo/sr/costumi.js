/* Costumi del Seicento e corporature, sopra il rig.
 * Stesse convenzioni del rig: centimetri, x in avanti, y in alto, figura in piedi a riposo.
 * Aggiunge al rig il posto `head`, varianti del corpo e abiti dedicati per ogni personaggio principale. */
(function () {
  'use strict';
  var R = Rig, J = R.JOINTS, S = R.SHAPES, arc = R.arc, join = R.join;
  var SH = J.upperArm, E = J.forearm, H = J.thigh, K = J.shin;

  if (R.SLOTS.indexOf('head') < 0) R.SLOTS.push('head');
  R.GARMENTS.head = R.GARMENTS.head || {};

  /* ---------------- corpi di supporto ---------------- */
  function corpo(pal, senza) { var p = {}, k; for (k in R.BODY_PAL) p[k] = R.BODY_PAL[k]; for (k in pal) p[k] = pal[k]; return { pal: p, senza: senza || [] }; }
  R.BODIES.anziano = corpo({ skin: '#D2A483', skinLight: '#DFB698', skinDark: '#B08361', hair: '#D9D6CC', hairLight: '#ECEAE2', hairDark: '#B4B0A4', lip: '#A87868' }, ['capelli']);
  R.BODIES.grigio = corpo({ hair: '#8C8A84', hairLight: '#A9A7A0', hairDark: '#6A6862' });
  R.BODIES.nero = corpo({ skin: '#BD8A62', skinLight: '#CB9B74', skinDark: '#9C6C47', hair: '#2A211C', hairLight: '#3E322A', hairDark: '#17110E' });
  R.BODIES.rasato = corpo({ skin: '#B9825A', skinLight: '#C7936B', skinDark: '#976641', hair: '#3A2A1E', hairLight: '#4E3A2A', hairDark: '#241A12' }, ['barba']);

  /* ---------------- giubba seicentesca: chiusa davanti, bottoni in ottone, colletto a banda, spallino ---------------- */
  var gChest = [[-10.2, 108], [-10.6, 114], [-12, 123], [-13.2, 134], [-12.6, 144], [-10.6, 150], [-6.5, 152.6], [2.6, 151], [7.4, 147], [11.4, 140.5], [12.8, 133], [12.4, 124], [11.2, 114], [10.4, 108], [7.2, 101], [0, 98], [-7.2, 101]];
  var gChestDark = [[-10.9, 116], [-12, 123], [-13.2, 134], [-12.6, 141], [-8.4, 140], [-8.4, 130], [-7.4, 120]];
  var gChestLight = [[12.4, 124], [12.8, 133], [11.4, 140.5], [7.4, 147], [6, 141], [8, 131]];
  var gColletto = [[-10.2, 149], [-8.4, 154], [-2.2, 155.6], [4.4, 153.6], [9.2, 148.6], [10.6, 143.6], [5.8, 145.6], [0.6, 149.2], [-5.4, 150.2]];
  var gCollettoOmbra = [[9.2, 148.6], [10.6, 143.6], [5.8, 145.6], [4.6, 147.6]];
  var gFalda = [[10.4, 108], [7.2, 115.6], [0, 118.4], [-7.2, 115.6], [-10.2, 108], [-12.4, 100], [-13.8, 91], [-13.4, 82.6], [12, 81.8], [12.6, 94], [11.4, 102]];
  var gFaldaDark = [[-10.4, 106], [-12.4, 100], [-13.8, 91], [-13.4, 82.6], [-7.6, 83.2], [-6.6, 96]];
  var gCintura = [[-11.4, 103.4], [-10.6, 107.6], [10.9, 107.4], [11.5, 103.2]];
  var gFibbia = [[7.4, 103], [11.4, 103], [11.1, 107.6], [7.2, 107.6]];
  var gFibbiaForo = [[8.6, 104.2], [10.3, 104.2], [10.2, 106.4], [8.5, 106.4]];
  var gSpallino = join(arc(SH[0], SH[1], 8.2, 180, 0, 4), [6.6, 140], [-9.6, 140]);
  var gMantello = [[-8.6, 151.6], [-14.2, 146.4], [-17, 134], [-18.8, 118], [-20.2, 98], [-20.8, 80], [-19.4, 62], [-9.6, 60.8], [-7.6, 82], [-6.8, 100], [-7.2, 118], [-8.2, 134]];
  var gMantelloDark = [[-14.2, 146.4], [-17, 134], [-18.8, 118], [-20.2, 98], [-20.8, 80], [-19.4, 62], [-15.4, 61.6], [-15.6, 82], [-14.8, 104], [-13.6, 124], [-12, 140]];

  function bottoni(xs) {
    return xs.map(function (b) {
      return { bone: 'chest', g: 'cloth', fill: 'fibbia', pts: [[b[0] - 0.8, b[1] - 0.8], [b[0] + 0.8, b[1] - 0.8], [b[0] + 0.8, b[1] + 0.8], [b[0] - 0.8, b[1] + 0.8]] };
    });
  }

  function giubba(label, pal, o) {
    o = o || {};
    var parts = [];
    if (o.mantello) parts.push({ bone: 'chest', g: 'cloth', fill: 'mantello', pts: gMantello }, { bone: 'chest', g: 'cloth', fill: 'mantelloDark', pts: gMantelloDark });
    parts.push(
      { bone: 'chest', g: 'cloth', fill: 'main', pts: gChest },
      { bone: 'chest', g: 'cloth', fill: 'dark', pts: gChestDark },
      { bone: 'chest', g: 'cloth', fill: 'light', pts: gChestLight }
    );
    if (o.corazza) {
      parts.push(
        { bone: 'chest', g: 'cloth', fill: 'ferro', pts: [[-9.6, 112], [-11, 125], [-11.2, 138], [-6.6, 147.6], [4.6, 146.2], [9.6, 140], [11.6, 131], [10.6, 118], [9.4, 111], [0, 108]] },
        { bone: 'chest', g: 'cloth', fill: 'ferroDark', pts: [[-9.6, 112], [-11, 125], [-11.2, 138], [-6.4, 137], [-6.2, 122], [-5.2, 111]] },
        { bone: 'chest', g: 'cloth', fill: 'ferroLuce', pts: [[10.8, 126], [11.6, 131], [9.6, 140], [4.6, 146.2], [2.4, 141], [6.2, 133]] },
        { bone: 'chest', g: 'cloth', fill: 'fascia', pts: [[-9.6, 144], [-5.6, 147], [9.4, 118], [8.6, 112]] }
      );
    }
    if (o.tracolla) {
      parts.push({ bone: 'chest', g: 'cloth', fill: 'cintura', pts: [[-10.2, 147.5], [-6.4, 149.2], [9.8, 114], [8.8, 109.6]] });
    }
    if (o.alamari) {
      [139, 132, 125, 118].forEach(function (y) {
        parts.push({ bone: 'chest', g: 'cloth', fill: 'fibbia', pts: [[4.4, y], [10.4, y + 0.6], [10.4, y - 1.5], [4.4, y - 2.1]] });
      });
    }
    if (!o.corazza) {
      parts = parts.concat(bottoni([[9.4, 139.5], [10.6, 132.5], [10.4, 125.5], [9.8, 118.5], [9.2, 112]]));
    }
    parts.push(
      { bone: 'chest', g: 'cloth', fill: 'trim', pts: gColletto },
      { bone: 'chest', g: 'cloth', fill: 'trimOmbra', pts: gCollettoOmbra },
      { bone: 'pelvis', g: 'hem', fill: 'main', pts: o.lunga ? [[10.4, 108], [7.2, 115.6], [0, 118.4], [-7.2, 115.6], [-10.2, 108], [-13, 96], [-15, 76], [-14.4, 66], [13.2, 65.2], [13.6, 82], [11.6, 102]] : gFalda },
      { bone: 'pelvis', g: 'hem', fill: 'dark', pts: o.lunga ? [[-10.4, 106], [-13, 96], [-15, 76], [-14.4, 66], [-8, 66.2], [-6.6, 94]] : gFaldaDark },
      { bone: 'pelvis', g: 'hem', fill: 'cintura', pts: o.fasciaVita ? [[-11.6, 101], [-10.8, 108.4], [11, 108.2], [11.8, 100.8]] : gCintura },
      { bone: 'pelvis', g: 'hem', fill: o.fasciaVita ? 'fascia' : 'fibbia', pts: o.fasciaVita ? [[-11.4, 101.6], [-10.8, 106.8], [10.9, 106.6], [11.6, 101.4]] : gFibbia }
    );
    if (!o.fasciaVita) parts.push({ bone: 'pelvis', g: 'hem', fill: 'cintura', pts: gFibbiaForo });
    if (o.fodero) {
      parts.push({ bone: 'pelvis', g: 'hem', fill: 'cintura', pts: [[-10.4, 103], [-6.8, 103], [-15.2, 74], [-17.6, 75.2]] });
    }
    parts.push(
      { bone: 'upperArm', g: 'cloth', fill: 'main', pts: S.sleeveUp },
      { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: S.sleeveUpBack },
      { bone: 'upperArm', g: 'cloth', fill: o.spalliniOro ? 'fibbia' : 'light', pts: gSpallino },
      { bone: 'forearm', g: 'cloth', fill: 'main', pts: S.sleeveFore },
      { bone: 'forearm', g: 'cloth', fill: 'dark', pts: S.sleeveForeBack },
      { bone: 'forearm', g: 'cloth', fill: o.polsiOro ? 'fibbia' : 'trim', pts: S.cuff }
    );
    return { label: label, pal: pal, parts: parts };
  }
  function palGiubba(main, dark, light, extra) {
    var p = { main: main, dark: dark, light: light, trim: '#E8E0CC', trimOmbra: '#C9C0AA', cintura: '#33261C', fibbia: '#CFAF6B', mantello: '#262A34', mantelloDark: '#1A1D24', ferro: '#8E96A0', ferroDark: '#5E6772', ferroLuce: '#B6BFC9', fascia: '#8E3228' };
    for (var k in extra || {}) p[k] = extra[k];
    return p;
  }
  R.GARMENTS.top.giubba = giubba('Giubba rossa', palGiubba('#A63C28', '#7B2A1C', '#C4563B'), { tracolla: true });
  R.GARMENTS.top.giubba_blu = giubba('Giubba blu', palGiubba('#33466A', '#22314C', '#48608C'));
  R.GARMENTS.top.giubba_verde = giubba('Giubba verde col mantello', palGiubba('#4A5A45', '#344132', '#60745A', { trim: '#D8D2BF', trimOmbra: '#B8B19D' }), { mantello: true });
  R.GARMENTS.top.giubba_serra = giubba('Marsina del capitano', palGiubba('#27374F', '#1B273A', '#3B4F6E', { fascia: '#7C2B25', fibbia: '#C9A85E', trim: '#E2DAC4' }), { lunga: true, alamari: true, fasciaVita: true, spalliniOro: true, polsiOro: true });
  R.GARMENTS.top.giubba_teodoro = giubba('Mantello scuro', palGiubba('#2E3A36', '#1F2825', '#42514C', { mantello: '#22282B', mantelloDark: '#161A1D', trim: '#C6BEA8', trimOmbra: '#A49B86' }), { mantello: true, fodero: true });
  R.GARMENTS.top.giubba_ufficiale = giubba('Giubba con corazza', palGiubba('#2D3E5E', '#1F2C44', '#435880'), { corazza: true });
  R.GARMENTS.top.giubba_guardiano = giubba('Cappotto da guardia', palGiubba('#4B463B', '#363229', '#615B4D', { trim: '#CEC6B2', mantello: '#3D3930', mantelloDark: '#2C2922' }), { mantello: true });

  /* ---------------- toga dell'archivista: nera con riflessi vellutati, stola bordeaux, bavero bianco ---------------- */
  var tBavero = [[-10.4, 148.6], [-8.8, 154], [-2.4, 155.8], [4.4, 154], [9.6, 148.2], [11.6, 141], [6.4, 143.6], [0.8, 148.6], [-5, 149.8]];
  var tStola = [[-6.2, 150], [-2.2, 151], [6.4, 128], [7.8, 108], [3.6, 108], [1.4, 128]];
  var tFalda = [[10.4, 108], [7.2, 115.6], [0, 118.4], [-7.2, 115.6], [-10.2, 108], [-12.6, 100], [-13.8, 88], [-13.6, 76], [12.8, 75.2], [13, 90], [11.6, 102]];
  var tFaldaDark = [[-10.4, 106], [-12.6, 100], [-13.8, 88], [-13.6, 76], [-8, 75.8], [-6.8, 96]];
  var tManicaSu = join(arc(SH[0], SH[1], 7.8, 180, 0, 4), [6.6, 136], [6.4, 124], arc(E[0], E[1], 6.6, 0, -180, 3), [-8.4, 122], [-9.4, 134]);
  var tManicaGiu = join(arc(E[0], E[1], 6.6, 180, 0, 3), [6.2, 107], [6.8, 97], [7.4, 91.5], [-8.4, 91.5], [-8, 97], [-8.2, 107]);
  var tManicaGiuDark = [[-8.2, 114], [-8.2, 107], [-8, 97], [-8.4, 91.5], [-5.2, 91.5], [-5, 104], [-5.4, 113]];
  var tPolsino = [[7.5, 93.8], [7.4, 91], [-8.4, 91], [-8.5, 93.8]];
  R.GARMENTS.top.toga = {
    label: 'Toga nera', pal: { main: '#2B2630', dark: '#1C1821', light: '#3E3746', trim: '#EAE3D2', stola: '#622828', oro: '#B89858' },
    parts: [
      { bone: 'chest', g: 'cloth', fill: 'main', pts: gChest }, { bone: 'chest', g: 'cloth', fill: 'dark', pts: gChestDark }, { bone: 'chest', g: 'cloth', fill: 'light', pts: gChestLight },
      { bone: 'chest', g: 'cloth', fill: 'stola', pts: tStola },
      { bone: 'chest', g: 'cloth', fill: 'trim', pts: tBavero },
      { bone: 'pelvis', g: 'hem', fill: 'main', pts: tFalda }, { bone: 'pelvis', g: 'hem', fill: 'dark', pts: tFaldaDark },
      { bone: 'pelvis', g: 'hem', fill: 'stola', pts: [[3.6, 108], [7.8, 108], [7.6, 82], [3.6, 82]] },
      { bone: 'pelvis', g: 'hem', fill: 'oro', pts: [[3.6, 84], [7.6, 84], [7.6, 82], [3.6, 82]] },
      { bone: 'upperArm', g: 'cloth', fill: 'main', pts: tManicaSu }, { bone: 'upperArm', g: 'cloth', fill: 'dark', pts: S.sleeveUpBack },
      { bone: 'forearm', g: 'cloth', fill: 'main', pts: tManicaGiu }, { bone: 'forearm', g: 'cloth', fill: 'dark', pts: tManicaGiuDark }, { bone: 'forearm', g: 'cloth', fill: 'trim', pts: tPolsino }
    ]
  };
  R.GARMENTS.bottom.gonna = {
    label: 'Toga, parte bassa', pal: { main: '#2B2630', dark: '#1C1821' },
    parts: [
      { bone: 'pelvis', g: 'cloth', fill: 'main', pts: S.trPelvis },
      { bone: 'shin', g: 'cloth', fill: 'main', pts: join(arc(K[0], K[1], 10.4, 180, 0, 3), [10.8, 40], [11.4, 22], [11.8, 7], [-10.2, 7], [-10.4, 22], [-10.8, 40]) },
      { bone: 'shin', g: 'cloth', fill: 'dark', pts: [[-10.6, 48], [-10.8, 40], [-10.4, 22], [-10.2, 7], [-5.4, 7], [-5.6, 24], [-6, 44]] },
      { bone: 'thigh', g: 'cloth', fill: 'main', pts: join(arc(H[0], H[1], 11, 180, 0, 4), [11.4, 82], [11.6, 66], [11.4, 50], [11, 44], [-10.6, 44], [-10.8, 50], [-11, 66], [-11.6, 84]) },
      { bone: 'thigh', g: 'cloth', fill: 'dark', pts: [[-11, 93], [-11.6, 84], [-11, 66], [-10.8, 50], [-10.6, 44], [-5.6, 44], [-5.8, 64], [-6, 92]] }
    ]
  };

  /* ---------------- Lucia: corpetto allacciato, maniche a sbuffo, gonna ampia col grembiule ---------------- */
  R.GARMENTS.top.corpetto_lucia = {
    label: 'Corpetto e camicia',
    pal: { lino: '#EBE4D2', linoDark: '#CCC3AE', main: '#543948', dark: '#3B2632', light: '#6E4C5E', laccio: '#D2B374', grem: '#DFD6C0', gremDark: '#BFB49D' },
    parts: [
      { bone: 'chest', g: 'cloth', fill: 'lino', pts: [[-9.2, 108], [-10, 122], [-10.8, 134], [-9.8, 144], [-7, 150.4], [2.4, 149.4], [6.8, 144], [9.4, 135], [8.8, 120], [7.8, 108], [0, 103]] },
      { bone: 'chest', g: 'cloth', fill: 'main', pts: [[-9.6, 108], [-10.2, 121], [-10.8, 133], [-9.6, 141], [-5.2, 143], [1.6, 140], [6.8, 139], [9.4, 134], [9.6, 126], [8.2, 114], [7.4, 107], [0, 102]] },
      { bone: 'chest', g: 'cloth', fill: 'dark', pts: [[-9.6, 108], [-10.2, 121], [-10.8, 133], [-9.6, 141], [-6, 138], [-6.2, 122], [-5.4, 110]] },
      { bone: 'chest', g: 'cloth', fill: 'light', pts: [[9.4, 134], [9.6, 126], [8.2, 114], [5, 118], [5.8, 130]] },
      { bone: 'chest', g: 'cloth', fill: 'laccio', pts: [[5.2, 136], [7.6, 135], [7.6, 133.5], [5.2, 134.5]] },
      { bone: 'chest', g: 'cloth', fill: 'laccio', pts: [[5.2, 130], [7.8, 129], [7.8, 127.5], [5.2, 128.5]] },
      { bone: 'chest', g: 'cloth', fill: 'laccio', pts: [[5, 124], [7.6, 123], [7.6, 121.5], [5, 122.5]] },
      { bone: 'pelvis', g: 'hem', fill: 'main', pts: [[-9.4, 107], [-10.4, 98], [-8.6, 94], [8.6, 94], [9.6, 99], [8.6, 107], [0, 111]] },
      { bone: 'pelvis', g: 'hem', fill: 'grem', pts: [[-3, 104], [9.8, 104], [11.6, 86], [10.4, 72], [-2, 72]] },
      { bone: 'pelvis', g: 'hem', fill: 'gremDark', pts: [[-3, 104], [9.8, 104], [9.6, 100], [-3, 100]] },
      { bone: 'upperArm', g: 'cloth', fill: 'lino', pts: join(arc(SH[0], SH[1], 7.4, 180, 0, 4), [6.4, 134], [6.2, 122], [-7.8, 121], [-8.6, 134]) },
      { bone: 'upperArm', g: 'cloth', fill: 'linoDark', pts: [[5.8, 124], [5.6, 120.8], [-7.8, 120], [-8, 123.2]] },
      { bone: 'forearm', g: 'cloth', fill: 'lino', pts: S.sleeveFore },
      { bone: 'forearm', g: 'cloth', fill: 'linoDark', pts: S.sleeveForeBack }
    ]
  };
  R.GARMENTS.bottom.gonna_lucia = {
    label: 'Gonna e grembiule', pal: { main: '#384656', dark: '#27313E', light: '#4B5D72', grem: '#DFD6C0' },
    parts: [
      { bone: 'pelvis', g: 'cloth', fill: 'main', pts: S.trPelvis },
      { bone: 'shin', g: 'cloth', fill: 'main', pts: join(arc(K[0], K[1], 10.6, 180, 0, 3), [11.2, 40], [12.4, 22], [13.2, 9], [-11, 9], [-11.2, 24], [-11, 40]) },
      { bone: 'shin', g: 'cloth', fill: 'dark', pts: [[-10.8, 48], [-11, 40], [-11.2, 24], [-11, 9], [-5.4, 9], [-5.8, 24], [-6.2, 44]] },
      { bone: 'thigh', g: 'cloth', fill: 'main', pts: join(arc(H[0], H[1], 10.8, 180, 0, 4), [11.4, 82], [11.8, 66], [11.6, 50], [11.2, 44], [-10.8, 44], [-11, 50], [-11.2, 66], [-11.6, 84]) },
      { bone: 'thigh', g: 'cloth', fill: 'dark', pts: [[-11, 93], [-11.6, 84], [-11.2, 66], [-11, 50], [-10.8, 44], [-5.4, 44], [-5.6, 64], [-6, 92]] },
      { bone: 'thigh', g: 'cloth', fill: 'grem', pts: [[1.6, 86], [11.6, 84], [12, 66], [11.6, 50], [2, 50]] }
    ]
  };

  /* ---------------- camiciotto da facchino, oste, pescivendolo, nostromo, carceriere, prigioniero ---------------- */
  var fGile = [[-10, 108], [-10.2, 113], [-11.6, 122], [-12.8, 134], [-12, 144], [-9.4, 150.6], [-6, 152.8], [1, 152.4], [4.8, 149.6], [6.4, 140], [7.6, 128], [7.8, 116], [7.4, 108], [6.6, 101.2], [0, 98.4], [-6.8, 101]];
  var fGileDark = [[-10.6, 116], [-11.6, 122], [-12.8, 134], [-12, 144], [-9.4, 150.6], [-7, 147], [-8.2, 134], [-7.2, 122]];
  function camiciotto(label, pal, o) {
    o = o || {};
    var parts = [
      { bone: 'chest', g: 'cloth', fill: 'lino', pts: S.teeChest },
      { bone: 'pelvis', g: 'hem', fill: 'lino', pts: S.teeHem }
    ];
    if (o.righe) {
      [142, 134, 126, 118, 110].forEach(function (y) {
        parts.push({ bone: 'chest', g: 'cloth', fill: 'riga', pts: [[-11, y], [11.4, y - 0.6], [11.2, y - 2.6], [-11.2, y - 2]] });
      });
    }
    if (!o.senzaGile) {
      parts.push(
        { bone: 'chest', g: 'cloth', fill: 'main', pts: fGile },
        { bone: 'chest', g: 'cloth', fill: 'dark', pts: fGileDark },
        { bone: 'chest', g: 'cloth', fill: 'linoDark', pts: [[5, 139], [6.6, 139], [6.6, 137.4], [5, 137.4]] },
        { bone: 'chest', g: 'cloth', fill: 'linoDark', pts: [[5.8, 131], [7.4, 131], [7.4, 129.4], [5.8, 129.4]] },
        { bone: 'chest', g: 'cloth', fill: 'linoDark', pts: [[6.2, 123], [7.8, 123], [7.8, 121.4], [6.2, 121.4]] }
      );
    } else {
      parts.push(
        { bone: 'chest', g: 'cloth', fill: 'linoDark', pts: [[-10.6, 118], [-11.8, 132], [-10.8, 144], [-7, 144], [-7.4, 128]] },
        { bone: 'chest', g: 'cloth', fill: 'scollo', pts: [[2.6, 149], [6.2, 145], [5.4, 138], [2.2, 144]] }
      );
    }
    if (o.grembiule) {
      parts.push(
        { bone: 'chest', g: 'cloth', fill: 'grem', pts: [[-3, 108], [9.6, 108], [9.8, 136], [-1.2, 136]] },
        { bone: 'chest', g: 'cloth', fill: 'gremDark', pts: [[-3, 108], [-1.2, 136], [1, 136], [0, 108]] },
        { bone: 'pelvis', g: 'hem', fill: 'grem', pts: [[-9.6, 104], [11.6, 104], [12.4, 62], [-9.4, 62]] },
        { bone: 'pelvis', g: 'hem', fill: 'gremDark', pts: [[-9.6, 104], [-4, 104], [-3.8, 62], [-9.4, 62]] }
      );
    }
    if (o.fascia !== false) {
      parts.push(
        { bone: 'pelvis', g: 'hem', fill: 'fascia', pts: [[-11.6, 99.4], [-10.6, 108.6], [10.8, 108.4], [11.6, 99.2]] },
        { bone: 'pelvis', g: 'hem', fill: 'fasciaDark', pts: [[-11.6, 99.4], [-11, 103], [11.2, 102.8], [11.6, 99.2]] }
      );
      if (o.coda) parts.push({ bone: 'pelvis', g: 'hem', fill: 'fascia', pts: [[-9.6, 100], [-6.2, 100], [-8.8, 82], [-11.8, 83]] });
    }
    if (o.chiavi) {
      parts.push(
        { bone: 'pelvis', g: 'hem', fill: 'oro', pts: [[4, 101], [7.6, 101], [7.6, 96], [4, 96]] },
        { bone: 'pelvis', g: 'hem', fill: 'oro', pts: [[4.4, 96], [5.8, 96], [5.4, 86], [4, 86]] },
        { bone: 'pelvis', g: 'hem', fill: 'oro', pts: [[6, 96], [7.4, 96], [8.2, 87], [6.8, 87]] }
      );
    }
    parts.push(
      { bone: 'upperArm', g: 'cloth', fill: 'lino', pts: join(arc(SH[0], SH[1], 7.2, 180, 0, 4), [5.8, 136], [5.4, 122.4], [-7.6, 121.6], [-8.6, 134]) },
      { bone: 'upperArm', g: 'cloth', fill: 'linoDark', pts: [[5.7, 125], [5.4, 121], [-7.6, 120.2], [-7.7, 124.2]] }
    );
    return { label: label, pal: pal, parts: parts };
  }
  R.GARMENTS.top.camiciotto = camiciotto('Camiciotto e gilè', { lino: '#CFC7B2', linoDark: '#AFA791', main: '#6B4B33', dark: '#4F3725', fascia: '#8E3B2E', fasciaDark: '#6C2B21' });
  R.GARMENTS.top.camiciotto_blu = camiciotto('Camiciotto e gilè scuro', { lino: '#C4BDAA', linoDark: '#A39C89', main: '#3E4654', dark: '#2C323E', fascia: '#3F5F7A', fasciaDark: '#2E475C' });
  R.GARMENTS.top.camiciotto_ocra = camiciotto('Camiciotto e gilè ocra', { lino: '#D2C8B0', linoDark: '#B0A68E', main: '#7B5F3B', dark: '#5C462A', fascia: '#6E4234', fasciaDark: '#523025' });
  R.GARMENTS.top.camiciotto_oste = camiciotto('Grembiule da oste', { lino: '#D4CCB6', linoDark: '#B2AA94', main: '#734B30', dark: '#563722', grem: '#E4DCC6', gremDark: '#C4BBA4', fascia: '#7E352A', fasciaDark: '#5E261E' }, { grembiule: true });
  R.GARMENTS.top.camiciotto_pesce = camiciotto('Grembiule cerato', { lino: '#C5BEAA', linoDark: '#A49D8A', main: '#465048', dark: '#323A34', grem: '#5B6454', gremDark: '#444C3F', fascia: '#3B4236', fasciaDark: '#282E24' }, { grembiule: true });
  R.GARMENTS.top.camiciotto_nostromo = camiciotto('Maglia da nostromo', { lino: '#DBD4C0', linoDark: '#B8B19D', riga: '#3A4E68', main: '#313E50', dark: '#222B38', fascia: '#9A382C', fasciaDark: '#74281E' }, { righe: true, coda: true });
  R.GARMENTS.top.camicia_prigioniero = camiciotto('Camicia sgualcita', { lino: '#C8BFA8', linoDark: '#9D937D', scollo: '#A67A5A', fascia: '#5A4A3A', fasciaDark: '#44372B' }, { senzaGile: true, fascia: true });
  R.GARMENTS.top.tunica_carceriere = camiciotto('Casacca con le chiavi', { lino: '#B9B09B', linoDark: '#968D7A', main: '#4A433B', dark: '#342E28', fascia: '#2E2620', fasciaDark: '#1E1814', oro: '#C4A05A' }, { chiavi: true });

  /* ---------------- brache e braghe ---------------- */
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
  R.GARMENTS.bottom.braghe = {
    label: 'Braghe da lavoro', pal: { main: '#6E6A5C', dark: '#565245', light: '#858170' },
    parts: [
      { bone: 'pelvis', g: 'cloth', fill: 'main', pts: S.trPelvis }, { bone: 'pelvis', g: 'cloth', fill: 'dark', pts: S.trPelvisBack },
      { bone: 'shin', g: 'cloth', fill: 'main', pts: join(arc(K[0], K[1], 6.8, 180, 0, 3), [6.8, 40], [7, 26], [-7, 25], [-8, 36], [-7.6, 45]) },
      { bone: 'shin', g: 'cloth', fill: 'dark', pts: [[-7.6, 45], [-8, 36], [-7, 25], [-3.6, 25.4], [-4, 38], [-4.4, 47]] },
      { bone: 'thigh', g: 'cloth', fill: 'main', pts: S.trThigh }, { bone: 'thigh', g: 'cloth', fill: 'dark', pts: S.trThighBack }
    ]
  };

  /* ---------------- scarpe e stivali ---------------- */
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

  /* ---------------- copricapi storici del posto `head` (per `io` e comparse) ---------------- */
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
  window.Costumi = {
    io: { abito: { top: 'giubba', bottom: 'brache', shoes: 'scarpe', head: 'nuca', body: 'base' }, scala: [1, 1] },
    bressan: { abito: { top: 'toga', bottom: 'gonna', shoes: 'scarpe', body: 'bressan' }, scala: [0.97, 0.95] },
    capitano1: { abito: { top: 'giubba_blu', bottom: 'brache_stivali', shoes: 'stivali', body: 'capitano1' }, scala: [1.05, 1.02] },
    capitano2: { abito: { top: 'giubba_verde', bottom: 'brache_ocra', shoes: 'stivali', body: 'capitano2' }, scala: [1, 0.99] },
    facchino: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'zoccoli', body: 'facchino' }, scala: [1.14, 1.03] },
    facchino2: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'facchino2' }, scala: [1.06, 0.98] },
    pescivendolo: { abito: { top: 'camiciotto_pesce', bottom: 'braghe', shoes: 'zoccoli', body: 'pescivendolo' }, scala: [1.07, 0.98] },
    carceriere: { abito: { top: 'tunica_carceriere', bottom: 'braghe', shoes: 'zoccoli', body: 'carceriere' }, scala: [1, 0.96] },
    matteo: { abito: { top: 'camicia_prigioniero', bottom: 'brache', shoes: 'scarpe', body: 'matteo' }, scala: [0.93, 0.98] },
    lucia: { abito: { top: 'corpetto_lucia', bottom: 'gonna_lucia', shoes: 'scarpe', body: 'lucia' }, scala: [0.91, 0.93] },
    zeno: { abito: { top: 'camiciotto_oste', bottom: 'brache', shoes: 'scarpe', body: 'zeno' }, scala: [1.13, 0.98] },
    teodoro: { abito: { top: 'giubba_teodoro', bottom: 'brache_stivali', shoes: 'stivali', body: 'teodoro' }, scala: [0.98, 1] },
    serra: { abito: { top: 'giubba_serra', bottom: 'brache_stivali', shoes: 'stivali', body: 'serra' }, scala: [1.02, 1] },
    nostromo: { abito: { top: 'camiciotto_nostromo', bottom: 'braghe', shoes: 'stivali', body: 'nostromo' }, scala: [1.08, 1] },
    ufficiale: { abito: { top: 'giubba_ufficiale', bottom: 'brache_stivali', shoes: 'stivali', body: 'ufficiale' }, scala: [1.02, 1.01] },
    guardiano: { abito: { top: 'giubba_guardiano', bottom: 'brache_stivali', shoes: 'stivali', body: 'guardiano' }, scala: [1.06, 0.97] },
    marinaio1: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'marinaio1' }, scala: [1.08, 1] },
    marinaio2: { abito: { top: 'camiciotto_ocra', bottom: 'brache_ocra', shoes: 'scarpe', body: 'marinaio2' }, scala: [1, 0.97] },
    /* comparse di sfondo senza dialoghi ravvicinati */
    marinaio3: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'stivali', head: 'zucchetto', body: 'grigio' }, scala: [1.04, 1.01] },
    scaricatore1: { abito: { top: 'camiciotto_ocra', bottom: 'brache', shoes: 'zoccoli', head: 'cappello', body: 'nero' }, scala: [1.12, 1.02] },
    scaricatore2: { abito: { top: 'camiciotto', bottom: 'braghe', shoes: 'zoccoli', head: 'berretto_blu', body: 'rasato' }, scala: [1.06, 0.98] },
    ubriaco: { abito: { top: 'camiciotto_blu', bottom: 'braghe', shoes: 'zoccoli', body: 'anziano' }, scala: [1.02, 0.96] },
    pescatore: { abito: { top: 'camiciotto_blu', bottom: 'brache_ocra', shoes: 'zoccoli', head: 'zucchetto', body: 'anziano' }, scala: [1, 0.95] },
    avventore: { abito: { top: 'giubba_verde', bottom: 'brache', shoes: 'scarpe', head: 'cappello', body: 'grigio' }, scala: [1, 1] }
  };
})();
