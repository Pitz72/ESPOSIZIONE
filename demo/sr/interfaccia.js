/* L'interfaccia: tutto ciò che è scritto. Sta nelle due bande nere e in tre fogli che si aprono sopra la scena
 * (le scelte, il quadro di una prova, il taccuino). Non sa niente delle regole: disegna quello che la regia le passa. */
window.UI = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var GRADI = ['al coperto', 'in vista', 'allo scoperto'];
  var FASCE = { pieno: 'In pieno', riesci: 'Riesci', quasi: 'Quasi', non: 'Non riesci' };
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
    var caselle = '';
    for (var i = 0; i < o.nave.su; i++) caselle += '<i class="' + (i < o.nave.fatte ? 'piena' : '') + '"></i>';
    $('tempo').innerHTML = '<span class="momento">' + esc(o.momento) + '</span><span class="nave" title="' + esc(o.nave.testo) + '">Santa Rita <span class="caselle">' + caselle + '</span></span>' +
      (o.stati.length ? '<span class="stati">' + o.stati.map(esc).join(' · ') + '</span>' : '');
  }

  /* ---------- il dialogo: ritratto di profilo, nome, battuta ---------- */
  function ritratto(abito, sfondo) {
    var lista = Rig.polys(Rig.CLIPS.idle.pose(0), abito), s = '';
    for (var i = 0; i < lista.length; i++) s += '<polygon fill="' + lista[i].fill + '" points="' + Rig.pointsAttr(lista[i].pts) + '"/>';
    return '<svg viewBox="-26 -190 52 52" preserveAspectRatio="xMidYMid slice"><rect x="-26" y="-190" width="52" height="52" fill="' + sfondo + '"/>' + s + '</svg>';
  }
  function dialogo(o) {
    var e = $('dialogo');
    if (!o) { e.hidden = true; return; }
    e.className = 'dialogo' + (o.tu ? ' tu' : '');
    e.innerHTML = '<div class="ritratto">' + (o.abito ? ritratto(o.abito, o.sfondo || '#3F5F7A') : '<div class="voce">voce</div>') + '</div>' +
      '<div class="battuta">' + (o.nome ? '<b>' + esc(o.nome) + '</b>' : '') + '<p>' + corsivo(o.testo) + '</p></div><span class="avanti" aria-hidden="true">»</span>';
    e.hidden = false;
  }

  /* ---------- le scelte ---------- */
  var sceltaAperta = null;
  function etichetta(s) {
    if (s.tipo === 'finestra') return 'finestra';
    if (s.tipo === 'difesa') return 'difesa';
    if (s.tipo === 'parlare' || (s.quadro && s.quadro.unColpoSolo)) return 'una volta sola';
    if (s.ripiego) return 'ripiego';
    if (s.tipo === 'riprova') return 'ti costa un\'ora';
    return '';
  }
  function sceglibile(s) { return s.disponibile || !!(s.varianti && s.varianti.some(function (x) { return x.disponibile; })); }
  /* o: { capo: la frase in testa, confronto: lo stato del confronto, chiudibile } → la scelta, o null se si chiude */
  function scelte(lista, o) {
    o = o || {};
    return new Promise(function (fatto) {
      var e = $('scelte'), n = 0, html = '';
      if (o.confronto) {
        var c = o.confronto;
        html += '<div class="confronto"><b>' + esc(c.avversario) + '</b><span>' + esc(c.natura) + '</span><div class="copertura">' +
          GRADI.map(function (g) { return '<i class="' + (g === c.copertura ? 'qui' : '') + '">' + g + '</i>'; }).join('') + '</div>' +
          (c.inDifesa ? '<p class="allarme">Ti attacca. Difenditi.</p>' : c.finestra ? '<p class="allarme">La finestra è aperta: decidi tu come finisce.</p>' : '') + '</div>';
      }
      if (o.capo) html += '<p class="capo">' + esc(o.capo) + '</p>';
      html += '<ol>';
      var aperte = lista.filter(sceglibile), chiuse = lista.filter(function (s) { return !sceglibile(s); });
      aperte.forEach(function (s) {
        n++;
        var q = s.quadro, tag = etichetta(s);
        html += '<li><button type="button" data-i="' + (n - 1) + '" class="' + (q ? 'prova' : '') + '"><span class="num">' + n + '</span><span class="t">' + esc(s.testo) +
          (tag ? '<em>' + tag + '</em>' : '') + (s.costa ? '<small>Costa: ' + esc(s.costa) + '</small>' : '') + '</span>' +
          (q ? '<span class="pill g' + q.grado + '">' + GRADI[q.grado] + '<b>' + (q.riesci.nonSiTira ? 'sicuro' : q.riesci.probabilita + '%') + '</b></span>' : '') + '</button></li>';
      });
      chiuse.forEach(function (s) {
        html += '<li class="chiusa"><span class="num">·</span><span class="t">' + esc(s.testo) + '<small>' + (s.chiusaDa === 'convinzione' ? '' : 'Richiede: ') + esc(s.richiede || 'non disponibile') + '</small></span></li>';
      });
      html += '</ol>' + (o.chiudibile ? '<button type="button" class="via" data-i="-1">Niente, per ora</button>' : '');
      e.innerHTML = html; e.hidden = false;
      sceltaAperta = { aperte: aperte, chiudibile: !!o.chiudibile, fatto: function (i) { e.hidden = true; sceltaAperta = null; fatto(i < 0 ? null : aperte[i]); } };
      var b = e.querySelector('button'); if (b) b.focus();
    });
  }
  function scegli(i) { if (sceltaAperta && (i < 0 ? sceltaAperta.chiudibile : i < sceltaAperta.aperte.length)) sceltaAperta.fatto(i); }

  /* ---------- il quadro: le quattro domande, i dadi, i due timbri ---------- */
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dado(n) { var s = ''; for (var i = 0; i < 9; i++) s += '<i class="' + (PIPS[n].indexOf(i) >= 0 ? 'p' : '') + '"></i>'; return s; }
  function htmlQuadro(s, intest) {
    var q = s.quadro, r0 = q.riesci, c = q.costo, d = q.dopo, f = r0.fasce;
    var righeR = r0.righe.map(function (x) { return '<li class="' + (x.conta ? '' : 'spenta') + '"><span class="v">' + esc(x.mostra) + '</span><span class="c">' + esc(x.testo) + (x.nota ? '<small>' + esc(x.nota) + '</small>' : '') + '</span></li>'; }).join('');
    var barra = r0.nonSiTira ? '<p class="nota">Sotto Facile: non si tira, riesci.</p>'
      : '<div class="fasce">' + ['pieno', 'riesci', 'quasi', 'non'].map(function (k) { return '<span class="f-' + k + '" style="flex-grow:' + Math.max(f[k], 0.001) + '"><b>' + f[k] + '</b><i>' + FASCE[k] + '</i></span>'; }).join('') + '</div><p class="dadi-serve">I dadi devono fare ' + r0.dadi + '</p>';
    var righeC = c.righe.map(function (x) { return '<li class="' + (x.conta ? '' : 'spenta') + '"><span class="v">' + (x.tipo === 'partenza' ? x.valore : segno(x.valore)) + '</span><span class="c">' + esc(x.testo) + (x.nota ? '<small>' + esc(x.nota) + '</small>' : '') + '</span></li>'; }).join('');
    return '<header><span>' + esc(intest) + '</span><span>' + esc(q.capacita) + ' · ' + esc(q.livello) + '</span></header>' +
      '<h3>' + esc(s.testo) + '</h3>' +
      '<section><h4>Puoi farlo?</h4><p>' + (q.puoi.aperta ? 'Sì' : 'No') + (q.puoi.righe.length ? ' · ' + esc(q.puoi.righe.join(' · ')) : '') + '</p></section>' +
      '<section><h4>Ci riesci?</h4><ol class="righe">' + righeR + '</ol>' + barra + '</section>' +
      '<section><h4>Quanto ti costa?</h4><ol class="righe">' + righeC + '</ol><div class="totale"><span class="v">' + segno(c.somma).replace('+', '') + '</span><span class="grado g' + q.grado + '">' + GRADI[q.grado] + '</span></div>' + (c.nota ? '<p class="nota">' + esc(c.nota) + '</p>' : '') + '</section>' +
      '<section><h4>Che cosa cambia?</h4><ul class="dopo"><li><b>Riesci</b> ' + esc(d.riesci) + (f.pieno ? '; in pieno, ' + esc(d.pieno) : '') + '</li><li><b>Quasi</b> scegli tu: ' + esc(d.quasi.join(' · ')) + '</li><li><b>Non riesci</b> ' + esc(d.nonRiesci) + '</li>' +
      d.persone.map(function (x) { return '<li><b>Persone</b> ' + esc(x) + '</li>'; }).join('') + '</ul>' + (d.posta ? '<p class="posta">' + esc(d.posta) + '</p>' : '') +
      (q.unColpoSolo ? '<p class="nota">Una volta sola: non si ritenta.</p>' : '') + (q.ritento ? '<p class="nota">Ritentare ti costa un\'ora.</p>' : '') + '</section>';
  }
  var foglio = null;
  /* base: la scelta, con le sue varianti (da solo, con l'aiuto di un compagno, il compagno al posto tuo).
   * o: { intestazione, nomeDi(id), tira(id) → { tiro, fascia, grado }, alTiro(), alTimbro(fascia, grado) }
   * Risolve con l'id tirato, o con null se si sceglie un'altra via. */
  function quadro(base, o) {
    return new Promise(function (fatto) {
      var e = $('foglio'), modi = [base].concat(base.varianti || []), attuale = base.disponibile ? base : modi.filter(function (m) { return m.disponibile; })[0];
      var fase = 'quadro';
      function disegna() {
        var chi = modi.length > 1 ? '<div class="chi">' + modi.map(function (m) { return '<button type="button" data-chi="' + esc(m.id) + '" class="' + (m === attuale ? 'attivo' : '') + '"' + (m.disponibile ? '' : ' disabled') + '>' + (m === base ? 'Da solo' : m.id.indexOf('@aiuto:') > 0 ? 'Con ' + esc(o.nomeDi(m.id)) : esc(o.nomeDi(m.id)) + ' al posto tuo') + '</button>'; }).join('') + '</div>' : '';
        e.innerHTML = '<div class="carta">' + htmlQuadro(attuale, o.intestazione) + '</div>' + chi +
          '<div class="esito"><div class="vassoio" id="vassoio" hidden><span class="dado" id="d1"></span><span class="dado" id="d2"></span><span id="conto"></span></div><div class="timbri" id="timbri" hidden></div></div>' +
          '<div class="azioni"><button type="button" id="tira">' + (attuale.quadro.riesci.nonSiTira ? 'Procedi' : 'Tira i dadi') + '</button><button type="button" id="altra" class="secondo">Lascio stare</button></div>';
        e.hidden = false; e.scrollTop = 0; $('tira').focus();
      }
      function chiudi(v) { e.hidden = true; foglio = null; document.body.classList.remove('con-foglio'); fatto(v); }
      function tira() {
        if (fase === 'timbro') { chiudi(attuale.id); return; }
        if (fase !== 'quadro') return;
        fase = 'tiro';
        var esito = o.tira(attuale.id), tiro = esito.tiro;
        $('tira').hidden = true; $('altra').hidden = true;
        var ch = e.querySelector('.chi'); if (ch) ch.hidden = true;
        if (o.alTiro) o.alTiro();
        var giri = tiro ? 9 : 0, k = 0;
        function gira() {
          if (k < giri) { $('vassoio').hidden = false; $('d1').innerHTML = dado(1 + Math.floor(Math.random() * 6)); $('d2').innerHTML = dado(1 + Math.floor(Math.random() * 6)); k++; attendi(0.11).then(gira); return; }
          if (tiro) { $('d1').innerHTML = dado(tiro.dadi[0]); $('d2').innerHTML = dado(tiro.dadi[1]); $('conto').innerHTML = tiro.dadi[0] + ' + ' + tiro.dadi[1] + (tiro.bonus >= 0 ? ' + ' + tiro.bonus : ' − ' + (-tiro.bonus)) + ' = <b>' + tiro.totale + '</b> contro ' + tiro.soglia; }
          attendi(tiro ? 0.35 : 0.05).then(function () {
            fase = 'timbro';
            var t = $('timbri');
            t.innerHTML = '<div class="timbro f-' + esito.fascia + '"><b>' + FASCE[esito.fascia] + '</b><span>' + (esito.fascia === 'quasi' ? 'scegli tu' : tiro ? 'margine ' + segno(tiro.margine) : 'non si tira') + '</span></div>' +
              '<div class="timbro g' + esito.grado + '"><b>' + GRADI[esito.grado] + '</b><span>il costo</span></div>';
            t.hidden = false;
            if (o.alTimbro) o.alTimbro(esito.fascia, esito.grado);
            $('tira').hidden = false; $('tira').textContent = esito.fascia === 'quasi' ? 'Scegli come finisce' : 'Continua'; $('tira').focus();
          });
        }
        gira();
      }
      foglio = { tira: tira, altra: function () { if (fase === 'quadro') chiudi(null); }, chi: function (id) { if (fase !== 'quadro') return; attuale = modi.filter(function (m) { return m.id === id; })[0] || attuale; disegna(); } };
      document.body.classList.add('con-foglio');
      disegna();
    });
  }

  /* ---------- gli avvisi: ciò che il motore annota dopo un'azione ---------- */
  var coda = [], inCorso = false;
  function avviso(testo, tipo) { coda.push({ testo: testo, tipo: tipo || '' }); if (!inCorso) prossimo(); }
  function prossimo() {
    var a = coda.shift(), e = $('avvisi');
    if (!a) { inCorso = false; return; }
    inCorso = true;
    var n = document.createElement('p'); n.className = 'avviso ' + a.tipo; n.textContent = a.testo; e.appendChild(n);
    while (e.children.length > 3) e.removeChild(e.firstChild);
    attendi(0.7).then(prossimo);
    attendi(5.5).then(function () { if (n.parentNode) n.parentNode.removeChild(n); });
  }

  /* ---------- le cose che porti ---------- */
  var ICONE = {
    monete: '<circle cx="14" cy="22" r="8" fill="#D9B56A"/><circle cx="24" cy="16" r="8" fill="#E6C67E"/><circle cx="24" cy="16" r="5" fill="none" stroke="#B08A4A" stroke-width="1.4"/>',
    lettera: '<polygon points="6,10 34,7 35,29 8,33" fill="#EDE6D2"/><path d="M11 15L29 13M11 20L30 18M12 25L24 24" stroke="#6A6256" stroke-width="1.4"/>',
    borsa: '<path d="M12 14Q20 2 28 14" stroke="#5E4530" stroke-width="3" fill="none"/><polygon points="6,14 34,14 36,34 4,34" fill="#8E6E4A"/><polygon points="6,14 34,14 33,20 7,20" fill="#6E5236"/>',
    lanterna: '<path d="M14 9Q20 1 26 9" stroke="#3E3A36" stroke-width="2.4" fill="none"/><polygon points="12,10 28,10 26,14 14,14" fill="#3E3A36"/><rect x="14" y="14" width="12" height="16" fill="#59606A"/><rect x="19" y="14" width="2" height="16" fill="#3E3A36"/><polygon points="12,30 28,30 30,35 10,35" fill="#3E3A36"/>',
    lanterna_accesa: '<circle cx="20" cy="22" r="17" fill="#FFD99A" opacity=".35"/><path d="M14 9Q20 1 26 9" stroke="#3E3A36" stroke-width="2.4" fill="none"/><polygon points="12,10 28,10 26,14 14,14" fill="#3E3A36"/><rect x="14" y="14" width="12" height="16" fill="#FFE2A0"/><polygon points="20,17 23,24 20,28 17,24" fill="#FFF6DA"/><polygon points="12,30 28,30 30,35 10,35" fill="#3E3A36"/>',
    olio: '<rect x="17" y="5" width="6" height="7" fill="#8C8270"/><polygon points="14,12 26,12 30,20 30,34 10,34 10,20" fill="#6E7A52"/><polygon points="10,24 30,24 30,34 10,34" fill="#A8935E"/>',
    casacca: '<polygon points="12,6 28,6 36,14 31,19 28,16 28,35 12,35 12,16 9,19 4,14" fill="#6B4B33"/><polygon points="17,6 23,6 20,13" fill="#CFC7B2"/>',
    leva: '<path d="M7 33L30 8Q34 4 35 9" stroke="#57524C" stroke-width="4.4" fill="none" stroke-linecap="round"/>',
    bolla: '<polygon points="8,6 32,6 32,34 8,34" fill="#EDE6D2"/><path d="M12 12H28M12 17H28M12 22H22" stroke="#6A6256" stroke-width="1.4"/><circle cx="26" cy="27" r="4.4" fill="#8E3B2E"/>',
    moschetto: '<path d="M4 30L30 11" stroke="#5E4530" stroke-width="5" stroke-linecap="round"/><path d="M16 21L37 6" stroke="#57524C" stroke-width="2.6" stroke-linecap="round"/>',
    registro: '<polygon points="8,6 30,6 30,34 8,34" fill="#6B2E24"/><polygon points="30,7 33,9 33,35 30,34" fill="#EDE6D2"/><rect x="12" y="11" width="14" height="6" fill="#D9B56A"/>'
  };
  function cose(lista) {
    $('cose').innerHTML = lista.map(function (c) {
      return '<button type="button" class="cosa" data-cosa="' + esc(c.id) + '" data-nome="' + esc(c.nome) + '"><svg viewBox="0 0 40 40">' + (ICONE[c.id] || '<rect x="8" y="8" width="24" height="24" fill="#8492A6"/>') + '</svg>' + (c.quante > 1 ? '<b>' + c.quante + '</b>' : '') + '</button>';
    }).join('');
  }

  /* ---------- il taccuino ---------- */
  var STATO_NOTIZIA = { sentita: 'sentita dire', verificata: 'verificata', smentita: 'smentita' };
  function taccuino(v) {
    var e = $('taccuino');
    if (!v) { e.hidden = true; return; }
    var st = v.stato;
    e.innerHTML = '<header><h3>Taccuino</h3><button type="button" id="chiudi-taccuino" class="secondo">Chiudi</button></header>' +
      '<section><h4>Quello che so</h4>' + (st.notizie.length ? '<ul>' + st.notizie.map(function (n) { return '<li class="n-' + n.stato + '">' + esc(n.testo) + '<small>' + STATO_NOTIZIA[n.stato] + '</small></li>'; }).join('') + '</ul>' : '<p class="vuoto">Ancora niente.</p>') + '</section>' +
      '<section><h4>Quello che credo</h4><ul>' + st.convinzioni.map(function (c) { return '<li>' + esc(c.testo) + (c.inDubbio ? '<small>in dubbio</small>' : '') + '</li>'; }).join('') + '</ul></section>' +
      '<section><h4>Le persone</h4>' + (st.persone.length ? '<ul>' + st.persone.map(function (p) { return '<li><b>' + esc(p.nome) + '</b> ' + esc(p.parole) + '</li>'; }).join('') + '</ul>' : '<p class="vuoto">Nessuno, per ora.</p>') + '</section>' +
      '<section><h4>Io</h4><p>' + st.capacita.map(esc).join(' · ') + '</p><ul>' + st.tratti.map(function (t) { return '<li><b>' + esc(t.nome) + '</b> ' + esc(t.effetti) + '</li>'; }).join('') + '</ul>' +
      '<p class="condizioni">' + st.logorio.concat(st.ferite, st.statiAnimo).map(esc).join(' · ') + '</p></section>' +
      '<section><h4>Adesso</h4><p>' + esc(st.scadenze.join(' · ')) + '</p><p>' + (st.qui.length ? 'Qui: ' + esc(st.qui.join(', ')) + '. ' : '') + 'Traccia qui: ' + st.tracciaQui + '.' + (st.mondo.length ? ' ' + esc(st.mondo.join(' · ')) : '') + '</p></section>';
    e.hidden = false;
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
      e.innerHTML = '<div>' + (o.titolo ? '<h2>' + esc(o.titolo) + '</h2>' : '') + (o.testo ? '<div class="testo">' + prosa(o.testo) + '</div>' : '') + (o.pulsante ? '<button type="button" id="cartello-ok">' + esc(o.pulsante) + '</button>' : '') + '</div>';
      e.hidden = false; void e.offsetWidth; e.classList.add('su');
      if (o.pulsante) { $('cartello-ok').focus(); $('cartello-ok').addEventListener('click', function () { fatto(); }); }
      else attendi(o.secondi || 2.2).then(function () { fatto(); });
    });
  }
  function velo(su) { $('velo').classList.toggle('su', !!su); }

  /* ---------- i clic sui fogli ---------- */
  function avvia(o) {
    attendi = o.attendi;
    $('scelte').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-i]'); if (b) scegli(+b.getAttribute('data-i')); });
    $('foglio').addEventListener('click', function (ev) {
      if (!foglio) return;
      var b = ev.target.closest('button'); if (!b) return;
      if (b.id === 'tira') foglio.tira(); else if (b.id === 'altra') foglio.altra(); else if (b.hasAttribute('data-chi')) foglio.chi(b.getAttribute('data-chi'));
    });
  }

  return {
    avvia: avvia, nome: nome, riga: riga, tempo: tempo, dialogo: dialogo, scelte: scelte, scegli: scegli, quadro: quadro, avviso: avviso, cose: cose, taccuino: taccuino,
    lettura: lettura, cartello: cartello, velo: velo, GRADI: GRADI, FASCE: FASCE,
    get sceltaAperta() { return !!sceltaAperta; }, get foglioAperto() { return !!foglio; }, get foglio() { return foglio; }, get chiudibile() { return !!(sceltaAperta && sceltaAperta.chiudibile); }
  };
})();
