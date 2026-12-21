/* La demo parla in prima persona; il motore e il libro in seconda. Qui c'è tutto ciò che serve perché il motore, per
 * la demo, dica «io»: le sue frasi (quelle di src/lingue/it.ts che parlano a chi gioca) e i testi dell'autore che
 * finiscono nel quadro, nel diario e negli avvisi. È lo stesso meccanismo con cui si traduce una storia (§48.5): per
 * ogni chiave il testo del libro e quello della demo. Se l'autore corregge il primo, un test chiede di rivedere il secondo.
 * Le battute e i pensieri recitati stanno in messa-in-scena.js. */
window.PrimaPersona = (function () {
  'use strict';
  function maiuscola(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  var GRADI = ['al coperto', 'in vista', 'allo scoperto'], FASCE = { full: 'In pieno', success: 'Riesco', almost: 'Quasi', failure: 'Non riesco' };
  var LEGAMI = { trust: 'fiducia', debt: 'debito', fear: 'paura', affection: 'affetto', grudge: 'rancore' };
  function segno(n) { return n > 0 ? '+' + n : '−' + -n; }
  function volta(n) { return n === 1 ? 'al primo tentativo' : 'al tentativo numero ' + n; }

  var frasi = {
    /* i nomi */
    bands: FASCE,
    /* il quadro */
    thresholdLine: function (soglia, voce) { return voce; },
    levelLine: function (livello, capacita, chi) { return (chi ? chi + ' è' : 'sono') + ' ' + livello + ' in ' + capacita; },
    trustsYou: function (p) { return p + ' si fida di me'; },
    holdsGrudge: function (p) { return p + ' ce l\'ha con me'; },
    fearsYou: function (p) { return p + ' ha paura di me'; },
    helpsYou: function (p) { return p + ' mi aiuta'; },
    tooHard: 'troppo difficile per me adesso',
    haveNeed: function (t) { return t.split(':')[0] + ': ce l\'ho'; },
    haveForPlace: function (nome, t) { return nome + ': ' + t.replace(/^serve /, 'ho '); },
    needsTrust: function (p) { return 'mi serve che ' + p + ' si fidi di me, o mi debba un favore'; },
    woundPrevents: function (compagno, f) { return (f || 'una ferita mortale') + (compagno ? ' glielo' : ' me lo') + ' impedisce'; },
    woundTakesStrength: function (f) { return f + ' mi toglie la forza'; },
    againstBelief: function (t) { return 'è contro ciò che credo: «' + t + '»'; },
    alreadyTried: 'l\'ho già tentata: si poteva fare una volta sola',
    uselessFloor: function (g) { return 'non serve: ' + (g === 0 ? 'sono già al coperto' : 'il grado più basso di questa azione è ' + GRADI[g]); },
    lastGrade: 'il grado della mia ultima azione',
    whatYouWanted: 'ciò che volevo',
    almostAll: 'tutto, e pago il prezzo',
    almostGiveUp: 'lascio perdere, e scopro qualcosa sull\'ostacolo',
    onFailure: function (g) { return 'scopro qualcosa sull\'ostacolo' + ['', ', e la scena si complica', ', e arriva il rovescio'][g]; },
    nothingWorse: 'niente di peggio che non riuscire',
    favorPaid: function (p) { return p + ' non mi dovrà più un favore'; },
    favorOwed: function (p) { return 'dovrò un favore a ' + p; },
    willRemember: function (quando, p, qui) { return { always: 'comunque vada', success: 'se riesco', failure: 'se non riesco' }[quando] + ', ' + p + (qui ? ' se lo ricorderà' : ' lo saprà'); },
    willBelieve: function (p, t) { return 'se riesco, ' + p + ' crederà ' + t; },
    weaponMisses: function (a) { return 'al coperto ' + a + ' non mi raggiunge'; },
    weaponHits: function (a, s) { return (s === 'death' ? 'la vita' : s === 'mortal' ? 'una ferita mortale, che può costarmi la vita' : 'una ferita ' + { light: 'lieve', serious: 'grave' }[s]) + ' (' + a + ')'; },
    dangerStake: function (t) { return t; },
    closesMore: 'si chiude di più',
    weakPointStake: function (posta, n) { return posta + '; se riesco, lo scopro di ' + (n === 1 ? 'un grado' : 'due gradi'); },
    talkStake: 'questa porta si chiude per tutto il confronto',
    takeHit: function (posta) { return 'Non posso difendermi: subisco il colpo. ' + maiuscola(posta) + '.'; },
    /* le scelte e ciò che costano */
    dropCost: 'resta qui: la ritrovo se torno',
    noRoomCost: 'non ho posto: dovrò lasciare qualcosa qui',
    almostPending: 'Mi è mancato poco. Scelgo io come va a finire.',
    rethinkPending: function (t) { return 'Ci ripenso: «' + t + '»'; },
    noRoomPending: function (c) { return 'Non ho più posto per ' + c + '. Che cosa faccio?'; },
    tooMuchPending: function (n, posti) { return 'Non riesco a portare tutto: occupo ' + n + ' posti, e adesso ne ho ' + posti + '. Che cosa lascio qui?'; },
    costExposed: function (g) { return '+1 Traccia, e da qui in poi sono ' + GRADI[g]; },
    learnAnd: function (costo) { return 'scopro qualcosa sull\'ostacolo · ' + costo; },
    /* le persone */
    bond: function (d, n, lei) {
      return {
        trust: ['non si fida di me', 'mi ascolta', 'si fida di me', 'si fiderebbe di me a occhi chiusi'],
        fear: ['', 'ha un po\' paura di me', 'ha paura di me', 'è terrorizzat' + (lei ? 'a' : 'o') + ' da me'],
        affection: ['', 'mi è affezionat' + (lei ? 'a' : 'o'), 'mi vuole bene', 'rischierebbe per me'],
        grudge: ['', 'ce l\'ha un po\' con me', 'ce l\'ha con me', 'mi odia']
      }[d][n];
    },
    favors: function (n) { return n > 0 ? (n === 1 ? 'mi deve un favore' : 'mi deve ' + n + ' favori') : n === -1 ? 'gli devo un favore' : 'gli devo ' + -n + ' favori'; },
    wouldBetray: 'mi tradirebbe, se potesse',
    atFirstSight: { grudge: 'mi guarda storto', fear: 'sembra temermi', trust: 'sembra fidarsi di me', unknown: 'non so ancora che cosa pensi di me' },
    foundLie: function (p, t, lei) { return maiuscola(p) + ' ha scoperto che ' + (lei ? 'le' : 'gli') + ' ho mentito: non è vero ' + t; },
    /* gli eventi */
    rolled: function (azione, dadi, somma, totale, soglia, fascia, g) { return azione + ': ' + dadi[0] + ' + ' + dadi[1] + ' ' + (somma < 0 ? '− ' + -somma : '+ ' + somma) + ' = ' + totale + ' contro ' + soglia + '. ' + FASCE[fascia] + ', ' + GRADI[g] + '.'; },
    outcome: function (fascia, g) { return FASCE[fascia] + ', ' + GRADI[g] + '.'; },
    enduranceRolled: function (l, dadi, livello, totale, soglia, fascia) { return l + ' allo stremo: ' + { full: 'resisto bene', success: 'resisto', almost: 'resisto a fatica', failure: 'non resisto più' }[fascia] + ' (' + totale + ' contro ' + soglia + ').'; },
    compared: function (c, fascia, n, prima, m) { return c + ': ' + { full: 'in pieno', success: 'riesco', almost: 'quasi', failure: 'non riesco' }[fascia] + ', ' + volta(n) + '. La prima volta: ' + { full: 'in pieno', success: 'riuscito', almost: 'quasi', failure: 'niente' }[prima] + ', ' + volta(m) + '.'; },
    levelUp: function (c, livello) { return c + ': adesso sono ' + livello.toLowerCase() + '.'; },
    price: maiuscola,
    priceHour: 'Ci perdo un\'ora.',
    bonus: maiuscola,
    bonusClue: 'E vedo anche ciò che avrei scoperto non riuscendo.',
    bonusHour: 'E faccio presto: risparmio un\'ora.',
    window: 'Decido io come finisce.',
    opponentAttacks: function (a) { return a + ' mi attacca.'; },
    opponentStrikes: function (a) { return a + ' mi è addosso, e colpisce.'; },
    protected: function (p, stato) { return p + ' attutisce il colpo: adesso è ' + stato + '.'; },
    traceNow: function (luogo, n, mossa) { return luogo + ': ' + (mossa > 0 ? 'mi hanno notato' + (n > 1 ? ', e non una volta sola' : '') : n ? 'mi guardano un po\' meno' : 'nessuno bada più a me') + '.'; },
    restHour: 'Tengo duro, ma devo fermarmi un\'ora.',
    moodGained: function (u) { return 'Adesso sono ' + u.toLowerCase() + '.'; },
    moodEnded: function (u) { return 'Non sono più ' + u.toLowerCase() + '.'; },
    wounded: function (gravita, f, ambito) { return 'Ferita ' + gravita + ': ' + f + ', ' + ambito + '.'; },
    treated: function (f, gravita) { return maiuscola(f) + ': ' + (gravita ? 'va meglio, adesso è ' + gravita : 'guarita') + '.'; },
    noWound: 'Il colpo non mi lascia niente.',
    barelyTouched: 'Il colpo mi sfiora appena.',
    diedUntreated: function (f) { return maiuscola(f) + ': nessuno mi ha curato in tempo.'; },
    prepared: function (t) { return maiuscola(t) + '.'; },
    clueHeard: function (t) { return t; },
    clueSeen: function (t) { return 'È vero: ' + t; },
    clueVerified: function (t) { return 'È vero: ' + t; },
    clueDisproved: function (t) { return 'Non è vero: ' + t; },
    beliefShaken: function (t) { return 'Comincio a dubitarne: ' + t.charAt(0).toLowerCase() + t.slice(1); },
    beliefGained: function (t) { return 'Adesso credo che: ' + t; },
    beliefLetGo: function (t) { return 'Non ci credo più: «' + t + '»'; },
    beliefKept: function (t) { return 'Ci credo ancora: ' + t; },
    itemCount: function (c, n, adesso) { return c + ': ' + segno(n) + ', adesso ' + adesso + '.'; },
    itemTaken: function (c) { return 'Prendo: ' + c + '.'; },
    itemDropped: function (c) { return 'Lascio qui: ' + c + '.'; },
    itemNoRoom: function (c) { return 'Non ho posto, e resta qui: ' + c + '.'; },
    itemCarriedBy: function (p, c) { return p + ' porta per me: ' + c + '.'; },
    itemFound: function (c) { return 'Trovo: ' + c + '.'; },
    itemRecognized: function (c) { return 'Adesso so che cos\'è: ' + c + '.'; },
    bondChanged: function (p, mosse, perche) {
      var m = mosse.map(function (x) { return LEGAMI[x[0]] + ' ' + segno(x[1]); }).join(', ');
      return p.split(',')[0] + ': ' + (perche ? perche + ' (' + m + ')' : m) + '.';
    },
    because: { helped: 'mi ha aiutato', dragged: 'ci è finito dentro con me', paid: 'ha pagato al posto mio', threatened: 'l\'ho minacciato' },
    joins: function (p) { return p + ' viene con me.'; },
    leaves: function (p) { return p + ' non è più con me.'; },
    hadEnough: function (p) { return p + ' ne ha abbastanza di me, e se ne va.'; },
    findsOut: function (p, lei) { return maiuscola(p) + ' ha scoperto che ' + (lei ? 'le' : 'gli') + ' ho mentito.'; }
  };

  /* i testi dell'autore: per ogni chiave, com'è nel libro e come si dice qui */
  var AMBIENTAZIONE = {
    'setting.traits.minuto.shifts.1.text': [
      'sei minuto: in una presa hai la peggio',
      'sono minuto: in una presa ho la peggio'],
    'setting.traits.vista_acuta.effectsText': [
      'apre: leggere da lontano, se sai leggere · notare qualcosa da lontano, uno scatto in meno',
      'apre: leggere da lontano, se so leggere · notare qualcosa da lontano, uno scatto in meno'],
    'setting.traits.vista_acuta.shifts.1.text': [
      'hai la vista acuta',
      'ho la vista acuta'],
    'setting.traits.soffre_mare.shifts.1.text': [
      'a bordo ti gira la testa',
      'a bordo mi gira la testa'],
    'setting.traits.conosciuto_porto.effectsText': [
      'vale «qui ti riconoscono» in ogni zona del porto',
      'vale «qui mi riconoscono» in ogni zona del porto'],
    'setting.traits.cicatrice_mano.shifts.1.text': [
      'la cicatrice alla mano ti toglie finezza',
      'la cicatrice alla mano mi toglie finezza'],
    'setting.properties.buio.cancelledBy.text': [
      'il buio non conta: hai una luce accesa',
      'il buio non conta: ho una luce accesa'],
    'setting.properties.acqua.needs.1.text': [
      'serve saper nuotare, o qualcuno che nuoti con te',
      'serve saper nuotare, o qualcuno che nuoti con me'],
    'setting.properties.freddo.drains.text': [
      'Il freddo della notte ti entra nelle ossa.',
      'Il freddo della notte mi entra nelle ossa.'],
    'setting.places.nave.states.1.phrase': [
      'l\'equipaggio ti ha notato e ha acceso le lanterne',
      'l\'equipaggio mi ha notato e ha acceso le lanterne'],
    'setting.aggravators.visto.text': [
      'qui ti hanno già visto',
      'qui mi hanno già visto'],
    'setting.aggravators.logorio.text': [
      'la stanchezza o i nervi ti pesano',
      'la stanchezza o i nervi mi pesano'],
    'setting.aggravators.riconoscono.text': [
      'qui ti riconoscono',
      'qui mi riconoscono'],
    'setting.preparations.osservato.text': [
      'hai osservato il posto',
      'ho osservato il posto'],
    'setting.preparations.travestimento.text': [
      'hai un travestimento adatto',
      'ho un travestimento adatto'],
    'setting.preparations.complice.text': [
      'qualcuno ti copre',
      'qualcuno mi copre'],
    'setting.preparations.diversivo.text': [
      'hai creato un diversivo',
      'ho creato un diversivo'],
    'setting.catalog.lucchetto.shifts.1.text': [
      'sai che basta far leva sulla ruggine',
      'so che basta far leva sulla ruggine'],
    'setting.catalog.lucchetto.shifts.2.text': [
      'sai che lo tiene chiuso la ruggine',
      'so che lo tiene chiuso la ruggine'],
    'setting.catalog.tasca_addormentato.shifts.1.text': [
      'sai in quale tasca tiene la chiave',
      'so in quale tasca tiene la chiave'],
    'setting.catalog.carceriere.shifts.1.text': [
      'sai che parla la lingua delle monete',
      'so che parla la lingua delle monete'],
    'setting.catalog.grondaia.shifts.1.text': [
      'sai che la finestra ha il chiavistello rotto',
      'so che la finestra ha il chiavistello rotto'],
    'setting.catalog.confondersi.shifts.1.text': [
      'sai che il nostromo guarda solo chi sale senza carico',
      'so che il nostromo guarda solo chi sale senza carico'],
    'setting.catalog.nostromo.shifts.1.text': [
      'sai che non ha mai visto Grimani in faccia',
      'so che non ha mai visto Grimani in faccia'],
    'setting.catalog.ascoltare.shifts.1.text': [
      'sai a quale tavolo siedono quelli della Santa Rita',
      'so a quale tavolo siedono quelli della Santa Rita'],
    'setting.catalog.registro_errore.shifts.1.text': [
      'sai già dove guardare',
      'so già dove guardare'],
    'setting.catalog.serratura_sette.shifts.1.text': [
      'sai com\'è fatta una serratura di Genova',
      'so com\'è fatta una serratura di Genova'],
    'setting.catalog.strappare_catena.shifts.1.text': [
      'sai che la trave è marcia',
      'so che la trave è marcia'],
    'setting.strains.fatica.collapse.text': [
      'Ti addormenti in piedi, appoggiato a un muro. Quando riapri gli occhi sono passate due ore.',
      'Mi addormento in piedi, appoggiato a un muro. Quando riapro gli occhi sono passate due ore.'],
    'setting.strains.nervi.collapse.text': [
      'Ti tremano le mani e non riesci a pensare. Ti fermi finché non passa.',
      'Mi tremano le mani e non riesco a pensare. Mi fermo finché non passa.'],
    'setting.moods.spaventato.shifts.1.text': [
      'sei spaventato: stare fermo e zitto ti costa',
      'sono spaventato: stare fermo e zitto mi costa'],
    'setting.moods.furioso.shifts.1.text': [
      'sei furioso, e si sente',
      'sono furioso, e si sente'],
    'setting.moods.umiliato.penalty.text': [
      'sei ancora umiliato',
      'sono ancora umiliato'],
    'setting.moods.sicuro.name': [
      'Sicuro di sé',
      'Sicuro di me'],
    'setting.moods.sicuro.shifts.1.text': [
      'sei sicuro di te',
      'sono sicuro di me'],
    'setting.opponents.teodoro.loss.text': [
      'Ti butti contro le casse: il coltello va a vuoto, ma il fracasso si sente lontano.',
      'Mi butto contro le casse: il coltello va a vuoto, ma il fracasso si sente lontano.'],
    'setting.repertoire.doganiere.text': [
      'Un doganiere ti ferma e vuole sapere che cosa fai sulla banchina. Ti lascia andare dopo un bel po\' di domande.',
      'Un doganiere mi ferma e vuole sapere che cosa faccio sulla banchina. Mi lascia andare dopo un bel po\' di domande.'],
    'setting.repertoire.rete.text': [
      'Una rete di carico si sgancia dalla gru e ti cade a un palmo dai piedi. Mezza banchina si volta a guardarti.',
      'Una rete di carico si sgancia dalla gru e mi cade a un palmo dai piedi. Mezza banchina si volta a guardarmi.'],
    'setting.repertoire.ragazzo.text': [
      'Un ragazzo scalzo ti fissa, poi corre via verso il Gallo.',
      'Un ragazzo scalzo mi fissa, poi corre via verso il Gallo.'],
    'setting.repertoire.agguato_banchina.text': [
      'Fra due file di barili, qualcuno ti sbarra la strada.',
      'Fra due file di barili, qualcuno mi sbarra la strada.'],
    'setting.repertoire.prezzo_banchina.text': [
      'un facchino ti ha visto, e vuole una moneta per stare zitto.',
      'un facchino mi ha visto, e vuole una moneta per stare zitto.'],
    'setting.repertoire.rissa.text': [
      'Scoppia una rissa a due tavoli dal tuo. Una panca vola, qualcuno sanguina dal naso.',
      'Scoppia una rissa a due tavoli dal mio. Una panca vola, qualcuno sanguina dal naso.'],
    'setting.repertoire.ubriaco.text': [
      'Un ubriaco ti si attacca al braccio e vuole offrirti da bere. Ci metti un\'ora a liberartene.',
      'Un ubriaco mi si attacca al braccio e vuole offrirmi da bere. Ci metto un\'ora a liberarmene.'],
    'setting.repertoire.agguato_gallo.text': [
      'Teodoro il Pesce si alza dal suo tavolo e ti fa cenno di seguirlo fuori. Non è un invito.',
      'Teodoro il Pesce si alza dal suo tavolo e mi fa cenno di seguirlo fuori. Non è un invito.'],
    'setting.repertoire.prezzo_gallo.text': [
      'per farti coprire devi offrire da bere a mezza taverna.',
      'per farmi coprire devo offrire da bere a mezza taverna.'],
    'setting.repertoire.capitano.text': [
      'Un capitano ti chiede chi sei e per chi lavori. Rispondi, ma lui ti guarda come chi si ricorderà della tua faccia.',
      'Un capitano mi chiede chi sono e per chi lavoro. Rispondo, ma lui mi guarda come chi si ricorderà della mia faccia.'],
    'setting.repertoire.guardia_archivio.text': [
      'Passa una guardia della capitaneria. Aspetti che se ne vada.',
      'Passa una guardia della capitaneria. Aspetto che se ne vada.'],
    'setting.repertoire.prezzo_archivio.text': [
      'un capitano ti trattiene con le sue domande, e perdi un\'ora a rispondere.',
      'un capitano mi trattiene con le sue domande, e perdo un\'ora a rispondere.'],
    'setting.repertoire.cane.text': [
      'Un cane da guardia si lancia contro un cancello, abbaiando. Ti si stringe lo stomaco.',
      'Un cane da guardia si lancia contro un cancello, abbaiando. Mi si stringe lo stomaco.'],
    'setting.repertoire.guardiano.text': [
      'Il guardiano fa il giro con la lanterna. Resti fermo nell\'ombra finché non passa.',
      'Il guardiano fa il giro con la lanterna. Resto fermo nell\'ombra finché non passa.'],
    'setting.repertoire.prezzo_magazzini.text': [
      'ti strappi la mano su un chiodo, uscendo.',
      'mi strappo la mano su un chiodo, uscendo.'],
    'setting.repertoire.offerta.text': [
      'Il sagrestano ti tende la cassetta delle offerte e non si sposta finché non ci metti qualcosa.',
      'Il sagrestano mi tende la cassetta delle offerte e non si sposta finché non ci metto qualcosa.'],
    'setting.repertoire.vedova.text': [
      'Una vedova vestita di nero ti chiede se hai notizie di una nave. Non ne hai, e lei torna a pregare.',
      'Una vedova vestita di nero mi chiede se ho notizie di una nave. Non ne ho, e lei torna a pregare.'],
    'setting.repertoire.marinaio.text': [
      'Un marinaio ti chiede che cosa fai lì. Borbotti qualcosa, e lui ti guarda allontanarti.',
      'Un marinaio mi chiede che cosa faccio lì. Borbotto qualcosa, e lui mi guarda allontanarmi.'],
    'setting.repertoire.scricchiolio.text': [
      'La nave scricchiola, e sopra di te qualcuno si ferma ad ascoltare. Trattieni il fiato finché i passi non si allontanano.',
      'La nave scricchiola, e sopra di me qualcuno si ferma ad ascoltare. Trattengo il fiato finché i passi non si allontanano.'],
    'setting.repertoire.prezzo_nave.text': [
      'ti sbucci le mani su una cima ruvida.',
      'mi sbuccio le mani su una cima ruvida.'],
    'setting.slots.wound.text': [
      'una ferita grave al corpo ti toglie un posto, e la forza di sollevare le cose pesanti',
      'una ferita grave al corpo mi toglie un posto, e la forza di sollevare le cose pesanti']
  };
  var STORIA = {
    'story.scenes.lucia_viene.title': [
      'Lucia viene con te',
      'Lucia viene con me'],
    'story.lies.mandato_da_grimani.text': [
      'che ti manda Grimani',
      'che mi manda Grimani'],
    'story.people.bressan.reactions.furto.text': [
      'ha saputo che hai preso il registro',
      'ha saputo che ho preso il registro'],
    'story.people.teodoro.reactions.battuto.text': [
      'l\'hai battuto',
      'l\'ho battuto'],
    'story.scenes.archivio.choices.sottrarre.check.price.text': [
      'un capitano ti vede infilare il registro nella borsa e lo dice a Bressan, che manda un ragazzo da Grimani. Sulla Santa Rita adesso sanno che qualcuno cerca Matteo.',
      'un capitano mi vede infilare il registro nella borsa e lo dice a Bressan, che manda un ragazzo da Grimani. Sulla Santa Rita adesso sanno che qualcuno cerca Matteo.'],
    'story.scenes.archivio.choices.chiedere.check.gain': [
      'che Bressan ti dica che cosa sa',
      'che Bressan mi dica che cosa sa'],
    'story.scenes.gallo.choices.oste.check.gain': [
      'che Zeno ti dica che cosa sa',
      'che Zeno mi dica che cosa sa'],
    'story.scenes.serra.choices.convinci.check.gain': [
      'che Serra ti lasci scendere nella stiva',
      'che Serra mi lasci scendere nella stiva'],
    'story.scenes.dentro.items.3.hidden.text': [
      'è su un barile, al buio: la vedi solo con una luce',
      'è su un barile, al buio: la vedo solo con una luce'],
    'story.scenes.lucia.choices.vieni.requiresText': [
      'che Lucia si fidi di te',
      'che Lucia si fidi di me'],
    'story.scenes.passerella.choices.facchini.check.price.text': [
      'il nostromo ti guarda un momento di troppo. Quando sei sotto, lo senti dire alla guardia di tenere d\'occhio la stiva.',
      'il nostromo mi guarda un momento di troppo. Quando sono sotto, lo sento dire alla guardia di tenere d\'occhio la stiva.'],
    'story.scenes.passerella.choices.mentire.check.price.text': [
      'il nostromo ti lascia passare, ma manda un mozzo a chiedere a Grimani se è vero.',
      'il nostromo mi lascia passare, ma manda un mozzo a chiedere a Grimani se è vero.'],
    'story.scenes.passerella.choices.portello.check.price.text': [
      'un marinaio vede le tue gambe sparire nel portello, e avverte la guardia.',
      'un marinaio vede le mie gambe sparire nel portello, e avverte la guardia.'],
    'story.scenes.stiva_teodoro.confrontation.talk.requiresText': [
      'quattro monete, e che non ti abbia già fregato una volta',
      'quattro monete, e che non mi abbia già fregato una volta'],
    'story.scenes.guardia.choices.convinci.check.lines.1.text': [
      'hai la bolla firmata da Grimani e dal capitano',
      'ho la bolla firmata da Grimani e dal capitano'],
    'story.scenes.guardia.choices.convinci.check.shifts.1.text': [
      'sai che nelle casse ci sono moschetti',
      'so che nelle casse ci sono moschetti'],
    'story.scenes.guardia.choices.testimone.requiresText': [
      'un testimone della capitaneria che si fidi di te',
      'un testimone della capitaneria che si fidi di me'],
    'story.scenes.archivio.choices.sottrarre.check.stake': [
      'Se va male: Bressan chiama la guardia.',
      'Bressan chiama la guardia'],
    'story.scenes.archivio.choices.leggi.check.stake': [
      'Se va male: Bressan si accorge di dove guardi.',
      'Bressan si accorge di dove guardi'],
    'story.scenes.archivio.choices.chiedere.check.stake': [
      'Se va male: Bressan chiama la guardia.',
      'Bressan chiama la guardia'],
    'story.scenes.archivio.choices.grondaia.check.stake': [
      'Se va male: cadi nel cortile, e arriva la ronda.',
      'cado nel cortile, e arriva la ronda'],
    'story.scenes.archivio.choices.portone.check.stake': [
      'Se va male: la ronda ti trova con le mani sulla serratura.',
      'la ronda mi trova con le mani sulla serratura'],
    'story.scenes.cella.choices.convinci.check.stake': [
      'Se va male: il carceriere si offende, e ti lascia lì a lungo.',
      'il carceriere si offende, e mi lascia lì a lungo'],
    'story.scenes.archivio_notte.choices.armadio.check.stake': [
      'Se va male: il rumore richiama la ronda.',
      'il rumore richiama la ronda'],
    'story.scenes.gallo.choices.ascolta.check.stake': [
      'Se va male: qualcuno si accorge che stai ascoltando.',
      'qualcuno si accorge che sto ascoltando'],
    'story.scenes.gallo.choices.ascolta_zeno.check.stake': [
      'Se va male: qualcuno si accorge che stai ascoltando, e Zeno ci va di mezzo.',
      'qualcuno si accorge che sto ascoltando, e Zeno ci va di mezzo'],
    'story.scenes.gallo.choices.oste.check.stake': [
      'Se va male: qualcuno sente che fai domande.',
      'qualcuno sente che faccio domande'],
    'story.scenes.magazzini.choices.forza.check.stake': [
      'Se va male: il guardiano ti prende sul fatto.',
      'il guardiano mi prende sul fatto'],
    'story.scenes.magazzini.choices.tetto.check.stake': [
      'Se va male: cadi dal tetto, e il guardiano ti trova.',
      'cado dal tetto, e il guardiano mi trova'],
    'story.scenes.passerella.choices.facchini.check.stake': [
      'Se va male: il nostromo ti riconosce, e ti trascina sottocoperta.',
      'il nostromo mi riconosce, e mi trascina sottocoperta'],
    'story.scenes.passerella.choices.mentire.check.stake': [
      'Se va male: il nostromo ti riconosce, e ti trascina sottocoperta.',
      'il nostromo mi riconosce, e mi trascina sottocoperta'],
    'story.scenes.passerella.choices.portello.check.stake': [
      'Se va male: resti incastrato, e la guardia ti tira fuori per i piedi.',
      'resto incastrato, e la guardia mi tira fuori per i piedi'],
    'story.scenes.passerella.choices.nuota.check.stake': [
      'Se va male: la vita. L\'acqua del porto, di notte, non perdona.',
      'la vita. L\'acqua del porto, di notte, non perdona'],
    'story.scenes.serra.choices.convinci.check.stake': [
      'Se va male: Serra chiama il nostromo, e ti fa gettare in stiva con tuo fratello.',
      'Serra chiama il nostromo, e mi fa gettare in stiva con mio fratello'],
    'story.scenes.liberare.choices.forza.check.stake': [
      'Se va male: il rumore sveglia l\'equipaggio.',
      'il rumore sveglia l\'equipaggio'],
    'story.scenes.liberare.choices.chiave.check.stake': [
      'Se va male: Teodoro si riprende e grida.',
      'Teodoro si riprende e grida'],
    'story.scenes.liberare.choices.strappa.check.stake': [
      'Se va male: la trave cede con uno schianto che sveglia l\'equipaggio.',
      'la trave cede con uno schianto che sveglia l\'equipaggio'],
    'story.scenes.allarme.choices.tuffo.check.stake': [
      'Se va male: la vita, tua e di Matteo.',
      'la vita, mia e di Matteo'],
    'story.scenes.allarme.choices.salta.check.stake': [
      'Se va male: cadete sul ponte, e vi prendono.',
      'cadiamo sul ponte, e ci prendono'],
    'story.scenes.guardia.choices.convinci.check.stake': [
      'Se va male: ti fa arrestare per aver rubato una bolla di carico.',
      'mi fa arrestare per aver rubato una bolla di carico']
  };
  function traduzione(parte, di, testi) {
    var t = {}; Object.keys(testi).forEach(function (k) { t[k] = { source: testi[k][0], text: testi[k][1] }; });
    return { of: di, part: parte, language: 'it', texts: t };
  }
  /* ciò che la regia passa a prepare, insieme all'ambientazione e alla storia */
  function opzioni(ambientazione, storia) { return { language: 'it', phrases: frasi, texts: [traduzione('setting', ambientazione.id, AMBIENTAZIONE), traduzione('story', storia.id, STORIA)] }; }
  /* le capacità che nel diario cambiano forma: «Me la cavo a muovermi» */
  return { opzioni: opzioni, capacita: { muoversi: 'muovermi', battersi: 'battermi' } };
})();
