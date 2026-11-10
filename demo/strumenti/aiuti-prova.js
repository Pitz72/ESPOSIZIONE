/* Aiuti per provare «santa-rita.html» da script, quando il pannello del browser è nascosto e l'animazione non avanza.
 * Si carica dalla console:  var s = document.createElement('script'); s.src = '/tools/aiuti-prova.js'; document.head.appendChild(s);
 * Poi:  await corri()  fa avanzare il gioco, saltando le battute, finché non aspetta il giocatore;
 *       Game.punto('registro'), voce('Leggo'), UI.foglio.tira()  fanno ciò che farebbe un clic;  stato()  dice dove siamo. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  window.__errs = [];
  window.addEventListener('error', function (e) { window.__errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { window.__errs.push('rej: ' + ((e.reason && e.reason.stack) || e.reason)); });
  Game.pause();
  function respiro() { return new Promise(function (r) { setTimeout(r, 0); }); }

  window.stato = function () {
    return {
      modo: Game.modo, scena: Game.scena, palco: Game.palco, ora: Game.partita.ora, x: Math.round(Game.io.x),
      riga: $('riga').classList.contains('su') ? $('riga').textContent : '',
      dialogo: $('dialogo').hidden ? '' : $('dialogo').textContent,
      scelte: $('scelte').hidden ? null : [].map.call(document.querySelectorAll('#scelte li'), function (l) { return l.textContent.trim().slice(0, 90); }),
      foglio: !$('foglio').hidden, errs: window.__errs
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
      if ((Game.modo === 'libero' && Game.mov.tipo === 'fermo') || (Game.modo === 'scelta' && (!$('scelte').hidden || !$('foglio').hidden)) || Game.modo === 'fine') break;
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
  /* tira i dadi del quadro aperto e chiude il foglio; restituisce i due timbri */
  window.tira = async function () {
    UI.foglio.tira(); await window.avanza(2.6);
    var t = $('timbri').innerText.replace(/\n/g, ' ');
    UI.foglio.tira(); await window.avanza(0.3);
    return t;
  };
})();
