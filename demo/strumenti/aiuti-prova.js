/* Aiuti per provare «santa-rita.html» da script, quando il pannello del browser è nascosto e l'animazione non avanza.
 * Si carica dalla console:  var s = document.createElement('script'); s.src = '/strumenti/aiuti-prova.js'; document.head.appendChild(s);
 * Poi:  await corri()  fa avanzare il gioco, saltando le battute, finché non aspetta il giocatore;
 *       Game.punto('registro'), voce('Leggo'), UI.foglio.tira()  fanno ciò che farebbe un clic;  stato()  dice dove siamo. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  window.__errs = [];
  window.addEventListener('error', function (e) { window.__errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { window.__errs.push('rej: ' + ((e.reason && e.reason.stack) || e.reason)); });
  Game.pause();
  /* fra un passo e l'altro le promesse del gioco devono potersi risolvere: quasi sempre basta svuotare la coda
   * delle promesse (veloce); ogni otto passi si cede davvero il turno al browser */
  var passi = 0;
  async function respiro() {
    if (++passi % 8 === 0) return new Promise(function (r) { setTimeout(r, 0); });
    for (var k = 0; k < 8; k++) await null;
  }

  window.stato = function () {
    return {
      modo: Game.modo, scena: Game.scena, palco: Game.palco, ora: Game.vista.memory.hours, x: Math.round(Game.io.x),
      riga: $('riga').classList.contains('su') ? $('riga').textContent : '',
      dialogo: $('dialogo').hidden ? '' : $('dialogo').textContent,
      scelte: $('scelte').hidden ? null : [].map.call(document.querySelectorAll('#scelte li'), function (l) { return l.textContent.trim().slice(0, 90); }),
      gesti: $('gesti').hidden ? null : [].map.call(document.querySelectorAll('#gesti .tondo'), function (b) { return b.getAttribute('aria-label'); }),
      foglio: !$('prova').hidden, errs: window.__errs
    };
  };
  /* avanza di tanti secondi di gioco */
  window.avanza = async function (sec) { for (var t = 0; t < sec; t += 0.05) { Game.step(0.05); await respiro(); } return window.stato(); };
  /* avanza finché il gioco non aspetta il giocatore; le battute le salta, e le raccoglie in `dette` */
  window.dette = [];
  window.corri = async function (max) {
    for (var i = 0; i < (max || 6000); i++) {
      Game.step(0.05);
      if (Game.modo === 'battute') { var s = window.stato(), t = s.dialogo || s.riga; if (t && window.dette[window.dette.length - 1] !== t) window.dette.push(t); Game.avanti(); }
      await respiro();
      if ((Game.modo === 'libero' && Game.mov.tipo === 'fermo') || (Game.modo === 'scelta' && (!$('scelte').hidden || !$('prova').hidden || !$('gesti').hidden)) || Game.modo === 'fine') break;
    }
    for (var k = 0; k < 6; k++) { Game.step(0.05); await respiro(); }
    return window.stato();
  };
  /* sceglie la voce dell'elenco che contiene una parola */
  window.voce = function (parola) {
    var v = [].slice.call(document.querySelectorAll('#scelte button[data-i]')), k = v.filter(function (b) { return b.textContent.indexOf(parola) >= 0; })[0];
    if (!k) throw new Error('nessuna voce con «' + parola + '»');
    UI.scegli(+k.getAttribute('data-i'));
  };
  /* gioca a caso per tanti passi, per scovare errori nei percorsi non provati a mano. Chiamarlo più volte:
   * ogni chiamata deve stare sotto i 45 secondi dello strumento, quindi una decina di passi alla volta. */
  window.robot = async function (passi, seme) {
    var s = seme || 7, log = [];
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    await window.corri();
    for (var i = 0; i < passi; i++) {
      var st = window.stato();
      if (st.errs.length) break;
      if (Game.modo === 'fine') { log.push('FINE ' + Game.scena); break; }
      if (st.foglio) { log.push('  tiro: ' + (await window.tira())); await window.corri(); continue; }
      if (Game.modo === 'scelta' && st.scelte) {
        var v = [].slice.call(document.querySelectorAll('#scelte button[data-i]')).filter(function (b) { return +b.getAttribute('data-i') >= 0; }), b = v[Math.floor(rnd() * v.length)];
        log.push(Game.scena + ' > ' + b.textContent.trim().slice(0, 50)); UI.scegli(+b.getAttribute('data-i')); await window.corri(); continue;
      }
      if (Game.modo === 'libero') {
        var ap = Game.vista.choices.filter(function (x) { return x.available; });
        if (!ap.length) { log.push('NESSUNA SCELTA in ' + Game.scena); break; }
        var c = ap[Math.floor(rnd() * ap.length)];
        log.push(Game.scena + ' : ' + c.id); Game.scegli(c.id); await window.corri(); continue;
      }
      log.push('modo ' + Game.modo + ' in ' + Game.scena); await window.corri(400);
      if (Game.modo !== 'libero' && Game.modo !== 'scelta' && Game.modo !== 'fine') { log.push('BLOCCATO'); break; }
    }
    return { log: log, fine: window.stato() };
  };
  /* tira i dadi del quadro aperto e chiude il foglio; restituisce i due timbri */
  window.tira = async function () {
    UI.foglio.tira(); await window.avanza(2.6);
    var t = $('timbri').innerText.replace(/\n/g, ' ');
    UI.foglio.tira(); await window.avanza(0.3);
    return t;
  };
})();
