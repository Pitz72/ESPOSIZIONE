/* La banchina (scena pilota chiaroscuro): il lungomare del porto seicentesco (capitaneria, vicolo,
 * taverna del Gallo Rosso, scalinata e chiesa dei marinai, mercato del pesce, torre della guardia)
 * e il molo in legno fino alla Santa Rita ormeggiata in fondo. */
(function () {
  'use strict';
  var K = Palco, r = K.r, pg = K.pg, pa = K.pa, ci = K.ci, ell = K.ell, el = K.el, set = K.set;
  var D = 1.55, WD = 2800, MOLO = 1380, W = Math.round(WD * D);
  function cm(v) { return Math.round(v * D); }
  function inScala(html) { return '<g transform="scale(' + D + ')">' + html + '</g>'; }
  function puntiCm(o) { var q = {}, k, p; for (k in o) { p = o[k]; q[k] = { x: cm(p.x), y: cm(p.y), w: cm(p.w), h: cm(p.h), nome: p.nome, sta: cm(p.sta), dir: p.dir }; } return q; }
  function arriviCm(o) { var q = {}, k; for (k in o) q[k] = [cm(o[k][0]), o[k][1]]; return q; }

  /* ---------- pezzi architettonici e arredi ---------- */
  function finestraCap(x, y, w, h, o) {
    o = o || {};
    var s = '';
    if (o.timpano) {
      s += pg((x - 9) + ',' + (y - 8) + ' ' + (x + w + 9) + ',' + (y - 8) + ' ' + (x + w * 0.5) + ',' + (y - 20), '#C6BBA2') +
        pg((x - 5) + ',' + (y - 9) + ' ' + (x + w + 5) + ',' + (y - 9) + ' ' + (x + w * 0.5) + ',' + (y - 17), '#8E8470') +
        r(x - 9, y - 9, w + 18, 4, '#DDD4BE');
    } else {
      s += r(x - 7, y - 10, w + 14, 5, '#D8CEB8') + r(x - 7, y - 5, w + 14, 2, '#6E6556', ' opacity=".35"');
    }
    s += r(x - 5, y - 5, w + 10, h + 10, '#D4CAB2') + r(x - 3, y - 3, w + 6, h + 6, '#9B907A') +
      r(x, y, w, h, o.vetro || 'url(#ban-vetroGiorno)') + r(x, y, w, h, 'url(#patVetro)', ' opacity=".75"') +
      r(x, y, w, 4, '#080A0E', ' opacity=".45"') +
      pg(x + ',' + y + ' ' + (x + w * 0.48) + ',' + y + ' ' + x + ',' + (y + h * 0.62), '#DCE6F2', ' opacity=".14"') +
      r(x + w / 2 - 1.5, y, 3, h, '#DED5C0') + r(x, y + h * 0.48, w, 2.5, '#DED5C0');
    if (o.persiana) {
      s += r(x - 13, y, 11, h, '#44594C') + r(x - 13, y, 3, h, '#314237');
      for (var j = 4; j < h - 4; j += 5) s += r(x - 11.5, y + j, 8, 1.4, '#2A382E');
    }
    if (o.grate) {
      for (var i = 1; i <= 4; i++) s += r(x + w * i / 5 - 0.9, y, 1.8, h, '#332F2A');
      s += r(x, y + h * 0.5, w, 1.8, '#332F2A');
    }
    return s + r(x - 8, y + h + 4, w + 16, 4.5, '#C8BDA4') +
      r(x - 6, y + h + 8.5, 6, 4, '#9B907A') + r(x + w, y + h + 8.5, 6, 4, '#9B907A') +
      pg((x - 7) + ',' + (y + h + 8.5) + ' ' + (x + w + 7) + ',' + (y + h + 8.5) + ' ' + (x + w + 4) + ',' + (y + h + 15) + ' ' + (x - 4) + ',' + (y + h + 15), '#000', ' opacity=".22"');
  }
  function bitta(x) {
    return pg((x - 10.5) + ',-6 ' + (x - 7.5) + ',-25 ' + (x - 12.5) + ',-31 ' + (x + 12.5) + ',-31 ' + (x + 7.5) + ',-25 ' + (x + 10.5) + ',-6', '#2D2A27') +
      pg((x - 8.5) + ',-6 ' + (x - 6) + ',-24 ' + (x - 1) + ',-24 ' + (x - 1) + ',-6', '#56504A', ' opacity=".55"') +
      r(x - 12.5, -33, 25, 3.5, '#4A443E') + r(x - 11, -33, 10, 1.3, '#8A8176');
  }
  function palo(x, alto) {
    return r(x - 3.8, -alto, 7.6, alto - 4, '#3F2E20') + r(x - 3.8, -alto, 2.5, alto - 4, '#644B36') +
      r(x - 4, -alto - 2, 26, 4, '#24201C') + pa('M' + (x + 3) + ' ' + (-alto + 14) + 'Q' + (x + 10) + ' ' + (-alto + 4) + ' ' + (x + 18) + ' ' + (-alto), 'none', ' stroke="#24201C" stroke-width="2"') +
      '<g transform="translate(' + (x + 19) + ' ' + (-alto + 2) + ')">' + K.lanternaSvg({ scala: 0.72, accesa: true }) + '</g>';
  }
  function coppiGronda(x0, x1, y, pass) {
    var s = '';
    for (var x = x0; x < x1; x += pass) {
      s += '<path d="M' + x + ' ' + y + 'Q' + (x + pass * 0.5) + ' ' + (y + 5.5) + ' ' + (x + pass) + ' ' + y + 'Z" fill="#6E3524"/>' +
        '<path d="M' + (x + 1.5) + ' ' + y + 'Q' + (x + pass * 0.5) + ' ' + (y + 3.2) + ' ' + (x + pass - 1.5) + ' ' + y + '" fill="#B06244" opacity=".6"/>';
    }
    return s;
  }
  function travetti(x0, x1, y, pass) {
    var s = '';
    for (var x = x0; x < x1; x += pass) {
      s += r(x, y, 5, 6, '#3B281B') + pg((x + 5) + ',' + y + ' ' + (x + 10) + ',' + y + ' ' + (x + 5) + ',' + (y + 7), '#000', ' opacity=".28"');
    }
    return s;
  }
  function veliero(x, y, sc, sf) {
    var t = '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' +
      pg('-20,0 20,0 16,6 -16,6', '#2A3442') + pg('-12,0 18,0 16,3 -10,3', '#49586C', ' opacity=".55"') +
      r(-0.8, -42, 1.6, 42, '#2B231D') + r(-11, -30, 22, 1.2, '#2B231D') + r(-9, -18, 18, 1.2, '#2B231D') +
      pg('-10,-29 10,-29 8,-19 -8,-19', '#D6CEBA') + pg('-1,-29 10,-29 8,-19 -1,-19', '#EFE8D4') +
      pg('-11,-17 11,-17 9,-5 -9,-5', '#CEC5AF') + pg('0,-17 11,-17 9,-5 0,-5', '#EAE2CC') +
      pg('1,-39 14,-20 1,-20', '#E5DEC8') +
      pg('-14,8 14,8 8,24 -8,24', sf || '#FFFFFF', ' opacity=".12"') + '</g>';
    return t;
  }

  K.definisci('banchina', {
    W: W, limiti: [cm(70), cm(2690)], parLontano: 0.1, parMedio: 0.42, parVicino: 1.3,
    suolo: 18,
    punti: puntiCm({
      capitaneria: { x: 192, y: -196, w: 100, h: 196, nome: 'La capitaneria del porto', sta: 242 },
      vicolo: { x: 424, y: -250, w: 92, h: 250, nome: 'Il vicolo dei magazzini', sta: 470 },
      gallo: { x: 630, y: -150, w: 80, h: 150, nome: 'La taverna del Gallo', sta: 670 },
      scalinata: { x: 904, y: -230, w: 92, h: 230, nome: 'La scalinata della chiesa dei marinai', sta: 950 },
      facchini: { x: 1150, y: -200, w: 130, h: 200, nome: 'I facchini', sta: 1132, dir: 1 },
      torre: { x: 1282, y: -130, w: 66, h: 130, nome: 'La torre della guardia', sta: 1315 },
      reti: { x: 1450, y: -200, w: 230, h: 150, nome: 'Le reti', sta: 1560 },
      gru: { x: 1790, y: -310, w: 220, h: 300, nome: 'La gru', sta: 1760, dir: 1 },
      passerella: { x: 2486, y: -200, w: 136, h: 200, nome: 'La passerella della Santa Rita', sta: 2466, dir: 1 },
      fila: { x: 2404, y: -132, w: 76, h: 132, nome: 'I facchini col carico', sta: 2392, dir: 1 },
      nostromo: { x: 2524, y: -118, w: 46, h: 118, nome: 'Chi conta le casse', sta: 2470, dir: 1 },
      portello: { x: 2752, y: -178, w: 42, h: 44, nome: 'Il portello sul fianco', sta: 2686, dir: 1 },
      cima: { x: 2776, y: -118, w: 24, h: 156, nome: 'La cima dell\'ancora', sta: 2690, dir: 1 },
      indietro: { x: 1376, y: -124, w: 72, h: 124, nome: 'Verso il porto', sta: 1410 },
      santarita: { x: 2250, y: -290, w: 230, h: 170, nome: 'La Santa Rita', sta: 2230, dir: 1 }
    }),
    posizioneDi: function (id) { return id === 'matteo' ? cm(2470) : null; },
    entra: arriviCm({ inizio: [820, 1], capitaneria: [242, 1], vicolo: [470, 1], gallo: [670, 1], scalinata: [950, 1], torre: [1315, 1], passerella: [2440, -1] }),

    costruisci: function (L, P) {
      var s, i, x;

      /* ----- lontano: mare sfumato, colline a tre piani, faro con fascio orizzontale e 3 velieri ----- */
      s = '<defs>' +
        '<linearGradient id="ban-mareG" x1="0" y1="0" x2="0" y2="1"><stop id="ban-ms0" offset="0" stop-color="#8AB4D2"/><stop id="ban-ms1" offset=".28" stop-color="#547496"/><stop id="ban-ms2" offset="1" stop-color="#1E3046"/></linearGradient>' +
        '<linearGradient id="ban-acquaG" x1="0" y1="0" x2="0" y2="1"><stop id="ban-as0" offset="0" stop-color="#4A7498"/><stop id="ban-as1" offset=".38" stop-color="#2D4B68"/><stop id="ban-as2" offset="1" stop-color="#121F2D"/></linearGradient>' +
        '<linearGradient id="ban-muroCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DED3BD"/><stop offset=".58" stop-color="#C5B99F"/><stop offset="1" stop-color="#9A8E76"/></linearGradient>' +
        '<linearGradient id="ban-muroGal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6C99B"/><stop offset=".52" stop-color="#CEA775"/><stop offset="1" stop-color="#9E7B53"/></linearGradient>' +
        '<linearGradient id="ban-muroPesce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BC7860"/><stop offset=".55" stop-color="#9E5B46"/><stop offset="1" stop-color="#764030"/></linearGradient>' +
        '<linearGradient id="ban-muroTorre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#867E6D"/><stop offset=".35" stop-color="#ABA28F"/><stop offset=".85" stop-color="#C7BEB0"/><stop offset="1" stop-color="#9E9686"/></linearGradient>' +
        '<linearGradient id="ban-tettoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A3324"/><stop offset=".5" stop-color="#964C37"/><stop offset="1" stop-color="#783A2A"/></linearGradient>' +
        '<linearGradient id="ban-scafoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B4C35"/><stop offset=".45" stop-color="#4A3222"/><stop offset="1" stop-color="#22160E"/></linearGradient>' +
        '<linearGradient id="ban-pietraBan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#988F7E"/><stop offset=".5" stop-color="#B0A694"/><stop offset="1" stop-color="#C8BEA9"/></linearGradient>' +
        '<linearGradient id="ban-muroMare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#585044"/><stop offset=".45" stop-color="#786F60"/><stop offset="1" stop-color="#494238"/></linearGradient>' +
        '<linearGradient id="ban-legnoMolo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C5E3E"/><stop offset=".5" stop-color="#967450"/><stop offset="1" stop-color="#AA855C"/></linearGradient>' +
        '<linearGradient id="ban-vicoloG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14131A"/><stop offset=".6" stop-color="#2B2C3C"/><stop offset="1" stop-color="#4B4C5A"/></linearGradient>' +
        '<linearGradient id="ban-faroConoG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF2C8" stop-opacity=".68"/><stop offset=".5" stop-color="#FFE096" stop-opacity=".22"/><stop offset="1" stop-color="#FFD478" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="ban-vetroNotte" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#FFF1BD"/><stop offset=".45" stop-color="#FFBB56"/><stop offset="1" stop-color="#C66E24"/></radialGradient>' +
        '<linearGradient id="ban-vetroGiorno" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#242E3E"/><stop offset=".5" stop-color="#344256"/><stop offset="1" stop-color="#1A222E"/></linearGradient>' +
        '<linearGradient id="ban-ombraAlto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C0907" stop-opacity=".46"/><stop offset="1" stop-color="#0C0907" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="ban-umido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1C16" stop-opacity="0"/><stop offset="1" stop-color="#181712" stop-opacity=".34"/></linearGradient>' +
        '<clipPath id="ban-clipGallo"><ellipse cx="749" cy="-168" rx="19.5" ry="14"/></clipPath>' +
        '</defs>' +
        r(-300, -78, 2600, 180, 'url(#ban-mareG)') +
        r(-300, -78, 2600, 2.8, '#FFF4DA', ' opacity=".42"') +
        /* colline costiere in 3 piani di profondità */
        pg('580,-78 690,-92 820,-104 940,-116 1080,-108 1220,-90 1390,-78', '#A8B2C2', ' opacity=".55"') +
        pg('720,-78 830,-100 940,-114 1025,-128 1120,-116 1220,-96 1350,-84 1520,-78', '#7C8BA0', ' opacity=".85"') +
        pg('840,-78 920,-94 1005,-118 1068,-118 1140,-96 1240,-84 1340,-78', '#526074') +
        /* fortezza / borgo lontano sul crinale + frangiflutti del faro */
        r(972, -124, 16, 8, '#667386') + r(976, -129, 6, 6, '#5A677A') +
        r(1010, -82, 74, 4.5, '#465264') +
        pg('1040,-118 1043,-156 1055,-156 1058,-118', '#D8D0BE') +
        r(1041, -138, 16, 6, '#94483A') + r(1043, -156, 5, 38, '#EEE7D6') +
        r(1039, -160, 20, 4.5, '#2E2A26') + r(1043, -168, 12, 8, '#FFEAB8') + pg('1041,-168 1057,-168 1049,-176', '#2A2622') +
        veliero(442, -80, 0.92) + veliero(622, -79, 0.65) + veliero(1182, -79, 0.55);
      L.lontano.innerHTML = inScala(s);
      P.faro = K.lume(L, 0, 0, { raggio: 82, giu: 0, grad: 'gFreddo', senzaFiamma: true, lontano: true });
      P.faroCono = el('polygon', { points: '0,0 1,1 2,2', fill: 'url(#ban-faroConoG)', opacity: 0 }, L.baglioriLontano);

      /* ----- medio: tetti del paese dietro capitaneria/gallo (ancorati in basso, cielo pulito dietro la chiesa) e alberature oltre il molo ----- */
      s = pg('-200,-160 -200,-232 -90,-232 -90,-246 10,-246 10,-234 90,-234 90,-248 180,-248 180,-236 260,-236 260,-252 350,-252 350,-238 420,-238 420,-160', '#5E5346') +
        pg('248,-252 305,-270 362,-252', '#522E22') + pg('172,-236 215,-250 266,-236', '#4A291E') +
        r(456, -246, 46, 86, '#7C7160') + r(456, -246, 12, 86, '#695F50') +
        pg('450,-246 508,-246 479,-272', '#5C3224') + r(478, -284, 2, 14, '#2A2520') + r(474, -280, 10, 2, '#2A2520');
      var rnd = K.rng(7);
      for (i = 0; i < 6; i++) {
        x = 1480 + i * 102 + rnd() * 28; var h = 135 + rnd() * 98;
        s += r(x, -h - 14, 4, h, '#42342A') + r(x - 26, -h + 12, 56, 3, '#42342A') +
          pg((x - 24) + ',' + (-h + 15) + ' ' + (x + 28) + ',' + (-h + 15) + ' ' + (x + 20) + ',' + (-h + 26) + ' ' + (x - 18) + ',' + (-h + 26), '#D8CFB8') +
          '<path d="M' + (x + 2) + ' ' + (-h - 10) + 'L' + (x - 30) + ' -14M' + (x + 2) + ' ' + (-h - 10) + 'L' + (x + 34) + ' -14" stroke="#362A22" stroke-width=".8" fill="none"/>';
      }
      L.medio.innerHTML = inScala(s);

      /* ----- fondo: acqua ampliata, banchina in pietra/legno, facciate ricche dentro [-264, -10] ----- */
      s = '';
      /* fascia d'acqua su cui poggiano molo e muro a mare */
      s += r(-140, 32, WD + 280, 62, 'url(#ban-acquaG)') + '<g id="ban-onde" fill="#C4DCF0" opacity=".48" transform="scale(' + (1 / D) + ')"></g>';

      /* raccordo a sinistra della capitaneria */
      s += r(-140, -250, 180, 240, '#B2A790') + r(-140, -250, 180, 240, 'url(#patIntonaco)') +
        r(-140, -256, 180, 8, '#8E8470') + r(-140, -248, 180, 8, 'url(#ban-ombraAlto)') +
        r(-140, -54, 180, 44, '#928872') + r(-140, -54, 180, 44, 'url(#patPietra)', ' opacity=".55"') +
        r(-140, -34, 180, 24, 'url(#ban-umido)') +
        finestraCap(-70, -142, 46, 68, { grate: true }) + finestraCap(-70, -230, 46, 44);

      /* LA CAPITANERIA (x: 40..420, top cornice: -258) */
      s += r(40, -250, 380, 240, 'url(#ban-muroCap)') + r(40, -250, 380, 240, 'url(#patIntonaco)') +
        r(40, -54, 380, 44, '#9E947D') + r(40, -54, 380, 44, 'url(#patPietra)', ' opacity=".6"') +
        r(40, -34, 380, 24, 'url(#ban-umido)') +
        /* cornicione modanato a 3 fasce + mensole scolpite + marcapiano */
        r(36, -262, 388, 6, '#CFC5AE') + r(38, -256, 384, 5, '#B4AA92') + r(40, -251, 380, 11, 'url(#ban-ombraAlto)');
      for (x = 50; x < 412; x += 26) s += r(x, -251, 5, 6, '#A39982') + r(x + 1, -251, 3, 2, '#DED4BE');
      s += r(40, -176, 380, 8, '#B8AD94') + r(40, -176, 380, 2, '#DFD5BE') + r(40, -168, 380, 5, 'url(#ban-ombraAlto)');
      /* bugnato d'angolo a cuscino */
      for (i = 0; i < 8; i++) {
        var bw = i % 2 ? 22 : 14, by = -246 + i * 24;
        s += r(40, by, bw, 22, '#B8AE96') + r(40, by, bw, 2.5, '#DED4BC') + r(40, by + 20, bw, 2, '#7D7462') +
          r(420 - bw, by, bw, 22, '#B8AE96') + r(420 - bw, by, bw, 2.5, '#DED4BC') + r(420 - bw, by + 20, bw, 2, '#7D7462');
      }
      /* portale ad arco monumentale con conci radiali, lunetta con rosta, battenti a cassettoni e gradini */
      s += pg('184,-10 184,-138 196,-164 218,-180 242,-184 266,-180 288,-164 300,-138 300,-10', '#8A806E') +
        pg('192,-138 202,-158 220,-172 242,-176 264,-172 282,-158 292,-138', 'none', ' stroke="#5A5246" stroke-width="1.2"') +
        pg('234,-184 250,-184 247,-170 237,-170', '#B2A892') +
        pg('198,-10 198,-134 207,-154 225,-166 242,-169 259,-166 277,-154 286,-134 286,-10', '#4A3121') +
        r(198, -134, 88, 124, 'url(#patLegnoV)', ' opacity=".48"') +
        /* rosta in ferro nella lunetta */
        pg('200,-134 209,-152 225,-164 242,-167 259,-164 275,-152 284,-134', '#1E1814') +
        '<path d="M242 -134V-166M242 -134L214 -150M242 -134L224 -161M242 -134L270 -150M242 -134L260 -161" stroke="#5A544C" stroke-width="1.4" fill="none"/>' +
        r(200, -135, 84, 3, '#2E2016') + r(241, -134, 2.4, 124, '#241810') +
        r(206, -124, 28, 36, '#3D2719') + r(250, -124, 28, 36, '#3D2719') +
        r(206, -74, 28, 48, '#3D2719') + r(250, -74, 28, 48, '#3D2719') +
        ci(232, -82, 3.4, '#C9AF6E') + ci(252, -82, 3.4, '#C9AF6E') +
        r(176, -16, 132, 6, '#B8AE96') + r(168, -10, 148, 4, '#A69C86') +
        /* paracarri in pietra e pluviale */
        r(172, -32, 9, 22, '#968C78') + ci(176.5, -32, 4.5, '#B2A892') +
        r(303, -32, 9, 22, '#968C78') + ci(307.5, -32, 4.5, '#B2A892') +
        r(406, -252, 6.5, 242, '#5E5950') + r(406, -252, 2.2, 242, '#888278') + r(412.5, -252, 3, 242, '#000', ' opacity=".2"') +
        r(402, -120, 14, 5, '#4A453E') + r(402, -206, 14, 5, '#4A453E') +
        /* targa CAPITANERIA e stemma */
        pg('226,-218 258,-218 258,-198 242,-186 226,-198', '#8E3628') + pg('228,-216 256,-216 256,-199 242,-189 228,-199', 'none', ' stroke="#D9B56A" stroke-width="1.3"') +
        r(240, -213, 4, 18, '#E2BE74') + r(234, -207, 16, 4, '#E2BE74') +
        r(188, -244, 108, 20, '#2B2723') + '<rect x="190" y="-242" width="104" height="16" fill="none" stroke="#C9A45A" stroke-width="1"/>' +
        '<text x="242" y="-230.5" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.6" fill="#F0E6CC">CAPITANERIA</text>' +
        finestraCap(84, -142, 50, 70, { grate: true, timpano: true }) + finestraCap(346, -142, 50, 70, { grate: true, timpano: true }) +
        finestraCap(84, -230, 50, 44) + finestraCap(346, -230, 50, 44);

      /* IL VICOLO DEI MAGAZZINI (x: 420..520) — contrasto freddo in profondità */
      s += r(420, -256, 100, 246, 'url(#ban-vicoloG)') +
        pg('420,-10 520,-10 496,-48 444,-48', '#5E584E') + pg('420,-10 520,-10 496,-48 444,-48', 'url(#patSelciato)', ' opacity=".5"') +
        /* arco profondo interno e muro con pietra */
        pg('440,-48 440,-180 452,-204 470,-212 488,-204 500,-180 500,-48', '#1A1B24') +
        pg('454,-48 454,-146 470,-160 486,-146 486,-48', '#262838') +
        pg('420,-242 520,-242 520,-210 500,-228 470,-236 440,-228 420,-210', '#867C6A') +
        r(420, -258, 100, 22, '#9E947D') + r(420, -258, 100, 22, 'url(#patIntonaco)') +
        r(420, -258, 100, 6, '#B8AE96') +
        K.botte(430, -10, 32, '#5E432C') + K.cassa(482, -10, 26, 20, { colore: '#6E5338' });

      /* LA TAVERNA DEL GALLO ROSSO (x: 520..900) — PROTAGONISTA DELL'INQUADRATURA */
      s += /* comignolo con mattoni + tetto a coppi visibile entro [-260, -216] */
        r(554, -264, 22, 24, '#7E4230') + r(554, -264, 22, 24, 'url(#patMattoni)', ' opacity=".85"') +
        r(551, -265, 28, 4, '#5A3224') + r(554, -264, 6, 24, '#000', ' opacity=".25"') +
        pg('508,-216 912,-216 890,-256 530,-256', 'url(#ban-tettoG)') +
        pg('508,-216 912,-216 890,-256 530,-256', 'url(#patCoppi)') +
        coppiGronda(508, 910, -216, 12) +
        r(506, -218, 408, 6, '#5A3022') +
        /* parete in intonaco ocra caldo con chiazze di mattoni e fascia umida */
        r(520, -214, 380, 204, 'url(#ban-muroGal)') + r(520, -214, 380, 204, 'url(#patIntonaco)') +
        pg('544,-54 570,-57 578,-42 560,-36 540,-42', 'url(#patMattoni)', ' opacity=".72"') +
        pg('842,-58 872,-62 878,-46 854,-40 838,-46', 'url(#patMattoni)', ' opacity=".68"') +
        r(520, -34, 380, 24, 'url(#ban-umido)') +
        r(520, -214, 380, 12, 'url(#ban-ombraAlto)') + travetti(524, 898, -214, 28) +
        /* intelaiatura a graticcio in rovere con luci e ombre portate */
        r(520, -148, 380, 6, 'url(#ban-ombraAlto)') +
        r(520, -214, 10, 204, '#5E3F29') + r(890, -214, 10, 204, '#5E3F29') +
        r(520, -150, 380, 8, '#5E3F29') + r(520, -150, 380, 2, '#8A6342') +
        r(520, -214, 380, 6, '#5E3F29') +
        pg('530,-150 540,-150 598,-214 588,-214', '#5E3F29') +
        pg('890,-150 880,-150 822,-214 832,-214', '#5E3F29') +
        r(692, -214, 7, 64, '#5E3F29') + r(724, -214, 7, 64, '#5E3F29') +
        /* rampicante / vite sull'angolo destro */
        '<path d="M892 -10Q876 -58 886 -108Q894 -148 872 -184" stroke="#364829" stroke-width="2.4" fill="none"/>' +
        ci(884, -44, 5, '#3E5730') + ci(876, -58, 4.5, '#4F6C3D') + ci(888, -76, 5.2, '#354B28') + ci(878, -94, 4.4, '#4F6C3D') +
        ci(888, -118, 5, '#3E5730') + ci(880, -138, 4.2, '#5C7B47') + ci(878, -162, 4.6, '#3E5730') + ci(870, -180, 4, '#4F6C3D') +
        /* porta della taverna incassata con architrave scolpita e ferramenta */
        r(626, -148, 88, 138, '#3E291B') + r(632, -142, 76, 132, '#563926') + r(632, -142, 76, 132, 'url(#patLegnoV)', ' opacity=".52"') +
        r(626, -148, 88, 6, '#2A1B11') + r(669, -142, 2.2, 132, '#24170E') +
        r(638, -134, 26, 42, '#442C1C') + r(676, -134, 26, 42, '#442C1C') +
        r(638, -82, 26, 58, '#442C1C') + r(676, -82, 26, 58, '#442C1C') +
        r(634, -124, 34, 3.5, '#26211D') + r(634, -52, 34, 3.5, '#26211D') +
        ci(661, -74, 3, '#D4B66E') + r(626, -14, 88, 4, '#8A7E6A') +
        /* 3 finestre piano terra incassate con stipiti in legno, vetri piombati e davanzali */
        [554, 738, 818].map(function (fx) {
          return r(fx - 3, -121, 66, 58, '#3E291B') + r(fx, -118, 60, 52, '#2B221C') + r(fx, -118, 60, 52, 'url(#patVetro)') +
            pg(fx + ',-118 ' + (fx + 26) + ',-118 ' + fx + ',-88', '#DCE6F2', ' opacity=".09"') +
            r(fx + 29, -118, 2.4, 52, '#5E3F29') + r(fx, -94, 60, 2.4, '#5E3F29') +
            r(fx - 5, -66, 70, 5, '#6B4B33') + r(fx - 4, -61, 68, 4, '#000', ' opacity=".25"');
        }).join('') +
        /* finestre piano superiore con persiane a lamelle e vasetto */
        r(598, -202, 42, 42, '#4F6A5A') + r(618, -202, 2, 42, '#34473C') +
        r(776, -202, 20, 42, '#4F6A5A') + r(798, -202, 22, 42, '#1C2228') + pg('798,-202 818,-199 818,-163 798,-160', '#455D4F') +
        pg('786,-160 794,-160 793,-152 787,-152', '#A65438') + ci(790, -162, 4, '#466134') +
        /* INSEGNA DEL GALLO ROSSO DIPINTA + staffa in ferro battuto + catenelle */
        r(708, -195, 58, 3.5, '#24201C') + pa('M710 -192Q722 -180 738 -192', 'none', ' stroke="#24201C" stroke-width="1.8"') +
        pa('M749 -195Q758 -203 766 -195', 'none', ' stroke="#24201C" stroke-width="1.4"') +
        r(736, -192, 1.8, 9, '#24201C') + r(760, -192, 1.8, 9, '#24201C') +
        ell(749, -168, 22.5, 16.5, '#261C14') +
        '<image href="img/insegna_gallo.png" x="727.5" y="-184" width="43" height="32" preserveAspectRatio="xMidYMid slice" clip-path="url(#ban-clipGallo)"/>' +
        '<ellipse cx="749" cy="-168" rx="20" ry="14.5" fill="none" stroke="#C89E4C" stroke-width="1.4"/>' +
        '<ellipse cx="749" cy="-168" rx="22.5" ry="16.5" fill="none" stroke="#241B14" stroke-width="1.1"/>' +
        /* botti, boccali sulla botte, panca e sacco davanti al Gallo */
        K.botte(846, -10, 48) + K.botte(872, -10, 38) +
        r(852, -64, 5, 6, '#90969E') + r(860, -63, 4.5, 5, '#A8AEB6') +
        r(554, -34, 64, 5, '#6B4B33') + r(554, -34, 64, 1.6, '#96704F') + r(560, -29, 4, 19, '#4D3321') + r(608, -29, 4, 19, '#4D3321') +
        r(558, -29, 54, 4, '#000', ' opacity=".22"');

      /* LA SCALINATA E LA CHIESA DEI MARINAI (x: 900..1000) — cielo vero aperto dietro! */
      s += /* cipressi ai lati della chiesa sul poggio */
        pa('M916 -160Q908 -196 914 -236Q920 -196 918 -160Z', '#263826') + pa('M914 -236Q918 -196 918 -160L915 -160Z', '#354C34', ' opacity=".7"') +
        pa('M986 -160Q980 -194 985 -232Q992 -194 989 -160Z', '#263826') +
        /* facciata completa della chiesa dei marinai (y = -258..-160) */
        pg('922,-220 978,-220 950,-248', '#C6B79E') +
        pg('926,-220 974,-220 950,-244', '#DDD1B8') +
        r(922, -220, 56, 58, '#D8CCB4') + r(922, -220, 56, 58, 'url(#patIntonaco)') +
        r(922, -220, 6, 58, '#BFB29A') + r(972, -220, 6, 58, '#BFB29A') +
        r(949, -258, 2.2, 12, '#8F846E') + r(945, -254, 10, 2, '#8F846E') +
        ci(950, -206, 8, '#3B485A', ' stroke="#8E826C" stroke-width="1.6"') +
        '<path d="M942 -206H958M950 -214V-198M944 -212L956 -200M956 -212L944 -200" stroke="#A69980" stroke-width=".8"/>' +
        pg('940,-162 940,-188 950,-195 960,-188 960,-162', '#442D1E') + r(949.5, -194, 1, 32, '#281A10') +
        /* balaustra in cima e muretti laterali della scalinata */
        r(900, -162, 10, 152, '#A29680') + r(990, -162, 10, 152, '#A29680') +
        r(900, -162, 100, 6, '#C4B79E') + r(900, -156, 100, 4, '#7E7462') +
        /* nicchia votiva sul muretto sinistro */
        pg('902,-96 902,-112 905,-115 908,-112 908,-96', '#2A221C') + ci(905, -104, 1.4, '#FFD688') +
        '<path d="M909 -10L909 -156" stroke="#2D2925" stroke-width="1.4" fill="none"/>';
      for (i = 0; i < 10; i++) {
        var sw = 80 - i * 2.2, sx = 910 + i * 1.1, sy = -10 - (i + 1) * 14.6;
        s += r(sx, sy, sw, 14.6, i % 2 ? '#9E9583' : '#AEA592') + r(sx, sy, sw, 3.2, '#CEC5B0') +
          r(sx, sy + 12, sw, 2.6, '#766E5E');
      }

      /* MAGAZZINO BASSO & BANCO DEL PESCE (x: 1000..1250) */
      s += pg('988,-192 1262,-192 1246,-218 1002,-218', 'url(#ban-tettoG)') +
        pg('988,-192 1262,-192 1246,-218 1002,-218', 'url(#patCoppi)') +
        coppiGronda(988, 1260, -192, 12) +
        r(1018, -234, 16, 18, '#7A3E2D') + r(1016, -235, 20, 3, '#542D20') +
        r(1000, -190, 250, 180, 'url(#ban-muroPesce)') + r(1000, -190, 250, 180, 'url(#patLegnoH)', ' opacity=".48"') +
        pg('1026,-68 1054,-72 1062,-54 1034,-50', 'url(#patMattoni)', ' opacity=".85"') +
        r(998, -192, 254, 6, '#5E3426') + r(1000, -186, 250, 8, 'url(#ban-ombraAlto)') +
        r(1000, -42, 250, 32, '#7D4A3A') + r(1000, -34, 250, 24, 'url(#ban-umido)') +
        /* porta grande + paranco con carrucola sopra il portello */
        r(1144, -156, 92, 146, '#483121') + r(1152, -150, 76, 140, '#5E412D') + r(1152, -150, 76, 140, 'url(#patLegnoV)', ' opacity=".5"') +
        r(1189, -150, 2.2, 140, '#2C1E14') + r(1154, -96, 72, 4, '#2C1E14') +
        r(1186, -186, 8, 22, '#4A3222') + r(1188, -186, 16, 3.5, '#4A3222') + ci(1200, -180, 3.5, '#2E2823') +
        '<path d="M1200 -177V-156" stroke="#B6A47E" stroke-width="1.3"/>' +
        r(1008, -150, 4.5, 140, '#4E3726') + r(1100, -150, 4.5, 140, '#4E3726');
      /* tendone a righe rosso/crema con smerlature tonde */
      for (i = 0; i < 6; i++) {
        var ax1 = 1000 + i * 18.6, ax2 = 994 + i * 20.6, colT = i % 2 ? '#EFE7D2' : '#B93E34';
        s += pg(ax1 + ',-152 ' + (ax1 + 18.6) + ',-152 ' + (ax2 + 20.6) + ',-126 ' + ax2 + ',-126', colT) +
          '<path d="M' + ax2 + ' -126Q' + (ax2 + 10.3) + ' -119 ' + (ax2 + 20.6) + ' -126Z" fill="' + colT + '"/>';
      }
      s += r(992, -128, 124, 2.5, '#782E24') +
        '<g id="ban-dietroBanco" transform="scale(' + (1 / D) + ')"></g>' +
        /* bilancia in ottone + banco con casse colme di pesci argentati */
        '<path d="M1032 -124V-104M1022 -104H1042M1022 -104L1018 -94H1026ZM1042 -104L1038 -94H1046Z" stroke="#C6A254" stroke-width="1.1" fill="none"/>' +
        '<g id="ban-banco">' + r(1010, -55, 96, 5, '#7C5D40') + r(1010, -55, 96, 2, '#9E7B57') +
        r(1016, -50, 4, 40, '#4E3825') + r(1096, -50, 4, 40, '#4E3825') + r(1012, -50, 92, 14, '#644B33') +
        '<g id="ban-pesce">' + K.cassa(1018, -55, 36, 10, { colore: '#8E6E4A' }) + K.cassa(1060, -55, 38, 11, { colore: '#8E6E4A' }) +
        pg('1021,-66 1028,-69 1036,-66 1039,-68 1039,-64 1036,-66 1028,-63', '#DCE6EE') +
        pg('1035,-67 1042,-70 1050,-67 1053,-69 1053,-65 1050,-67 1042,-64', '#B9C7D4') +
        pg('1063,-67 1071,-70 1079,-67 1082,-69 1082,-65 1079,-67 1071,-64', '#DCE6EE') +
        pg('1079,-68 1087,-71 1094,-68 1097,-70 1097,-66 1094,-68 1087,-65', '#E8F0F6') + '</g></g>';

      /* TORRE DELLA GUARDIA (x: 1262..1368) entro [-262, -10] */
      s += r(1262, -252, 106, 242, 'url(#ban-muroTorre)') + r(1262, -252, 106, 242, 'url(#patPietra)', ' opacity=".52"') +
        r(1262, -34, 106, 24, 'url(#ban-umido)') +
        r(1258, -262, 22, 10, '#9E9686') + r(1290, -262, 22, 10, '#A8A090') + r(1322, -262, 22, 10, '#B2AA9A') + r(1352, -262, 20, 10, '#9E9686') +
        r(1256, -252, 118, 6, '#B8AF9E') + r(1262, -246, 106, 10, 'url(#ban-ombraAlto)');
      for (x = 1264; x < 1364; x += 18) s += r(x, -246, 6, 8, '#7A7262') + r(x + 6, -246, 12, 8, '#2C2722', ' opacity=".55"');
      s += r(1256, -32, 118, 22, '#877F6E') +
        pg('1284,-10 1284,-106 1295,-125 1315,-133 1335,-125 1346,-106 1346,-10', '#797163') +
        pg('1291,-10 1291,-103 1300,-118 1315,-124 1330,-118 1339,-103 1339,-10', '#38271B') +
        r(1312, -206, 6, 36, '#1E1A16') + r(1310, -208, 10, 40, 'none', ' stroke="#7D7565" stroke-width="1.2"');

      /* MOLO: RETI, GRU & SANTA RITA (portata tutta dentro [-264, -10]) */
      s += r(1458, -196, 5, 186, '#563D2D') + r(1558, -200, 5, 190, '#563D2D') + r(1668, -196, 5, 186, '#563D2D') +
        '<path d="M1460 -192Q1510 -176 1560 -196Q1615 -174 1670 -192L1670 -80Q1640 -66 1614 -84Q1588 -62 1560 -80Q1534 -60 1508 -82Q1484 -64 1460 -84Z" fill="#6F806B" opacity=".56"/>' +
        '<path d="M1460 -160Q1510 -144 1560 -164Q1615 -142 1670 -160M1460 -126Q1510 -110 1560 -130Q1615 -108 1670 -126M1490 -184L1490 -74M1525 -182L1525 -70M1592 -186L1592 -72M1632 -182L1632 -76" stroke="#4D5B49" stroke-width=".9" fill="none" opacity=".76"/>';
      for (i = 0; i < 7; i++) s += ci(1474 + i * 30, -78 + (i % 2) * 8, 3.3, '#C43E35');
      s += bitta(1420) + bitta(2140) +
        r(1852, -24, 96, 14, '#563D2D') + r(1894, -264, 12, 244, '#563D2D') + r(1894, -264, 4, 244, '#6E4F37') +
        pg('1898,-262 2004,-226 2004,-216 1898,-248', '#6B4B33') + pg('1900,-182 1960,-234 1966,-230 1906,-178', '#563D2D') +
        '<circle cx="1862" cy="-78" r="56" fill="none" stroke="#6B4B33" stroke-width="9"/><circle cx="1862" cy="-78" r="56" fill="none" stroke="#8C6748" stroke-width="2"/>' +
        '<path d="M1862 -134L1862 -22M1806 -78L1918 -78M1822 -118L1902 -38M1822 -38L1902 -118" stroke="#563D2D" stroke-width="4"/>' + ci(1862, -78, 7, '#3A3632') +
        '<path d="M2002 -222L2002 -128" stroke="#2E2823" stroke-width="1.6"/>' +
        '<g id="ban-carico">' + pg('1986,-128 2018,-128 2026,-92 1978,-92', '#8E7A5A') + r(1978, -112, 48, 3, '#6E5E42') + '</g>' +
        K.botte(2040, -10, 50) + K.botte(2078, -10, 50) + K.botte(2058, -60, 44) + K.cassa(2180, -10, 60, 40) + K.cassa(2190, -50, 44, 30, { colore: '#7E6040' });

      /* SANTA RITA ridimensionata entro [-264, -10] con fanale, galleria dorata e alberi */
      s += '<g id="ban-nave">' +
        r(2396, -264, 8, 40, '#3B2A1E') + r(2684, -264, 12, 100, '#3B2A1E') + r(2686, -264, 4, 100, '#5A4130') +
        r(2328, -258, 146, 5, '#3B2A1E') + pg('2334,-253 2468,-253 2460,-238 2342,-238', '#DDD3BC') +
        r(2590, -252, 200, 6, '#3B2A1E') + pg('2598,-246 2784,-246 2774,-226 2608,-226', '#DDD3BC') +
        pg('2400,-264 2426,-258 2400,-252', '#9A382E') +
        '<path d="M2400 -264L2352 -232M2400 -264L2448 -230M2690 -264L2630 -168M2690 -264L2750 -166M2690 -264L2660 -168M2690 -264L2722 -166" stroke="#28221E" stroke-width="1" fill="none"/>' +
        '<path d="M2644 -184L2736 -184M2652 -210L2728 -210M2662 -234L2718 -234" stroke="#28221E" stroke-width=".8" fill="none"/>' +
        pg('2264,-10 2250,-112 2246,-222 2262,-248 2470,-238 2480,-166 2800,-160 2800,-10', 'url(#ban-scafoG)') +
        pg('2264,-10 2250,-112 2246,-222 2262,-248 2470,-238 2480,-166 2800,-160 2800,-10', 'url(#patLegnoH)', ' opacity=".45"') +
        pg('2250,-112 2800,-98 2800,-88 2250,-102', '#2B1E14') + pg('2247,-176 2478,-164 2478,-154 2247,-166', '#2B1E14') +
        pg('2247,-212 2474,-202 2474,-192 2247,-202', '#C69D54') +
        pg('2264,-10 2258,-58 2800,-50 2800,-10', '#322217') +
        r(2262, -258, 208, 4, '#2E2016') + r(2480, -176, 320, 4, '#2E2016');
      for (i = 0; i < 9; i++) s += r(2268 + i * 24, -256, 3, 12, '#2E2016');
      for (i = 0; i < 12; i++) s += r(2500 + i * 26, -174, 3, 12, '#2E2016');
      for (i = 0; i < 3; i++) s += r(2272 + i * 27, -196, 18, 20, '#BA9350') + r(2274 + i * 27, -194, 14, 16, '#28221D');
      s += r(2362, -195, 104, 20, '#2B1E14') + '<rect x="2364" y="-193" width="100" height="16" fill="none" stroke="#C69D54" stroke-width="1"/>' +
        '<text x="2414" y="-181.5" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" letter-spacing="1.4" fill="#F2D182">SANTA RITA</text>' +
        r(2252, -258, 4, 20, '#2B1E14') + '<g transform="translate(2254 -266)">' + K.lanternaSvg({ scala: 0.72, accesa: true }) + '</g>' +
        r(2700, -144, 22, 24, '#26211D') + r(2760, -144, 22, 24, '#141210') + pg('2760,-144 2782,-144 2788,-162 2766,-162', '#7E352A') +
        '<path d="M2796 -116Q2799 -40 2800 40" stroke="#C9B892" stroke-width="1.6" fill="none"/>' + r(2790, -120, 10, 6, '#2B2622') +
        pg('2496,-2 2522,-2 2614,-168 2596,-174', '#8E6E4A') + '<path d="M2504 -18L2522 -22M2520 -48L2538 -52M2537 -80L2555 -84M2554 -110L2572 -114M2571 -140L2589 -144" stroke="#6E5236" stroke-width="2.4"/>' +
        '<path d="M2492 -70Q2550 -142 2606 -222" stroke="#362A22" stroke-width="1.6" fill="none"/>' + r(2488, -74, 5, 70, '#4A3828') + r(2602, -226, 4, 52, '#33241A');
      s += '</g>';

      /* ----- banchina in pietra & molo in legno (acqua visibile da y=+47 sotto banchina, y=+32 sotto molo!) ----- */
      s += r(-140, -10, MOLO + 140, 34, 'url(#ban-pietraBan)') + r(-140, -10, MOLO + 140, 34, 'url(#patSelciato)', ' opacity=".55"') +
        r(-140, -10, MOLO + 140, 6, '#0D0B09', ' opacity=".32"') +
        ell(460, 8, 22, 4, '#24303C', ' opacity=".35"') + ell(710, 6, 30, 4.5, '#24303C', ' opacity=".32"') + ell(1090, 9, 24, 3.8, '#24303C', ' opacity=".3"') +
        r(-140, 22, MOLO + 140, 3.5, '#D4CAB4') + r(-140, 25.5, MOLO + 140, 18.5, 'url(#ban-muroMare)') +
        r(-140, 25.5, MOLO + 140, 18.5, 'url(#patPietra)', ' opacity=".5"') +
        r(-140, 25.5, MOLO + 140, 3, '#000', ' opacity=".34"') +
        r(-140, 43, MOLO + 140, 4.5, '#3A4A36') + r(-140, 47, MOLO + 140, 1.4, '#DCEAF4', ' opacity=".35"') +
        r(MOLO, -10, WD - MOLO + 140, 34, 'url(#ban-legnoMolo)') + r(MOLO, -10, WD - MOLO + 140, 34, 'url(#patLegnoH)', ' opacity=".45"') +
        r(MOLO, 23, WD - MOLO + 140, 9, '#5A412A') + r(MOLO, 31.5, WD - MOLO + 140, 1.3, '#DCEAF4', ' opacity=".25"');
      for (x = -90; x < MOLO; x += 62) s += r(x, -10, 1.6, 32, '#7D7463', ' opacity=".55"');
      for (x = -60; x < MOLO; x += 124) s += r(x, 26, 1.6, 17, '#3E3830', ' opacity=".6"');
      for (x = MOLO + 28; x < WD + 100; x += 30) s += r(x, -10, 1.3, 32, '#4A3624', ' opacity=".6"');
      for (x = MOLO + 20; x < WD + 100; x += 140) {
        s += r(x, 28, 14, 58, '#3B2B1E') + r(x, 28, 4, 58, '#5E4733') + r(x, 42, 14, 24, '#2A3628', ' opacity=".55"');
        if (x + 140 < WD + 100) {
          s += '<path d="M' + (x + 12) + ' 34L' + (x + 140) + ' 66M' + (x + 12) + ' 66L' + (x + 140) + ' 34" stroke="#2D2016" stroke-width="4" opacity=".62"/>';
        }
      }
      for (x = 150; x < MOLO; x += 290) s += '<circle cx="' + x + '" cy="36" r="5" fill="none" stroke="#2A2622" stroke-width="2.2"/><path d="M' + (x + 2) + ' 40Q' + (x + 5) + ' 50 ' + (x + 3) + ' 58" stroke="#6E5D46" stroke-width="1.3" fill="none"/>';
      L.fondo.innerHTML = inScala(s);

      /* ----- primo piano ----- */
      s = '<g transform="translate(0 12)">' + K.cassa(1236, 4, 40, 30, { colore: '#7E6040' }) + K.botte(1180, 6, 40) +
        '<g id="ban-braciere">' + pg('1196,6 1200,-14 1228,-14 1232,6', '#26211D') + r(1198, -18, 32, 5, '#3A3632') +
        ell(1214, -17, 10, 2.5, '#D95426') + r(1203, 6, 3, 6, '#26211D') + r(1222, 6, 3, 6, '#26211D') + '</g>' +
        palo(1620, 212) + palo(2060, 212) + bitta(1760) + bitta(2460) +
        '<path d="M1760 -24Q1700 30 1640 26" stroke="#5E4A36" stroke-width="3" fill="none"/>' + K.cassa(1500, 8, 54, 36) + K.cassa(1512, -28, 34, 24, { colore: '#7E6040' }) + '</g>';
      L.primo.innerHTML = inScala(s);

      /* ----- molto vicino: bricole a 3 pali legati con bordo di controluce ----- */
      s = '';
      [260, 1150, 2010, 2780, 3420].forEach(function (bx, k) {
        s += pg((bx - 6) + ',96 ' + (bx - 2) + ',-32 ' + (bx + 6) + ',-40 ' + (bx + 12) + ',-32 ' + (bx + 14) + ',96', '#0A0D13') +
          pg((bx + 8) + ',96 ' + (bx + 10) + ',-38 ' + (bx + 18) + ',-46 ' + (bx + 26) + ',-38 ' + (bx + 28) + ',96', '#080A10') +
          r(bx - 6, -12, 34, 7, '#0E121B') + r(bx - 6, -12, 34, 1.5, '#D8B274', ' opacity=".25"') +
          r(bx + 10, -38, 2.6, 130, '#FFD89C', ' opacity=".18"');
        if (k % 2 === 0) s += '<path d="M' + (bx + 26) + ' -6Q' + (bx + 76) + ' 70 ' + (bx + 195) + ' 96" stroke="#080A10" stroke-width="4.5" fill="none"/>';
      });
      L.vicino.innerHTML = inScala(s);

      /* ----- astri ----- */
      L.astri.innerHTML = '<g id="ban-stelle"></g>' +
        '<g id="ban-sole">' + ci(900, K.SUOLO - 96, 135, 'url(#gCaldoSoft)') + ci(900, K.SUOLO - 96, 30, '#FFF1D0') + '</g>' +
        K.luna(930, 146, 22, 'ban-luna') +
        '<g id="ban-gabbiani" stroke="#F4EFE2" stroke-width="1.6" fill="none" stroke-linecap="round"></g>';
      P.nuvole = K.nuvole(L, 'ban-nuvole', K.SU + 14, K.SU + 104, 7, 13);
      var st = L.q('#ban-stelle'), rs = K.rng(31);
      P.stelle = [];
      for (i = 0; i < 65; i++) P.stelle.push({
        n: el('circle', { cx: (rs() * K.VW).toFixed(0), cy: (K.SU + 6 + rs() * 180).toFixed(0), r: (0.6 + rs() * 1).toFixed(1), fill: '#F4F1E8' }, st),
        base: 0.42 + rs() * 0.55, f: rs() * 6.28
      });
      P.gabbiani = [0, 1, 2, 3, 4].map(function (k) { return { n: el('path', {}, L.q('#ban-gabbiani')), fase: k * 1.4, y: K.SU + 38 + k * 24, v: 22 + k * 7, span: 6.5 + (k % 3) * 2.2 }; });

      /* ----- le luci sulle facciate, sul molo e il chiaroscuro sull'acqua ----- */
      P.lumi = [
        K.lume(L, cm(304), cm(-148), { raggio: 185, giu: 65, forza: 0.85 }),
        K.lume(L, cm(724), cm(-154), { raggio: 185, giu: 65, forza: 0.9 }),
        K.lume(L, cm(1354), cm(-148), { raggio: 170, giu: 60, forza: 0.85 }),
        K.lume(L, cm(1639), cm(-182), { raggio: 210, giu: 150, forza: 0.9, davanti: true }),
        K.lume(L, cm(2079), cm(-182), { raggio: 210, giu: 150, forza: 0.9, davanti: true }),
        K.lume(L, cm(2254), cm(-252), { raggio: 155, giu: 30, forza: 0.88 }),
        K.lume(L, cm(2490), cm(-80), { raggio: 170, giu: 50, forza: 0.85 })
      ];
      P.brace = K.lume(L, cm(1214), cm(-8), { raggio: 185, giu: 0, grad: 'gFuoco', senzaFiamma: true, forza: 0.95 });
      L.fondo.firstChild.insertAdjacentHTML('beforeend',
        r(296, -158, 12, 3, '#26211D') + '<g transform="translate(304 -156)">' + K.lanternaSvg({ scala: 0.65 }) + '</g>' +
        r(716, -164, 12, 3, '#26211D') + '<g transform="translate(724 -162)">' + K.lanternaSvg({ scala: 0.65 }) + '</g>' +
        r(1346, -158, 12, 3, '#26211D') + '<g transform="translate(1354 -156)">' + K.lanternaSvg({ scala: 0.65 }) + '</g>' +
        '<g transform="translate(2490 -90)">' + K.lanternaSvg({ scala: 0.65 }) + '</g>');

      /* spill di luce calda dalle finestre del Gallo sul muro/selciato e fasci obliqui alba/sera */
      L.calore.innerHTML = inScala('<g id="ban-vetri-spill" opacity="0">' +
        ell(584, -92, 68, 72, 'url(#gSpillCaldo)') + ell(768, -92, 68, 72, 'url(#gSpillCaldo)') + ell(848, -92, 68, 72, 'url(#gSpillCaldo)') +
        ell(584, 2, 54, 16, 'url(#gSpillCaldo)') + ell(768, 2, 54, 16, 'url(#gSpillCaldo)') + ell(848, 2, 54, 16, 'url(#gSpillCaldo)') +
        '</g>');
      L.bagliori.insertAdjacentHTML('beforeend', inScala('<g id="ban-raggi" filter="url(#fBloom)" opacity="0">' +
        pg('720,-265 920,-265 650,40 420,40', 'url(#gFascioCaldo)') +
        pg('1120,-265 1300,-265 1030,40 820,40', 'url(#gFascioSera)') +
        '</g>'));

      /* finestre accese con filter bloom + colonne di riflessi ondulanti sull'acqua */
      s = '<g id="ban-vetri" filter="url(#fBloom)" opacity="0">' +
        r(554, -118, 60, 52, 'url(#ban-vetroNotte)') + r(554, -118, 60, 52, 'url(#patVetro)') +
        r(738, -118, 60, 52, 'url(#ban-vetroNotte)') + r(738, -118, 60, 52, 'url(#patVetro)') +
        r(818, -118, 60, 52, 'url(#ban-vetroNotte)') + r(818, -118, 60, 52, 'url(#patVetro)') +
        r(583, -118, 2.4, 52, '#5E3F29') + r(767, -118, 2.4, 52, '#5E3F29') + r(847, -118, 2.4, 52, '#5E3F29') +
        r(554, -94, 60, 2.4, '#5E3F29') + r(738, -94, 60, 2.4, '#5E3F29') + r(818, -94, 60, 2.4, '#5E3F29') +
        ci(950, -206, 7.5, 'url(#ban-vetroNotte)') +
        '</g><g id="ban-nave-vetri" filter="url(#fBloom)" opacity="0">';
      for (i = 0; i < 3; i++) s += r(2274 + i * 27, -194, 14, 16, 'url(#ban-vetroNotte)') + r(2274 + i * 27, -194, 14, 16, 'url(#patVetro)');
      s += '</g><g id="ban-riflessi" filter="url(#fRiflesso)" opacity="0">';
      [[304, '#FFD99A', 49], [584, '#FFB652', 49], [724, '#FFD99A', 49], [768, '#FFB652', 49], [848, '#FFB652', 49], [1214, '#FF8D3E', 49], [1354, '#FFD99A', 49], [1639, '#FFD99A', 35], [2079, '#FFD99A', 35]].forEach(function (c, idx) {
        for (var k = 0; k < 12; k++) {
          var ry = c[2] + k * 2.3, dx = Math.sin(k * 1.1 + idx) * 2.5, rx = 12 - k * 0.45 + (k % 2) * 3.5;
          s += ell((c[0] + dx).toFixed(1), ry.toFixed(1), rx.toFixed(1), 1.3, c[1], ' class="rif-bar" opacity="' + (0.58 - k * 0.036).toFixed(2) + '"');
        }
      });
      s += '</g><g id="ban-nave-riflessi" filter="url(#fRiflesso)" opacity="0">';
      [[2298, '#FFB652', 35], [2490, '#FFD99A', 35]].forEach(function (c, idx) {
        for (var k = 0; k < 12; k++) {
          var ry = c[2] + k * 2.8, dx = Math.sin(k * 1.1 + idx) * 2.5, rx = 11 - k * 0.4 + (k % 2) * 3;
          s += ell((c[0] + dx).toFixed(1), ry.toFixed(1), rx.toFixed(1), 1.3, c[1], ' opacity="' + (0.55 - k * 0.035).toFixed(2) + '"');
        }
      });
      s += '</g>';
      L.sopra.insertAdjacentHTML('beforeend', inScala(s));

      /* fuoco vivo del braciere, scintille e sbuffi di fumo dai comignoli */
      L.davanti.insertAdjacentHTML('beforeend', '<g transform="scale(' + D + ') translate(0 12)"><g id="ban-fuoco" filter="url(#fBloom)" opacity="0">' +
        pa('M1203 -18Q1206 -34 1210 -24Q1214 -42 1218 -25Q1222 -35 1226 -18Z', '#FF8F38') +
        pa('M1206 -18Q1210 -31 1214 -23Q1217 -36 1222 -18Z', '#FFC05A') +
        pa('M1210 -18Q1214 -28 1218 -18Z', '#FFF1BE') +
        '</g><g id="ban-scintille" opacity="0"></g></g>' +
        inScala('<g id="ban-fumo"></g>'));

      var sf = L.q('#ban-fumo'), rf = K.rng(19);
      P.fumo = [];
      for (i = 0; i < 12; i++) {
        var cam = i < 7 ? [565, -266] : [1026, -236];
        P.fumo.push({ n: el('circle', { r: 6, fill: 'url(#gFumo)' }, sf), x0: cam[0], y0: cam[1], fase: (i % 7) / 7, seme: rf() * 6.28 });
      }
      var ssc = L.q('#ban-scintille'), rsc = K.rng(41);
      P.scintille = [];
      for (i = 0; i < 14; i++) P.scintille.push({ n: el('circle', { r: (0.7 + rsc() * 0.7).toFixed(2), fill: i % 2 ? '#FFDC88' : '#FF8F3A' }, ssc), fase: i / 14, dx: (rsc() - 0.5) * 18, seme: rsc() * 6.28 });

      P.chiaro = el('rect', { x: 0, y: -520, width: W, height: 680, fill: '#000', opacity: 0 }, L.buchi);

      /* le onde nella nuova fascia d'acqua ampliata */
      var on = L.q('#ban-onde'), ro = K.rng(5);
      P.onde = [];
      for (i = 0; i < 68; i++) P.onde.push({ n: el('rect', { height: 2, rx: 1 }, on), x: ro() * W, y: cm(48) + ro() * cm(24), w: 28 + ro() * 72, v: 6 + ro() * 14, f: ro() * 6 });

      /* ----- la gente del porto ----- */
      var A = P.attori;
      A.pescivendolo = new K.Attore('pescivendolo', Costumi.pescivendolo); A.pescivendolo.entra(P, cm(1058), 1); A.pescivendolo.y = -6;
      A.facchino = new K.Attore('facchino', Costumi.facchino); A.facchino.entra(P, cm(1186), -1);
      A.facchino2 = new K.Attore('facchino2', Costumi.facchino2); A.facchino2.entra(P, cm(1252), -1);
      L.q('#ban-dietroBanco').appendChild(A.pescivendolo.g); A.pescivendolo.ombra.setAttribute('visibility', 'hidden');
      A.teodoro = new K.Attore('ban-teodoro', Costumi.teodoro); A.teodoro.entra(P, cm(1500), -1);
      A.teodoro.gOggetto.innerHTML = '<g id="ban-coltello"><rect x="-1" y="-1.6" width="9" height="3.2" fill="#4A3323"/><polygon points="8,-1.4 24,-0.4 8,1.4" fill="#C9C6BC"/></g>';
      A.nostromo = new K.Attore('ban-nostromo', Costumi.nostromo); A.nostromo.entra(P, cm(2546), -1); A.nostromo.y = 6;
      A.bordo = new K.Attore('ban-bordo', Costumi.marinaio3); A.bordo.entra(P, cm(2546), -1); A.bordo.y = 6;
      A.carico1 = new K.Attore('ban-carico1', Costumi.scaricatore1); A.carico1.entra(P, cm(2420), 1);
      A.carico2 = new K.Attore('ban-carico2', Costumi.scaricatore2); A.carico2.entra(P, cm(2350), 1);
      [A.carico1, A.carico2].forEach(function (a) { a.gOggetto.innerHTML = '<g class="ban-cassa">' + K.cassa(-24, 0, 48, 30) + '</g>'; });
      P.teo = { x: cm(1500), clip: 0 }; P.salpa = 0;
    },

    aggiorna: function (S, L, P) {
      var t = S.t, lu = S.luce, lamp = lu.lampade, i, A = P.attori;
      var sc = P.scena || {}, salpa = !!sc.salpa;
      if (salpa) P.salpa = Math.min(1, P.salpa + S.dt / 9); else P.salpa = 0;
      var naveDx = P.salpa ? Rig.ease(P.salpa) * 700 : 0;

      /* colori dinamici del mare lontano e dell'acqua del porto */
      var aq = lu.acqua || '#46749A', aqSc = lu.acquaScura || K.mixc(aq, '#0C141E', 0.65), oriz = lu.orizzonte || aq;
      set(L.q('#ban-ms0'), 'stop-color', K.mixc(aq, oriz, 0.35));
      set(L.q('#ban-ms1'), 'stop-color', aq);
      set(L.q('#ban-ms2'), 'stop-color', aqSc);
      set(L.q('#ban-as0'), 'stop-color', aq);
      set(L.q('#ban-as1'), 'stop-color', K.mixc(aq, aqSc, 0.48));
      set(L.q('#ban-as2'), 'stop-color', aqSc);

      for (i = 0; i < 5; i++) K.lumeAcceso(P.lumi[i], lamp, t);
      if (P.salpa > 0) { K.lumeSpegni(P.lumi[5]); K.lumeSpegni(P.lumi[6]); }
      else { K.lumeAcceso(P.lumi[5], lamp, t); K.lumeAcceso(P.lumi[6], lamp, t); }

      var br = Math.max(0, (lamp - 0.35) * 1.54);
      K.lumeAcceso(P.brace, br, t);
      set(L.q('#ban-fuoco'), 'opacity', br.toFixed(2));
      if (br > 0.05) L.q('#ban-fuoco').setAttribute('transform', 'translate(0 ' + (0.8 * Math.sin(t * 13)).toFixed(2) + ')');
      set(L.q('#ban-scintille'), 'opacity', br.toFixed(2));
      if (br > 0.05) {
        for (i = 0; i < P.scintille.length; i++) {
          var sci = P.scintille[i], sp = (t * 0.65 + sci.fase) % 1;
          sci.n.setAttribute('cx', (1214 + sci.dx * sp + 3 * Math.sin(t * 7 + sci.seme)).toFixed(1));
          sci.n.setAttribute('cy', (-20 - sp * 46).toFixed(1));
          sci.n.setAttribute('opacity', ((1 - sp) * (0.65 + 0.35 * Math.sin(t * 15 + sci.seme))).toFixed(2));
        }
      }

      /* fumo dai comignoli */
      for (i = 0; i < P.fumo.length; i++) {
        var fm = P.fumo[i], fp = (t * 0.14 + fm.fase) % 1;
        fm.n.setAttribute('cx', (fm.x0 + fp * 28 + 5 * Math.sin(t * 0.8 + fm.seme)).toFixed(1));
        fm.n.setAttribute('cy', (fm.y0 - fp * 48).toFixed(1));
        fm.n.setAttribute('r', (4.5 + fp * 11).toFixed(1));
        fm.n.setAttribute('opacity', ((1 - fp) * 0.52).toFixed(2));
      }

      var vop = Math.min(1, lamp * 1.25).toFixed(2), rop = (lamp * 0.88).toFixed(2);
      set(L.q('#ban-vetri'), 'opacity', vop);
      set(L.q('#ban-vetri-spill'), 'opacity', (lamp * 0.82).toFixed(2));
      set(L.q('#ban-raggi'), 'opacity', (lu.sole * 0.14).toFixed(2));
      set(L.q('#ban-riflessi'), 'opacity', rop);
      set(L.q('#ban-nave-vetri'), 'opacity', vop);
      set(L.q('#ban-nave-riflessi'), 'opacity', P.salpa > 0.35 ? '0' : rop);
      L.q('#ban-nave').setAttribute('transform', naveDx ? 'translate(' + naveDx.toFixed(1) + ' 0)' : '');
      L.q('#ban-nave-vetri').setAttribute('transform', naveDx ? 'translate(' + naveDx.toFixed(1) + ' 0)' : '');
      L.q('#ban-nave-riflessi').setAttribute('transform', naveDx ? 'translate(' + naveDx.toFixed(1) + ' 0)' : '');

      set(P.chiaro, 'opacity', (0.13 * lu.luna).toFixed(3));
      var fx = cm(1049), fy = cm(-164), giro = Math.max(0, Math.sin(t * 0.9));
      P.faro.alone.setAttribute('cx', fx.toFixed(1)); P.faro.alone.setAttribute('cy', fy);
      if (P.faro.nucleo) { P.faro.nucleo.setAttribute('cx', fx.toFixed(1)); P.faro.nucleo.setAttribute('cy', fy); }
      K.lumeAcceso(P.faro, Math.max(lamp, 0.15) * giro * 0.95, t);
      var ang = Math.cos(t * 0.9) * 0.32, dx = 540 * Math.cos(ang), dy = -50 + 170 * Math.sin(ang);
      P.faroCono.setAttribute('points', fx + ',' + fy + ' ' + (fx + dx).toFixed(0) + ',' + (fy + dy - 42).toFixed(0) + ' ' + (fx + dx).toFixed(0) + ',' + (fy + dy + 42).toFixed(0));
      set(P.faroCono, 'opacity', (lamp * giro * 0.32).toFixed(2));

      /* astri */
      set(L.q('#ban-stelle'), 'opacity', lu.stelle.toFixed(2));
      if (lu.stelle > 0.05) {
        for (i = 0; i < P.stelle.length; i++) {
          var st = P.stelle[i];
          set(st.n, 'opacity', (st.base * (0.7 + 0.3 * Math.sin(t * 1.9 + st.f))).toFixed(2));
        }
      }
      set(L.q('#ban-sole'), 'opacity', lu.sole.toFixed(2));
      set(L.q('#ban-luna'), 'opacity', lu.luna.toFixed(2));
      var giorno = 1 - Math.min(1, lamp * 1.4);
      for (i = 0; i < P.gabbiani.length; i++) {
        var gb = P.gabbiani[i], gx = ((t * gb.v + i * 320) % (K.VW + 200)) - 100, gy = gb.y + 10 * Math.sin(t * 0.6 + gb.fase), al = 4.5 * Math.sin(t * 5 + gb.fase), spG = gb.span;
        gb.n.setAttribute('d', 'M' + (gx - spG).toFixed(1) + ' ' + (gy - al).toFixed(1) + 'Q' + (gx - spG * 0.45).toFixed(1) + ' ' + (gy - 3).toFixed(1) + ' ' + gx.toFixed(1) + ' ' + gy.toFixed(1) + 'Q' + (gx + spG * 0.45).toFixed(1) + ' ' + (gy - 3).toFixed(1) + ' ' + (gx + spG).toFixed(1) + ' ' + (gy - al).toFixed(1));
        set(gb.n, 'opacity', (giorno * 0.9).toFixed(2));
      }
      /* onde */
      for (i = 0; i < P.onde.length; i++) {
        var o = P.onde[i], ox = (o.x + t * o.v) % W;
        if (ox < S.cam - 120 || ox > S.cam + S.largo + 20) { set(o.n, 'display', 'none'); continue; }
        set(o.n, 'display', 'inline');
        o.n.setAttribute('x', ox.toFixed(1)); o.n.setAttribute('y', (o.y + 0.8 * Math.sin(t * 1.3 + o.f)).toFixed(1)); o.n.setAttribute('width', (o.w * (0.7 + 0.3 * Math.sin(t * 0.8 + o.f))).toFixed(1));
      }
      L.q('#ban-carico').setAttribute('transform', 'rotate(' + (1.6 * Math.sin(t * 0.9)).toFixed(2) + ' 2002 -222)');

      var alba = S.momento === 'alba', notte = S.momento === 'notte';
      set(L.q('#ban-pesce'), 'display', alba ? 'inline' : 'none');
      set(A.pescivendolo.g, 'display', alba ? 'inline' : 'none'); set(A.pescivendolo.ombra, 'display', alba ? 'inline' : 'none');
      set(A.facchino2.g, 'display', notte ? 'none' : 'inline'); set(A.facchino2.ombra, 'display', notte ? 'none' : 'inline');
      if (alba) { A.pescivendolo.posa(SRPose.gesticola(t * 0.8, { fase: 0.3 })); A.pescivendolo.metti(); }
      var gesto = P.scena && P.scena.facchino;
      A.facchino.posa(gesto ? gesto(t) : SRPose.fermo(t, { braccia: 'conserte', fase: 0.1, testa: 1 })); A.facchino.metti();
      if (!notte) { A.facchino2.posa(SRPose.fermo(t, { braccia: 'fianchi', fase: 0.6 })); A.facchino2.metti(); }

      vedi(A.nostromo, !notte && !salpa); vedi(A.bordo, notte && !salpa);
      if (!notte && !salpa) { A.nostromo.posa(SRPose.fermo(t, { fase: 0.2, testa: -8, braccia: 'conserte' })); A.nostromo.metti(); }
      if (notte && !salpa) { A.bordo.posa(SRPose.fermo(t, { fase: 0.5, braccia: 'conserte' })); A.bordo.metti(); }
      [A.carico1, A.carico2].forEach(function (a, k) {
        var c = !notte && !salpa; vedi(a, c); if (!c) return;
        var pz = SRPose.fermo(t, { fase: 0.3 + k * 0.4, curvo: 0.25 }), rx = pz.root[0], ry = pz.root[1];
        Rig.armIK(pz, 'N', [rx + 8, ry + 78], 175); Rig.armIK(pz, 'F', [rx + 2, ry + 80], 170);
        a.posa(pz); a.metti();
        a.gOggetto.firstChild.setAttribute('transform', 'translate(' + (rx + 4).toFixed(1) + ' ' + (-(ry + 84)).toFixed(1) + ')');
      });
      var te = A.teodoro, ts = sc.teodoro;
      vedi(te, !!ts && !sc.teodoroVia);
      if (ts && !sc.teodoroVia) {
        var col = L.q('#ban-coltello');
        if (ts === 'a terra') {
          te.posa(SRPose.fermo(0, { testa: -10 }));
          te.g.setAttribute('transform', 'translate(' + (P.teo.x - 90).toFixed(1) + ' -16) rotate(90)');
          te.ombra.setAttribute('cx', P.teo.x.toFixed(1)); te.ombra.setAttribute('rx', 60);
          set(col, 'display', 'none');
        } else if (ts === 'scappa' || ts === 'via') {
          var corre = ts === 'scappa', v = corre ? 300 : 120;
          P.teo.x += v * S.dt; P.teo.clip = (P.teo.clip + v * S.dt / (corre ? 210 : Rig.WALK_LENGTH)) % 1;
          te.x = P.teo.x; te.dir = 1; te.posa(corre ? Rig.CLIPS.run.pose(P.teo.clip) : Rig.CLIPS.walk.pose(P.teo.clip)); te.ombra.setAttribute('rx', 32); te.metti();
          set(col, 'display', 'none');
          if (P.teo.x > S.cam + S.largo + 80) sc.teodoroVia = true;
        } else {
          if (sc.teodoroX != null) { P.teo.x = sc.teodoroX; sc.teodoroX = null; }
          te.x = P.teo.x; te.dir = sc.teodoroDir || -1; te.ombra.setAttribute('rx', 32);
          var pt = SRPose.fermo(t, { fase: 0.4, testa: ts === 'conta' ? -18 : 2 }), tx = pt.root[0], ty = pt.root[1];
          if (ts === 'conta') { Rig.armIK(pt, 'N', [tx + 20, ty + 22], 70); Rig.armIK(pt, 'F', [tx + 22, ty + 20], 80); set(col, 'display', 'none'); }
          else { Rig.armIK(pt, 'N', [tx + 18, ty + 6], 20); set(col, 'display', 'inline'); col.setAttribute('transform', 'translate(' + (tx + 18).toFixed(1) + ' ' + (-(ty + 4)).toFixed(1) + ') rotate(70)'); }
          te.posa(pt); te.metti();
        }
      }
    }
  });
  function vedi(a, si) { set(a.g, 'display', si ? 'inline' : 'none'); set(a.ombra, 'display', si ? 'inline' : 'none'); }
})();
