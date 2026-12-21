/* L'interfaccia: tutto ciò che è scritto. Sta nelle due bande nere e in tre fogli che si aprono sopra la scena
 * (le scelte, la prova, il diario). Non sa niente delle regole: disegna quello che la regia le passa. */
window.UI = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var GRADI = ['al coperto', 'in vista', 'allo scoperto'];
  var FASCE = { full: 'In pieno', success: 'Riesci', almost: 'Quasi', failure: 'Non riesci' };
  var attendi = null;   // l'attesa a tempo di gioco, data dalla regia

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function corsivo(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function prosa(s) { return String(s).split(/\n\n+/).map(function (p) { return '<p>' + corsivo(p) + '</p>'; }).join(''); }
  function segno(v) { return v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0'; }

  /* ---------- banda in alto: il nome sotto il cursore, la riga di testo, il tempo ---------- */
  function nome(t) { $('nome').textContent = t || ''; }
  /* tipo: 'io' (il monologo), 'did' (la didascalia), 'nota' (un biglietto, una scritta) */
  function riga(o) {
    var e = $('riga');
    if (!o) { e.classList.remove('su'); return; }
    e.className = 'riga ' + o.tipo; e.innerHTML = corsivo(o.testo);
    void e.offsetWidth; e.classList.add('su');
  }
  function tempo(o) {
    momentoOra = o.momento;
    var caselle = '', pct = o.nave.su ? Math.min(100, Math.max(4, (o.nave.fatte / o.nave.su) * 100)) : 0;
    for (var i = 0; i < o.nave.su; i++) caselle += '<i class="' + (i < o.nave.fatte ? 'piena' : '') + '"></i>';
    var naveSvg = '<svg class="veliero" style="left:' + pct.toFixed(1) + '%" viewBox="0 0 18 16" aria-hidden="true"><path d="M2 11h14l-2.2 3H4.2Z" fill="currentColor"/><path d="M9 2v9M9 3l5 5H9ZM8 4.5 4.2 8.5H8Z" fill="currentColor" stroke="currentColor" stroke-width=".7" stroke-linejoin="round"/></svg>';
    $('tempo').innerHTML = '<span class="momento">' + esc(o.momento) + '</span>' +
      '<span class="nave" title="' + esc(o.nave.testo) + '">Santa Rita <span class="rotta"><span class="rotta-linea">' + naveSvg + '</span><span class="caselle" role="img" aria-label="' + esc(o.nave.testo) + '">' + caselle + '</span></span></span>' +
      (o.stati.length ? '<span class="stati">' + o.stati.map(esc).join(' · ') + '</span>' : '');
  }

  /* ---------- il dialogo: ritratto di profilo, nome, battuta ---------- */
  /* il ritaglio lo fa sr/teste.js, lo stesso della pagina di confronto: sale quando c'è un cappello alto */
  function ritratto(abito, sfondo) { return Teste.ritratto(abito, sfondo); }
  function dialogo(o) {
    var e = $('dialogo');
    if (!o) { e.hidden = true; return; }
    e.className = 'dialogo' + (o.tu ? ' tu' : '');
    e.innerHTML = '<div class="ritratto">' + (o.abito ? ritratto(o.abito, o.sfondo || '#3F5F7A') : '<div class="voce">voce</div>') + '</div>' +
      '<div class="battuta">' + (o.nome ? '<b>' + esc(o.nome) + '</b>' : '') + '<p>' + corsivo(o.testo) + '</p></div><span class="avanti" aria-hidden="true">»</span>';
    e.hidden = false;
  }

  /* ---------- le scelte ----------
   * Nella scena non c'è un elenco: si clicca su una persona o una cosa, e attorno si aprono i gesti
   * (guardare, parlare, prendere, pagare, andare, aspettare). Passandoci sopra, un cartiglio dice l'azione;
   * se è una prova c'è un dado piccolo e l'occhio di quanto ti vedranno.
   * Quando la scena chiede di scegliere da sé (un «quasi», un confronto, un luogo non ancora disegnato),
   * le scelte sono cartigli in fila sopra la scena, non più una colonna. */
  var sceltaAperta = null;
  var GESTI = {
    guarda: '<path d="M4 16Q16 5 28 16Q16 27 4 16Z"/><circle cx="16" cy="16" r="4.2"/><circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none"/>',
    parla: '<path d="M6 8H26V21H15L9 26V21H6Z"/><path d="M10 13H22M10 17H18"/>',
    prendi: '<path d="M10 17V8.5a1.8 1.8 0 0 1 3.6 0V15M13.6 14V6.5a1.8 1.8 0 0 1 3.6 0V15M17.2 14.5V7.5a1.8 1.8 0 0 1 3.6 0V16M20.8 16V10.5a1.8 1.8 0 0 1 3.6 0V19c0 5-3 8-8 8h-1c-3.5 0-5.5-2-7-4.5L5.6 18a1.9 1.9 0 0 1 3-2.2L10 17.5"/>',
    paga: '<circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="6.5"/><path d="M16 12.5V19.5"/>',
    vai: '<path d="M6 16H23M17 10L23 16L17 22"/><path d="M27 7V25"/>',
    aspetta: '<path d="M9 5H23M9 27H23M10.5 5C10.5 12 21.5 12 21.5 16S10.5 20 10.5 27M21.5 5C21.5 12 10.5 12 10.5 16S21.5 20 21.5 27"/>',
    colpisci: '<path d="M8 13.5a2.5 2.5 0 0 1 5 0V16M13 12.5a2.5 2.5 0 0 1 5 0V16M18 13a2.5 2.5 0 0 1 5 0V16M8 13.5V20c0 4 3 7 7 7h2c4 0 6-3 6-7V15"/><path d="M8 17.5H14.5"/>'
  };
  var GESTO_CAPACITA = { Battersi: 'colpisci', Persuadere: 'parla', Mentire: 'parla', Minacciare: 'parla', Osservare: 'guarda', Sapere: 'guarda', Muoversi: 'vai', Forzare: 'prendi', Sottrarre: 'prendi', Curare: 'prendi', Resistere: 'aspetta' };
  function icona(g) { return '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (GESTI[g] || GESTI.prendi) + '</g></svg>'; }
  /* il gesto di una scelta: lo dice la messa in scena, se vuole; altrimenti il verbo, se è chiaro,
   * poi la capacità della prova, poi il suo ambito */
  function gestoDi(s) {
    if (s.gesto) return s.gesto;
    var t = s.text.toLowerCase(), q = s.frame;
    if (/^(offro|pago|compro|gli offro|lascio una moneta|gli lascio)/.test(t)) return 'paga';
    if (/^(chiedo|le chiedo|gli chiedo|parlo|convinco|lo convinco|dico|gli dico|le dico|la saluto|lo ringrazio|mi offro|racconto)/.test(t)) return 'parla';
    if (/^(lo colpisco|colpisco|affronto|gli rovescio|mi difendo|lo affronto)/.test(t)) return 'colpisci';
    if (q) return GESTO_CAPACITA[q.skill] || { voce: 'parla', mente: 'guarda', mano: 'prendi', corpo: 'vai' }[q.domain] || 'prendi';
    if (/^(leggo|osservo|guardo|lo guardo|copio|cerco|giro fra|esamino)/.test(t)) return 'guarda';
    if (/^(aspetto|dormo|mi siedo|mi nascondo|riprendo fiato|resto)/.test(t)) return 'aspetta';
    if (/^(vado|torno|esco|entro|salgo|risalgo|scendo|salto|corro|scappo|usciamo|ci buttiamo|mi avvicino|mi allontano|mi arrampico|mi infilo|lascio perdere)/.test(t)) return 'vai';
    return 'prendi';
  }
  /* uno snodo si dice sempre, accanto al resto (§15.5) */
  function etichetta(s) { var t = etichettaTipo(s); return s.noReturn ? (t ? t + ' · senza ritorno' : 'senza ritorno') : t; }
  function conEtichetta(s) { var t = etichetta(s); return t ? '<em' + (s.noReturn ? ' class="snodo"' : '') + '>' + t + '</em>' : ''; }
  function etichettaTipo(s) {
    if (s.kind === 'window') return 'finestra';
    if (s.kind === 'defend') return 'difesa';
    if (s.kind === 'talk' || (s.frame && s.frame.oneShot)) return 'una volta sola';
    if (s.fallback) return 'ripiego';
    if (s.kind === 'retry') return 'mi costa un\'ora';
    return '';
  }
  function sceglibile(s) { return s.available || !!(s.variants && s.variants.some(function (x) { return x.available; })); }
  function richiede(s) { return s.closedBy === 'belief' ? inPrima(s.requiresText || '') : 'Mi serve: ' + inPrima(s.requiresText || 'qualcosa che non ho'); }
  /* il dado piccolo e l'occhio di una prova */
  function segnoProva(q) { return q ? '<span class="rischio o' + q.grade + '"><i class="dadino"></i>' + occhio(q.grade) + '</span>' : ''; }
  function apri(e, voci, o, fatto) {
    sceltaAperta = { aperte: voci, chiudibile: !!o.chiudibile, fatto: function (i) { e.hidden = true; e.innerHTML = ''; sceltaAperta = null; fatto(i < 0 ? null : voci[i]); } };
  }

  /* i gesti attorno a un punto della scena. dove: il rettangolo del punto sullo schermo; guarda: il cartiglio
   * del «guardo», se c'è. Risolve con la scelta, con 'guarda', o con null se si clicca altrove. */
  function gesti(lista, o) {
    o = o || {};
    return new Promise(function (fatto) {
      var e = $('gesti'), R = $('riquadro').getBoundingClientRect(), d = o.dove, voci = (o.guarda ? ['guarda'] : []).concat(lista);
      var cx = d ? (d.left + d.width / 2 - R.left) / R.width : 0.5, cy = d ? (d.top + Math.min(d.height * 0.25, 60) - R.top) / R.height : 0.4;
      cx = Math.min(Math.max(cx, 0.12), 0.88); cy = Math.min(Math.max(cy, 0.3), 0.68);
      var testi = voci.map(function (v) {
        if (v === 'guarda') return '<b>' + esc(o.guarda) + '</b>';
                return '<b>' + esc(v.text) + '</b>' + (v.frame ? '<span class="rischio-testo o' + v.frame.grade + '">' + occhio(v.frame.grade) + GRADI[v.frame.grade] + (v.frame.odds.noRoll ? ', sicuro' : '') + '</span>' : '') +
          conEtichetta(v) + (v.cost ? '<small>' + esc(inPrima(v.cost)) + '</small>' : '') + (sceglibile(v) ? '' : '<small>' + esc(richiede(v)) + '</small>');
      });
      e.innerHTML = '<div class="g-fondo"></div><div class="g-gruppo" style="left:' + (cx * 100).toFixed(2) + '%;top:' + (cy * 100).toFixed(2) + '%"><p class="cartiglio" id="cartiglio">' + testi[0] + '</p><div class="g-tondi">' +
        voci.map(function (v, i) {
          var g = v === 'guarda' ? 'guarda' : gestoDi(v), chiusa = v !== 'guarda' && !sceglibile(v);
          return '<button type="button" data-i="' + i + '" class="tondo' + (chiusa ? ' chiusa' : '') + '" style="animation-delay:' + (i * 0.04).toFixed(2) + 's" aria-label="' + esc(v === 'guarda' ? o.guarda : v.text) + '">' + icona(g) + (v !== 'guarda' ? segnoProva(v.frame) : '') + '</button>';
        }).join('') + '</div></div>';
      e.hidden = false;
      var mostra = function (i) { $('cartiglio').innerHTML = testi[i]; };
      e.onpointerover = function (ev) { var b = ev.target.closest('.tondo'); if (b) mostra(+b.getAttribute('data-i')); };
      e.onfocusin = function (ev) { var b = ev.target.closest('.tondo'); if (b) mostra(+b.getAttribute('data-i')); };
      apri(e, voci, { chiudibile: true }, fatto);
      var b = e.querySelector('.tondo'); if (b) b.focus({ preventScroll: true });
    });
  }

  /* le scelte in fila, sopra la scena: o = { capo, confronto, chiudibile }. Se si sta leggendo una scena
   * non disegnata, la fila sta a destra del testo. */
  function scelte(lista, o) {
    o = o || {};
    return new Promise(function (fatto) {
      var e = $('scelte'), html = '<div class="s-velo"></div><div class="s-fila">';
      if (o.confronto) {
        var c = o.confronto;
        html += '<div class="confronto"><b>' + esc(c.opponent) + '</b> <span>' + esc(c.nature) + '</span><div class="vista o' + c.grade + '">' + occhio(c.grade) + '<b>' + esc(c.cover) + '</b></div>' +
          (c.defending ? '<p class="allarme">Mi attacca. Devo difendermi.</p>' : c.window ? '<p class="allarme">È il momento: decido io come finisce.</p>' : '') + '</div>';
      }
      if (o.capo) html += '<p class="capo">' + esc(inPrima(o.capo)) + '</p>';
      var aperte = lista.filter(sceglibile), chiuse = lista.filter(function (s) { return !sceglibile(s); });
      html += '<ol>' + aperte.map(function (s, i) {
        var q = s.frame;
        return '<li><button type="button" data-i="' + i + '"><span class="g-icona">' + icona(gestoDi(s)) + '</span><span class="t">' + esc(s.text) +
          conEtichetta(s) + (s.cost ? '<small>' + esc(inPrima(s.cost)) + '</small>' : '') + '</span>' + segnoProva(q) + '</button></li>';
      }).join('') + chiuse.map(function (s) {
        return '<li class="chiusa"><span class="g-icona">' + icona(gestoDi(s)) + '</span><span class="t">' + esc(s.text) + '<small>' + esc(richiede(s)) + '</small></span></li>';
      }).join('') + '</ol>' + (o.chiudibile ? '<button type="button" class="via" data-i="-1">Niente, per ora</button>' : '') + '</div>';
      e.className = $('lettura').hidden ? '' : 'a-destra';
      e.innerHTML = html; e.hidden = false;
      apri(e, aperte, o, fatto);
      var b = e.querySelector('button'); if (b) b.focus({ preventScroll: true });
    });
  }
  function scegli(i) { if (sceltaAperta && (i < 0 ? sceltaAperta.chiudibile : i < sceltaAperta.aperte.length)) sceltaAperta.fatto(i); }
  /* il tasto per le scelte che non stanno su nessun punto della scena */
  function altre(n) { var b = $('b-scelte'); if (b) b.hidden = !n; }

  /* ---------- la prova: il dubbio, il tiro, l'esito ----------
   * Il dubbio: la scena si abbassa, in alto pensa il protagonista, al centro il numero che serve ai dadi,
   * ai lati in parole che cosa gioca contro e a favore e chi ti vede (l'occhio). I numeri del motore
   * restano a un clic, nel «conto». Il tiro: due dadi veri rotolano sul pavimento della scena.
   * L'esito: un timbro grande, e intanto il personaggio reagisce. */
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  var MEZZO = 2;   // mezzo lato del dado, in em
  var FACCIA = { 1: '', 6: 'rotateY(180deg) ', 3: 'rotateY(90deg) ', 4: 'rotateY(-90deg) ', 2: 'rotateX(90deg) ', 5: 'rotateX(-90deg) ' };
  var VERSO = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };   // come girare il dado perché mostri quella faccia
  function pips(n) { var s = ''; for (var i = 0; i < 9; i++) s += '<i class="' + (PIPS[n].indexOf(i) >= 0 ? 'p' : '') + '"></i>'; return s; }
  function cubo() {
    var s = '<div class="dado3"><div class="cubo">';
    for (var n = 1; n <= 6; n++) s += '<div class="faccia" style="transform:' + FACCIA[n] + 'translateZ(' + MEZZO + 'em)">' + pips(n) + '</div>';
    return s + '</div></div>';
  }
  /* l'occhio dell'esposizione: chiuso (al coperto), socchiuso (in vista), spalancato (allo scoperto) */
  function occhio(g) {
    var s = '<svg class="occhio" viewBox="0 0 48 30" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">';
    if (g === 0) s += '<path d="M6 13Q24 27 42 13"/><path d="M12 19L9.5 23.5M19 22L18 27M29 22L30 27M36 19L38.5 23.5"/>';
    else if (g === 1) s += '<path d="M6 16Q24 23 42 16"/><circle cx="24" cy="16.5" r="4.2" fill="currentColor" stroke="none"/><path d="M5 15.5Q24 7 43 15.5" stroke-width="4"/>';
    else s += '<path d="M4 15Q24 -1 44 15Q24 31 4 15Z"/><circle cx="24" cy="15" r="7"/><circle cx="24" cy="15" r="3" fill="currentColor" stroke="none"/><path d="M11 7.5L8 3M18 4.5L17 0.5M30 4.5L31 0.5M37 7.5L40 3"/>';
    return s + '</g></svg>';
  }
  /* le righe del «ci riesci?» divise fra contro e a favore, in parole */
  function parteDi(x) { return x.kind === 'threshold' ? 'contro' : x.kind === 'step' ? (x.value < 0 ? 'favore' : 'contro') : (x.value > 0 ? 'favore' : 'contro'); }
  function rigaR(x) {
    var t = x.text, liv = '';
    if (x.kind === 'threshold' && t.indexOf(': ') > 0) { liv = t.split(': ')[0].toLowerCase(); t = t.slice(t.indexOf(': ') + 2); }
    return '<li class="' + (x.counts ? '' : 'spenta') + '"><span class="n">' + esc(x.shown) + '</span>' + esc(t) + (liv ? ' <small>' + esc(liv) + '</small>' : '') + (x.note ? ' <small class="n">' + esc(x.note) + '</small>' : '') + '</li>';
  }
  function senzaPrefisso(t) { return String(t || '').replace(/^Se va male:\s*/, '').replace(/\.$/, ''); }
  function htmlDubbio(s) {
    var q = s.frame, r0 = q.odds, c = q.cost, d = q.outcomes, f = r0.bands;
    var contro = r0.lines.filter(function (x) { return parteDi(x) === 'contro'; }), favore = r0.lines.filter(function (x) { return parteDi(x) === 'favore'; });
    var colonna = function (titolo, righe) { return righe.length ? '<h4>' + titolo + '</h4><ul>' + righe.map(rigaR).join('') + '</ul>' : ''; };
    var costo = c.lines.map(function (x) { return '<li class="' + (x.counts ? '' : 'spenta') + '"><span class="n">' + (x.kind === 'base' ? x.value : segno(x.value)) + '</span>' + esc(x.text) + '</li>'; }).join('');
    var serve = r0.noRoll ? '<div class="anello sicuro"><b>&#10003;</b></div><span>non serve tirare</span>' : '<div class="anello" id="anello"><b>' + r0.diceNeeded + '</b></div><span>mi serve</span>';
    var fasce = r0.noRoll ? '' : '<div class="fasce n">' + ['full', 'success', 'almost', 'failure'].map(function (k) { return '<span class="f-' + k + '" style="flex-grow:' + Math.max(f[k], 0.001) + '"><b>' + f[k] + '%</b><i>' + FASCE[k] + '</i></span>'; }).join('') + '</div>';
    return '<p class="p-azione">' + esc(s.text) + '</p>' +
      '<div class="p-col sx">' + colonna('contro di me', contro) + colonna('a favore', favore) + (q.can.lines.length ? '<p class="n">' + esc(q.can.lines.join(' · ')) + '</p>' : '') + '</div>' +
      '<div class="p-meta">' + serve + '</div>' +
      '<div class="p-col dx"><h4>chi mi vede</h4><div class="vista o' + q.grade + '">' + occhio(q.grade) + '<b>' + GRADI[q.grade] + '</b></div><ul>' + costo + '</ul>' + (c.note ? '<p class="n">' + esc(c.note) + '</p>' : '') + '</div>' +
      '<div class="p-poste">' + fasce +
        '<p><span>se riesce</span>' + esc(d.success) + (f.full ? '<em class="n">; in pieno, ' + esc(d.full) + '</em>' : '') + '</p>' +
        '<p class="n"><span>quasi</span>scelgo io: ' + esc(d.almost.join(' · ')) + '</p>' +
        '<p class="male' + (d.deadly ? ' mortale' : '') + '"><span>' + (d.deadly ? 'può uccidermi' : 'se va male') + '</span>' + esc(senzaPrefisso(d.stake || d.failure)) + '</p>' +
        d.people.map(function (x) { return '<p class="n"><span>persone</span>' + esc(x) + '</p>'; }).join('') +
        (q.oneShot ? '<p class="avverti">Una volta sola: non potrò ritentare.</p>' : '') + (q.isRetry ? '<p class="avverti">Ritentare mi costa un\'ora.</p>' : '') +
      '</div>';
  }
  /* due dadi lanciati da destra: rimbalzano sul pavimento, rotolano, si fermano sulla faccia del tiro */
  function lancia(dadi) {
    var t = $('tavolo'), piano = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    t.innerHTML = '<div class="ombra"></div><div class="ombra"></div>' + cubo() + cubo();
    var ombre = t.querySelectorAll('.ombra'), cubi = t.querySelectorAll('.dado3');
    dadi.forEach(function (n, i) {
      var fine = i ? 2.8 : -2.8, durata = i ? 1350 : 1200, h = i ? 8 : 6.5, rnd = function (a) { return (Math.random() * 2 - 1) * a; };
      var xs = [34 - i * 3, 19, 10.5, 5, 2, 0], ys = [-h, 0, -h * 0.36, 0, -h * 0.1, 0], off = [0, 0.4, 0.58, 0.74, 0.86, 1], ea = ['ease-in', 'ease-out', 'ease-in', 'ease-out', 'ease-in', 'linear'];
      var dado = cubi[i], c = dado.firstChild, v = VERSO[n], z = rnd(14), giri = 2 + i;
      dado.style.transform = 'translate(' + fine + 'em,0)';
      c.style.transform = 'rotateZ(' + z + 'deg) rotateX(' + v[0] + 'deg) rotateY(' + v[1] + 'deg)';
      ombre[i].style.transform = 'translate(' + fine + 'em,0)';
      if (!piano || !dado.animate) return;
      dado.animate(xs.map(function (x, k) { return { transform: 'translate(' + (x + fine) + 'em,' + ys[k] + 'em)', offset: off[k], easing: ea[k] }; }), { duration: durata, fill: 'backwards' });
      ombre[i].animate(xs.map(function (x, k) { return { transform: 'translate(' + (x + fine) + 'em,0) scale(' + (1 + ys[k] / (h * 1.6)).toFixed(3) + ')', opacity: (1 + ys[k] / (h * 1.3)).toFixed(3), offset: off[k], easing: ea[k] }; }), { duration: durata, fill: 'backwards' });
      c.animate([
        { transform: 'rotateZ(' + rnd(90) + 'deg) rotateX(' + (v[0] + rnd(180)) + 'deg) rotateY(' + (v[1] + 360 * (giri + 1) + rnd(90)) + 'deg)' },
        { transform: 'rotateZ(' + z + 'deg) rotateX(' + (v[0] - 360 * giri) + 'deg) rotateY(' + v[1] + 'deg)' }
      ], { duration: durata, easing: 'cubic-bezier(.12,.5,.3,1)', fill: 'backwards' });
    });
  }
  var foglio = null;
  /* base: la scelta, con le sue varianti (da solo, con l'aiuto di un compagno, il compagno al posto tuo).
   * o: { pensiero, nomeDi(id), tira(id) → { tiro, fascia, grado }, alTiro(), alTimbro(fascia, grado) }
   * Risolve con l'id tirato, o con null se si sceglie un'altra via. */
  function quadro(base, o) {
    return new Promise(function (fatto) {
      var e = $('prova'), modi = [base].concat(base.variants || []), attuale = base.available ? base : modi.filter(function (m) { return m.available; })[0];
      var fase = 'quadro', conto = false;
      function disegna() {
        var chi = modi.length > 1 ? '<div class="chi">' + modi.map(function (m) { return '<button type="button" data-chi="' + esc(m.id) + '" class="' + (m === attuale ? 'attivo' : '') + '"' + (m.available ? '' : ' disabled') + '>' + (m === base ? 'Da solo' : m.id.indexOf('@help:') > 0 ? 'Con ' + esc(o.nomeDi(m.id)) : esc(o.nomeDi(m.id)) + ' al posto mio') + '</button>'; }).join('') + '</div>' : '';
        e.className = conto ? 'conto' : '';
        e.innerHTML = '<div class="p-velo"></div><div class="p-dubbio">' + htmlDubbio(attuale) + '</div>' +
          '<div id="tavolo" class="tavolo"></div><p id="somma" class="somma"></p><div id="timbri" class="p-esito" hidden></div>' +
          '<div class="p-azioni">' + chi + '<button type="button" id="tira">' + (attuale.frame.odds.noRoll ? 'Procedi' : 'Tira i dadi') + '</button>' +
          '<button type="button" id="altra" class="secondo">Lascio stare</button><button type="button" id="b-conto" class="secondo piccolo">' + (conto ? 'Nascondi il conto' : 'Il conto') + '</button></div>';
        e.hidden = false; $('tira').focus();
      }
      function chiudi(v) { e.hidden = true; e.innerHTML = ''; e.className = ''; foglio = null; $('riquadro').classList.remove('in-prova'); riga(null); fatto(v); }
      function tira() {
        if (fase === 'timbro') { chiudi(attuale.id); return; }
        if (fase !== 'quadro') return;
        fase = 'tiro';
        var esito = o.tira(attuale.id), tiro = esito.tiro;
        e.classList.add('tiro');
        $('tira').hidden = true; $('altra').hidden = true; $('b-conto').hidden = true;
        var ch = e.querySelector('.chi'); if (ch) ch.hidden = true;
        if (o.alTiro) o.alTiro();
        if (tiro) lancia(tiro.dice);
        attendi(tiro ? 1.45 : 0.25).then(function () {
          if (tiro) $('somma').innerHTML = tiro.dice[0] + ' + ' + tiro.dice[1] + ' = <b>' + (tiro.dice[0] + tiro.dice[1]) + '</b>' +
            '<span class="n"> · ' + segno(tiro.bonus) + ' fa ' + tiro.total + ' contro ' + tiro.threshold + ', margine ' + segno(tiro.margin) + '</span>';
          return attendi(tiro ? 0.45 : 0.05);
        }).then(function () {
          fase = 'timbro';
          var an = $('anello'); if (an) an.classList.add('f-' + esito.fascia);
          e.classList.add('esito');
          var t = $('timbri');
          t.innerHTML = '<div class="timbro f-' + esito.fascia + '">' + FASCE[esito.fascia] + '</div>' +
            '<div class="vista o' + esito.grado + '">' + occhio(esito.grado) + '<b>' + GRADI[esito.grado] + '</b></div>';
          t.hidden = false;
          if (o.alTimbro) o.alTimbro(esito.fascia, esito.grado);
          $('tira').hidden = false; $('tira').textContent = esito.fascia === 'almost' ? 'Scelgo come finisce' : 'Continua'; $('tira').focus();
        });
      }
      foglio = {
        tira: tira,
        altra: function () { if (fase === 'quadro') chiudi(null); },
        chi: function (id) { if (fase !== 'quadro') return; attuale = modi.filter(function (m) { return m.id === id; })[0] || attuale; disegna(); },
        conto: function () { if (fase !== 'quadro') return; conto = !conto; e.classList.toggle('conto', conto); $('b-conto').textContent = conto ? 'Nascondi il conto' : 'Il conto'; }
      };
      $('riquadro').classList.add('in-prova');
      riga(o.pensiero ? { tipo: 'pensa', testo: o.pensiero } : null);
      disegna();
    });
  }

  /* ---------- le annotazioni: ciò che il motore annota dopo un'azione ----------
   * Ogni avviso del motore finisce nel diario, riscritto in prima persona; intanto dal diario esce un
   * bigliettino che lo dice, e poi rientra. Solo l'esito di una prova non esce: l'ha già detto il timbro. */
  var momentoOra = '', note = [];
  var PRIMA = [[/\bAdesso sei\b/g, 'Adesso sono'], [/(?<!\b(?:magazzino|numero|alle|le)\s)\bsei\b(?!\s+(?:ore|ora|giorni|monete|casse|volte|passi|minuti|uomini|navi|barili|dadi|scudi|punti|su|mesi|anni|tacche|caselle)\b)/g, 'sono'], [/\bhai\b/g, 'ho'], [/\bsai\b/g, 'so'], [/\bpuoi\b/g, 'posso'], [/\bdevi\b/g, 'devo'],
    [/\bcredi\b/g, 'credo'], [/\bTrovi\b/g, 'Trovo'], [/\bPrendi\b/g, 'Prendo'], [/\bporti\b/g, 'porto'], [/\bti\b/g, 'mi'], [/\bte\b/g, 'me'],
    [/\bTi\b/g, 'Mi'], [/\b([Ss])cegli tu\b/g, '$1celgo io'], [/\btuo\b/g, 'mio'], [/\btua\b/g, 'mia'], [/\btuoi\b/g, 'miei'], [/\btue\b/g, 'mie']];
  function inPrima(t) { t = String(t == null ? '' : t); PRIMA.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
  function annotazione(t) {
    var m;
    t = String(t);
    if ((m = /^Sai che:\s*(.*)$/.exec(t))) return m[1];
    if ((m = /^Verificata:\s*(.*)$/.exec(t))) return 'È vero: ' + m[1];
    if ((m = /^Smentita:\s*(.*)$/.exec(t))) return 'Non è vero: ' + m[1];
    if ((m = /^Una notizia mette in dubbio ciò che credi:\s*(.*)$/.exec(t))) return 'Comincio a dubitarne: ' + m[1].charAt(0).toLowerCase() + m[1].slice(1);
    if ((m = /^Traccia \((.*)\):\s*(\d+)$/.exec(t))) return m[1] + ': mi hanno notato' + (+m[2] > 1 ? ', e non una volta sola' : '') + '.';
    return inPrima(t);
  }
  var coda = [], inCorso = false;
  function avviso(testo, tipo) {
    var t = annotazione(testo);
    if (!t) return;
    note.push({ testo: t, tipo: tipo || '', quando: momentoOra });
    if (tipo === 'outcome') return;
    coda.push({ testo: t, tipo: tipo || '' });
    if (!inCorso) prossimo();
  }
  function prossimo() {
    var a = coda.shift(), e = $('biglietti'), d = $('b-diario');
    if (!a) { inCorso = false; return; }
    inCorso = true;
    var n = document.createElement('p'); n.className = 'biglietto ' + a.tipo; n.textContent = a.testo; e.appendChild(n);
    while (e.children.length > 3) e.removeChild(e.firstChild);
    if (d) { d.classList.remove('scrive'); void d.offsetWidth; d.classList.add('scrive'); }
    attendi(0.8).then(prossimo);
    attendi(4.2).then(function () { n.classList.add('via'); return attendi(0.45); }).then(function () { if (n.parentNode) n.parentNode.removeChild(n); });
  }

  /* ---------- le cose che porti ---------- */
  var ICONE = {
    monete: '<circle cx="13" cy="24" r="7.5" fill="#B58E46"/><circle cx="13" cy="24" r="5" fill="none" stroke="#88662B" stroke-width="1"/><circle cx="24" cy="18" r="8" fill="#DFBE74"/><circle cx="24" cy="18" r="5.5" fill="none" stroke="#A6823D" stroke-width="1.2"/><circle cx="18" cy="13" r="6.5" fill="#EBD08E"/><circle cx="18" cy="13" r="4.2" fill="none" stroke="#B08A4A" stroke-width="1"/>',
    lettera: '<polygon points="5,11 34,7 36,28 8,33" fill="#E6DEC6"/><polygon points="7,13 33,9.5 34.5,27 9,31" fill="#F2EAD4"/><path d="M11 16L29 13.5M11.5 20.5L30 18M12 25L24 23.5" stroke="#6E6252" stroke-width="1.3"/><circle cx="28" cy="26.5" r="3.4" fill="#92362B"/>',
    borsa: '<path d="M12 14Q20 2 28 14" stroke="#4E3826" stroke-width="2.8" fill="none"/><polygon points="6,14 34,14 36,34 4,34" fill="#846442"/><polygon points="6,14 34,14 33,21 7,21" fill="#684D32"/><rect x="17" y="19" width="6" height="4" rx=".8" fill="#C9A85E"/><path d="M10 22V32M30 22V32" stroke="#5A422B" stroke-width="1.2"/>',
    lanterna: '<path d="M14 9Q20 1 26 9" stroke="#36322E" stroke-width="2.2" fill="none"/><polygon points="11,10 29,10 26,14 14,14" fill="#3E3A36"/><rect x="13.5" y="14" width="13" height="16" fill="#4D5762"/><path d="M17.5 14V30M22.5 14V30M13.5 22H26.5" stroke="#2D2926" stroke-width="1.2"/><polygon points="12,30 28,30 30,35 10,35" fill="#36322E"/>',
    lanterna_accesa: '<circle cx="20" cy="22" r="17" fill="#FFD99A" opacity=".32"/><path d="M14 9Q20 1 26 9" stroke="#36322E" stroke-width="2.2" fill="none"/><polygon points="11,10 29,10 26,14 14,14" fill="#3E3A36"/><rect x="13.5" y="14" width="13" height="16" fill="#FFE09A"/><polygon points="20,16.5 23,23.5 20,27.5 17,23.5" fill="#FFF8E2"/><path d="M17.5 14V30M22.5 14V30M13.5 22H26.5" stroke="#2D2926" stroke-width="1.1"/><polygon points="12,30 28,30 30,35 10,35" fill="#36322E"/>',
    olio: '<rect x="17" y="4.5" width="6" height="4" fill="#6E5236"/><rect x="16" y="8.5" width="8" height="4" fill="#8C8270"/><polygon points="13,12.5 27,12.5 31,20 31,34 9,34 9,20" fill="#6A764E"/><polygon points="9.5,23 30.5,23 30.5,33.5 9.5,33.5" fill="#B59B56"/><path d="M13 17V31" stroke="#DCE4CC" stroke-width="1.2" opacity=".45"/>',
    casacca: '<polygon points="12,6 28,6 36,14 31,20 28,17 28,35 12,35 12,17 9,20 4,14" fill="#6E4E34"/><polygon points="14,7 26,7 20,16" fill="#D4CCB6"/><path d="M20 16V35" stroke="#483220" stroke-width="1.4"/><rect x="12" y="25" width="16" height="3.2" fill="#8E3B2E"/>',
    leva: '<path d="M7 33L29 9Q34 4 35 10" stroke="#68707A" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M8 32L28 10" stroke="#ABB3BD" stroke-width="1.2" fill="none" stroke-linecap="round"/><polygon points="5,31 9,35 4,36" fill="#464C54"/>',
    bolla: '<polygon points="7,6 32,6 32,34 7,34" fill="#E6DEC6"/><polygon points="9,8 30,8 30,32 9,32" fill="#F2EAD4"/><path d="M12 13H27M12 18H27M12 23H21" stroke="#6E6252" stroke-width="1.3"/><circle cx="25.5" cy="27" r="4.2" fill="#92362B"/><circle cx="25.5" cy="27" r="2.2" fill="none" stroke="#C96B5C" stroke-width=".8"/>',
    moschetto: '<path d="M4 31L29 12" stroke="#5E4530" stroke-width="5.2" stroke-linecap="round"/><path d="M15 22L36.5 6.5" stroke="#6E7580" stroke-width="2.5" stroke-linecap="round"/><path d="M16 21.5L35 7.5" stroke="#BAC2CC" stroke-width=".8" fill="none"/><path d="M11 26Q14 29 17 26" stroke="#3E3A36" stroke-width="1.4" fill="none"/>',
    registro: '<polygon points="7,5.5 30,5.5 30,34.5 7,34.5" fill="#6B2E24"/><rect x="7" y="5.5" width="4" height="29" fill="#4A1E17"/><polygon points="30,6.5 33.5,8.5 33.5,35.5 30,34.5" fill="#EDE6D2"/><rect x="13" y="10.5" width="13.5" height="6" fill="#D9B56A"/><rect x="11" y="8" width="17" height="24" fill="none" stroke="#B8934A" stroke-width=".7" opacity=".7"/>'
  };
  function cose(lista) {
    $('cose').innerHTML = lista.map(function (c) {
      return '<button type="button" class="cosa" data-cosa="' + esc(c.id) + '" data-nome="' + esc(c.name) + '"><svg viewBox="0 0 40 40">' + (ICONE[c.id] || '<rect x="8" y="8" width="24" height="24" fill="#8492A6"/>') + '</svg>' + (c.count > 1 ? '<b>' + c.count + '</b>' : '') + '</button>';
    }).join('');
  }

  /* ---------- il diario: un libro su due pagine, scritto dal protagonista ----------
   * Tre segnalibri: l'indagine (quello che so e quello che credo), le persone, io e adesso.
   * Le notizie sentite dire sono scritte e basta, quelle verificate sottolineate, quelle smentite
   * cancellate con un tratto e più chiare: sono cose da mettere da parte. */
  var PAGINE = [['indagine', 'Indagine'], ['persone', 'Persone'], ['io', 'Io']];
  var pagina = 'indagine', vistaDiario = null;
  function voce(titolo, corpo) { return '<h4>' + titolo + '</h4>' + corpo; }
  function vuoto(t) { return '<p class="vuoto">' + t + '</p>'; }
  /* una scadenza diventa una fila di caselle, le passate barrate: il nome dai dati, i numeri dalla memoria */
  function tacche(d, m) {
    var n = m.deadlines[d.id], s = '';
    for (var i = 0; i < n.boxes; i++) s += '<i class="' + (i < n.filled ? 'fatta' : '') + '"></i>';
    return '<div class="orologio"><span>' + esc(d.name) + '</span><span class="tacche" title="' + n.filled + ' su ' + n.boxes + '">' + s + '</span></div>';
  }
  /* i livelli delle capacità, dalla memoria (0 Inesperto … 3 Maestro), diventano frasi: «Sono bravo a osservare.» */
  var LIVELLI = [[3, 'Nessuno è meglio di me a'], [2, 'Sono bravo a'], [1, 'Me la cavo a'], [0, 'Non ho pratica di']];
  function capacita(m) {
    var per = {};
    SR_DATI.ambientazione.skills.forEach(function (c) { var l = m.levels[c.id] || 0; (per[l] = per[l] || []).push(c.name.toLowerCase().replace(/rsi$/, 'rmi')); });
    return LIVELLI.filter(function (l) { return per[l[0]]; }).map(function (l) {
      var v = per[l[0]], fr = v.length > 1 ? v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1] : v[0];
      return '<p>' + l[1] + ' ' + esc(fr) + '.</p>';
    }).join('');
  }
  var STATO_NOTIZIA = { heard: 'sentito dire', verified: 'verificato', disproved: 'non è vero' };
  /* prima le cose certe, poi quelle sentite dire; le smentite in fondo, messe da parte */
  var PESO = { verified: 0, heard: 1, disproved: 2 };
  function ordina(lista) { return lista.map(function (n, i) { return [n, i]; }).sort(function (a, b) { return (PESO[a[0].status] - PESO[b[0].status]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); }
  function ritrattoDi(id) {
    var c = window.Costumi && Costumi[id];
    return c ? '<span class="volto">' + Teste.ritratto(c.abito, '#D8CBA8') + '</span>' : '<span class="volto vuoto-volto"></span>';
  }
  function pagineDi(v) {
    var st = v.status;
    if (pagina === 'indagine') return [
      voce('Quello che so', st.clues.length ? '<ul class="notizie">' + ordina(st.clues).map(function (n) { return '<li class="n-' + n.status + '">' + esc(n.text) + ' <small>' + STATO_NOTIZIA[n.status] + '</small></li>'; }).join('') + '</ul>' : vuoto('Ancora niente.')),
      voce('Quello che credo', '<ul>' + st.beliefs.map(function (c) { return '<li class="' + (c.inDoubt ? 'dubbio' : '') + '">' + esc(c.text) + (c.inDoubt ? ' <small>ne dubito</small>' : '') + '</li>'; }).join('') + '</ul>') +
        (st.keywords.length ? voce('Parole da ricordare', '<p class="parole">' + st.keywords.map(esc).join(' · ') + '</p>') : '')
    ];
    if (pagina === 'persone') {
      var gente = st.companions.map(function (c) { return { id: c.id, name: c.name || c, words: 'è con me', con: true }; }).concat(st.people);
      var schede = gente.map(function (p) { return '<li>' + ritrattoDi(p.id) + '<span><b>' + esc(p.name) + '</b>' + esc(inPrima(p.words)) + '</span></li>'; });
      if (!schede.length) return [voce('Le persone', vuoto('Nessuno, per ora.')), ''];
      var meta = 6;   // la pagina di sinistra si riempie per prima
      return [voce('Le persone', '<ul class="gente">' + schede.slice(0, meta).join('') + '</ul>'), schede.length > meta ? '<h4 class="spazio">&nbsp;</h4><ul class="gente">' + schede.slice(meta).join('') + '</ul>' : ''];
    }
    var come = st.strains.concat(st.wounds, st.moods, st.protections || []).map(function (x) { return esc(inPrima(x)); });
    var ultime = note.slice(-9).reverse();
    return [
      voce('Io', capacita(v.memory)) +
        voce('Come sono fatto', '<ul class="tratti">' + st.traits.map(function (t) { return '<li><b>' + esc(t.name) + '</b> <small>' + esc(inPrima(t.effectsText)) + '</small></li>'; }).join('') + '</ul>') +
        (come.length ? voce('Come sto', '<p>' + come.join(' · ') + '</p>') : ''),
      voce('Adesso', SR_DATI.storia.deadlines.map(function (d) { return tacche(d, v.memory); }).join('') + (st.traceHere ? '<p>Qui mi hanno già notato.</p>' : '') + (st.world.length ? '<p>' + st.world.map(function (x) { return esc(inPrima(x)); }).join(' · ') + '</p>' : '')) +
        voce('Le ultime note', ultime.length ? '<ul class="note">' + ultime.map(function (n) { return '<li>' + (n.quando ? '<small>' + esc(n.quando.toLowerCase()) + '</small> ' : '') + esc(n.testo) + '</li>'; }).join('') + '</ul>' : vuoto('Niente ancora.'))
    ];
  }
  function disegnaDiario(gira) {
    var e = $('diario'), p = pagineDi(vistaDiario);
    e.innerHTML = '<div class="libro"><div class="pagina sx">' + p[0] + '</div><div class="pagina dx">' + p[1] + '</div><span class="cucitura" aria-hidden="true"></span><span class="nastro" aria-hidden="true"></span>' + (gira ? '<div class="gira g-' + gira + '"></div>' : '') + '</div>' +
      '<nav class="segni">' + PAGINE.map(function (x) { return '<button type="button" data-pagina="' + x[0] + '" class="' + (x[0] === pagina ? 'qui' : '') + '">' + x[1] + '</button>'; }).join('') + '</nav>' +
      '<button type="button" id="chiudi-diario" class="chiudi">Chiudi</button>';
  }
  function diario(v) {
    var e = $('diario');
    if (!v) { e.hidden = true; vistaDiario = null; return; }
    vistaDiario = v; disegnaDiario(); e.hidden = false;
    var b = e.querySelector('.segni .qui'); if (b) b.focus();
  }
  function sfoglia(p) {
    if (!vistaDiario || p === pagina) return;
    var avanti = PAGINE.map(function (x) { return x[0]; }).indexOf(p) > PAGINE.map(function (x) { return x[0]; }).indexOf(pagina);
    pagina = p; disegnaDiario(avanti ? 'avanti' : 'indietro');
  }

  /* ---------- la lettura: una scena senza luogo disegnato si legge ---------- */
  function lettura(o) {
    var e = $('lettura');
    if (!o) { e.hidden = true; return; }
    e.innerHTML = '<p class="sopra">' + esc(o.luogo) + ' · ' + esc(o.momento) + '</p><h2>' + esc(o.titolo) + '</h2>' + prosa(o.testo) + (o.nota ? '<p class="avvertenza">' + esc(o.nota) + '</p>' : '');
    e.hidden = false; e.scrollTop = 0;
  }

  /* ---------- cartelli e velo ---------- */
  function cartello(o) {
    var e = $('cartello');
    if (!o) { e.classList.remove('su'); e.hidden = true; return Promise.resolve(); }
    return new Promise(function (fatto) {
      e.innerHTML = '<div>' + (o.titolo ? '<span class="fregio" aria-hidden="true"></span><h2>' + esc(o.titolo) + '</h2><span class="fregio" aria-hidden="true"></span>' : '') + (o.testo ? '<div class="testo">' + prosa(o.testo) + '</div>' : '') + (o.pulsante ? '<button type="button" id="cartello-ok">' + esc(o.pulsante) + '</button>' : '') + (o.altro ? '<button type="button" id="cartello-altro">' + esc(o.altro) + '</button>' : '') + '</div>';
      e.hidden = false; void e.offsetWidth; e.classList.add('su');
      if (o.pulsante) { $('cartello-ok').focus(); $('cartello-ok').addEventListener('click', function () { fatto('ok'); }); if (o.altro) $('cartello-altro').addEventListener('click', function () { fatto('altro'); }); }
      else attendi(o.secondi || 2.2).then(function () { fatto(); });
    });
  }
  function velo(su) { $('velo').classList.toggle('su', !!su); }

  /* ---------- i clic sui fogli ---------- */
  function avvia(o) {
    attendi = o.attendi;
    $('scelte').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-i]'); if (b) scegli(+b.getAttribute('data-i')); });
    $('gesti').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-i]'); scegli(b ? +b.getAttribute('data-i') : -1); });
    $('diario').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-pagina]'); if (b) { sfoglia(b.getAttribute('data-pagina')); return; }
      if (ev.target === ev.currentTarget) diario(null);
    });
    $('prova').addEventListener('click', function (ev) {
      if (!foglio) return;
      var b = ev.target.closest('button'); if (!b) return;
      if (b.id === 'tira') foglio.tira(); else if (b.id === 'altra') foglio.altra(); else if (b.id === 'b-conto') foglio.conto(); else if (b.hasAttribute('data-chi')) foglio.chi(b.getAttribute('data-chi'));
    });
  }

  return {
    avvia: avvia, nome: nome, riga: riga, tempo: tempo, dialogo: dialogo, scelte: scelte, gesti: gesti, altre: altre, gestoDi: gestoDi, scegli: scegli, quadro: quadro, avviso: avviso, cose: cose, diario: diario, sfoglia: sfoglia,
    lettura: lettura, cartello: cartello, velo: velo, GRADI: GRADI, FASCE: FASCE,
    get sceltaAperta() { return !!sceltaAperta; }, get foglioAperto() { return !!foglio; }, get foglio() { return foglio; }, get diarioAperto() { return !!vistaDiario; }, get note() { return note.slice(); }, get chiudibile() { return !!(sceltaAperta && sceltaAperta.chiudibile); }
  };
})();
