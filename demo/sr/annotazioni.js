/* Le annotazioni: ciò che è successo dopo una scelta, detto dal protagonista.
 * Il motore dice ogni evento due volte: a parole, in seconda persona come il libro, e in id e numeri. Qui si
 * leggono soltanto gli id e i numeri, e le frasi si compongono da capo in prima persona. I testi scritti
 * dall'autore (gli imprevisti, i prezzi, i crolli) hanno la loro versione in messa-in-scena.js, legata all'id:
 * un test controlla che ci siano tutti. */
window.Annotazioni = (function () {
  'use strict';
  var A = SR_DATI.ambientazione, S = SR_DATI.storia, P = MessaInScena.parole;
  var FASCE = { full: 'In pieno', success: 'Riesco', almost: 'Quasi', failure: 'Non riesco' }, GRADI = ['al coperto', 'in vista', 'allo scoperto'];
  var LIVELLI = ['inesperto', 'pratico', 'esperto', 'maestro'], GRAVITA = { light: 'lieve', serious: 'grave', mortal: 'mortale' }, STATI = ['intatta', 'rovinata', 'rotta'];
  var DIMENSIONI = { trust: 'fiducia', debt: 'debito', fear: 'paura', affection: 'affetto', grudge: 'rancore' };
  var PERCHE = { helped: 'mi ha aiutato', dragged: 'ci è finito dentro con me', paid: 'ha pagato al posto mio', threatened: 'l\'ho minacciato' };
  function di(lista, id) { return lista.filter(function (x) { return x.id === id; })[0] || { id: id, name: id, text: id }; }
  function nome(id) { return di(S.people, id).name.split(',')[0]; }
  function minuscola(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function maiuscola(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function segno(n) { return n > 0 ? '+' + n : '−' + -n; }

  /* ogni tipo di evento: i suoi dati, e il testo del motore per ciò che non parla a nessuno (un orologio, una scadenza) */
  var FRASI = {
    outcome: function (d) { return FASCE[d.band] + ', ' + GRADI[d.grade] + '.'; },
    clue: function (d) { var t = di(S.clues, d.clue).text; return d.status === 'verified' ? 'È vero: ' + t : d.status === 'disproved' ? 'Non è vero: ' + t : t; },
    belief: function (d) {
      var t = di(S.beliefs, d.belief).text;
      return { gained: 'Adesso credo che: ' + t, shaken: 'Comincio a dubitarne: ' + minuscola(t), kept: 'Ci credo ancora: ' + t, letGo: 'Non ci credo più: «' + t + '»' }[d.change];
    },
    trace: function (d) {
      var l = A.places.filter(function (x) { return x.zone === d.zone; })[0].name;
      if (d.change > 0) return l + ': mi hanno notato' + (d.trace > 1 ? ', e non una volta sola' : '') + '.';
      return l + ': ' + (d.trace ? 'mi guardano un po\' meno.' : 'nessuno bada più a me.');
    },
    strain: function (d) {
      if (d.because === 'collapse') return P.crolli[d.strain];
      if (d.because === 'environment') return P.ambiente[d.property];
      if (d.because === 'rest') return 'Tengo duro, ma devo fermarmi un\'ora.';
      var l = di(A.strains, d.strain); return l.name + ': ' + l.stages[d.stage - 1] + '.';
    },
    endurance: function (d) {
      return di(A.strains, d.strain).name + ' allo stremo: ' + { full: 'resisto bene', success: 'resisto', almost: 'resisto a fatica', failure: 'non resisto più' }[d.band] + ' (' + d.total + ' contro ' + d.threshold + ').';
    },
    mood: function (d) { var n = di(A.moods, d.mood).name.toLowerCase(); return d.change === 'gained' ? 'Adesso sono ' + n + '.' : 'Non sono più ' + n + '.'; },
    wound: function (d) {
      if (d.change === 'unhurt') return 'Il colpo non mi lascia niente.';
      var chi = d.companion ? nome(d.companion) + ': ' : '';
      if (d.change === 'wounded') return chi + (chi ? 'ferita ' : 'Ferita ') + GRAVITA[d.severity] + ': ' + d.name + ', ' + di(A.domains, d.domain).name + '.';
      return chi + (chi ? d.name : maiuscola(d.name)) + ': ' + { treated: 'va meglio, adesso è ' + GRAVITA[d.severity], worsened: 'senza cure è diventata mortale', healed: 'guarita' }[d.change] + '.';
    },
    protection: function (d) { return di(A.protections, d.protection).name + ' attutisce il colpo: adesso è ' + STATI[d.state] + '.'; },
    death: function (d, t) { return !d.companion && d.untreated ? maiuscola(d.cause) + ': nessuno mi ha curato in tempo.' : t; },
    growth: function (d) {
      var n = di(A.skills, d.skill).name;
      if (d.change === 'level') return n + ': adesso sono ' + LIVELLI[d.level] + '.';
      function volta(k) { return k === 1 ? 'al primo tentativo' : 'al tentativo numero ' + k; }
      return n + ': ' + minuscola(FASCE[d.band]) + ', ' + volta(d.attempts) + '. La prima volta: ' + { full: 'in pieno', success: 'riuscito', almost: 'quasi', failure: 'niente' }[d.first.band] + ', ' + volta(d.first.attempts) + '.';
    },
    price: function (d) { return d.price === 'written' ? P.prezzi[d.scene + ':' + d.choice] : d.price === 'repertoire' ? P.imprevisti[d.mishap] : d.price === 'loss' ? P.perdite[d.opponent] : 'Ci perdo un\'ora.'; },
    bonus: function (d) { return d.bonus === 'written' ? P.doni[d.scene + ':' + d.choice] : d.bonus === 'clue' ? 'E vedo anche ciò che avrei scoperto non riuscendo.' : 'E faccio presto: risparmio un\'ora.'; },
    mishap: function (d) { return P.imprevisti[d.mishap]; },
    memory: function (d) {
      if ('fact' in d) return d.value ? 'Parola chiave: ' + di(S.facts, d.fact).keyword + '.' : '';
      if ('preparation' in d) return P.preparazioni[d.preparation];
      if ('thread' in d) return di(S.threads, d.thread).name + ': ' + d.value + (d.milestones ? ' su ' + d.milestones : '') + '.';
      return di(S.measures, d.measure).name + ': ' + d.value + '.';
    },
    item: function (d) {
      var n = minuscola(d.name), chi = d.companion ? nome(d.companion) : '';
      return {
        gained: d.name + ': ' + segno(d.amount) + ', adesso ' + d.count + '.', lost: d.name + ': ' + segno(-d.amount) + ', adesso ' + d.count + '.', taken: 'Prendo: ' + n + '.', dropped: 'Lascio qui: ' + n + '.',
        noRoom: 'Non ho posto, e resta qui: ' + n + '.', carried: chi + ' porta per me: ' + n + '.', left: chi + ' lascia qui: ' + n + '.', found: 'Trovo: ' + n + '.', recognized: 'Adesso so che cos\'è: ' + n + '.',
        damaged: d.name + ': ' + STATI[d.state || 1] + '.'
      }[d.change];
    },
    person: function (d) {
      var n = nome(d.person);
      if (d.change === 'joined') return n + ' viene con me.';
      if (d.change === 'left') return n + ' non è più con me.';
      if (d.change === 'known') return '';
      if (d.change === 'lieBelieved') return n + ' crede ' + P.bugie[d.lie] + '.';
      if (d.change === 'lieFound') return n + ' ha scoperto che ho mentito.';
      var legame = Object.keys(d.bond).map(function (k) { return DIMENSIONI[k] + ' ' + segno(d.bond[k]); }).join(', ');
      var perche = d.reaction ? P.reazioni[d.person + ':' + d.reaction] : d.because ? PERCHE[d.because] : '';
      return n + ': ' + (perche ? perche + ' (' + legame + ')' : legame) + '.';
    },
    confrontation: function (d) {
      var n = di(A.opponents, d.opponent).name;
      return { exposed: n + ' è ' + GRADI[d.grade], covered: n + ' si ricopre: ora è ' + GRADI[d.grade], advances: n + ' si avvicina: ora è ' + GRADI[d.grade], window: 'Decido io come finisce', attacks: n + ' mi è addosso', danger: n + ': ' + di(A.opponents, d.opponent).danger.social }[d.change] + '.';
    }
  };
  /* la frase di un evento; vuota se non c'è niente da dire */
  function scrivi(e) { return !e.text ? '' : FRASI[e.kind] ? FRASI[e.kind](e.data, e.text) : e.text; }
  return { scrivi: scrivi };
})();
