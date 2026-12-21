/* ESPOSIZIONE, il motore 3.0.0-alpha.2 (CC-BY-SA-4.0). File generato da demo/strumenti/costruisci-motore.mjs dai sorgenti di strumento/motore: non modificarlo a mano. */
var Esposizione = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // strumento/motore/ingresso.ts
  var ingresso_exports = {};
  __export(ingresso_exports, {
    act: () => act,
    describePerson: () => describePerson,
    holds: () => holds,
    jumpTo: () => jumpTo,
    load: () => load,
    newGame: () => newGame,
    passHours: () => passHours,
    prepare: () => prepare,
    save: () => save,
    view: () => view
  });

  // strumento/motore/src/dadi.ts
  function prossimo(stato) {
    let a2 = stato | 0;
    a2 = a2 + 1831565813 | 0;
    let t = Math.imul(a2 ^ a2 >>> 15, 1 | a2);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return { valore: ((t ^ t >>> 14) >>> 0) / 4294967296, stato: a2 };
  }
  function intero(stato, min, max) {
    const r = prossimo(stato);
    return { valore: min + Math.floor(r.valore * (max - min + 1)), stato: r.stato };
  }
  function rollTwoDice(stato) {
    const a2 = intero(stato, 1, 6);
    const b = intero(a2.stato, 1, 6);
    return { dadi: [a2.valore, b.valore], totale: a2.valore + b.valore, stato: b.stato };
  }
  var COMBINAZIONI = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  function chanceAtLeast(bisogno) {
    if (bisogno <= 2) return 1;
    if (bisogno > 12) return 0;
    let casi = 0;
    for (let n = bisogno; n <= 12; n++) casi += COMBINAZIONI[n];
    return casi / 36;
  }
  function almenoSu36(bisogno) {
    return Math.round(chanceAtLeast(bisogno) * 36);
  }
  function bands(d) {
    const a2 = almenoSu36;
    return { full: a2(d + 4), success: a2(d) - a2(d + 4), almost: a2(d - 2) - a2(d), failure: 36 - a2(d - 2) };
  }
  function bandsPercent(d) {
    const f = bands(d);
    const p = (n) => Math.round(n / 36 * 100);
    return { full: p(f.full), success: p(f.success), almost: p(f.almost), failure: p(f.failure) };
  }
  function bandOf(margine) {
    if (margine >= 4) return "full";
    if (margine >= 0) return "success";
    if (margine >= -2) return "almost";
    return "failure";
  }

  // strumento/motore/src/lingue/it.ts
  var NUMERI = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici"];
  var minuscola = (t) => t.replace(/^./, (x) => x.toLowerCase());
  var maiuscola = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function a(nome) {
    const art = [[/^la /i, "alla "], [/^il /i, "al "], [/^i /i, "ai "], [/^l'/i, "all'"], [/^lo /i, "allo "], [/^gli /i, "agli "], [/^le /i, "alle "]];
    for (const [re, con] of art) if (re.test(nome)) return nome.replace(re, con);
    return `a ${nome}`;
  }
  var elenco = (xs, e) => xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${e} ${xs[xs.length - 1]}`;
  var bands2 = { full: "In pieno", success: "Riesci", almost: "Quasi", failure: "Non riesci" };
  var grades = { 0: "al coperto", 1: "in vista", 2: "allo scoperto" };
  var severities = { light: "lieve", serious: "grave", mortal: "mortale", death: "morte" };
  var itemStates = { 0: "intatta", 1: "rovinata", 2: "rotta" };
  var dimensions = { trust: "fiducia", debt: "debito", fear: "paura", affection: "affetto", grudge: "rancore" };
  var LIVELLI = ["Inesperto", "Pratico", "Esperto", "Maestro"];
  var SOGLIE = { 4: "Sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "Oltre Estrema" };
  var it = {
    language: "it",
    // --- I nomi ---------------------------------------------------------------
    bands: bands2,
    grades,
    severities,
    itemStates,
    dimensions,
    /** Il livello di una capacità, accordato con chi la ha: «Esperto», «Esperta». */
    level: (n, feminine = false) => feminine ? LIVELLI[n].replace(/o$/, "a") : LIVELLI[n],
    threshold: (n) => SOGLIE[n] ?? String(n),
    /** Una durata: «un'ora», «tre ore». */
    hours: (n, unit, plural) => n === 1 ? /^[aeiou]/i.test(unit) ? `un'${unit}` : `un ${unit}` : `${NUMERI[n] ?? n} ${plural}`,
    /** Il nome di una cosa dentro una frase: «la leva di ferro». */
    itemInSentence: minuscola,
    /** Il nome di una persona dentro una frase: «Bressan, l'archivista» → «Bressan»; «Il capitano Serra» → «il capitano Serra». */
    personInSentence: (name) => {
      const n = name.split(",")[0];
      return /^(Il |Lo |La |L'|I |Gli |Le )/.test(n) ? minuscola(n) : n;
    },
    capital: maiuscola,
    // --- La mappa e le routine ------------------------------------------------
    goTo: (place2, hours) => `Vado ${place2.goingThere ?? a(place2.name)}${hours ? ` (${hours})` : ""}`,
    goBack: (place2, hours) => `Torno ${place2.goingThere ?? a(place2.name)}${hours ? ` (${hours})` : ""}`,
    /** Quando si trova qualcuno: «l'alba, il giorno o la sera»; se è quasi sempre, «sempre, tranne la notte». */
    whenHere: (inside, outside) => inside.length > outside.length ? `sempre, tranne ${elenco(outside, "e")}` : elenco(inside, "o"),
    needsPerson: (person, when) => `che ci sia ${person}${when ? ` (${when})` : ""}`,
    andAlso: (parts) => parts.join(", e "),
    // --- Il quadro: ci riesci? ------------------------------------------------
    stepHarder: "uno scatto pi\xF9 difficile",
    stepEasier: "uno scatto pi\xF9 facile",
    stepUnused: "non conta: basta uno scatto",
    boostUnused: "non conta: attrezzi e aiuti valgono al massimo +2",
    penaltyUnused: "non conta: le penalit\xE0 arrivano al massimo a \u22123",
    thresholdLine: (threshold, item) => `${threshold}: ${item}`,
    /** «sei Esperto in Osservare», «Lucia è Esperta in Mentire». */
    levelLine: (level, skill, person) => `${person ? `${person} \xE8` : "sei"} ${level} in ${skill}`,
    trustsYou: (person) => `${person} si fida di te`,
    holdsGrudge: (person) => `${person} ce l'ha con te`,
    fearsYou: (person) => `${person} ha paura di te`,
    helpsYou: (person) => `${person} ti aiuta`,
    toolLine: (item, text) => `${item.toLowerCase()}: ${text}`,
    strainLine: (strain, stage) => `${strain.toLowerCase()}: ${stage}`,
    tooHard: "troppo difficile per te adesso",
    // --- Il quadro: puoi farlo? -----------------------------------------------
    haveNeed: (need) => `${need.split(":")[0]}: ce l'hai`,
    haveForPlace: (property, need) => `${property}: ${need.replace(/^serve /, "hai ")}`,
    needsTrust: (person) => `che ${person} si fidi di te, o ti debba un favore`,
    /** Una ferita impedisce la prova, a te o a un compagno. Senza nome è una ferita mortale. */
    woundPrevents: (companion, wound) => `${wound ?? "una ferita mortale"} ${companion ? "glielo" : "te lo"} impedisce`,
    woundTakesStrength: (wound) => `${wound} ti toglie la forza`,
    againstBelief: (belief) => `\xE8 contro ci\xF2 che credi: \xAB${belief}\xBB`,
    alreadyTried: "l'hai gi\xE0 tentata: si poteva fare una volta sola",
    // --- Il quadro: quanto ti costa? ------------------------------------------
    environmentMax: "non conta: l'ambiente conta al massimo 2",
    alwaysMax: "questa azione costa sempre il massimo",
    uselessAlwaysMax: "non serve: questa azione costa sempre il massimo",
    notEnough: (n) => `non basta: ${n === 1 ? "ne servirebbe un'altra" : `ne servirebbero altre ${n}`}`,
    ceiling: "pi\xF9 su di allo scoperto non si va",
    floor: (g) => g === 0 ? "il grado pi\xF9 basso \xE8 al coperto" : `il grado pi\xF9 basso di questa azione \xE8 ${grades[g]}`,
    uselessFloor: (g) => `non serve: ${g === 0 ? "sei gi\xE0 al coperto" : `il grado pi\xF9 basso di questa azione \xE8 ${grades[g]}`}`,
    stateReason: (state, reason) => `${state}: ${reason}`,
    lastGrade: "il grado della tua ultima azione",
    // --- Il quadro: che cosa cambia dopo? -------------------------------------
    whatYouWanted: "ci\xF2 che volevi",
    sceneAsGain: (title) => title.toLowerCase(),
    somethingMore: "qualcosa in pi\xF9",
    almostAll: "tutto, e paghi il prezzo",
    almostAllReversal: "tutto, e il rovescio lo stesso",
    almostHalf: (half) => `la met\xE0: ${half}`,
    almostGiveUp: "lasci perdere, e scopri qualcosa sull'ostacolo",
    onFailure: (g) => ["scopri qualcosa sull'ostacolo", "scopri qualcosa sull'ostacolo, e la scena si complica", "scopri qualcosa sull'ostacolo, e arriva il rovescio"][g],
    nothingWorse: "Se va male: niente di peggio che non riuscire.",
    favorPaid: (person) => `${person} non ti dovr\xE0 pi\xF9 un favore`,
    favorOwed: (person) => `dovrai un favore a ${person}`,
    companionAtRisk: (person) => `se va male, ci va di mezzo ${person}`,
    /** «se riesci, Bressan lo saprà»; chi è lì, invece, «se lo ricorderà». */
    willRemember: (when, person, here) => `${{ always: "comunque vada", success: "se riesci", failure: "se non riesci" }[when]}, ${person} ${here ? "se lo ricorder\xE0" : "lo sapr\xE0"}`,
    willBelieve: (person, lie) => `se riesci, ${person} creder\xE0 ${lie}`,
    // --- Le scelte ------------------------------------------------------------
    letCompanion: (person, action) => `Lascio fare a ${person}: \xAB${action}\xBB`,
    withHelpOf: (person, action) => `${action}, con l'aiuto di ${person}`,
    retry: (hours) => `Ci riprovo (mi costa ${hours})`,
    putTogether: (hours) => `Metto insieme quello che so (${hours})`,
    rethink: (belief, hours) => `Ci ripenso: \xAB${belief}\xBB (${hours})`,
    withHours: (action, hours) => `${action} (${hours})`,
    ask: (person, topic) => `Chiedo ${a(person)} ${topic}`,
    dontKnow: "\xABNon ne so niente.\xBB",
    take: (item) => `Prendo ${item}`,
    dontTake: (item) => `Non prendo ${item}`,
    dropHere: (item) => `Lascio qui ${item}`,
    giveTo: (item, person) => `Do ${item} a ${person}`,
    dropCost: "resta qui: la ritrovi se torni",
    noRoomCost: "non hai posto: dovrai lasciare qualcosa qui",
    occupies: (slots) => `occupa ${["nessun posto", "un posto", "due posti", "tre posti", "quattro posti", "cinque posti", "sei posti"][slots] ?? `${slots} posti`}`,
    // --- Le scelte sospese ----------------------------------------------------
    almostPending: "Ti \xE8 mancato poco. Scegli tu come va a finire.",
    rethinkPending: (belief) => `Ci ripensi: \xAB${belief}\xBB`,
    noRoomPending: (item) => `Non hai pi\xF9 posto per ${item}. Che cosa fai?`,
    tooMuchPending: (used, capacity) => `Non riesci a portare tutto: occupi ${used} posti, e adesso ne hai ${capacity}. Che cosa lasci qui?`,
    takeAll: "Prendo tutto, e pago quello che costa",
    takeAllWeak: "Lo scopro, anche se mi espongo di pi\xF9",
    takeAllTalk: "Insisto, anche se mi espongo di pi\xF9",
    takeHalf: (half) => `Mi accontento della met\xE0: ${half}`,
    giveUp: "Lascio perdere, prima che qualcuno se ne accorga",
    graze: "Il colpo mi prende di striscio",
    grazeCost: "la ferita dell'arma, un grado pi\xF9 lieve",
    loseGround: "Mi scanso, e perdo terreno",
    loseGroundCost: (trace) => trace ? "nessuna ferita, +1 Traccia" : "nessuna ferita",
    costNothing: "niente",
    costTrace: "+1 Traccia",
    costPrice: (price) => `+1 Traccia e il prezzo${price ? `: ${price}` : ""}`,
    costReversal: "+1 Traccia e il rovescio",
    costExposed: (g) => `+1 Traccia, e da qui in poi sei ${grades[g]}`,
    learnAnd: (cost) => `scopri qualcosa sull'ostacolo \xB7 ${cost}`,
    // --- Il confronto ---------------------------------------------------------
    nature: { advances: "chi avanza", withdraws: "chi si chiude" },
    weaponMisses: (weapon) => `Al coperto: ${weapon} non ti raggiunge.`,
    weaponHits: (weapon, s) => `Se ti colpisce: ${s === "death" ? "la vita" : s === "mortal" ? "una ferita mortale, che pu\xF2 costarti la vita" : `ferita ${severities[s]}`} (${weapon}).`,
    dangerStake: (danger) => `Se va male: ${danger}.`,
    closesMore: "Se va male: si chiude di pi\xF9.",
    weakPointStake: (stake, grades3) => `${stake} Se riesci, lo scopri di ${grades3 === 1 ? "un grado" : "due gradi"}.`,
    talkStake: "Se non riesci, questa porta si chiude per tutto il confronto.",
    defendAction: (skill) => `Mi difendo (${skill})`,
    defendWith: (skill) => `Mi difendo: ${skill}`,
    takeHit: (stake) => `Non posso difendermi: subisco il colpo. ${stake}`,
    // --- La scheda ------------------------------------------------------------
    counted: (name, n, of) => `${name}: ${n} su ${of}`,
    valued: (name, value) => `${name}: ${value}`,
    woundStatus: (wound, severity) => `${wound} (${severity})`,
    worldStatus: (state, value, hours) => `${maiuscola(state)}: ${value}${hours ? `, ancora ${hours}` : ""}`,
    /** Come si vede una persona che conosci: una parte di frase per ogni dimensione, vuota se non c'è niente da dire. */
    bond: (d, n, feminine) => ({
      trust: ["non si fida di te", "ti ascolta", "si fida di te", "si fiderebbe di te a occhi chiusi"],
      fear: ["", "ha un po' paura di te", "ha paura di te", `\xE8 terrorizzat${feminine ? "a" : "o"} da te`],
      affection: ["", `ti \xE8 affezionat${feminine ? "a" : "o"}`, "ti vuole bene", "rischierebbe per te"],
      grudge: ["", "ce l'ha un po' con te", "ce l'ha con te", "ti odia"]
    })[d][n],
    /** Quanti favori ti deve, o le devi se sono meno di zero. */
    favors: (n) => n > 0 ? n === 1 ? "ti deve un favore" : `ti deve ${n} favori` : n === -1 ? "gli devi un favore" : `gli devi ${-n} favori`,
    wouldBetray: "ti tradirebbe, se potesse",
    /** Una persona che hai soltanto visto. */
    atFirstSight: { grudge: "ti guarda storto", fear: "sembra temerti", trust: "sembra fidarsi di te", unknown: "non sai ancora che cosa pensi di te" },
    believesLie: (person, lie) => `${maiuscola(person)} crede ${lie}`,
    foundLie: (person, lie, feminine) => `${maiuscola(person)} ha scoperto che ${feminine ? "le" : "gli"} hai mentito: non \xE8 vero ${lie}`,
    // --- Gli eventi: le prove -------------------------------------------------
    rolled: (action, dice, bonus, total, threshold, band, g) => `${action}: ${dice[0]} + ${dice[1]} ${bonus >= 0 ? `+ ${bonus}` : `\u2212 ${-bonus}`} = ${total} contro ${threshold}. ${bands2[band]}, ${grades[g]}.`,
    noRoll: (action) => `${action}: \xE8 sotto Facile, non si tira.`,
    enduranceRolled: (strain, dice, level, total, threshold, band) => `${strain} allo stremo: prova di resistenza, ${dice[0]} + ${dice[1]} + ${level} \u2212 1 = ${total} contro ${threshold}: ${bands2[band]}.`,
    outcome: (band, g, how) => `${bands2[band]}, ${grades[g]}: ${how}.`,
    /** Com'è andata, in breve: finisce la frase di `outcome`. */
    how: {
      pending: "scegli tu",
      success: "ottieni ci\xF2 che volevi",
      companionSuccess: (person) => `${person} ci riesce`,
      failureCovered: "non ottieni, ma impari qualcosa",
      failureInSight: "non ottieni, e la scena si complica",
      reversal: "il rovescio",
      all: "prendi tutto, e paghi il prezzo",
      allReversal: "prendi tutto, e arriva il rovescio lo stesso",
      half: "ti accontenti della met\xE0",
      giveUp: "lasci perdere, e scopri qualcosa sull'ostacolo",
      giveUpFight: "lasci perdere",
      exposed: (g) => `ci riesci, ma adesso sei ${grades[g]}`,
      graze: "il colpo ti prende di striscio",
      loseGround: "eviti la ferita, e perdi qualcosa",
      outOfReach: "al coperto il colpo non ti raggiunge",
      avoided: "eviti il colpo",
      avoidedFull: "eviti il colpo, e lui resta sbilanciato",
      hit: "il colpo ti prende",
      listens: "ti ascolta",
      wontListen: "non ti ascolta, e non ti ascolter\xE0 pi\xF9",
      uncovered: "lo scopri",
      uncoveredFull: "lo scopri pi\xF9 di quanto speravi",
      notUncovered: "non lo scopri"
    },
    compared: (skill, band, attempts, firstBand, firstAttempts) => {
      const t = (n) => n === 1 ? "al primo tentativo" : `al tentativo numero ${n}`;
      return `${skill}: ${bands2[band].toLowerCase()}, ${t(attempts)}. La prima volta: ${bands2[firstBand].toLowerCase()}, ${t(firstAttempts)}.`;
    },
    levelUp: (skill, level) => `${skill}: ora sei ${level}.`,
    price: (price) => `Il prezzo: ${price}`,
    priceHour: "Il prezzo: ci perdi un'ora.",
    bonus: (bonus) => `In pi\xF9: ${bonus}`,
    bonusClue: "In pi\xF9: vedi anche ci\xF2 che avresti scoperto non riuscendo.",
    bonusHour: "In pi\xF9: fai presto, e risparmi un'ora.",
    // --- Gli eventi: il confronto ---------------------------------------------
    opponentIs: (opponent, g) => `${opponent} \xE8 ${grades[g]}.`,
    window: "Si apre la finestra: decidi tu come finisce.",
    opponentCovers: (opponent, g) => `${opponent} si ricopre: ora \xE8 ${grades[g]}.`,
    opponentAdvances: (opponent, g) => `${opponent} si avvicina: ora \xE8 ${grades[g]}.`,
    opponentAttacks: (opponent) => `${opponent} ti attacca.`,
    opponentStrikes: (opponent) => `${opponent} ti \xE8 addosso e colpisce.`,
    opponentDanger: (opponent, danger) => `${opponent}: ${danger}.`,
    // --- Gli eventi: il mondo e il tempo ---------------------------------------
    worldChanged: (state, value, hours) => `${maiuscola(state)}: ${value}${hours ? `, per ${hours}` : ""}.`,
    timePassed: (n, hours, period) => `Passa${n === 1 ? "" : "no"} ${hours} (${period}).`,
    traceNow: (place2, trace) => `Traccia (${place2}): ${trace}`,
    // --- Gli eventi: il corpo e la testa ----------------------------------------
    strainFixed: "a posto",
    restHour: "Tieni duro, ma devi fermarti un'ora.",
    moodGained: (mood) => `Adesso sei ${mood.toLowerCase()}.`,
    moodEnded: (mood) => `Non sei pi\xF9 ${mood.toLowerCase()}.`,
    wounded: (severity, wound, domain) => `Ferita ${severity}: ${wound} (${domain}).`,
    companionWounded: (person, feminine, severity, wound, domain) => `${person} \xE8 ferit${feminine ? "a" : "o"}, ${severity}: ${wound} (${domain}).`,
    noWound: "Il colpo non lascia ferite.",
    barelyTouched: "Il colpo ti sfiora appena.",
    treated: (wound, severity) => `Curata: ${wound}, ora ${severity ?? "guarita"}.`,
    healed: (wound) => `${wound}: guarita.`,
    worsened: (wound) => `${wound}: senza cure, \xE8 diventata mortale.`,
    worsenedCompanion: (person, wound) => `${person}: ${wound}, senza cure, \xE8 diventata mortale.`,
    protected: (protection, state) => `${protection} attutisce il colpo (ora ${state}).`,
    /** I nomi delle ferite che dà un'arma. */
    blow: (weapon) => `un colpo (${weapon})`,
    grazingBlow: (weapon) => `un colpo di striscio (${weapon})`,
    killed: (wound) => `${wound}: un colpo mortale.`,
    diedUntreated: (wound) => `${wound}: nessuno ti ha curato in tempo.`,
    companionKilled: (person, wound) => `${person} muore: ${wound}.`,
    companionDiedUntreated: (person) => `${person} muore: nessuno l'ha curato in tempo.`,
    traitGained: (trait, origin) => `Tratto nuovo: ${trait}${origin ? `, ${origin}` : ""}`,
    traitLost: (trait) => `Non pi\xF9: ${trait}`,
    /** Da dove viene un tratto che lascia una ferita. */
    fromWound: (wound) => `da ${wound}`,
    // --- Gli eventi: la memoria --------------------------------------------------
    factLearned: (keyword) => `Parola chiave: ${keyword}`,
    prepared: (preparation) => `Preparazione: ${preparation}`,
    clueHeard: (clue) => `Sai che: ${clue}`,
    clueSeen: (clue) => `Hai visto: ${clue}`,
    clueVerified: (clue) => `Verificata: ${clue}`,
    clueDisproved: (clue) => `Smentita: ${clue}`,
    beliefShaken: (belief) => `Una notizia mette in dubbio ci\xF2 che credi: ${belief}`,
    beliefGained: (belief) => `Adesso credi che: ${belief}`,
    beliefLetGo: (belief) => `Non ci credi pi\xF9: \xAB${belief}\xBB`,
    beliefKept: (belief) => `Ci credi ancora: ${belief}`,
    // --- Gli eventi: le cose -------------------------------------------------------
    itemCount: (item, amount, now) => `${item}: ${amount > 0 ? "+" : ""}${amount} (ora ${now})`,
    itemTaken: (item) => `Prendi: ${item}.`,
    itemDropped: (item) => `Lasci qui: ${item}.`,
    itemNoRoom: (item) => `Non hai posto, e resta qui: ${item}.`,
    itemLeftBy: (person, item) => `${person} lascia qui: ${item}.`,
    itemCarriedBy: (person, item) => `${person} porta per te: ${item}.`,
    itemFound: (item) => `Trovi: ${item}.`,
    itemRecognized: (item) => `Adesso sai che cos'\xE8: ${item}.`,
    itemDamaged: (item, state) => `${item}: ${state}.`,
    // --- Gli eventi: le persone ------------------------------------------------------
    bondChanged: (person, changes, why) => `${person}: ${why ? `${why} ` : ""}(${changes.map(([d, v]) => `${dimensions[d]} ${v > 0 ? "+" : "\u2212"}${Math.abs(v)}`).join(", ")})`,
    /** Perché un legame è cambiato, quando viene da ciò che avete fatto insieme. */
    because: { helped: "ti ha aiutato", dragged: "ci \xE8 finito dentro con te", paid: "ha pagato al posto tuo", threatened: "l'hai minacciato" },
    joins: (person) => `${person} viene con te.`,
    leaves: (person) => `${person} non \xE8 pi\xF9 con te.`,
    hadEnough: (person) => `${person} ne ha abbastanza di te, e se ne va.`,
    nowBelieves: (person, lie) => `${maiuscola(person)} crede ${lie}.`,
    findsOut: (person, feminine) => `${maiuscola(person)} ha scoperto che ${feminine ? "le" : "gli"} hai mentito.`,
    // --- I controlli per chi scrive ----------------------------------------------------
    /** La posta di una prova che uccide deve dirlo: con una di queste parole (§47, controllo 4). */
    deadlyWords: /vita/i
  };

  // strumento/motore/src/mappa.ts
  function inOre(amb, n, frasi = it) {
    return frasi.hours(n, amb.time.unit, amb.time.plural);
  }
  function stradeDa(amb, luogo) {
    const out = [];
    for (const s of amb.routes ?? []) {
      if (s.between[0] === luogo) out.push({ strada: s, verso: s.between[1] });
      else if (s.between[1] === luogo) out.push({ strada: s, verso: s.between[0] });
    }
    return out;
  }
  function ingressi(storia) {
    const m = /* @__PURE__ */ new Map();
    for (const s of storia.scenes) if (s.entrance && !m.has(s.place)) m.set(s.place, s.id);
    return m;
  }
  function conMappa(amb, storia, frasi = it) {
    if (!amb.routes?.length) return storia;
    const ingresso = ingressi(storia);
    const partenza = storia.scenes.find((s) => s.id === storia.start)?.place;
    const scene = storia.scenes.map((sc) => {
      if (!(sc.entrance || sc.exits) || sc.confrontation || sc.ending) return sc;
      const nuove = [];
      for (const { strada, verso } of stradeDa(amb, sc.place)) {
        const arrivo = ingresso.get(verso);
        const luogo = amb.places.find((l) => l.id === verso);
        if (!arrivo || !luogo || verso === sc.place) continue;
        const ore = strada.hours > 0 ? inOre(amb, strada.hours, frasi) : void 0;
        const vado = frasi.goTo(luogo, ore);
        const torno = frasi.goBack(luogo, ore);
        nuove.push({
          id: `route:${verso}`,
          text: verso === partenza ? torno : vado,
          goTo: arrivo,
          ...strada.hours > 0 ? { effects: [{ time: strada.hours }] } : {},
          ...strada.if ? { requires: strada.if, ...strada.requiresText ? { requiresText: strada.requiresText } : { hideIfClosed: true } } : {},
          route: { place: verso, goText: vado, backText: torno }
        });
      }
      return nuove.length ? { ...sc, choices: [...sc.choices ?? [], ...nuove] } : sc;
    });
    return { ...storia, scenes: scene };
  }

  // strumento/motore/src/routine.ts
  function scenaDellaVoce(v, ingresso) {
    return v.scene ?? (v.place ? ingresso.get(v.place) : void 0);
  }
  function momentiDi(amb, v) {
    if (!v.periods) return void 0;
    return amb.periods.every((m) => v.periods.includes(m.id)) ? void 0 : v.periods;
  }
  function condizioneVoce(amb, v) {
    const parti = [];
    const m = momentiDi(amb, v);
    if (m) parti.push({ period: m });
    if (v.if) parti.push(v.if);
    return parti.length === 0 ? true : parti.length === 1 ? parti[0] : { all: parti };
  }
  function presenza(amb, storia, persona, scena) {
    const def = storia.people.find((x) => x.id === persona);
    const ingresso = ingressi(storia);
    const voci = def?.routine ?? [];
    const casi = [];
    for (const [i, v] of voci.entries()) {
      const c = condizioneVoce(amb, v);
      if (scenaDellaVoce(v, ingresso) === scena) {
        const mie = momentiDi(amb, v);
        const prima = [];
        for (const w of voci.slice(0, i)) {
          if (scenaDellaVoce(w, ingresso) === scena) continue;
          const sue = momentiDi(amb, w);
          if (mie && sue && !sue.some((m) => mie.includes(m))) continue;
          const cw = condizioneVoce(amb, w);
          if (cw === true) return casi.length ? casi.length === 1 ? casi[0] : { any: casi } : false;
          prima.push({ not: cw });
        }
        const parti = [...prima, ...c === true ? [] : [c]];
        if (parti.length === 0) return true;
        casi.push(parti.length === 1 ? parti[0] : { all: parti });
      } else if (c === true) break;
    }
    return casi.length === 0 ? false : casi.length === 1 ? casi[0] : { any: casi };
  }
  function chiede(c, persona) {
    if (!c) return false;
    if ("here" in c) return c.here === persona;
    if ("all" in c) return c.all.some((x) => chiede(x, persona));
    if ("any" in c) return c.any.some((x) => chiede(x, persona));
    if ("not" in c) return chiede(c.not, persona);
    return false;
  }
  function quandoAParole(amb, momenti, frasi = it) {
    const breve = (id) => amb.periods.find((m) => m.id === id)?.name.split(",")[0] ?? id;
    const fuori = amb.periods.map((m) => m.id).filter((m) => !momenti.includes(m));
    return frasi.whenHere(momenti.map(breve), fuori.map(breve));
  }
  function chiServe(amb, storia, persona, scena, frasi) {
    const def = storia.people.find((x) => x.id === persona);
    const c = presenza(amb, storia, persona, scena);
    const quando = typeof c === "object" && "period" in c ? quandoAParole(amb, [c.period].flat(), frasi) : void 0;
    return frasi.needsPerson(frasi.personInSentence(def.name), quando);
  }
  function conRoutine(amb, storia, frasi = it) {
    const conVoci = new Set(storia.people.filter((x) => x.routine?.length).map((x) => x.id));
    if (!conVoci.size) return storia;
    const scene = storia.scenes.map((sc) => {
      let cambiata = false;
      const scelte = (sc.choices ?? []).map((s) => {
        const chi = [s.check?.person, s.check?.helper].filter((x) => !!x && conVoci.has(x));
        const da = [...new Set(chi)].filter((x) => presenza(amb, storia, x, sc.id) !== true && !chiede(s.requires, x));
        if (!da.length) return s;
        cambiata = true;
        const qui = da.map((x) => ({ here: x }));
        const tutte = [...s.requires ? [s.requires] : [], ...qui];
        const requisito = tutte.length === 1 ? tutte[0] : { all: tutte };
        const serve = da.map((x) => chiServe(amb, storia, x, sc.id, frasi));
        const richiede = s.hideIfClosed ? s.requiresText : frasi.andAlso([...s.requiresText ? [s.requiresText] : [], ...serve]);
        return { ...s, requires: requisito, ...richiede ? { requiresText: richiede } : {} };
      });
      return cambiata ? { ...sc, choices: scelte } : sc;
    });
    return { ...storia, scenes: scene };
  }

  // strumento/motore/src/completa.ts
  function completa(amb, grezza, frasi = it) {
    return conRoutine(amb, conMappa(amb, grezza, frasi), frasi);
  }

  // strumento/motore/src/lingue/en.ts
  var NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  var capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  var inSentence = (t) => t.replace(/^(The|A|An|Some) /, (x) => x.toLowerCase());
  var list = (xs, word) => xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}`;
  var place = (p) => p.goingThere ?? `to ${inSentence(p.name)}`;
  var bands3 = { full: "Full success", success: "Success", almost: "Almost", failure: "Failure" };
  var grades2 = { 0: "covered", 1: "in sight", 2: "in the open" };
  var severities2 = { light: "light", serious: "serious", mortal: "mortal", death: "death" };
  var itemStates2 = { 0: "intact", 1: "damaged", 2: "broken" };
  var dimensions2 = { trust: "trust", debt: "debt", fear: "fear", affection: "affection", grudge: "grudge" };
  var THRESHOLDS = { 4: "Below Easy", 6: "Easy", 8: "Demanding", 10: "Hard", 12: "Extreme", 14: "Beyond Extreme" };
  var en = {
    language: "en",
    bands: bands3,
    grades: grades2,
    severities: severities2,
    itemStates: itemStates2,
    dimensions: dimensions2,
    level: (n) => ["Untrained", "Practised", "Expert", "Master"][n],
    threshold: (n) => THRESHOLDS[n] ?? String(n),
    hours: (n, unit, plural) => n === 1 ? `one ${unit}` : `${NUMBERS[n] ?? n} ${plural}`,
    itemInSentence: inSentence,
    personInSentence: (name) => inSentence(name.split(",")[0]),
    capital,
    goTo: (p, hours) => `I go ${place(p)}${hours ? ` (${hours})` : ""}`,
    goBack: (p, hours) => `I go back ${place(p)}${hours ? ` (${hours})` : ""}`,
    whenHere: (inside, outside) => inside.length > outside.length ? `always, except ${list(outside, "and")}` : list(inside, "or"),
    needsPerson: (person, when) => `${person} to be here${when ? ` (${when})` : ""}`,
    andAlso: (parts) => parts.join(", and "),
    stepHarder: "one step harder",
    stepEasier: "one step easier",
    stepUnused: "doesn't count: one step is enough",
    boostUnused: "doesn't count: tools and help add +2 at most",
    penaltyUnused: "doesn't count: penalties stop at \u22123",
    thresholdLine: (threshold, item) => `${threshold}: ${item}`,
    levelLine: (level, skill, person) => `${person ? `${person} is` : "you are"} ${level} in ${skill}`,
    trustsYou: (person) => `${person} trusts you`,
    holdsGrudge: (person) => `${person} holds a grudge against you`,
    fearsYou: (person) => `${person} is afraid of you`,
    helpsYou: (person) => `${person} helps you`,
    toolLine: (item, text) => `${inSentence(item)}: ${text}`,
    strainLine: (strain, stage) => `${strain.toLowerCase()}: ${stage}`,
    tooHard: "too hard for you right now",
    haveNeed: (need) => `${need.split(":")[0]}: you have it`,
    haveForPlace: (property, need) => `${property}: ${need.replace(/^you need /, "you have ")}`,
    needsTrust: (person) => `${person} to trust you, or to owe you a favour`,
    woundPrevents: (companion, wound) => `${wound ?? "a mortal wound"} stops ${companion ? "them" : "you"}`,
    woundTakesStrength: (wound) => `${wound} has taken your strength`,
    againstBelief: (belief) => `it goes against what you believe: \u201C${belief}\u201D`,
    alreadyTried: "you have already tried it: it could only be done once",
    environmentMax: "doesn't count: surroundings add 2 at most",
    alwaysMax: "this action always costs the most",
    uselessAlwaysMax: "no use: this action always costs the most",
    notEnough: (n) => `not enough: you'd need ${n === 1 ? "one more" : `${NUMBERS[n] ?? n} more`}`,
    ceiling: "it can't go higher than in the open",
    floor: (g) => g === 0 ? "the lowest grade is covered" : `the lowest grade for this action is ${grades2[g]}`,
    uselessFloor: (g) => `no use: ${g === 0 ? "you are already covered" : `the lowest grade for this action is ${grades2[g]}`}`,
    stateReason: (state, reason) => `${state}: ${reason}`,
    lastGrade: "the grade of your last action",
    whatYouWanted: "what you wanted",
    sceneAsGain: (title) => inSentence(title),
    somethingMore: "something more",
    almostAll: "everything, and you pay the price",
    almostAllReversal: "everything, and the reversal all the same",
    almostHalf: (half) => `half of it: ${half}`,
    almostGiveUp: "you let it go, and learn something about the obstacle",
    onFailure: (g) => ["you learn something about the obstacle", "you learn something about the obstacle, and things get complicated", "you learn something about the obstacle, and the reversal comes"][g],
    nothingWorse: "If it goes wrong: nothing worse than failing.",
    favorPaid: (person) => `${person} will no longer owe you a favour`,
    favorOwed: (person) => `you will owe ${person} a favour`,
    companionAtRisk: (person) => `if it goes wrong, ${person} takes the blow`,
    willRemember: (when, person, here) => `${{ always: "either way", success: "if you succeed", failure: "if you fail" }[when]}, ${person} ${here ? "will remember it" : "will hear of it"}`,
    willBelieve: (person, lie) => `if you succeed, ${person} will believe ${lie}`,
    letCompanion: (person, action) => `I leave it to ${person}: \u201C${action}\u201D`,
    withHelpOf: (person, action) => `${action}, with ${person}'s help`,
    retry: (hours) => `I try again (it costs me ${hours})`,
    putTogether: (hours) => `I put together what I know (${hours})`,
    rethink: (belief, hours) => `I think it over again: \u201C${belief}\u201D (${hours})`,
    withHours: (action, hours) => `${action} (${hours})`,
    ask: (person, topic) => `I ask ${person} ${topic}`,
    dontKnow: "\u201CI know nothing about that.\u201D",
    take: (item) => `I take ${item}`,
    dontTake: (item) => `I don't take ${item}`,
    dropHere: (item) => `I leave ${item} here`,
    giveTo: (item, person) => `I give ${item} to ${person}`,
    dropCost: "it stays here: you'll find it if you come back",
    noRoomCost: "you have no room: you'll have to leave something here",
    occupies: (slots) => `takes up ${slots === 1 ? "one slot" : `${NUMBERS[slots] ?? slots} slots`}`,
    almostPending: "You came close. You choose how it ends.",
    rethinkPending: (belief) => `You think it over again: \u201C${belief}\u201D`,
    noRoomPending: (item) => `You have no room left for ${item}. What do you do?`,
    tooMuchPending: (used, capacity) => `You can't carry everything: it takes ${used} slots, and now you have ${capacity}. What do you leave here?`,
    takeAll: "I take everything, and pay what it costs",
    takeAllWeak: "I expose them, even if I expose myself more",
    takeAllTalk: "I press on, even if I expose myself more",
    takeHalf: (half) => `I settle for half: ${half}`,
    giveUp: "I let it go, before anyone notices",
    graze: "The blow grazes me",
    grazeCost: "the weapon's wound, one degree lighter",
    loseGround: "I dodge, and lose ground",
    loseGroundCost: (trace) => trace ? "no wound, +1 Trace" : "no wound",
    costNothing: "nothing",
    costTrace: "+1 Trace",
    costPrice: (price) => `+1 Trace and the price${price ? `: ${price}` : ""}`,
    costReversal: "+1 Trace and the reversal",
    costExposed: (g) => `+1 Trace, and from here on you are ${grades2[g]}`,
    learnAnd: (cost) => `you learn something about the obstacle \xB7 ${cost}`,
    nature: { advances: "comes at you", withdraws: "closes up" },
    weaponMisses: (weapon) => `Covered: ${weapon} can't reach you.`,
    weaponHits: (weapon, s) => `If it hits you: ${s === "death" ? "your life" : s === "mortal" ? "a mortal wound, which may cost you your life" : `a ${severities2[s]} wound`} (${weapon}).`,
    dangerStake: (danger) => `If it goes wrong: ${danger}.`,
    closesMore: "If it goes wrong: they close up further.",
    weakPointStake: (stake, n) => `${stake} If you succeed, you expose them by ${n === 1 ? "one degree" : "two degrees"}.`,
    talkStake: "If you fail, this door stays shut for the whole confrontation.",
    defendAction: (skill) => `I defend myself (${skill})`,
    defendWith: (skill) => `I defend myself: ${skill}`,
    takeHit: (stake) => `I can't defend myself: I take the blow. ${stake}`,
    counted: (name, n, of) => `${name}: ${n} of ${of}`,
    valued: (name, value) => `${name}: ${value}`,
    woundStatus: (wound, severity) => `${wound} (${severity})`,
    worldStatus: (state, value, hours) => `${capital(state)}: ${value}${hours ? `, ${hours} left` : ""}`,
    bond: (d, n) => ({
      trust: ["doesn't trust you", "listens to you", "trusts you", "would trust you with their eyes shut"],
      fear: ["", "is a little afraid of you", "is afraid of you", "is terrified of you"],
      affection: ["", "is fond of you", "cares for you", "would take risks for you"],
      grudge: ["", "holds something against you", "holds a grudge against you", "hates you"]
    })[d][n],
    favors: (n) => n > 0 ? `owes you ${n === 1 ? "a favour" : `${NUMBERS[n] ?? n} favours`}` : `is owed ${n === -1 ? "a favour" : `${NUMBERS[-n] ?? -n} favours`} by you`,
    wouldBetray: "would betray you, given the chance",
    atFirstSight: { grudge: "gives you a dark look", fear: "seems to be afraid of you", trust: "seems to trust you", unknown: "you don't know yet what they think of you" },
    believesLie: (person, lie) => `${capital(person)} believes ${lie}`,
    foundLie: (person, lie) => `${capital(person)} has found out that you lied: it isn't true ${lie}`,
    rolled: (action, dice, bonus, total, threshold, band, g) => `${action}: ${dice[0]} + ${dice[1]} ${bonus >= 0 ? `+ ${bonus}` : `\u2212 ${-bonus}`} = ${total} against ${threshold}. ${bands3[band]}, ${grades2[g]}.`,
    noRoll: (action) => `${action}: it's below Easy, no roll.`,
    enduranceRolled: (strain, dice, level, total, threshold, band) => `${strain} at breaking point: endurance check, ${dice[0]} + ${dice[1]} + ${level} \u2212 1 = ${total} against ${threshold}: ${bands3[band]}.`,
    outcome: (band, g, how) => `${bands3[band]}, ${grades2[g]}: ${how}.`,
    how: {
      pending: "you choose",
      success: "you get what you wanted",
      companionSuccess: (person) => `${person} pulls it off`,
      failureCovered: "you don't get it, but you learn something",
      failureInSight: "you don't get it, and things get complicated",
      reversal: "the reversal",
      all: "you take everything, and pay the price",
      allReversal: "you take everything, and the reversal comes all the same",
      half: "you settle for half",
      giveUp: "you let it go, and learn something about the obstacle",
      giveUpFight: "you let it go",
      exposed: (g) => `you pull it off, but now you are ${grades2[g]}`,
      graze: "the blow grazes you",
      loseGround: "you avoid the wound, and lose something",
      outOfReach: "you're covered, and the blow can't reach you",
      avoided: "you avoid the blow",
      avoidedFull: "you avoid the blow, and your attacker is thrown off balance",
      hit: "the blow hits you",
      listens: "you are heard out",
      wontListen: "you are not heard, and won't be again",
      uncovered: "you expose them",
      uncoveredFull: "you expose them more than you hoped",
      notUncovered: "you don't expose them"
    },
    compared: (skill, band, attempts, firstBand, firstAttempts) => {
      const t = (n) => n === 1 ? "at the first attempt" : `at attempt number ${n}`;
      return `${skill}: ${bands3[band].toLowerCase()}, ${t(attempts)}. The first time: ${bands3[firstBand].toLowerCase()}, ${t(firstAttempts)}.`;
    },
    levelUp: (skill, level) => `${skill}: you are now ${level}.`,
    price: (price) => `The price: ${price}`,
    priceHour: "The price: you lose an hour.",
    bonus: (bonus) => `And more: ${bonus}`,
    bonusClue: "And more: you also see what you would have learnt by failing.",
    bonusHour: "And more: you are quick, and save an hour.",
    opponentIs: (opponent, g) => `${opponent} is ${grades2[g]}.`,
    window: "The window opens: you decide how it ends.",
    opponentCovers: (opponent, g) => `${opponent} takes cover again: now ${grades2[g]}.`,
    opponentAdvances: (opponent, g) => `${opponent} closes in: now ${grades2[g]}.`,
    opponentAttacks: (opponent) => `${opponent} attacks you.`,
    opponentStrikes: (opponent) => `${opponent} is on you, and strikes.`,
    opponentDanger: (opponent, danger) => `${opponent}: ${danger}.`,
    worldChanged: (state, value, hours) => `${capital(state)}: ${value}${hours ? `, for ${hours}` : ""}.`,
    timePassed: (n, hours, period) => `${capital(hours)} ${n === 1 ? "passes" : "pass"} (${period}).`,
    traceNow: (where, trace) => `Trace (${inSentence(where)}): ${trace}`,
    strainFixed: "fine",
    restHour: "You hold on, but you have to stop for an hour.",
    moodGained: (mood) => `You are now ${mood.toLowerCase()}.`,
    moodEnded: (mood) => `You are no longer ${mood.toLowerCase()}.`,
    wounded: (severity, wound, domain) => `${capital(severity)} wound: ${wound} (${domain}).`,
    companionWounded: (person, _feminine, severity, wound, domain) => `${person} is wounded, ${severity}: ${wound} (${domain}).`,
    noWound: "The blow leaves no wound.",
    barelyTouched: "The blow barely touches you.",
    treated: (wound, severity) => `Treated: ${wound}, now ${severity ?? "healed"}.`,
    healed: (wound) => `${capital(wound)}: healed.`,
    worsened: (wound) => `${capital(wound)}: left untreated, it has become mortal.`,
    worsenedCompanion: (person, wound) => `${person}: ${wound}, left untreated, has become mortal.`,
    protected: (protection, state) => `${protection} softens the blow (now ${state}).`,
    blow: (weapon) => `a blow (${weapon})`,
    grazingBlow: (weapon) => `a grazing blow (${weapon})`,
    killed: (wound) => `${capital(wound)}: a mortal blow.`,
    diedUntreated: (wound) => `${capital(wound)}: no one treated you in time.`,
    companionKilled: (person, wound) => `${person} dies: ${wound}.`,
    companionDiedUntreated: (person) => `${person} dies: no one gave treatment in time.`,
    traitGained: (trait, origin) => `New trait: ${trait}${origin ? `, ${origin}` : ""}`,
    traitLost: (trait) => `No longer: ${trait}`,
    fromWound: (wound) => `from ${wound}`,
    factLearned: (keyword) => `Keyword: ${keyword}`,
    prepared: (preparation) => `Preparation: ${preparation}`,
    clueHeard: (clue) => `You know that: ${clue}`,
    clueSeen: (clue) => `You have seen it: ${clue}`,
    clueVerified: (clue) => `Verified: ${clue}`,
    clueDisproved: (clue) => `Disproved: ${clue}`,
    beliefShaken: (belief) => `A clue casts doubt on what you believe: ${belief}`,
    beliefGained: (belief) => `You now believe that: ${belief}`,
    beliefLetGo: (belief) => `You no longer believe it: \u201C${belief}\u201D`,
    beliefKept: (belief) => `You still believe it: ${belief}`,
    itemCount: (item, amount, now) => `${item}: ${amount > 0 ? "+" : ""}${amount} (now ${now})`,
    itemTaken: (item) => `You take: ${item}.`,
    itemDropped: (item) => `You leave here: ${item}.`,
    itemNoRoom: (item) => `You have no room, and it stays here: ${item}.`,
    itemLeftBy: (person, item) => `${person} leaves here: ${item}.`,
    itemCarriedBy: (person, item) => `${person} carries for you: ${item}.`,
    itemFound: (item) => `You find: ${item}.`,
    itemRecognized: (item) => `Now you know what it is: ${item}.`,
    itemDamaged: (item, state) => `${item}: ${state}.`,
    bondChanged: (person, changes, why) => `${person}: ${why ? `${why} ` : ""}(${changes.map(([d, v]) => `${dimensions2[d]} ${v > 0 ? "+" : "\u2212"}${Math.abs(v)}`).join(", ")})`,
    because: { helped: "helped you", dragged: "got caught up in it with you", paid: "paid in your place", threatened: "you threatened them" },
    joins: (person) => `${person} comes with you.`,
    leaves: (person) => `${person} is no longer with you.`,
    hadEnough: (person) => `${person} has had enough of you, and leaves.`,
    nowBelieves: (person, lie) => `${capital(person)} believes ${lie}.`,
    findsOut: (person) => `${capital(person)} has found out that you lied.`,
    deadlyWords: /\b(life|lives|die|dies|death|kill)/i
  };

  // strumento/motore/src/lingue/lingue.ts
  var LINGUE = { it, en };

  // strumento/motore/schema/ambientazione.schema.json
  var ambientazione_schema_default = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: "https://github.com/Pitz72/ESPOSIZIONE/strumento/motore/schema/ambientazione.schema.json",
    title: "L'ambientazione di ESPOSIZIONE",
    description: "La scheda dell'ambientazione (\xA743 del documento di design): capacit\xE0, tratti, luoghi, momenti, catalogo delle difficolt\xE0, logorii, armi, avversari, repertorio. Generato da src/tipi.ts con schema/costruisci.mjs: non si modifica a mano.",
    type: "object",
    properties: {
      $schema: {
        description: "Il percorso di questo schema, per gli editor che lo sanno leggere.",
        type: "string"
      },
      id: {
        type: "string"
      },
      language: {
        description: "La lingua in cui \xE8 scritta: \xABit\xBB, \xABen\xBB. Se manca, l'italiano.",
        type: "string"
      },
      title: {
        $ref: "#/$defs/Words"
      },
      tagline: {
        $ref: "#/$defs/Words"
      },
      floorRule: {
        $ref: "#/$defs/Words"
      },
      domains: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string"
            },
            name: {
              $ref: "#/$defs/Words"
            }
          },
          required: [
            "id",
            "name"
          ],
          additionalProperties: false
        }
      },
      skills: {
        type: "array",
        items: {
          $ref: "#/$defs/Skill"
        }
      },
      traits: {
        type: "array",
        items: {
          $ref: "#/$defs/Trait"
        }
      },
      properties: {
        type: "array",
        items: {
          $ref: "#/$defs/Property"
        }
      },
      places: {
        type: "array",
        items: {
          $ref: "#/$defs/Place"
        }
      },
      routes: {
        description: "La mappa (\xA711.5): le strade fra i luoghi. Se manca, gli spostamenti li scrive l'autore, scena per scena.",
        type: "array",
        items: {
          $ref: "#/$defs/Route"
        }
      },
      periods: {
        type: "array",
        items: {
          $ref: "#/$defs/Period"
        }
      },
      aggravators: {
        type: "array",
        items: {
          $ref: "#/$defs/Aggravator"
        }
      },
      preparations: {
        type: "array",
        items: {
          $ref: "#/$defs/Preparation"
        }
      },
      catalog: {
        type: "array",
        items: {
          $ref: "#/$defs/CatalogEntry"
        }
      },
      time: {
        type: "object",
        properties: {
          unit: {
            $ref: "#/$defs/Words"
          },
          plural: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "unit",
          "plural"
        ],
        additionalProperties: false
      },
      strains: {
        type: "array",
        items: {
          $ref: "#/$defs/Strain"
        }
      },
      moods: {
        type: "array",
        items: {
          $ref: "#/$defs/Mood"
        }
      },
      weapons: {
        type: "array",
        items: {
          $ref: "#/$defs/Weapon"
        }
      },
      wounds: {
        type: "object",
        properties: {
          lightHealsIn: {
            type: "number"
          },
          seriousTurnsMortalIn: {
            type: "number"
          },
          mortalKillsIn: {
            type: "number"
          },
          mortalOnlyDomains: {
            type: "array",
            items: {
              type: "string"
            }
          },
          canDie: {
            type: "boolean"
          }
        },
        required: [
          "lightHealsIn",
          "seriousTurnsMortalIn",
          "mortalKillsIn",
          "mortalOnlyDomains",
          "canDie"
        ],
        additionalProperties: false
      },
      trace: {
        type: "object",
        properties: {
          fadesEveryHours: {
            type: "number"
          },
          mishapUpTo: {
            type: "array",
            prefixItems: [
              {
                type: "number"
              },
              {
                type: "number"
              },
              {
                type: "number"
              },
              {
                type: "number"
              }
            ],
            minItems: 4,
            maxItems: 4
          }
        },
        required: [
          "fadesEveryHours",
          "mishapUpTo"
        ],
        additionalProperties: false
      },
      opponents: {
        type: "array",
        items: {
          $ref: "#/$defs/Opponent"
        }
      },
      protections: {
        type: "array",
        items: {
          $ref: "#/$defs/Protection"
        }
      },
      repertoire: {
        type: "array",
        items: {
          $ref: "#/$defs/RepertoireEntry"
        }
      },
      growth: {
        type: "object",
        properties: {
          kind: {
            enum: [
              "arc",
              "fixed"
            ]
          },
          marks: {
            type: "array",
            prefixItems: [
              {
                type: "number"
              },
              {
                type: "number"
              },
              {
                type: "number"
              }
            ],
            minItems: 3,
            maxItems: 3
          }
        },
        required: [
          "kind",
          "marks"
        ],
        additionalProperties: false
      },
      socialSkills: {
        description: "Le capacit\xE0 che la fiducia e il rancore rendono pi\xF9 facili o pi\xF9 difficili, e quelle che la paura facilita (\xA729).",
        type: "object",
        properties: {
          trust: {
            type: "array",
            items: {
              type: "string"
            }
          },
          fear: {
            type: "array",
            items: {
              type: "string"
            }
          }
        },
        required: [
          "trust",
          "fear"
        ],
        additionalProperties: false
      },
      slots: {
        description: "Quanto porta il personaggio (\xA77.3): i posti a mani vuote, e l'ambito in cui una ferita grave toglie un posto e la forza di prendere le cose pesanti (\xA711.4). Se manca, il personaggio porta tutto.",
        type: "object",
        properties: {
          emptyHanded: {
            type: "number"
          },
          wound: {
            type: "object",
            properties: {
              domain: {
                type: "string"
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "domain",
              "text"
            ],
            additionalProperties: false
          }
        },
        required: [
          "emptyHanded"
        ],
        additionalProperties: false
      },
      defense: {
        type: "array",
        items: {
          type: "string"
        }
      },
      endurance: {
        type: "string"
      }
    },
    required: [
      "id",
      "title",
      "tagline",
      "floorRule",
      "domains",
      "skills",
      "traits",
      "properties",
      "places",
      "periods",
      "aggravators",
      "preparations",
      "catalog",
      "time",
      "strains",
      "moods",
      "weapons",
      "wounds",
      "trace",
      "opponents",
      "protections",
      "repertoire",
      "growth",
      "socialSkills",
      "defense",
      "endurance"
    ],
    additionalProperties: false,
    $defs: {
      Aggravator: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          when: {
            $ref: "#/$defs/Condition"
          }
        },
        required: [
          "id",
          "text",
          "when"
        ],
        additionalProperties: false
      },
      CatalogEntry: {
        description: "Una voce del catalogo delle difficolt\xE0 (\xA744).",
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          item: {
            $ref: "#/$defs/Words"
          },
          threshold: {
            enum: [
              6,
              8,
              10,
              12
            ]
          },
          kinds: {
            description: "I generi della prova: li leggono tratti, propriet\xE0, stati d'animo e attrezzi.",
            type: "array",
            items: {
              type: "string"
            }
          },
          shifts: {
            type: "array",
            items: {
              type: "object",
              properties: {
                if: {
                  $ref: "#/$defs/Condition"
                },
                steps: {
                  enum: [
                    -1,
                    1
                  ]
                },
                text: {
                  $ref: "#/$defs/Words"
                }
              },
              required: [
                "if",
                "steps",
                "text"
              ],
              additionalProperties: false
            }
          },
          needs: {
            description: "Ci\xF2 che serve per tentare: una delle condizioni (per esempio la forza).",
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              any: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "text",
              "any"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "item",
          "threshold"
        ],
        additionalProperties: false
      },
      Condition: {
        anyOf: [
          {
            type: "object",
            properties: {
              fact: {
                type: "string"
              }
            },
            required: [
              "fact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              notFact: {
                type: "string"
              }
            },
            required: [
              "notFact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              measure: {
                type: "string"
              },
              atLeast: {
                type: "number"
              },
              atMost: {
                type: "number"
              }
            },
            required: [
              "measure"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              item: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "item"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              itemProperty: {
                type: "string"
              }
            },
            required: [
              "itemProperty"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              clue: {
                type: "string"
              }
            },
            required: [
              "clue"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              notClue: {
                type: "string"
              }
            },
            required: [
              "notClue"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trait: {
                type: "string"
              }
            },
            required: [
              "trait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              belief: {
                type: "string"
              }
            },
            required: [
              "belief"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              mood: {
                type: "string"
              }
            },
            required: [
              "mood"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              person: {
                type: "string"
              },
              dimension: {
                $ref: "#/$defs/Dimension"
              },
              atLeast: {
                type: "number"
              },
              atMost: {
                type: "number"
              }
            },
            required: [
              "person",
              "dimension"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              know: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "know"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              wouldBetray: {
                type: "string"
              }
            },
            required: [
              "wouldBetray"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              companion: {
                type: "string"
              }
            },
            required: [
              "companion"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              here: {
                type: "string"
              }
            },
            required: [
              "here"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              companionTrait: {
                type: "string"
              }
            },
            required: [
              "companionTrait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trace: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "trace",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              period: {
                anyOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "array",
                    items: {
                      type: "string"
                    }
                  }
                ]
              }
            },
            required: [
              "period"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              place: {
                anyOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "array",
                    items: {
                      type: "string"
                    }
                  }
                ]
              }
            },
            required: [
              "place"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              strain: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "strain",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              wound: {
                $ref: "#/$defs/Severity"
              }
            },
            required: [
              "wound"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              thread: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "thread",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              deadline: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "deadline",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              state: {
                type: "string"
              },
              value: {
                anyOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "array",
                    items: {
                      type: "string"
                    }
                  }
                ]
              }
            },
            required: [
              "state",
              "value"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              lie: {
                type: "string"
              }
            },
            required: [
              "lie"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              lieFound: {
                type: "string"
              }
            },
            required: [
              "lieFound"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              property: {
                type: "string"
              }
            },
            required: [
              "property"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              all: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "all"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              any: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "any"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              not: {
                $ref: "#/$defs/Condition"
              }
            },
            required: [
              "not"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              traceHere: {
                type: "number"
              }
            },
            required: [
              "traceHere"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              strainOnDomain: {
                type: "number"
              }
            },
            required: [
              "strainOnDomain"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              sceneTag: {
                type: "string"
              }
            },
            required: [
              "sceneTag"
            ],
            additionalProperties: false
          }
        ]
      },
      Dimension: {
        enum: [
          "trust",
          "debt",
          "fear",
          "affection",
          "grudge"
        ]
      },
      DomainLine: {
        type: "object",
        properties: {
          domain: {
            type: "string"
          },
          value: {
            $ref: "#/$defs/Value"
          },
          text: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "domain",
          "value",
          "text"
        ],
        additionalProperties: false
      },
      Effect: {
        anyOf: [
          {
            type: "object",
            properties: {
              fact: {
                type: "string"
              }
            },
            required: [
              "fact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              removeFact: {
                type: "string"
              }
            },
            required: [
              "removeFact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              measure: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "measure",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              item: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "item",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              break: {
                type: "string"
              }
            },
            required: [
              "break"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              clue: {
                type: "string"
              }
            },
            required: [
              "clue"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              verify: {
                type: "string"
              }
            },
            required: [
              "verify"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              belief: {
                type: "string"
              }
            },
            required: [
              "belief"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              removeBelief: {
                type: "string"
              }
            },
            required: [
              "removeBelief"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trait: {
                type: "string"
              },
              origin: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "trait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              removeTrait: {
                type: "string"
              }
            },
            required: [
              "removeTrait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              person: {
                type: "string"
              },
              change: {
                type: "object",
                properties: {
                  trust: {
                    type: "number"
                  },
                  debt: {
                    type: "number"
                  },
                  fear: {
                    type: "number"
                  },
                  affection: {
                    type: "number"
                  },
                  grudge: {
                    type: "number"
                  }
                },
                additionalProperties: false
              }
            },
            required: [
              "person",
              "change"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              know: {
                type: "string"
              },
              level: {
                enum: [
                  1,
                  2
                ]
              }
            },
            required: [
              "know",
              "level"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              companion: {
                type: "string"
              }
            },
            required: [
              "companion"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              dismiss: {
                type: "string"
              }
            },
            required: [
              "dismiss"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              mood: {
                type: "string"
              }
            },
            required: [
              "mood"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              endMood: {
                type: "string"
              }
            },
            required: [
              "endMood"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trace: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "trace",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              strain: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "strain",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              remedy: {
                type: "string"
              }
            },
            required: [
              "remedy"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              wound: {
                type: "object",
                properties: {
                  name: {
                    $ref: "#/$defs/Words"
                  },
                  severity: {
                    $ref: "#/$defs/Severity"
                  },
                  domain: {
                    type: "string"
                  },
                  kind: {
                    type: "string"
                  },
                  scar: {
                    type: "string"
                  }
                },
                required: [
                  "name",
                  "severity",
                  "domain"
                ],
                additionalProperties: false
              }
            },
            required: [
              "wound"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              heal: {
                const: true
              }
            },
            required: [
              "heal"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              time: {
                type: "number"
              }
            },
            required: [
              "time"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              thread: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "thread",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              deadline: {
                type: "string"
              },
              amount: {
                type: "number"
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "deadline",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              preparation: {
                type: "string"
              }
            },
            required: [
              "preparation"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              mark: {
                type: "string"
              }
            },
            required: [
              "mark"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              state: {
                type: "string"
              },
              value: {
                type: "string"
              }
            },
            required: [
              "state",
              "value"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              find: {
                type: "string"
              }
            },
            required: [
              "find"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              recognize: {
                type: "string"
              }
            },
            required: [
              "recognize"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              lie: {
                type: "string"
              }
            },
            required: [
              "lie"
            ],
            additionalProperties: false
          }
        ]
      },
      Grade: {
        enum: [
          0,
          1,
          2
        ]
      },
      Mood: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          effectsText: {
            $ref: "#/$defs/Words"
          },
          shifts: {
            type: "array",
            items: {
              $ref: "#/$defs/Shift"
            }
          },
          penalty: {
            type: "object",
            properties: {
              skills: {
                type: "array",
                items: {
                  type: "string"
                }
              },
              domains: {
                type: "array",
                items: {
                  type: "string"
                }
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "text"
            ],
            additionalProperties: false
          },
          fades: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              hours: {
                type: "number"
              },
              inQuietPlace: {
                type: "boolean"
              },
              onFirstFailure: {
                type: "boolean"
              }
            },
            required: [
              "text"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "name",
          "effectsText",
          "fades"
        ],
        additionalProperties: false
      },
      Opponent: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          person: {
            description: "La persona che l'avversario \xE8, se ha un legame (\xA732).",
            type: "string"
          },
          nature: {
            enum: [
              "withdraws",
              "advances"
            ]
          },
          cover: {
            $ref: "#/$defs/Grade"
          },
          weakPoints: {
            type: "array",
            items: {
              $ref: "#/$defs/WeakPoint"
            }
          },
          danger: {
            type: "object",
            properties: {
              weapon: {
                type: "string"
              },
              social: {
                $ref: "#/$defs/Words"
              }
            },
            additionalProperties: false
          },
          defenseThreshold: {
            type: "string"
          },
          motive: {
            type: "object",
            properties: {
              wants: {
                $ref: "#/$defs/Words"
              },
              stopsIf: {
                $ref: "#/$defs/Words"
              },
              keepsWord: {
                type: "boolean"
              }
            },
            required: [
              "wants",
              "stopsIf",
              "keepsWord"
            ],
            additionalProperties: false
          },
          loss: {
            description: "Che cosa perdi con il Quasi della difesa, se non scegli la ferita (\xA738).",
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text",
              "effects"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "name",
          "nature",
          "cover",
          "weakPoints",
          "danger",
          "motive"
        ],
        additionalProperties: false
      },
      Period: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          hours: {
            type: "number"
          },
          properties: {
            type: "array",
            items: {
              type: "string"
            }
          },
          lines: {
            type: "array",
            items: {
              $ref: "#/$defs/DomainLine"
            }
          }
        },
        required: [
          "id",
          "name",
          "hours",
          "properties"
        ],
        additionalProperties: false
      },
      Place: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          zone: {
            type: "string"
          },
          properties: {
            type: "array",
            items: {
              type: "string"
            }
          },
          lines: {
            type: "array",
            items: {
              $ref: "#/$defs/DomainLine"
            }
          },
          suspends: {
            description: "Propriet\xE0 dei momenti che qui non valgono: \xABall'alba i magazzini restano vuoti\xBB.",
            type: "array",
            items: {
              type: "object",
              properties: {
                property: {
                  type: "string"
                },
                period: {
                  type: "string"
                },
                text: {
                  $ref: "#/$defs/Words"
                }
              },
              required: [
                "property",
                "text"
              ],
              additionalProperties: false
            }
          },
          states: {
            description: "Gli stati del luogo (\xA711.3): se la condizione vale, aggiunge o toglie propriet\xE0.",
            type: "array",
            items: {
              type: "object",
              properties: {
                if: {
                  $ref: "#/$defs/Condition"
                },
                add: {
                  type: "array",
                  items: {
                    type: "string"
                  }
                },
                remove: {
                  type: "array",
                  items: {
                    type: "string"
                  }
                },
                phrase: {
                  $ref: "#/$defs/Words"
                }
              },
              required: [
                "if"
              ],
              additionalProperties: false
            }
          },
          quiet: {
            description: "Un posto tranquillo: qui si ripensa e si mettono insieme le notizie (\xA78.3\u20138.5).",
            type: "boolean"
          },
          outdoors: {
            description: "All'aperto: il tempo che fa (\xA711.4) arriva qui.",
            type: "boolean"
          },
          goingThere: {
            description: "Come si dice andarci, dopo \xABVado\xBB e \xABTorno\xBB (\xA711.5): \xABsulla banchina\xBB. Se manca, il motore lo ricava dal nome: \xABLa taverna del Gallo\xBB \u2192 \xABalla taverna del Gallo\xBB.",
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "id",
          "name",
          "zone",
          "properties"
        ],
        additionalProperties: false
      },
      Preparation: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          cost: {
            $ref: "#/$defs/Words"
          },
          duration: {
            description: '"luogo": vale finch\xE9 resti nel luogo; "prova": si consuma alla prossima prova; "cosa": vale finch\xE9 hai la cosa.',
            enum: [
              "place",
              "check",
              "item"
            ]
          },
          item: {
            type: "string"
          }
        },
        required: [
          "id",
          "text",
          "cost",
          "duration"
        ],
        additionalProperties: false
      },
      Property: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          values: {
            description: "Quanto costa, per ambito (\u22121, 0, +1).",
            type: "object",
            additionalProperties: {
              $ref: "#/$defs/Value"
            }
          },
          reasons: {
            description: "La frase del quadro per ogni ambito con valore diverso da zero.",
            type: "object",
            additionalProperties: {
              $ref: "#/$defs/Words"
            }
          },
          shifts: {
            type: "array",
            items: {
              $ref: "#/$defs/Shift"
            }
          },
          needs: {
            description: "Ci\xF2 che in questo luogo non si pu\xF2 fare senza una condizione: leggere al buio, nuotare.",
            type: "array",
            items: {
              type: "object",
              properties: {
                kinds: {
                  type: "array",
                  items: {
                    type: "string"
                  }
                },
                if: {
                  $ref: "#/$defs/Condition"
                },
                text: {
                  $ref: "#/$defs/Words"
                }
              },
              required: [
                "kinds",
                "if",
                "text"
              ],
              additionalProperties: false
            }
          },
          cancelledBy: {
            description: "Una condizione che annulla la propriet\xE0: una luce accesa annulla il buio.",
            type: "object",
            properties: {
              if: {
                $ref: "#/$defs/Condition"
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "if",
              "text"
            ],
            additionalProperties: false
          },
          drains: {
            description: "L'ambiente che logora (\xA711.4): un logorio sale di uno stadio ogni tante ore passate qui.",
            type: "object",
            properties: {
              strain: {
                type: "string"
              },
              everyHours: {
                type: "number"
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "strain",
              "everyHours",
              "text"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "name",
          "values",
          "reasons"
        ],
        additionalProperties: false
      },
      Protection: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          against: {
            type: "array",
            items: {
              type: "string"
            }
          }
        },
        required: [
          "id",
          "name",
          "against"
        ],
        additionalProperties: false
      },
      RepertoireEntry: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          zone: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          kind: {
            description: '"prezzo": si usa solo come prezzo di un successo allo scoperto (\xA728.6).',
            const: "price"
          },
          when: {
            $ref: "#/$defs/Condition"
          },
          effects: {
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          },
          goTo: {
            description: "Un imprevisto che apre una scena (un agguato, per esempio).",
            type: "string"
          }
        },
        required: [
          "id",
          "zone",
          "text",
          "effects"
        ],
        additionalProperties: false
      },
      Route: {
        description: "Una strada della mappa (\xA711.5): collega due luoghi, nei due sensi, e percorrerla costa tante ore. Pu\xF2 essere chiusa da una condizione: si vede con ci\xF2 che manca, se l'autore lo scrive in `requiresText`, altrimenti non si vede.",
        type: "object",
        properties: {
          between: {
            type: "array",
            prefixItems: [
              {
                type: "string"
              },
              {
                type: "string"
              }
            ],
            minItems: 2,
            maxItems: 2
          },
          hours: {
            type: "number"
          },
          if: {
            $ref: "#/$defs/Condition"
          },
          requiresText: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "between",
          "hours"
        ],
        additionalProperties: false
      },
      Severity: {
        enum: [
          "light",
          "serious",
          "mortal",
          "death"
        ]
      },
      Shift: {
        description: "Uno spostamento della soglia di uno scatto (\xA718.1). Vale per le prove di uno dei generi indicati, o di una delle capacit\xE0 indicate, e se la condizione \xE8 vera.",
        type: "object",
        properties: {
          kinds: {
            type: "array",
            items: {
              type: "string"
            }
          },
          skills: {
            type: "array",
            items: {
              type: "string"
            }
          },
          if: {
            $ref: "#/$defs/Condition"
          },
          steps: {
            enum: [
              -1,
              1
            ]
          },
          text: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "steps",
          "text"
        ],
        additionalProperties: false
      },
      Skill: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          domain: {
            type: "string"
          },
          base: {
            $ref: "#/$defs/Grade"
          },
          floor: {
            $ref: "#/$defs/Grade"
          },
          reason: {
            description: "La frase della partenza: la prima riga del costo nel quadro.",
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "id",
          "name",
          "domain",
          "base",
          "floor",
          "reason"
        ],
        additionalProperties: false
      },
      Strain: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          stages: {
            type: "array",
            prefixItems: [
              {
                $ref: "#/$defs/Words"
              },
              {
                $ref: "#/$defs/Words"
              },
              {
                $ref: "#/$defs/Words"
              }
            ],
            minItems: 3,
            maxItems: 3
          },
          everyHours: {
            description: "Sale di uno stadio ogni tante ore senza rimedio (0 = non sale col tempo).",
            type: "number"
          },
          risesWith: {
            description: "Sale anche con questi eventi.",
            type: "array",
            items: {
              enum: [
                "wound",
                "reversal"
              ]
            }
          },
          domains: {
            type: "array",
            items: {
              type: "string"
            }
          },
          remedy: {
            description: "Che cosa lo fa passare, detto a chi gioca: \xABdormire al sicuro: sei ore\xBB.",
            $ref: "#/$defs/Words"
          },
          collapse: {
            description: "Che cosa succede se la prova di resistenza allo stremo va in Non riesci.",
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text",
              "effects"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "name",
          "stages",
          "everyHours",
          "risesWith",
          "domains",
          "remedy",
          "collapse"
        ],
        additionalProperties: false
      },
      Trait: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          effectsText: {
            description: "Gli effetti detti a parole, per la scheda e per il libro.",
            $ref: "#/$defs/Words"
          },
          shifts: {
            type: "array",
            items: {
              $ref: "#/$defs/Shift"
            }
          },
          bodily: {
            description: "Il tratto del corpo che manca apre una via con un'alternativa (\xA76.1).",
            type: "boolean"
          },
          earned: {
            description: "Si ottiene solo con la storia, non si sceglie all'inizio.",
            type: "boolean"
          }
        },
        required: [
          "id",
          "name",
          "effectsText"
        ],
        additionalProperties: false
      },
      Value: {
        enum: [
          -1,
          0,
          1
        ]
      },
      WeakPoint: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          skill: {
            type: "string"
          },
          grades: {
            enum: [
              1,
              2
            ]
          },
          threshold: {
            type: "string"
          },
          requires: {
            $ref: "#/$defs/Condition"
          },
          requiresText: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "id",
          "text",
          "skill",
          "grades",
          "threshold"
        ],
        additionalProperties: false
      },
      Weapon: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          kind: {
            type: "string"
          },
          hits: {
            description: "L'ambito che la ferita colpisce, e quindi le capacit\xE0 che impedisce.",
            type: "string"
          },
          inSight: {
            $ref: "#/$defs/Severity"
          },
          inTheOpen: {
            $ref: "#/$defs/Severity"
          },
          scar: {
            description: "Il tratto che una ferita grave lascia, guarendo (\xA736).",
            type: "string"
          }
        },
        required: [
          "id",
          "name",
          "kind",
          "hits",
          "inSight",
          "inTheOpen"
        ],
        additionalProperties: false
      },
      Words: {
        description: "Il formato dei dati di ESPOSIZIONE 3.0: l'ambientazione (la scheda del \xA743 del documento di design) e la storia (scene, scelte, memoria). Nessuna delle due sa come verr\xE0 mostrata: testo, libro o grafica sono affare di chi le presenta. Parole che chi gioca legge o ascolta. Ogni testo ha una chiave ricavata dagli id (\xA748.5), a cui si legano la traduzione e la voce; ci\xF2 che non \xE8 di questo tipo \xE8 un id, e non si traduce.",
        type: "string"
      }
    }
  };

  // strumento/motore/schema/storia.schema.json
  var storia_schema_default = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: "https://github.com/Pitz72/ESPOSIZIONE/strumento/motore/schema/storia.schema.json",
    title: "Una storia di ESPOSIZIONE",
    description: "Una storia giocabile con il motore: il personaggio, la memoria, le persone, le notizie, le scene e le scelte. Generato da src/tipi.ts con schema/costruisci.mjs: non si modifica a mano.",
    type: "object",
    properties: {
      $schema: {
        description: "Il percorso di questo schema, per gli editor che lo sanno leggere.",
        type: "string"
      },
      id: {
        type: "string"
      },
      language: {
        description: "La lingua in cui \xE8 scritta: \xABit\xBB, \xABen\xBB. Se manca, l'italiano.",
        type: "string"
      },
      title: {
        $ref: "#/$defs/Words"
      },
      setting: {
        type: "string"
      },
      start: {
        type: "string"
      },
      startPeriod: {
        type: "string"
      },
      death: {
        type: "string"
      },
      protagonist: {
        type: "object",
        properties: {
          levels: {
            type: "object",
            additionalProperties: {
              enum: [
                0,
                1,
                2,
                3
              ]
            }
          },
          items: {
            type: "object",
            additionalProperties: {
              type: "number"
            }
          },
          protections: {
            type: "array",
            items: {
              type: "string"
            }
          },
          traits: {
            type: "array",
            items: {
              type: "string"
            }
          },
          beliefs: {
            type: "array",
            items: {
              type: "string"
            }
          }
        },
        required: [
          "levels",
          "items",
          "protections",
          "traits",
          "beliefs"
        ],
        additionalProperties: false
      },
      facts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string"
            },
            keyword: {
              $ref: "#/$defs/Words"
            }
          },
          required: [
            "id",
            "keyword"
          ],
          additionalProperties: false
        }
      },
      measures: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string"
            },
            name: {
              $ref: "#/$defs/Words"
            },
            max: {
              type: "number"
            }
          },
          required: [
            "id",
            "name",
            "max"
          ],
          additionalProperties: false
        }
      },
      clues: {
        type: "array",
        items: {
          $ref: "#/$defs/Clue"
        }
      },
      topics: {
        description: "Gli argomenti delle domande (\xA731).",
        type: "array",
        items: {
          $ref: "#/$defs/Topic"
        }
      },
      lies: {
        description: "Le bugie che si possono dire (\xA731).",
        type: "array",
        items: {
          $ref: "#/$defs/Lie"
        }
      },
      beliefs: {
        type: "array",
        items: {
          $ref: "#/$defs/Belief"
        }
      },
      deductions: {
        type: "array",
        items: {
          $ref: "#/$defs/Deduction"
        }
      },
      items: {
        type: "array",
        items: {
          $ref: "#/$defs/Item"
        }
      },
      combinations: {
        type: "array",
        items: {
          $ref: "#/$defs/Combination"
        }
      },
      people: {
        type: "array",
        items: {
          $ref: "#/$defs/Person"
        }
      },
      threads: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string"
            },
            name: {
              $ref: "#/$defs/Words"
            },
            milestones: {
              type: "number"
            }
          },
          required: [
            "id",
            "name",
            "milestones"
          ],
          additionalProperties: false
        }
      },
      deadlines: {
        type: "array",
        items: {
          $ref: "#/$defs/Deadline"
        }
      },
      states: {
        description: "Gli stati del mondo (\xA711.4).",
        type: "array",
        items: {
          $ref: "#/$defs/WorldState"
        }
      },
      scenes: {
        type: "array",
        items: {
          $ref: "#/$defs/Scene"
        }
      }
    },
    required: [
      "id",
      "title",
      "setting",
      "start",
      "startPeriod",
      "death",
      "protagonist",
      "facts",
      "measures",
      "clues",
      "beliefs",
      "deductions",
      "items",
      "combinations",
      "people",
      "threads",
      "deadlines",
      "scenes"
    ],
    additionalProperties: false,
    $defs: {
      Answer: {
        description: "Una risposta di una persona su un argomento (\xA731). Per un argomento vale la prima la cui condizione vale. Chi non si fida abbastanza dice meno, oppure che non lo sa.",
        type: "object",
        properties: {
          topic: {
            type: "string"
          },
          if: {
            $ref: "#/$defs/Condition"
          },
          trust: {
            description: "Quanta fiducia serve per questa risposta. Se manca, 2.",
            type: "number"
          },
          text: {
            description: 'Che cosa dice, con le parole della scena: \xABZeno abbassa la voce. "\u2026"\xBB.',
            $ref: "#/$defs/Words"
          },
          effects: {
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          },
          guarded: {
            description: "Che cosa dice a chi non si fida abbastanza. Se manca, dice che non lo sa.",
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text"
            ],
            additionalProperties: false
          }
        },
        required: [
          "topic",
          "text"
        ],
        additionalProperties: false
      },
      Belief: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          doubtedBy: {
            description: "Le notizie che la mettono in dubbio; vuoto se nessuna pu\xF2 farlo.",
            type: "array",
            items: {
              type: "string"
            }
          },
          letGo: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text"
            ],
            additionalProperties: false
          },
          keep: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "text",
          "doubtedBy",
          "letGo",
          "keep"
        ],
        additionalProperties: false
      },
      Check: {
        type: "object",
        properties: {
          skill: {
            type: "string"
          },
          threshold: {
            description: "La voce del catalogo delle difficolt\xE0.",
            type: "string"
          },
          lines: {
            description: "Righe di costo scritte dall'autore (il ritocco del \xA745.1).",
            type: "array",
            items: {
              type: "object",
              properties: {
                text: {
                  $ref: "#/$defs/Words"
                },
                value: {
                  $ref: "#/$defs/Value"
                }
              },
              required: [
                "text",
                "value"
              ],
              additionalProperties: false
            }
          },
          shifts: {
            description: "Spostamenti di soglia scritti dall'autore: al massimo uno scatto per parte.",
            type: "array",
            items: {
              type: "object",
              properties: {
                text: {
                  $ref: "#/$defs/Words"
                },
                steps: {
                  enum: [
                    -1,
                    1
                  ]
                }
              },
              required: [
                "text",
                "steps"
              ],
              additionalProperties: false
            }
          },
          person: {
            description: "La persona con cui si fa la prova: i suoi legami spostano la soglia (\xA729).",
            type: "string"
          },
          helper: {
            description: "Una persona che fa la cosa con te: +1 al tiro, e un favore (\xA730.3).",
            type: "string"
          },
          stake: {
            $ref: "#/$defs/Words"
          },
          oneShot: {
            type: "boolean"
          },
          gain: {
            description: "Che cosa ottieni, detto in breve per il quadro. Se manca, il titolo della scena di arrivo.",
            $ref: "#/$defs/Words"
          },
          success: {
            $ref: "#/$defs/Outcome"
          },
          failure: {
            description: "La notizia del Non riesci \xE8 obbligatoria (\xA728.4).",
            type: "object",
            properties: {
              goTo: {
                type: "string"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              },
              clue: {
                type: "string"
              }
            },
            required: [
              "goTo",
              "clue"
            ],
            additionalProperties: false
          },
          reversal: {
            description: "Obbligatorio se la prova pu\xF2 essere allo scoperto (controllo 11).",
            $ref: "#/$defs/Outcome"
          },
          bonus: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text",
              "effects"
            ],
            additionalProperties: false
          },
          half: {
            description: "La met\xE0 del Quasi: scritta, oppure presa da un ripiego della scena (\xA728.3).",
            anyOf: [
              {
                type: "object",
                properties: {
                  text: {
                    $ref: "#/$defs/Words"
                  },
                  goTo: {
                    type: "string"
                  },
                  effects: {
                    type: "array",
                    items: {
                      $ref: "#/$defs/Effect"
                    }
                  }
                },
                required: [
                  "text",
                  "goTo"
                ],
                additionalProperties: false
              },
              {
                type: "object",
                properties: {
                  fallback: {
                    type: "string"
                  }
                },
                required: [
                  "fallback"
                ],
                additionalProperties: false
              }
            ]
          },
          price: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              }
            },
            required: [
              "text",
              "effects"
            ],
            additionalProperties: false
          }
        },
        required: [
          "skill",
          "threshold",
          "stake",
          "success",
          "failure"
        ],
        additionalProperties: false
      },
      Choice: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            description: "In prima persona, al presente (\xA715.3).",
            $ref: "#/$defs/Words"
          },
          requires: {
            $ref: "#/$defs/Condition"
          },
          requiresText: {
            description: "Il requisito detto a parole, mostrato accanto a una scelta chiusa.",
            $ref: "#/$defs/Words"
          },
          hideIfClosed: {
            type: "boolean"
          },
          onceOnly: {
            type: "boolean"
          },
          always: {
            description: "Non si esaurisce mai (\xA715.6).",
            type: "boolean"
          },
          fallback: {
            description: "\xC8 il ripiego dell'ostacolo: non si tira e costa (\xA715.2).",
            type: "boolean"
          },
          noReturn: {
            description: "\xC8 uno snodo (\xA715.5): una scelta senza ritorno. Il gioco lo dice prima che la si prenda.",
            type: "boolean"
          },
          effects: {
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          },
          goTo: {
            type: "string"
          },
          check: {
            $ref: "#/$defs/Check"
          },
          route: {
            description: "Messo dal motore, non dall'autore: la scelta viene da una strada della mappa (\xA711.5). Porta al luogo indicato, e si dice \xABTorno\u2026\xBB se ci sei gi\xE0 stato, \xABVado\u2026\xBB se no.",
            type: "object",
            properties: {
              place: {
                type: "string"
              },
              goText: {
                type: "string"
              },
              backText: {
                type: "string"
              }
            },
            required: [
              "place",
              "goText",
              "backText"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "text"
        ],
        additionalProperties: false
      },
      Clue: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          truth: {
            enum: [
              "true",
              "partial",
              "false"
            ]
          },
          disprovedBy: {
            description: "Le notizie che, se le hai, la smentiscono (solo per le false).",
            type: "array",
            items: {
              type: "string"
            }
          },
          conflictsWith: {
            description: "Le notizie con cui non pu\xF2 essere vera insieme.",
            type: "array",
            items: {
              type: "string"
            }
          },
          topic: {
            description: "L'argomento di cui, sapendo questa notizia, puoi chiedere alle persone (\xA731).",
            type: "string"
          }
        },
        required: [
          "id",
          "text",
          "truth"
        ],
        additionalProperties: false
      },
      Combination: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          from: {
            type: "array",
            items: {
              type: "string"
            }
          },
          item: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          },
          hours: {
            type: "number"
          },
          consumes: {
            description: "Le parti che si consumano combinando.",
            type: "array",
            items: {
              type: "string"
            }
          }
        },
        required: [
          "id",
          "from",
          "item",
          "text",
          "hours"
        ],
        additionalProperties: false
      },
      Condition: {
        anyOf: [
          {
            type: "object",
            properties: {
              fact: {
                type: "string"
              }
            },
            required: [
              "fact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              notFact: {
                type: "string"
              }
            },
            required: [
              "notFact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              measure: {
                type: "string"
              },
              atLeast: {
                type: "number"
              },
              atMost: {
                type: "number"
              }
            },
            required: [
              "measure"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              item: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "item"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              itemProperty: {
                type: "string"
              }
            },
            required: [
              "itemProperty"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              clue: {
                type: "string"
              }
            },
            required: [
              "clue"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              notClue: {
                type: "string"
              }
            },
            required: [
              "notClue"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trait: {
                type: "string"
              }
            },
            required: [
              "trait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              belief: {
                type: "string"
              }
            },
            required: [
              "belief"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              mood: {
                type: "string"
              }
            },
            required: [
              "mood"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              person: {
                type: "string"
              },
              dimension: {
                $ref: "#/$defs/Dimension"
              },
              atLeast: {
                type: "number"
              },
              atMost: {
                type: "number"
              }
            },
            required: [
              "person",
              "dimension"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              know: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "know"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              wouldBetray: {
                type: "string"
              }
            },
            required: [
              "wouldBetray"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              companion: {
                type: "string"
              }
            },
            required: [
              "companion"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              here: {
                type: "string"
              }
            },
            required: [
              "here"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              companionTrait: {
                type: "string"
              }
            },
            required: [
              "companionTrait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trace: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "trace",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              period: {
                anyOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "array",
                    items: {
                      type: "string"
                    }
                  }
                ]
              }
            },
            required: [
              "period"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              place: {
                anyOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "array",
                    items: {
                      type: "string"
                    }
                  }
                ]
              }
            },
            required: [
              "place"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              strain: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "strain",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              wound: {
                $ref: "#/$defs/Severity"
              }
            },
            required: [
              "wound"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              thread: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "thread",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              deadline: {
                type: "string"
              },
              atLeast: {
                type: "number"
              }
            },
            required: [
              "deadline",
              "atLeast"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              state: {
                type: "string"
              },
              value: {
                anyOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "array",
                    items: {
                      type: "string"
                    }
                  }
                ]
              }
            },
            required: [
              "state",
              "value"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              lie: {
                type: "string"
              }
            },
            required: [
              "lie"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              lieFound: {
                type: "string"
              }
            },
            required: [
              "lieFound"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              property: {
                type: "string"
              }
            },
            required: [
              "property"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              all: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "all"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              any: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "any"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              not: {
                $ref: "#/$defs/Condition"
              }
            },
            required: [
              "not"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              traceHere: {
                type: "number"
              }
            },
            required: [
              "traceHere"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              strainOnDomain: {
                type: "number"
              }
            },
            required: [
              "strainOnDomain"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              sceneTag: {
                type: "string"
              }
            },
            required: [
              "sceneTag"
            ],
            additionalProperties: false
          }
        ]
      },
      Confrontation: {
        type: "object",
        properties: {
          opponent: {
            type: "string"
          },
          leave: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              effects: {
                type: "array",
                items: {
                  $ref: "#/$defs/Effect"
                }
              },
              goTo: {
                type: "string"
              }
            },
            required: [
              "text",
              "effects",
              "goTo"
            ],
            additionalProperties: false
          },
          talk: {
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              skill: {
                type: "string"
              },
              threshold: {
                type: "string"
              },
              requires: {
                $ref: "#/$defs/Condition"
              },
              requiresText: {
                $ref: "#/$defs/Words"
              },
              success: {
                $ref: "#/$defs/Outcome"
              }
            },
            required: [
              "text",
              "skill",
              "threshold",
              "success"
            ],
            additionalProperties: false
          },
          endings: {
            description: "Le fini che la finestra rende possibili, senza tiro.",
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "string"
                },
                text: {
                  $ref: "#/$defs/Words"
                },
                effects: {
                  type: "array",
                  items: {
                    $ref: "#/$defs/Effect"
                  }
                },
                goTo: {
                  type: "string"
                },
                noReturn: {
                  type: "boolean"
                }
              },
              required: [
                "id",
                "text",
                "goTo"
              ],
              additionalProperties: false
            }
          },
          ifCaught: {
            description: "Dove si va se il pericolo sociale scatta.",
            type: "string"
          }
        },
        required: [
          "opponent",
          "leave",
          "endings"
        ],
        additionalProperties: false
      },
      Deadline: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          boxes: {
            type: "number"
          },
          everyHours: {
            type: "number"
          },
          onExpiry: {
            description: "La scena in cui la storia devia quando la scadenza \xE8 piena.",
            type: "string"
          },
          effects: {
            description: "Che cosa cambia nel mondo quando \xE8 piena: il tempo che fa, per esempio.",
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          },
          unless: {
            $ref: "#/$defs/Condition"
          }
        },
        required: [
          "id",
          "name",
          "boxes",
          "everyHours"
        ],
        additionalProperties: false
      },
      Deduction: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          from: {
            type: "array",
            items: {
              type: "string"
            }
          },
          clue: {
            type: "string"
          },
          text: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "id",
          "from",
          "clue",
          "text"
        ],
        additionalProperties: false
      },
      Dimension: {
        enum: [
          "trust",
          "debt",
          "fear",
          "affection",
          "grudge"
        ]
      },
      DomainLine: {
        type: "object",
        properties: {
          domain: {
            type: "string"
          },
          value: {
            $ref: "#/$defs/Value"
          },
          text: {
            $ref: "#/$defs/Words"
          }
        },
        required: [
          "domain",
          "value",
          "text"
        ],
        additionalProperties: false
      },
      Effect: {
        anyOf: [
          {
            type: "object",
            properties: {
              fact: {
                type: "string"
              }
            },
            required: [
              "fact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              removeFact: {
                type: "string"
              }
            },
            required: [
              "removeFact"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              measure: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "measure",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              item: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "item",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              break: {
                type: "string"
              }
            },
            required: [
              "break"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              clue: {
                type: "string"
              }
            },
            required: [
              "clue"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              verify: {
                type: "string"
              }
            },
            required: [
              "verify"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              belief: {
                type: "string"
              }
            },
            required: [
              "belief"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              removeBelief: {
                type: "string"
              }
            },
            required: [
              "removeBelief"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trait: {
                type: "string"
              },
              origin: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "trait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              removeTrait: {
                type: "string"
              }
            },
            required: [
              "removeTrait"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              person: {
                type: "string"
              },
              change: {
                type: "object",
                properties: {
                  trust: {
                    type: "number"
                  },
                  debt: {
                    type: "number"
                  },
                  fear: {
                    type: "number"
                  },
                  affection: {
                    type: "number"
                  },
                  grudge: {
                    type: "number"
                  }
                },
                additionalProperties: false
              }
            },
            required: [
              "person",
              "change"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              know: {
                type: "string"
              },
              level: {
                enum: [
                  1,
                  2
                ]
              }
            },
            required: [
              "know",
              "level"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              companion: {
                type: "string"
              }
            },
            required: [
              "companion"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              dismiss: {
                type: "string"
              }
            },
            required: [
              "dismiss"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              mood: {
                type: "string"
              }
            },
            required: [
              "mood"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              endMood: {
                type: "string"
              }
            },
            required: [
              "endMood"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              trace: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "trace",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              strain: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "strain",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              remedy: {
                type: "string"
              }
            },
            required: [
              "remedy"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              wound: {
                type: "object",
                properties: {
                  name: {
                    $ref: "#/$defs/Words"
                  },
                  severity: {
                    $ref: "#/$defs/Severity"
                  },
                  domain: {
                    type: "string"
                  },
                  kind: {
                    type: "string"
                  },
                  scar: {
                    type: "string"
                  }
                },
                required: [
                  "name",
                  "severity",
                  "domain"
                ],
                additionalProperties: false
              }
            },
            required: [
              "wound"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              heal: {
                const: true
              }
            },
            required: [
              "heal"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              time: {
                type: "number"
              }
            },
            required: [
              "time"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              thread: {
                type: "string"
              },
              amount: {
                type: "number"
              }
            },
            required: [
              "thread",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              deadline: {
                type: "string"
              },
              amount: {
                type: "number"
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "deadline",
              "amount"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              preparation: {
                type: "string"
              }
            },
            required: [
              "preparation"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              mark: {
                type: "string"
              }
            },
            required: [
              "mark"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              state: {
                type: "string"
              },
              value: {
                type: "string"
              }
            },
            required: [
              "state",
              "value"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              find: {
                type: "string"
              }
            },
            required: [
              "find"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              recognize: {
                type: "string"
              }
            },
            required: [
              "recognize"
            ],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              lie: {
                type: "string"
              }
            },
            required: [
              "lie"
            ],
            additionalProperties: false
          }
        ]
      },
      Item: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          properties: {
            description: "Le propriet\xE0 della cosa: \xABluce\xBB, \xABcompromettente\xBB, \xABingombrante\xBB\u2026",
            type: "array",
            items: {
              type: "string"
            }
          },
          fragile: {
            type: "boolean"
          },
          supply: {
            type: "boolean"
          },
          tool: {
            description: "+1 al tiro per questi generi o capacit\xE0 (\xA77).",
            type: "object",
            properties: {
              kinds: {
                type: "array",
                items: {
                  type: "string"
                }
              },
              skills: {
                type: "array",
                items: {
                  type: "string"
                }
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "text"
            ],
            additionalProperties: false
          },
          slots: {
            description: "Quanti posti occupa (\xA77.3). Se manca: nessuno se \xE8 \xABpiccola\xBB, due se \xE8 \xABingombrante\xBB, altrimenti uno.",
            type: "number"
          },
          holds: {
            description: "I posti che aggiunge finch\xE9 la porti: una borsa, uno zaino.",
            type: "number"
          },
          heavy: {
            description: "Ci vuole forza per prenderla: una delle condizioni (\xA77.3, \xA76.1).",
            type: "object",
            properties: {
              text: {
                $ref: "#/$defs/Words"
              },
              any: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "text",
              "any"
            ],
            additionalProperties: false
          },
          recognize: {
            description: "Finch\xE9 non la riconosci si chiama cos\xEC, e non la puoi usare per ci\xF2 che \xE8 (\xA77.3).",
            type: "object",
            properties: {
              name: {
                $ref: "#/$defs/Words"
              },
              any: {
                type: "array",
                items: {
                  $ref: "#/$defs/Condition"
                }
              }
            },
            required: [
              "name",
              "any"
            ],
            additionalProperties: false
          }
        },
        required: [
          "id",
          "name"
        ],
        additionalProperties: false
      },
      Lie: {
        description: "Una bugia che puoi dire a una persona (\xA731): se ci riesci, ci crede, finch\xE9 non la scopre.",
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          person: {
            type: "string"
          },
          text: {
            description: "Che cosa crede, detto dopo \xABcrede\xBB: \xABche ti manda Grimani\xBB.",
            $ref: "#/$defs/Words"
          },
          discovery: {
            description: "Quando la scopre: una condizione come le altre.",
            $ref: "#/$defs/Condition"
          },
          effects: {
            description: "Che cosa cambia quando la scopre. Se manca, fiducia \u22121 e rancore +1 (\xA730.5).",
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          }
        },
        required: [
          "id",
          "person",
          "text",
          "discovery"
        ],
        additionalProperties: false
      },
      Outcome: {
        type: "object",
        properties: {
          goTo: {
            type: "string"
          },
          effects: {
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          }
        },
        required: [
          "goTo"
        ],
        additionalProperties: false
      },
      Person: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            $ref: "#/$defs/Words"
          },
          bond: {
            type: "object",
            properties: {
              trust: {
                type: "number"
              },
              debt: {
                type: "number"
              },
              fear: {
                type: "number"
              },
              affection: {
                type: "number"
              },
              grudge: {
                type: "number"
              }
            },
            additionalProperties: false
          },
          known: {
            description: "Quanto la conosci all'inizio: 1 ci hai gi\xE0 parlato, 2 la conosci bene.",
            enum: [
              1,
              2
            ]
          },
          reactions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "string"
                },
                if: {
                  $ref: "#/$defs/Condition"
                },
                change: {
                  type: "object",
                  properties: {
                    trust: {
                      type: "number"
                    },
                    debt: {
                      type: "number"
                    },
                    fear: {
                      type: "number"
                    },
                    affection: {
                      type: "number"
                    },
                    grudge: {
                      type: "number"
                    }
                  },
                  additionalProperties: false
                },
                text: {
                  $ref: "#/$defs/Words"
                }
              },
              required: [
                "id",
                "if",
                "change",
                "text"
              ],
              additionalProperties: false
            }
          },
          answers: {
            description: "Le risposte alle domande per argomento (\xA731). Si fanno domande soltanto a chi ne ha.",
            type: "array",
            items: {
              $ref: "#/$defs/Answer"
            }
          },
          dontKnow: {
            description: "Che cosa dice di un argomento su cui non ha niente da dire. Se manca, \xABNon ne so niente\xBB.",
            $ref: "#/$defs/Words"
          },
          canBetray: {
            description: "Se il suo movente le permette di tradire (\xA730.4).",
            type: "boolean"
          },
          feminine: {
            description: "Per accordare le parole con cui il gioco la descrive: \xABaffezionata\xBB, \xABterrorizzata\xBB.",
            type: "boolean"
          },
          companion: {
            description: "Se pu\xF2 viaggiare con il personaggio: le sue capacit\xE0 (da due a quattro), i suoi tratti (uno o due) e, se diversi da quelli del personaggio, i suoi posti.",
            type: "object",
            properties: {
              skills: {
                type: "object",
                additionalProperties: {
                  enum: [
                    0,
                    1,
                    2,
                    3
                  ]
                }
              },
              traits: {
                type: "array",
                items: {
                  type: "string"
                }
              },
              slots: {
                type: "number"
              }
            },
            required: [
              "skills",
              "traits"
            ],
            additionalProperties: false
          },
          routine: {
            description: "Dove sta (\xA711.6): la prima voce che vale dice dove la trovi adesso. Se nessuna vale, \xE8 altrove. Chi viaggia con te come compagno sta con te, qualunque cosa dica la routine.",
            type: "array",
            items: {
              $ref: "#/$defs/RoutineEntry"
            }
          }
        },
        required: [
          "id",
          "name",
          "bond"
        ],
        additionalProperties: false
      },
      PlacedItem: {
        description: "Una cosa che sta in una scena, da prendere (\xA77.3).",
        type: "object",
        properties: {
          item: {
            type: "string"
          },
          count: {
            type: "number"
          },
          hidden: {
            description: "Che cosa serve per vederla: una luce, al buio; una notizia. Senza, la scelta di prenderla non compare.",
            type: "object",
            properties: {
              if: {
                $ref: "#/$defs/Condition"
              },
              text: {
                $ref: "#/$defs/Words"
              }
            },
            required: [
              "if",
              "text"
            ],
            additionalProperties: false
          }
        },
        required: [
          "item"
        ],
        additionalProperties: false
      },
      RoutineEntry: {
        description: "Una voce della routine (\xA711.6): in un luogo, cio\xE8 nella sua scena d'ingresso, oppure in una scena precisa; in certi momenti del giorno, se li dice, e se vale la condizione, se la dice.",
        type: "object",
        properties: {
          place: {
            type: "string"
          },
          scene: {
            type: "string"
          },
          periods: {
            type: "array",
            items: {
              type: "string"
            }
          },
          if: {
            $ref: "#/$defs/Condition"
          }
        },
        additionalProperties: false
      },
      Scene: {
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          place: {
            type: "string"
          },
          title: {
            $ref: "#/$defs/Words"
          },
          text: {
            $ref: "#/$defs/Text"
          },
          tags: {
            type: "array",
            items: {
              type: "string"
            }
          },
          entrance: {
            description: "La scena in cui arrivi quando vieni in questo luogo per la mappa (\xA711.5). Una per luogo, al massimo.",
            type: "boolean"
          },
          exits: {
            description: "Anche da qui si va negli altri luoghi per le strade della mappa, come dalla scena d'ingresso (\xA711.5).",
            type: "boolean"
          },
          onEnter: {
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          },
          items: {
            description: "Le cose che ci sono qui. Ci\xF2 che lasci resta nella scena in cui l'hai lasciato.",
            type: "array",
            items: {
              $ref: "#/$defs/PlacedItem"
            }
          },
          choices: {
            type: "array",
            items: {
              $ref: "#/$defs/Choice"
            }
          },
          confrontation: {
            $ref: "#/$defs/Confrontation"
          },
          ending: {
            type: "object",
            properties: {
              kind: {
                enum: [
                  "victory",
                  "defeat",
                  "death"
                ]
              }
            },
            required: [
              "kind"
            ],
            additionalProperties: false
          },
          presentation: {
            description: "Indicazioni per un'interfaccia grafica; il motore non le legge.",
            type: "object",
            additionalProperties: {
              type: "string"
            }
          }
        },
        required: [
          "id",
          "place",
          "title",
          "text"
        ],
        additionalProperties: false
      },
      Severity: {
        enum: [
          "light",
          "serious",
          "mortal",
          "death"
        ]
      },
      StateValue: {
        description: "Un valore che uno stato del mondo pu\xF2 prendere (\xA711.4).",
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            description: "Come si dice sulla scheda: \xABin allarme\xBB, \xABnebbia\xBB.",
            $ref: "#/$defs/Words"
          },
          phrase: {
            description: "Come si dice nel quadro, davanti alle sue righe: \xABil porto \xE8 in allarme\xBB.",
            $ref: "#/$defs/Words"
          },
          add: {
            type: "array",
            items: {
              type: "string"
            }
          },
          remove: {
            type: "array",
            items: {
              type: "string"
            }
          },
          lines: {
            type: "array",
            items: {
              $ref: "#/$defs/DomainLine"
            }
          },
          lasts: {
            description: "Dopo tante ore lo stato torna a `then`, o al valore iniziale.",
            type: "number"
          },
          then: {
            type: "string"
          },
          onEnter: {
            description: "Che cosa succede quando lo stato prende questo valore: cos\xEC un cambiamento se ne porta dietro altri.",
            type: "array",
            items: {
              $ref: "#/$defs/Effect"
            }
          }
        },
        required: [
          "id",
          "name"
        ],
        additionalProperties: false
      },
      Text: {
        description: "Il testo di una scena: tutto d'un pezzo, oppure a pezzi, ciascuno con la sua condizione. Un pezzo pu\xF2 avere un `id`: la sua chiave (\xA748.5) non cambia pi\xF9, nemmeno se se ne aggiunge uno prima.",
        anyOf: [
          {
            $ref: "#/$defs/Words"
          },
          {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "string"
                },
                if: {
                  $ref: "#/$defs/Condition"
                },
                text: {
                  $ref: "#/$defs/Words"
                }
              },
              required: [
                "text"
              ],
              additionalProperties: false
            }
          }
        ]
      },
      Topic: {
        description: "Un argomento delle domande (\xA731): \xABChiedo a Bressan di Grimani\xBB. Lo hai quando sai almeno una delle notizie che lo nominano, e lo puoi chiedere a chiunque sia nella scena e abbia delle risposte.",
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          text: {
            description: "Come si dice dopo \xABChiedo a Bressan\xBB: \xABdi Grimani\xBB, \xABdella Santa Rita\xBB.",
            $ref: "#/$defs/Words"
          },
          person: {
            description: "Se l'argomento \xE8 una persona: a lei non lo si chiede.",
            type: "string"
          }
        },
        required: [
          "id",
          "text"
        ],
        additionalProperties: false
      },
      Value: {
        enum: [
          -1,
          0,
          1
        ]
      },
      Words: {
        description: "Il formato dei dati di ESPOSIZIONE 3.0: l'ambientazione (la scheda del \xA743 del documento di design) e la storia (scene, scelte, memoria). Nessuna delle due sa come verr\xE0 mostrata: testo, libro o grafica sono affare di chi le presenta. Parole che chi gioca legge o ascolta. Ogni testo ha una chiave ricavata dagli id (\xA748.5), a cui si legano la traduzione e la voce; ci\xF2 che non \xE8 di questo tipo \xE8 un id, e non si traduce.",
        type: "string"
      },
      WorldState: {
        description: "Lo stato di un luogo, di una cosa di un luogo, o del mondo intero (\xA711.4).",
        type: "object",
        properties: {
          id: {
            type: "string"
          },
          name: {
            description: "\xABIl porto\xBB, \xABil portone dell'archivio\xBB, \xABil tempo\xBB.",
            $ref: "#/$defs/Words"
          },
          where: {
            description: "Dove vale: in certi luoghi, oppure in tutti i luoghi all'aperto. Se manca, dappertutto.",
            type: "object",
            properties: {
              places: {
                type: "array",
                items: {
                  type: "string"
                }
              },
              outdoors: {
                type: "boolean"
              }
            },
            additionalProperties: false
          },
          initial: {
            type: "string"
          },
          values: {
            type: "array",
            items: {
              $ref: "#/$defs/StateValue"
            }
          }
        },
        required: [
          "id",
          "name",
          "initial",
          "values"
        ],
        additionalProperties: false
      }
    }
  };

  // strumento/motore/src/schema.ts
  function schemaDi(quale) {
    return quale === "ambientazione" ? ambientazione_schema_default : storia_schema_default;
  }

  // strumento/motore/src/testi.ts
  function nomeElemento(x, i, visti) {
    const o = x && typeof x === "object" ? x : {};
    const base = typeof o.id === "string" ? o.id : typeof o.topic === "string" ? o.topic : Array.isArray(o.between) ? o.between.join("-") : void 0;
    if (base === void 0) return String(i + 1);
    const n = (visti.get(base) ?? 0) + 1;
    visti.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  }
  function percorri(dati, parte, f) {
    const radice = schemaDi(parte === "setting" ? "ambientazione" : "storia");
    const definizione = (s) => {
      if (!s.$ref) return { s };
      const nome = s.$ref.split("/").pop();
      return { s: radice.$defs[nome], nome };
    };
    const passo = (v, s0, chiave) => {
      const { s, nome } = definizione(s0);
      if (nome === "Words") return typeof v === "string" ? f(chiave, v) : v;
      if (s.anyOf) {
        const tipo = Array.isArray(v) ? "array" : typeof v;
        const variante = s.anyOf.find((x) => {
          const d = definizione(x);
          if (d.s.type !== tipo) return false;
          return tipo !== "object" || Object.keys(v).every((k) => k in (d.s.properties ?? {})) && (d.s.required ?? []).every((k) => k in v);
        });
        return variante ? passo(v, variante, chiave) : v;
      }
      if (Array.isArray(v)) {
        const visti = /* @__PURE__ */ new Map();
        return v.map((x, i) => {
          const sx = s.prefixItems?.[i] ?? s.items;
          return sx ? passo(x, sx, `${chiave}.${nomeElemento(x, i, visti)}`) : x;
        });
      }
      if (v && typeof v === "object") {
        return Object.fromEntries(Object.entries(v).map(([k, x]) => {
          const sx = s.properties?.[k] ?? (typeof s.additionalProperties === "object" ? s.additionalProperties : void 0);
          return [k, sx && k !== "$schema" ? passo(x, sx, `${chiave}.${k}`) : x];
        }));
      }
      return v;
    };
    return passo(dati, radice, parte);
  }
  function traduci(dati, parte, t) {
    if (!t) return dati;
    if (t.part !== parte || t.of !== dati.id) throw new Error(`Questa traduzione \xE8 di \xAB${t.of}\xBB: qui serve quella di \xAB${dati.id}\xBB.`);
    return percorri(dati, parte, (chiave, testo) => {
      const x = t.texts[chiave];
      return x && x.text && x.source === testo ? x.text : testo;
    });
  }
  function chiaviDegliOggetti(amb, storia) {
    const m = /* @__PURE__ */ new WeakMap();
    const scorri = (x, chiave) => {
      if (!x || typeof x !== "object") return;
      if (Array.isArray(x)) {
        const visti = /* @__PURE__ */ new Map();
        x.forEach((y, i) => scorri(y, `${chiave}.${nomeElemento(y, i, visti)}`));
        return;
      }
      if ("route" in x) return;
      m.set(x, chiave);
      for (const [k, y] of Object.entries(x)) scorri(y, `${chiave}.${k}`);
    };
    scorri(amb, "setting");
    scorri(storia, "story");
    return m;
  }

  // strumento/motore/src/stato.ts
  function prepare(amb, grezza, opzioni = {}) {
    const { texts = [], phrases } = opzioni;
    const language = opzioni.language ?? texts[0]?.language ?? grezza.language ?? "it";
    const lingua = LINGUE[language];
    if (!lingua) throw new Error(`Il motore non ha le frasi in questa lingua: \xAB${language}\xBB. Ha ${Object.keys(LINGUE).map((x) => `\xAB${x}\xBB`).join(", ")}.`);
    for (const t of texts) if (t.of !== (t.part === "setting" ? amb.id : grezza.id)) throw new Error(`Questa traduzione \xE8 di \xAB${t.of}\xBB: qui si gioca \xAB${grezza.id}\xBB, nell'ambientazione \xAB${amb.id}\xBB.`);
    const frasi = phrases ? { ...lingua, ...phrases } : lingua;
    const setting = traduci(amb, "setting", texts.find((t) => t.part === "setting"));
    const storia = completa(setting, traduci(grezza, "story", texts.find((t) => t.part === "story")), frasi);
    return {
      amb: setting,
      storia,
      scene: new Map(storia.scenes.map((s) => [s.id, s])),
      ingressi: ingressi(storia),
      frasi,
      chiavi: chiaviDegliOggetti(setting, storia),
      originali: { amb, storia: grezza }
    };
  }
  function chiaveDi(g, x, campo = "text") {
    const k = x && g.chiavi.get(x);
    return k ? `${k}.${campo}` : void 0;
  }
  function doveSta(g, p, id) {
    if (p.compagni?.[id]) return p.scena;
    const def = g.storia.people.find((x) => x.id === id);
    const mom = momentoDi(g, p).id;
    for (const v of def?.routine ?? []) {
      if (v.periods && !v.periods.includes(mom)) continue;
      if (v.if && !holds(g, p, v.if)) continue;
      return v.scene ?? (v.place ? g.ingressi.get(v.place) : void 0);
    }
    return void 0;
  }
  function clona(p) {
    return structuredClone(p);
  }
  function scenaDi(g, id) {
    const s = g.scene.get(id);
    if (!s) throw new Error(`Scena inesistente: ${id}`);
    return s;
  }
  function luogoDi(g, p) {
    const id = scenaDi(g, p.scena).place;
    const l = g.amb.places.find((x) => x.id === id);
    if (!l) throw new Error(`Luogo inesistente: ${id}`);
    return l;
  }
  function momentoDi(g, p) {
    const m = g.amb.periods;
    const ciclo = m.reduce((s, x) => s + x.hours, 0);
    let i = m.findIndex((x) => x.id === g.storia.startPeriod);
    let resto = p.ora % ciclo;
    while (resto >= m[i].hours) {
      resto -= m[i].hours;
      i = (i + 1) % m.length;
    }
    return m[i];
  }
  function statoMondo(g, id) {
    const s = (g.storia.states ?? []).find((x) => x.id === id);
    if (!s) throw new Error(`Stato del mondo inesistente: ${id}`);
    return s;
  }
  function valoreDi(g, p, id) {
    const s = statoMondo(g, id);
    const v = p.mondo?.[id]?.valore ?? s.initial;
    return s.values.find((x) => x.id === v) ?? s.values[0];
  }
  function statiQui(g, p) {
    const luogo = luogoDi(g, p);
    return (g.storia.states ?? []).filter((s) => !s.where || (s.where.places?.includes(luogo.id) ?? false) || !!s.where.outdoors && !!luogo.outdoors).map((s) => ({ stato: s, valore: valoreDi(g, p, s.id) }));
  }
  function righeStati(g, p) {
    return statiQui(g, p).flatMap((x) => x.valore.lines ?? []);
  }
  function cambiaStato(g, p, id, valore, eventi) {
    const s = statoMondo(g, id);
    const v = s.values.find((x) => x.id === valore);
    if (!v) throw new Error(`Valore inesistente per ${id}: ${valore}`);
    const prima = valoreDi(g, p, id).id;
    if (valore === s.initial && !v.lasts) delete p.mondo[id];
    else p.mondo[id] = { valore, ...v.lasts ? { ore: v.lasts } : {} };
    if (prima === valore) return 0;
    eventi.push({ kind: "world", text: g.frasi.worldChanged(s.name, v.name, v.lasts ? nomeOre(g, v.lasts) : void 0), data: { state: id, value: valore, ...v.lasts ? { hours: v.lasts } : {} } });
    return applica(g, p, v.onEnter, eventi);
  }
  function proprietaAttive(g, p) {
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const ids = /* @__PURE__ */ new Map();
    const frasi = /* @__PURE__ */ new Map();
    const tolte = /* @__PURE__ */ new Set();
    for (const id of luogo.properties) ids.set(id, "luogo");
    for (const st of luogo.states ?? []) {
      if (!holds(g, p, st.if)) continue;
      for (const id of st.add ?? []) ids.set(id, "luogo");
      for (const id of st.remove ?? []) {
        ids.delete(id);
        tolte.add(id);
      }
    }
    for (const { valore } of statiQui(g, p)) {
      for (const id of valore.add ?? []) {
        if (ids.has(id)) continue;
        ids.set(id, "stato");
        if (valore.phrase) frasi.set(id, valore.phrase);
      }
      for (const id of valore.remove ?? []) {
        ids.delete(id);
        tolte.add(id);
      }
    }
    for (const id of mom.properties) {
      if (ids.has(id) || tolte.has(id)) continue;
      if ((luogo.suspends ?? []).some((s) => s.property === id && (!s.period || s.period === mom.id))) continue;
      ids.set(id, "momento");
    }
    const out = [];
    for (const [id, da] of ids) {
      const def = g.amb.properties.find((x) => x.id === id);
      if (!def) throw new Error(`Propriet\xE0 inesistente: ${id}`);
      const annullata = def.cancelledBy && holds(g, p, def.cancelledBy.if) ? def.cancelledBy.text : void 0;
      out.push({ def, da, ...frasi.has(id) ? { frase: frasi.get(id) } : {}, annullata });
    }
    return out;
  }
  function haProprieta(g, p, id) {
    return proprietaAttive(g, p).some((x) => x.def.id === id && !x.annullata);
  }
  function dim(p, persona, d) {
    return p.persone[persona]?.dim[d] ?? 0;
  }
  function tradirebbe(g, p, persona) {
    const def = g.storia.people.find((x) => x.id === persona);
    if (!def?.canBetray) return false;
    const r = dim(p, persona, "grudge");
    return r >= 3 || r >= 2 && dim(p, persona, "fear") >= 2;
  }
  function quante(p, id) {
    let n = p.cose[id] ?? 0;
    for (const c of Object.values(p.compagni ?? {})) n += c.cose?.[id] ?? 0;
    return n;
  }
  function haCosa(p, id, almeno = 1) {
    return quante(p, id) >= almeno && (p.statoCose[id] ?? 0) < 2;
  }
  function riconosciuta(g, p, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def?.recognize || p.riconosciute?.[id]) return true;
    return def.recognize.any.some((c) => holds(g, p, c));
  }
  function usa(g, p, id, almeno = 1) {
    return haCosa(p, id, almeno) && riconosciuta(g, p, id);
  }
  function nomeVisto(g, p, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def) return id;
    return def.recognize && !riconosciuta(g, p, id) ? def.recognize.name : def.name;
  }
  function nomeInFrase(g, p, id) {
    return g.frasi.itemInSentence(nomeVisto(g, p, id));
  }
  function postiDi(g, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def) return 1;
    if (def.slots !== void 0) return def.slots;
    if (def.holds || def.properties?.includes("piccola")) return 0;
    return def.properties?.includes("ingombrante") ? 2 : 1;
  }
  function feritaCheToglie(g, ferite) {
    const amb = g.amb.slots?.wound?.domain;
    return amb ? ferite.find((f) => f.ambito === amb && (f.gravita === "serious" || f.gravita === "mortal")) : void 0;
  }
  function capienza(g, p, chi) {
    const posti = g.amb.slots;
    if (!posti) return Infinity;
    const def = chi ? g.storia.people.find((x) => x.id === chi)?.companion : void 0;
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    const ferite = chi ? p.compagni[chi]?.ferite ?? [] : p.ferite;
    let n = def?.slots ?? posti.emptyHanded;
    for (const [id, q] of Object.entries(cose)) {
      const c = g.storia.items.find((o) => o.id === id);
      if (q > 0 && c?.holds && (p.statoCose[id] ?? 0) < 2) n += c.holds;
    }
    return feritaCheToglie(g, ferite) ? n - 1 : n;
  }
  function occupati(g, p, chi) {
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    return Object.entries(cose).reduce((n, [id, q]) => n + (q > 0 ? postiDi(g, id) : 0), 0);
  }
  function ciSta(g, p, id, chi) {
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    if ((cose[id] ?? 0) > 0) return true;
    return occupati(g, p, chi) + postiDi(g, id) <= capienza(g, p, chi);
  }
  function forzaPer(g, p, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def?.heavy) return { ok: true };
    const f = feritaCheToglie(g, p.ferite);
    if (f) return { ok: false, manca: g.frasi.woundTakesStrength(f.nome) };
    return def.heavy.any.some((c) => holds(g, p, c)) ? { ok: true } : { ok: false, manca: def.heavy.text };
  }
  function coseQui(g, p) {
    const qui = p.posate?.[p.scena] ?? {};
    const def = scenaDi(g, p.scena).items ?? [];
    return Object.entries(qui).filter(([id, n]) => {
      if (n <= 0) return false;
      const d = def.find((x) => x.item === id);
      return !d?.hidden || !!p.trovate[`${p.scena}:${id}`] || holds(g, p, d.hidden.if);
    }).map(([cosa, n]) => ({ cosa, quante: n }));
  }
  function posa(g, p, id, n, eventi, perche = "dropped", chi) {
    var _a, _b;
    if (n <= 0) return;
    (_a = p.posate)[_b = p.scena] ?? (_a[_b] = {});
    p.posate[p.scena][id] = (p.posate[p.scena][id] ?? 0) + n;
    p.trovate[`${p.scena}:${id}`] = true;
    const nome = nomeInFrase(g, p, id);
    const text = perche === "left" ? g.frasi.itemLeftBy(nomePersona(g, chi), nome) : perche === "noRoom" ? g.frasi.itemNoRoom(nome) : g.frasi.itemDropped(nome);
    eventi.push({ kind: "item", text, data: datiCosa(g, p, id, perche, n, chi ? { companion: chi } : {}) });
  }
  function datiCosa(g, p, id, change, amount, altro = {}) {
    return { item: id, name: nomeVisto(g, p, id), change, amount, count: p.cose[id] ?? 0, ...altro };
  }
  function lasciaCoseDi(g, p, id, eventi) {
    for (const [c, n] of Object.entries(p.compagni[id]?.cose ?? {})) posa(g, p, c, n, eventi, "left", id);
  }
  var GRAVITA_VECCHIE = { lieve: "light", grave: "serious", mortale: "mortal", morte: "death" };
  var DIMENSIONI_VECCHIE = { fiducia: "trust", debito: "debt", paura: "fear", affetto: "affection", rancore: "grudge" };
  function normalizza(p) {
    p.compagni ?? (p.compagni = {});
    p.posate ?? (p.posate = {});
    p.trovate ?? (p.trovate = {});
    p.riconosciute ?? (p.riconosciute = {});
    p.mondo ?? (p.mondo = {});
    p.logoraOre ?? (p.logoraOre = {});
    p.visitati ?? (p.visitati = {});
    p.chiesti ?? (p.chiesti = {});
    p.bugie ?? (p.bugie = {});
    for (const f of [...p.ferite ?? [], ...Object.values(p.compagni).flatMap((c) => c.ferite)]) f.gravita = GRAVITA_VECCHIE[f.gravita] ?? f.gravita;
    for (const st of Object.values(p.persone ?? {})) {
      for (const [k, v] of Object.entries(st.dim)) {
        const nuova = DIMENSIONI_VECCHIE[k];
        if (nuova) {
          delete st.dim[k];
          st.dim[nuova] = v;
        }
      }
    }
    return p;
  }
  function holds(g, p, c, ctx) {
    if ("all" in c) return c.all.every((x) => holds(g, p, x, ctx));
    if ("any" in c) return c.any.some((x) => holds(g, p, x, ctx));
    if ("not" in c) return !holds(g, p, c.not, ctx);
    if ("fact" in c) return !!p.fatti[c.fact];
    if ("notFact" in c) return !p.fatti[c.notFact];
    if ("measure" in c) {
      const v = p.misure[c.measure] ?? 0;
      return v >= (c.atLeast ?? -Infinity) && v <= (c.atMost ?? Infinity);
    }
    if ("item" in c) return usa(g, p, c.item, c.atLeast ?? 1);
    if ("itemProperty" in c) return g.storia.items.some((o) => o.properties?.includes(c.itemProperty) && haCosa(p, o.id));
    if ("here" in c) return doveSta(g, p, c.here) === p.scena;
    if ("clue" in c) return !!p.notizie[c.clue] && p.notizie[c.clue] !== "smentita";
    if ("notClue" in c) return !p.notizie[c.notClue];
    if ("trait" in c) return c.trait in p.tratti;
    if ("belief" in c) return !!p.convinzioni[c.belief];
    if ("mood" in c) return p.statiAnimo.some((s) => s.id === c.mood);
    if ("person" in c) {
      const v = dim(p, c.person, c.dimension);
      return v >= (c.atLeast ?? -Infinity) && v <= (c.atMost ?? Infinity);
    }
    if ("know" in c) return (p.persone[c.know]?.livello ?? 0) >= (c.atLeast ?? 1);
    if ("wouldBetray" in c) return tradirebbe(g, p, c.wouldBetray);
    if ("companion" in c) return !!p.compagni?.[c.companion];
    if ("companionTrait" in c) return Object.keys(p.compagni ?? {}).some((id) => g.storia.people.find((x) => x.id === id)?.companion?.traits.includes(c.companionTrait));
    if ("trace" in c) return (p.traccia[c.trace] ?? 0) >= c.atLeast;
    if ("period" in c) {
      const m = momentoDi(g, p).id;
      return Array.isArray(c.period) ? c.period.includes(m) : c.period === m;
    }
    if ("place" in c) {
      const l = scenaDi(g, p.scena).place;
      return Array.isArray(c.place) ? c.place.includes(l) : c.place === l;
    }
    if ("strain" in c) return (p.logorio[c.strain]?.stadio ?? 1) >= c.atLeast;
    if ("wound" in c) {
      const ordine = ["light", "serious", "mortal", "death"];
      return p.ferite.some((f) => ordine.indexOf(f.gravita) >= ordine.indexOf(c.wound));
    }
    if ("thread" in c) return (p.fili[c.thread] ?? 0) >= c.atLeast;
    if ("deadline" in c) return (p.scadenze[c.deadline] ?? 0) >= c.atLeast;
    if ("state" in c) {
      const v = valoreDi(g, p, c.state).id;
      return Array.isArray(c.value) ? c.value.includes(v) : c.value === v;
    }
    if ("property" in c) return haProprieta(g, p, c.property);
    if ("lie" in c) return p.bugie?.[c.lie] === "creduta";
    if ("lieFound" in c) return p.bugie?.[c.lieFound] === "scoperta";
    if ("traceHere" in c) return (p.traccia[luogoDi(g, p).zone] ?? 0) >= c.traceHere;
    if ("strainOnDomain" in c) {
      if (!ctx) return false;
      return g.amb.strains.some((l) => l.domains.includes(ctx.ambito) && (p.logorio[l.id]?.stadio ?? 1) >= c.strainOnDomain);
    }
    if ("sceneTag" in c) return !!ctx && ctx.tag.includes(c.sceneTag);
    throw new Error(`Condizione che il motore non conosce: ${JSON.stringify(c)}.`);
  }
  function convinzioneCheChiude(g, p, c) {
    if (!c) return void 0;
    if ("all" in c) {
      for (const x of c.all) if (!holds(g, p, x)) return convinzioneCheChiude(g, p, x);
      return void 0;
    }
    if ("not" in c && "belief" in c.not && p.convinzioni[c.not.belief]) {
      return g.storia.beliefs.find((x) => x.id === c.not.belief)?.text;
    }
    return void 0;
  }
  function chiaviDelTesto(g, p, scena) {
    if (typeof scena.text === "string") return [chiaveDi(g, scena)];
    return scena.text.filter((b) => !b.if || holds(g, p, b.if)).map((b) => chiaveDi(g, b));
  }
  function testoDi(g, p, t) {
    if (typeof t === "string") return t;
    return t.filter((b) => !b.if || holds(g, p, b.if)).map((b) => b.text).join("\n\n");
  }
  function newGame(g, seme) {
    const pers = g.storia.protagonist;
    return {
      seme,
      rng: seme,
      scena: g.storia.start,
      ora: 0,
      visitati: { [scenaDi(g, g.storia.start).place]: true },
      fatti: {},
      misure: {},
      cose: { ...pers.items },
      posate: Object.fromEntries(g.storia.scenes.filter((s) => s.items?.length).map((s) => [s.id, Object.fromEntries(s.items.map((c) => [c.item, c.count ?? 1]))])),
      trovate: {},
      riconosciute: {},
      mondo: {},
      logoraOre: {},
      statoCose: {},
      notizie: {},
      convinzioni: Object.fromEntries(pers.beliefs.map((id) => [id, "salda"])),
      tratti: Object.fromEntries(pers.traits.map((id) => [id, ""])),
      persone: Object.fromEntries(g.storia.people.map((x) => [x.id, { dim: { ...x.bond }, livello: x.known ?? 0 }])),
      compagni: {},
      reazioniFatte: {},
      chiesti: {},
      bugie: {},
      statiAnimo: [],
      traccia: {},
      quiete: {},
      logorio: Object.fromEntries(g.amb.strains.map((l) => [l.id, { stadio: 1, ore: 0 }])),
      ferite: [],
      protezioni: Object.fromEntries(pers.protections.map((id) => [id, 0])),
      livelli: Object.fromEntries(g.amb.skills.map((c) => [c.id, pers.levels[c.id] ?? 0])),
      tacche: {},
      taccheScena: {},
      fili: {},
      scadenze: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, 0])),
      spinte: {},
      preparazioni: [],
      usate: {},
      tentativi: {},
      primaVolta: {}
    };
  }
  var DECLASSA = { death: "mortal", mortal: "serious", serious: "light", light: null };
  function nomeFatto(g, id) {
    return g.storia.facts.find((f) => f.id === id)?.keyword ?? id;
  }
  function nomeAmbito(g, id) {
    return g.amb.domains.find((x) => x.id === id)?.name ?? id;
  }
  function nomeCosa(g, id) {
    return g.storia.items.find((o) => o.id === id)?.name ?? id;
  }
  function nomePersona(g, id) {
    return g.storia.people.find((x) => x.id === id)?.name ?? id;
  }
  function nomePersonaInFrase(g, id) {
    const x = g.storia.people.find((y) => y.id === id);
    return x ? g.frasi.personInSentence(x.name) : id;
  }
  function nomeTratto(g, id) {
    return g.amb.traits.find((x) => x.id === id)?.name ?? id;
  }
  function testoNotizia(g, id) {
    return g.storia.clues.find((x) => x.id === id)?.text ?? id;
  }
  function smentisci(g, p, eventi) {
    for (const n of g.storia.clues) {
      if (!p.notizie[n.id] || p.notizie[n.id] === "smentita") continue;
      if ((n.disprovedBy ?? []).some((id) => p.notizie[id] && p.notizie[id] !== "smentita")) {
        p.notizie[n.id] = "smentita";
        eventi.push({ kind: "clue", text: g.frasi.clueDisproved(n.text), textKey: chiaveDi(g, n), data: { clue: n.id, status: "disproved" } });
      }
    }
  }
  function aggiungiNotizia(g, p, id, verificata, eventi) {
    const prima = p.notizie[id];
    if (prima === "smentita" || prima === "verificata") return;
    if (prima === "sentita" && !verificata) return;
    p.notizie[id] = verificata ? "verificata" : "sentita";
    eventi.push({ kind: "clue", text: g.frasi[verificata ? prima ? "clueVerified" : "clueSeen" : "clueHeard"](testoNotizia(g, id)), textKey: chiaveDi(g, g.storia.clues.find((x) => x.id === id)), data: { clue: id, status: verificata ? "verified" : "heard" } });
    smentisci(g, p, eventi);
    for (const c of g.storia.beliefs) {
      if (p.convinzioni[c.id] === "salda" && c.doubtedBy.includes(id)) eventi.push({ kind: "belief", text: g.frasi.beliefShaken(c.text), textKey: chiaveDi(g, c), data: { belief: c.id, change: "shaken" } });
    }
  }
  function cambiaPersona(g, p, persona, cambia, eventi, perche, da, textKey) {
    const st = p.persone[persona];
    if (!st) return;
    const mosse = [];
    const legame = {};
    for (const [d, v] of Object.entries(cambia)) {
      if (!v) continue;
      const min = d === "debt" ? -3 : 0;
      const prima = st.dim[d] ?? 0;
      st.dim[d] = Math.max(min, Math.min(3, prima + v));
      if (st.dim[d] !== prima) legame[d] = st.dim[d] - prima;
      if (st.dim[d] !== prima) mosse.push([d, v]);
    }
    if (mosse.length) eventi.push({ kind: "person", text: g.frasi.bondChanged(nomePersona(g, persona), mosse, perche), data: { person: persona, change: "bond", bond: legame, ...da }, textKey });
  }
  function applica(g, p, effetti, eventi) {
    let tempo = 0;
    for (const e of effetti ?? []) {
      if ("fact" in e) {
        if (!p.fatti[e.fact]) eventi.push({ kind: "memory", text: g.frasi.factLearned(nomeFatto(g, e.fact)), data: { fact: e.fact, value: true } });
        p.fatti[e.fact] = true;
      } else if ("removeFact" in e) {
        if (p.fatti[e.removeFact]) eventi.push({ kind: "memory", text: "", data: { fact: e.removeFact, value: false } });
        delete p.fatti[e.removeFact];
      } else if ("measure" in e) {
        const m = g.storia.measures.find((x) => x.id === e.measure);
        p.misure[e.measure] = Math.max(0, Math.min(m?.max ?? 99, (p.misure[e.measure] ?? 0) + e.amount));
        eventi.push({ kind: "memory", text: g.frasi.valued(m?.name ?? e.measure, p.misure[e.measure]), data: { measure: e.measure, value: p.misure[e.measure] } });
      } else if ("item" in e) {
        if (e.amount > 0) {
          if (quante(p, e.item) === 0) delete p.statoCose[e.item];
          if (!ciSta(g, p, e.item)) {
            posa(g, p, e.item, e.amount, eventi, "noRoom");
            continue;
          }
          p.cose[e.item] = (p.cose[e.item] ?? 0) + e.amount;
        } else {
          let resto = -e.amount;
          for (const cose of [p.cose, ...Object.values(p.compagni).map((c) => c.cose ?? {})]) {
            const tolte = Math.min(cose[e.item] ?? 0, resto);
            if (tolte > 0) cose[e.item] -= tolte;
            resto -= tolte;
          }
        }
        eventi.push({ kind: "item", text: g.frasi.itemCount(nomeVisto(g, p, e.item), e.amount, quante(p, e.item)), data: datiCosa(g, p, e.item, e.amount > 0 ? "gained" : "lost", Math.abs(e.amount)) });
      } else if ("break" in e) rompi(g, p, e.break, eventi);
      else if ("clue" in e) aggiungiNotizia(g, p, e.clue, false, eventi);
      else if ("verify" in e) aggiungiNotizia(g, p, e.verify, true, eventi);
      else if ("belief" in e) {
        if (!p.convinzioni[e.belief]) {
          p.convinzioni[e.belief] = "salda";
          const c = g.storia.beliefs.find((x) => x.id === e.belief);
          eventi.push({ kind: "belief", text: g.frasi.beliefGained(c?.text ?? e.belief), textKey: chiaveDi(g, c), data: { belief: e.belief, change: "gained" } });
        }
      } else if ("removeBelief" in e) {
        if (p.convinzioni[e.removeBelief]) eventi.push({ kind: "belief", text: "", data: { belief: e.removeBelief, change: "letGo" } });
        delete p.convinzioni[e.removeBelief];
      } else if ("trait" in e) {
        if (!(e.trait in p.tratti)) {
          p.tratti[e.trait] = e.origin ?? "";
          eventi.push({ kind: "trait", text: g.frasi.traitGained(nomeTratto(g, e.trait), e.origin), data: { trait: e.trait, change: "gained" } });
        }
      } else if ("removeTrait" in e) {
        if (e.removeTrait in p.tratti) {
          delete p.tratti[e.removeTrait];
          eventi.push({ kind: "trait", text: g.frasi.traitLost(nomeTratto(g, e.removeTrait)), data: { trait: e.removeTrait, change: "lost" } });
        }
      } else if ("person" in e) cambiaPersona(g, p, e.person, e.change, eventi);
      else if ("know" in e) {
        const st = p.persone[e.know];
        if (st && st.livello < e.level) {
          st.livello = e.level;
          eventi.push({ kind: "person", text: "", data: { person: e.know, change: "known", level: e.level } });
        }
      } else if ("companion" in e) {
        if (!p.compagni[e.companion] && g.storia.people.find((x) => x.id === e.companion)?.companion) {
          p.compagni[e.companion] = { ferite: [] };
          const st = p.persone[e.companion];
          if (st && st.livello < 1) {
            st.livello = 1;
            eventi.push({ kind: "person", text: "", data: { person: e.companion, change: "known", level: 1 } });
          }
          eventi.push({ kind: "person", text: g.frasi.joins(nomePersona(g, e.companion)), data: { person: e.companion, change: "joined" } });
        }
      } else if ("dismiss" in e) {
        if (p.compagni[e.dismiss]) {
          lasciaCoseDi(g, p, e.dismiss, eventi);
          delete p.compagni[e.dismiss];
          eventi.push({ kind: "person", text: g.frasi.leaves(nomePersona(g, e.dismiss)), data: { person: e.dismiss, change: "left" } });
        }
      } else if ("mood" in e) aggiungiStatoAnimo(g, p, e.mood, eventi);
      else if ("endMood" in e) passaStatoAnimo(g, p, e.endMood, eventi);
      else if ("trace" in e) aggiungiTraccia(g, p, e.trace === "qui" ? luogoDi(g, p).zone : e.trace, e.amount, eventi);
      else if ("strain" in e) sposta(g, p, e.strain, e.amount, eventi);
      else if ("remedy" in e) {
        const prima = p.logorio[e.remedy]?.stadio ?? 1;
        p.logorio[e.remedy] = { stadio: 1, ore: 0 };
        const l = g.amb.strains.find((x) => x.id === e.remedy);
        eventi.push({ kind: "strain", text: g.frasi.valued(l?.name ?? e.remedy, l?.stages[0] ?? g.frasi.strainFixed), data: { strain: e.remedy, stage: 1, change: 1 - prima } });
      } else if ("wound" in e) ferisci(g, p, e.wound.name, e.wound.severity, e.wound.domain, e.wound.kind, eventi, e.wound.scar);
      else if ("heal" in e) cura(g, p, eventi);
      else if ("time" in e) tempo += e.time;
      else if ("deadline" in e) {
        const def = g.storia.deadlines.find((x) => x.id === e.deadline);
        if (!def) throw new Error(`Scadenza inesistente: ${e.deadline}`);
        p.spinte = { ...p.spinte ?? {}, [e.deadline]: (p.spinte?.[e.deadline] ?? 0) + e.amount };
        if (e.text) eventi.push({ kind: "deadline", text: e.text, textKey: chiaveDi(g, e), data: { deadline: def.id, filled: p.scadenze[def.id] ?? 0, boxes: def.boxes, change: 0 } });
        aggiornaScadenze(g, p, eventi);
      } else if ("thread" in e) {
        p.fili[e.thread] = (p.fili[e.thread] ?? 0) + e.amount;
        const f = g.storia.threads.find((x) => x.id === e.thread);
        eventi.push({ kind: "memory", text: g.frasi.counted(f?.name ?? e.thread, p.fili[e.thread], f?.milestones ?? "?"), data: { thread: e.thread, value: p.fili[e.thread], ...f?.milestones ? { milestones: f.milestones } : {} } });
      } else if ("preparation" in e) {
        const def = g.amb.preparations.find((x) => x.id === e.preparation);
        if (def && !p.preparazioni.some((x) => x.id === def.id)) {
          p.preparazioni.push({ id: def.id, luogo: def.duration === "place" ? luogoDi(g, p).id : void 0 });
          eventi.push({ kind: "memory", text: g.frasi.prepared(def.text), textKey: chiaveDi(g, def), data: { preparation: def.id } });
        }
      } else if ("mark" in e) tacca(g, p, e.mark, eventi, true);
      else if ("state" in e) tempo += cambiaStato(g, p, e.state, e.value, eventi);
      else if ("find" in e) {
        if (!p.trovate[`${p.scena}:${e.find}`]) eventi.push({ kind: "item", text: g.frasi.itemFound(nomeInFrase(g, p, e.find)), data: datiCosa(g, p, e.find, "found", p.posate[p.scena]?.[e.find] ?? 0) });
        p.trovate[`${p.scena}:${e.find}`] = true;
      } else if ("recognize" in e) {
        if (!riconosciuta(g, p, e.recognize)) {
          p.riconosciute[e.recognize] = true;
          eventi.push({ kind: "item", text: g.frasi.itemRecognized(nomeInFrase(g, p, e.recognize)), data: datiCosa(g, p, e.recognize, "recognized", p.cose[e.recognize] ?? 0) });
        }
        p.riconosciute[e.recognize] = true;
      } else if ("lie" in e) {
        const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
        if (b && !p.bugie[b.id]) {
          p.bugie[b.id] = "creduta";
          eventi.push({ kind: "person", text: g.frasi.nowBelieves(nomePersonaInFrase(g, b.person), b.text), textKey: chiaveDi(g, b), data: { person: b.person, change: "lieBelieved", lie: b.id } });
        }
      }
    }
    return tempo;
  }
  function rompi(g, p, id, eventi) {
    if (!haCosa(p, id)) return;
    const s = Math.min(2, (p.statoCose[id] ?? 0) + 1);
    p.statoCose[id] = s;
    eventi.push({ kind: "item", text: g.frasi.itemDamaged(nomeCosa(g, id), g.frasi.itemStates[s]), data: datiCosa(g, p, id, "damaged", p.cose[id] ?? 0, { state: s }) });
  }
  function aggiungiStatoAnimo(g, p, id, eventi) {
    const def = g.amb.moods.find((x) => x.id === id);
    if (!def) return;
    p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
    p.statiAnimo.push({ id, ore: 0 });
    if (p.statiAnimo.length > 2) eventi.push({ kind: "mood", text: "", data: { mood: p.statiAnimo.shift().id, change: "ended" } });
    eventi.push({ kind: "mood", text: g.frasi.moodGained(def.name), data: { mood: id, change: "gained" } });
  }
  function passaStatoAnimo(g, p, id, eventi) {
    if (!p.statiAnimo.some((s) => s.id === id)) return;
    p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
    const def = g.amb.moods.find((x) => x.id === id);
    eventi.push({ kind: "mood", text: g.frasi.moodEnded(def?.name ?? id), data: { mood: id, change: "ended" } });
  }
  function aggiungiTraccia(g, p, zona, piu, eventi) {
    const prima = p.traccia[zona] ?? 0;
    p.traccia[zona] = Math.max(0, Math.min(3, prima + piu));
    if (piu > 0) p.quiete[zona] = 0;
    if (p.traccia[zona] !== prima) {
      const nome = g.amb.places.find((l) => l.zone === zona)?.name ?? zona;
      eventi.push({ kind: "trace", text: g.frasi.traceNow(nome, p.traccia[zona]), data: { zone: zona, trace: p.traccia[zona], change: p.traccia[zona] - prima } });
    }
  }
  function sposta(g, p, id, piu, eventi) {
    const l = g.amb.strains.find((x) => x.id === id);
    if (!l) return;
    const s = p.logorio[id];
    const nuovo = Math.max(1, Math.min(3, s.stadio + piu));
    if (nuovo !== s.stadio) {
      const mossa = nuovo - s.stadio;
      s.stadio = nuovo;
      eventi.push({ kind: "strain", text: g.frasi.valued(l.name, l.stages[nuovo - 1]), data: { strain: id, stage: nuovo, change: mossa } });
    }
  }
  function ferisci(g, p, nome, gravita, ambito, tipo, eventi, segno) {
    let gr = gravita;
    if (tipo) {
      for (const [id, stato] of Object.entries(p.protezioni)) {
        const prot = g.amb.protections.find((x) => x.id === id);
        if (prot && stato < 2 && prot.against.includes(tipo) && gr) {
          p.protezioni[id] = stato + 1;
          gr = DECLASSA[gr];
          eventi.push({ kind: "protection", text: g.frasi.protected(prot.name, g.frasi.itemStates[p.protezioni[id]]), data: { protection: id, state: p.protezioni[id] } });
          break;
        }
      }
    }
    if (!gr) {
      eventi.push({ kind: "wound", text: g.frasi.noWound, data: { change: "unhurt" } });
      return;
    }
    if (gr === "death") {
      muori(g, p, eventi, g.frasi.killed(nome), nome, false);
      return;
    }
    p.ferite.push({ nome, gravita: gr, ambito, ore: 0, segno });
    eventi.push({ kind: "wound", text: g.frasi.wounded(g.frasi.severities[gr], nome, nomeAmbito(g, ambito)), data: { change: "wounded", name: nome, severity: gr, domain: ambito } });
    for (const l of g.amb.strains) if (l.risesWith.includes("wound")) sposta(g, p, l.id, 1, eventi);
  }
  function cura(g, p, eventi) {
    const elenchi = [p.ferite, ...Object.values(p.compagni).map((c) => c.ferite)];
    const ferite = elenchi.find((x) => x.length) ?? p.ferite;
    const ordine = ["mortal", "serious", "light"];
    for (const gr of ordine) {
      const f = ferite.find((x) => x.gravita === gr);
      if (!f) continue;
      if (gr === "light") ferite.splice(ferite.indexOf(f), 1);
      else {
        f.gravita = gr === "mortal" ? "serious" : "light";
        f.ore = 0;
      }
      const chi = Object.keys(p.compagni).find((x) => p.compagni[x].ferite === ferite);
      eventi.push({
        kind: "wound",
        text: g.frasi.treated(f.nome, gr === "light" ? void 0 : g.frasi.severities[f.gravita]),
        data: { change: gr === "light" ? "healed" : "treated", name: f.nome, severity: f.gravita, domain: f.ambito, ...chi ? { companion: chi } : {} }
      });
      if (gr === "serious" && f.segno && ferite === p.ferite) applica(g, p, [{ trait: f.segno, origin: g.frasi.fromWound(f.nome) }], eventi);
      return;
    }
  }
  function muori(g, p, eventi, testo, causa, senzaCure) {
    eventi.push({ kind: "death", text: testo, data: { cause: causa, untreated: senzaCure } });
    p.deviazione = g.storia.death;
  }
  function tacca(g, p, capacita, eventi, forzata = false) {
    if (g.amb.growth.kind === "fixed") return;
    if (!forzata && p.taccheScena[capacita]) return;
    p.taccheScena[capacita] = true;
    const livello = p.livelli[capacita] ?? 0;
    if (livello >= 3) return;
    p.tacche[capacita] = (p.tacche[capacita] ?? 0) + 1;
    const servono = g.amb.growth.marks[livello];
    const c = g.amb.skills.find((x) => x.id === capacita);
    if (p.tacche[capacita] >= servono) {
      if (livello === 2 && !p.fatti[`maestro:${capacita}`]) return;
      p.livelli[capacita] = livello + 1;
      p.tacche[capacita] = 0;
      eventi.push({ kind: "growth", text: g.frasi.levelUp(c?.name ?? capacita, g.frasi.level(livello + 1)), data: { change: "level", skill: capacita, level: livello + 1 } });
    }
  }
  function reagisci(g, p, eventi) {
    for (const b of g.storia.lies ?? []) {
      if (p.bugie[b.id] !== "creduta" || !holds(g, p, b.discovery)) continue;
      p.bugie[b.id] = "scoperta";
      const femminile2 = g.storia.people.find((x) => x.id === b.person)?.feminine;
      eventi.push({ kind: "person", text: g.frasi.findsOut(nomePersonaInFrase(g, b.person), !!femminile2), data: { person: b.person, change: "lieFound", lie: b.id } });
      applica(g, p, b.effects ?? [{ person: b.person, change: { trust: -1, grudge: 1 } }], eventi);
    }
    for (const pers of g.storia.people) {
      for (const r of pers.reactions ?? []) {
        const chiave = `${pers.id}:${r.id}`;
        if (p.reazioniFatte[chiave] || !holds(g, p, r.if)) continue;
        p.reazioniFatte[chiave] = true;
        cambiaPersona(g, p, pers.id, r.change, eventi, r.text, { reaction: r.id }, chiaveDi(g, r));
      }
    }
    for (const id of Object.keys(p.compagni)) {
      if (dim(p, id, "grudge") >= 3) {
        lasciaCoseDi(g, p, id, eventi);
        delete p.compagni[id];
        eventi.push({ kind: "person", text: g.frasi.hadEnough(nomePersona(g, id)), data: { person: id, change: "left" } });
      }
    }
  }
  function ferisciCompagno(g, p, id, nome, gravita, ambito, eventi) {
    const c = p.compagni[id];
    if (!c) return;
    const chi = nomePersona(g, id);
    if (gravita === "death") {
      lasciaCoseDi(g, p, id, eventi);
      delete p.compagni[id];
      eventi.push({ kind: "death", text: g.frasi.companionKilled(chi, nome), data: { companion: id, cause: nome, untreated: false } });
      return;
    }
    c.ferite.push({ nome, gravita, ambito, ore: 0 });
    eventi.push({ kind: "wound", text: g.frasi.companionWounded(chi, !!g.storia.people.find((x) => x.id === id)?.feminine, g.frasi.severities[gravita], nome, nomeAmbito(g, ambito)), data: { change: "wounded", name: nome, severity: gravita, domain: ambito, companion: id } });
  }
  function nomeOre(g, n) {
    return inOre(g.amb, n, g.frasi);
  }
  function aggiornaScadenze(g, p, eventi) {
    for (const s of g.storia.deadlines) {
      const prima = p.scadenze[s.id];
      p.scadenze[s.id] = Math.min(s.boxes, Math.floor(p.ora / s.everyHours) + (p.spinte?.[s.id] ?? 0));
      if (p.scadenze[s.id] !== prima) eventi.push({ kind: "deadline", text: g.frasi.counted(s.name, p.scadenze[s.id], s.boxes), data: { deadline: s.id, filled: p.scadenze[s.id], boxes: s.boxes, change: p.scadenze[s.id] - (prima ?? 0) } });
      if (p.scadenze[s.id] >= s.boxes && prima < s.boxes && !(s.unless && holds(g, p, s.unless))) {
        applica(g, p, s.effects, eventi);
        if (s.onExpiry && !p.deviazione) p.deviazione = s.onExpiry;
      }
    }
  }
  function avanza(g, p, ore, eventi) {
    let resto = ore;
    let guardia = 0;
    let passate = 0;
    while (resto > 0 && !p.deviazione && guardia++ < 200) {
      resto--;
      passate++;
      p.ora++;
      for (const [id, st] of Object.entries(p.mondo)) {
        if (st.ore === void 0) continue;
        st.ore--;
        if (st.ore > 0) continue;
        const def = statoMondo(g, id);
        cambiaStato(g, p, id, def.values.find((v) => v.id === st.valore)?.then ?? def.initial, eventi);
      }
      aggiornaScadenze(g, p, eventi);
      for (const l of g.amb.strains) {
        const s = p.logorio[l.id];
        s.ore++;
        if (l.everyHours > 0 && s.ore % l.everyHours === 0) sposta(g, p, l.id, 1, eventi);
      }
      const logorano = proprietaAttive(g, p).filter((x) => x.def.drains && !x.annullata);
      for (const k of Object.keys(p.logoraOre)) if (!logorano.some((x) => x.def.id === k)) delete p.logoraOre[k];
      for (const { def } of logorano) {
        const lg = def.drains;
        p.logoraOre[def.id] = (p.logoraOre[def.id] ?? 0) + 1;
        if (p.logoraOre[def.id] < lg.everyHours) continue;
        p.logoraOre[def.id] = 0;
        eventi.push({ kind: "strain", text: lg.text, textKey: chiaveDi(g, lg), data: { strain: lg.strain, stage: p.logorio[lg.strain].stadio, change: 0, because: "environment", property: def.id } });
        sposta(g, p, lg.strain, 1, eventi);
      }
      for (const s of [...p.statiAnimo]) {
        s.ore++;
        const def = g.amb.moods.find((x) => x.id === s.id);
        if (def?.fades.hours && s.ore >= def.fades.hours) passaStatoAnimo(g, p, s.id, eventi);
      }
      for (const f of [...p.ferite]) {
        f.ore++;
        if (f.gravita === "light" && f.ore >= g.amb.wounds.lightHealsIn) {
          p.ferite.splice(p.ferite.indexOf(f), 1);
          eventi.push({ kind: "wound", text: g.frasi.healed(f.nome), data: { change: "healed", name: f.nome, severity: f.gravita, domain: f.ambito } });
        } else if (f.gravita === "serious" && f.ore >= g.amb.wounds.seriousTurnsMortalIn) {
          f.gravita = "mortal";
          f.ore = 0;
          eventi.push({ kind: "wound", text: g.frasi.worsened(f.nome), data: { change: "worsened", name: f.nome, severity: "mortal", domain: f.ambito } });
        } else if (f.gravita === "mortal" && f.ore >= g.amb.wounds.mortalKillsIn) {
          muori(g, p, eventi, g.frasi.diedUntreated(f.nome), f.nome, true);
        }
      }
      for (const [id, c] of Object.entries(p.compagni)) {
        for (const f of [...c.ferite]) {
          f.ore++;
          if (f.gravita === "light" && f.ore >= g.amb.wounds.lightHealsIn) {
            c.ferite.splice(c.ferite.indexOf(f), 1);
            eventi.push({ kind: "wound", text: "", data: { change: "healed", name: f.nome, severity: f.gravita, domain: f.ambito, companion: id } });
          } else if (f.gravita === "serious" && f.ore >= g.amb.wounds.seriousTurnsMortalIn) {
            f.gravita = "mortal";
            f.ore = 0;
            eventi.push({ kind: "wound", text: g.frasi.worsenedCompanion(nomePersona(g, id), f.nome), data: { change: "worsened", name: f.nome, severity: "mortal", domain: f.ambito, companion: id } });
          } else if (f.gravita === "mortal" && f.ore >= g.amb.wounds.mortalKillsIn) {
            lasciaCoseDi(g, p, id, eventi);
            delete p.compagni[id];
            eventi.push({ kind: "death", text: g.frasi.companionDiedUntreated(nomePersona(g, id)), data: { companion: id, cause: f.nome, untreated: true } });
            break;
          }
        }
      }
      for (const zona of Object.keys(p.traccia)) {
        if (p.traccia[zona] <= 0) continue;
        p.quiete[zona] = (p.quiete[zona] ?? 0) + 1;
        if (p.quiete[zona] >= g.amb.trace.fadesEveryHours) {
          p.quiete[zona] = 0;
          aggiungiTraccia(g, p, zona, -1, eventi);
        }
      }
      if (resto === 0 && !p.deviazione) {
        eventi.push({ kind: "time", text: g.frasi.timePassed(passate, nomeOre(g, passate), momentoDi(g, p).name), data: { hours: passate, period: momentoDi(g, p).id } });
        resto += resistenza(g, p, eventi);
        if (resto === 0) imprevisto(g, p, eventi, (x) => resto += x);
        passate = 0;
      }
    }
    if (passate > 0) eventi.push({ kind: "time", text: "", data: { hours: passate, period: momentoDi(g, p).id } });
  }
  function resistenza(g, p, eventi) {
    let ore = 0;
    for (const l of g.amb.strains) {
      if (p.logorio[l.id].stadio !== 3) continue;
      const livello = p.livelli[g.amb.endurance] ?? 0;
      const t = rollTwoDice(p.rng);
      p.rng = t.stato;
      const totale = t.totale + livello - 1;
      const f = bandOf(totale - 8);
      eventi.push({
        kind: "endurance",
        text: g.frasi.enduranceRolled(l.name, t.dadi, livello, totale, 8, f),
        data: { dice: t.dadi, bonus: livello - 1, total: totale, threshold: 8, margin: totale - 8, band: f, skill: g.amb.endurance, strain: l.id }
      });
      if (f === "almost") {
        eventi.push({ kind: "strain", text: g.frasi.restHour, data: { strain: l.id, stage: 3, change: 0, because: "rest" } });
        ore += 1;
      } else if (f === "failure") {
        eventi.push({ kind: "strain", text: l.collapse.text, textKey: chiaveDi(g, l.collapse), data: { strain: l.id, stage: 3, change: 0, because: "collapse" } });
        ore += applica(g, p, l.collapse.effects, eventi);
      }
    }
    return ore;
  }
  function imprevisto(g, p, eventi, piuTempo) {
    const zona = luogoDi(g, p).zone;
    const t = rollTwoDice(p.rng);
    p.rng = t.stato;
    const limite = g.amb.trace.mishapUpTo[p.traccia[zona] ?? 0];
    if (t.totale > limite) return;
    const voci = g.amb.repertoire.filter((v2) => v2.zone === zona && v2.kind !== "price" && (!v2.when || holds(g, p, v2.when)));
    if (voci.length === 0) return;
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    const v = voci[i.valore];
    eventi.push({ kind: "mishap", text: v.text, textKey: chiaveDi(g, v), data: { mishap: v.id, zone: zona } });
    piuTempo(applica(g, p, v.effects, eventi));
    if (v.goTo && !p.deviazione && !p.confronto) p.deviazione = v.goTo;
  }
  function complicazione(g, p, eventi) {
    const zona = luogoDi(g, p).zone;
    const voci = g.amb.repertoire.filter((v) => v.zone === zona && !v.goTo && v.kind !== "price" && (!v.when || holds(g, p, v.when)));
    if (voci.length === 0) return 0;
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    eventi.push({ kind: "mishap", text: voci[i.valore].text, textKey: chiaveDi(g, voci[i.valore]), data: { mishap: voci[i.valore].id, zone: zona } });
    return applica(g, p, voci[i.valore].effects, eventi);
  }
  function prezzoPredefinito(g, p, eventi) {
    const zona = luogoDi(g, p).zone;
    const voci = g.amb.repertoire.filter((v) => v.zone === zona && v.kind === "price" && (!v.when || holds(g, p, v.when)));
    if (voci.length === 0) {
      eventi.push({ kind: "price", text: g.frasi.priceHour, data: { price: "hour" } });
      return 1;
    }
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    eventi.push({ kind: "price", text: g.frasi.price(voci[i.valore].text), textKey: chiaveDi(g, voci[i.valore]), data: { price: "repertoire", mishap: voci[i.valore].id } });
    return applica(g, p, voci[i.valore].effects, eventi);
  }

  // strumento/motore/src/quadro.ts
  function gradeOf(somma, fondo) {
    if (somma < fondo) return fondo;
    if (somma > 2) return 2;
    return somma;
  }
  function composeCost(partenza, altre, fondo, frasi = it) {
    const righe = [{ kind: "base", text: partenza.testo, value: partenza.valore, counts: true }];
    const fuori = /* @__PURE__ */ new Set();
    let ambiente = 0;
    for (const r of altre) {
      if (r.valore === 0) continue;
      const riga = { kind: r.tipo, text: r.testo, value: r.valore, counts: true };
      if (r.tipo === "environment") {
        if (Math.abs(ambiente + r.valore) > 2) {
          riga.counts = false;
          riga.note = frasi.environmentMax;
          fuori.add(riga);
        } else ambiente += r.valore;
      }
      righe.push(riga);
    }
    const dentro = righe.filter((r) => !fuori.has(r));
    const somma = dentro.reduce((s, r) => s + r.value, 0);
    const grado = gradeOf(somma, fondo);
    const preparazioni = dentro.filter((r) => r.kind === "preparation");
    const spegni = (r, nota) => {
      r.counts = false;
      r.note = nota;
    };
    if (fondo === 2) {
      for (const r of preparazioni) spegni(r, frasi.uselessAlwaysMax);
      return { lines: righe, total: somma, floor: fondo, grade: grado, note: frasi.alwaysMax };
    }
    if (somma >= 2) {
      const mancano = somma - 1;
      for (const r of preparazioni) spegni(r, frasi.notEnough(mancano));
      return { lines: righe, total: somma, floor: fondo, grade: grado, note: somma > 2 ? frasi.ceiling : void 0 };
    }
    if (somma < fondo) {
      const sotto = fondo - somma;
      for (const r of preparazioni.slice(Math.max(0, preparazioni.length - sotto))) spegni(r, frasi.uselessFloor(fondo));
      return { lines: righe, total: somma, floor: fondo, grade: grado, note: frasi.floor(fondo) };
    }
    return { lines: righe, total: somma, floor: fondo, grade: grado };
  }
  function computeOdds(base, giu, su, livello, spinte, penalita, frasi = it) {
    const segno = (v) => v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : "+0";
    const righe = [{ kind: "threshold", text: base.testo, value: base.soglia, shown: String(base.soglia), source: "catalog", counts: true }];
    let corrente = base.soglia;
    const scatto = (r, i, verso) => {
      if (i === 0) corrente += 2 * verso;
      righe.push({ kind: "step", text: r.testo, value: 2 * verso, shown: i === 0 ? `\u2192 ${corrente}` : "", source: r.parte, counts: i === 0, note: i === 0 ? verso > 0 ? frasi.stepHarder : frasi.stepEasier : frasi.stepUnused });
    };
    giu.forEach((r, i) => scatto(r, i, -1));
    su.forEach((r, i) => scatto(r, i, 1));
    righe.push({ kind: "level", text: livello.testo, value: livello.valore, shown: segno(livello.valore), source: "skill", counts: true });
    spinte.forEach((r, i) => righe.push({ kind: "boost", text: r.testo, value: 1, shown: "+1", source: r.parte, counts: i < 2, note: i < 2 ? void 0 : frasi.boostUnused }));
    penalita.forEach((r, i) => righe.push({ kind: "penalty", text: r.testo, value: -1, shown: "\u22121", source: r.parte, counts: i < 3, note: i < 3 ? void 0 : frasi.penaltyUnused }));
    const scatti = (giu.length ? -1 : 0) + (su.length ? 1 : 0);
    const soglia = base.soglia + 2 * scatti;
    const bonus = livello.valore + Math.min(2, spinte.length) - Math.min(3, penalita.length);
    const dadi = soglia - bonus;
    const nonSiTira = soglia < 6;
    const troppoDifficile = soglia > 12;
    const esatte = bands(dadi);
    const f = bandsPercent(dadi);
    return {
      lines: righe,
      baseThreshold: base.soglia,
      threshold: soglia,
      bonus,
      diceNeeded: dadi,
      exact: esatte,
      bands: f,
      chance: Math.round((esatte.full + esatte.success) / 36 * 100),
      noRoll: nonSiTira,
      tooHard: troppoDifficile
    };
  }

  // strumento/motore/src/condizioni.ts
  function* condizioni(c) {
    if (!c) return;
    yield c;
    if ("all" in c) for (const x of c.all) yield* condizioni(x);
    if ("any" in c) for (const x of c.any) yield* condizioni(x);
    if ("not" in c) yield* condizioni(c.not);
  }

  // strumento/motore/src/motore.ts
  var STATO_NOTIZIA = { sentita: "heard", verificata: "verified", smentita: "disproved" };
  var STATO_CONVINZIONE = { salda: "firm", "in dubbio": "doubted" };
  var STATO_BUGIA = { creduta: "believed", scoperta: "found" };
  var FINALE = { vittoria: "victory", sconfitta: "defeat", morte: "death" };
  var tradotto = (r, mappa) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, mappa[v]]));
  function voceDi(g, id) {
    const s = g.amb.catalog.find((x) => x.id === id);
    if (!s) throw new Error(`Voce non in catalogo: ${id}`);
    return s;
  }
  function capDi(g, id) {
    const c = g.amb.skills.find((x) => x.id === id);
    if (!c) throw new Error(`Capacit\xE0 inesistente: ${id}`);
    return c;
  }
  function parteDi(c) {
    if ("clue" in c) return "clue";
    if ("trait" in c) return "trait";
    if ("item" in c || "itemProperty" in c) return "item";
    if ("person" in c || "know" in c) return "bond";
    if ("mood" in c) return "mood";
    if ("all" in c && c.all.length) return parteDi(c.all[0]);
    return "scene";
  }
  function applicabile(g, p, s, capacita, generi) {
    const perGenere = s.kinds?.some((x) => generi.includes(x)) ?? false;
    const perCapacita = s.skills?.includes(capacita) ?? false;
    if (!perGenere && !perCapacita) return false;
    return !s.if || holds(g, p, s.if);
  }
  function preparazioniAttive(g, p) {
    const luogo = luogoDi(g, p).id;
    const attive = /* @__PURE__ */ new Set();
    for (const x of p.preparazioni) if (!x.luogo || x.luogo === luogo) attive.add(x.id);
    for (const def of g.amb.preparations) if (def.duration === "item" && def.item && usa(g, p, def.item)) attive.add(def.id);
    return [...attive];
  }
  function attrezzi(g, p, capacita, generi) {
    return g.storia.items.filter((o) => o.tool && usa(g, p, o.id)).filter((o) => o.tool.skills?.includes(capacita) || o.tool.kinds?.some((x) => generi.includes(x))).map((o) => o.id);
  }
  function puoAiutare(p, persona) {
    return dim(p, persona, "trust") >= 2 || dim(p, persona, "debt") > 0;
  }
  function impedimento(g, p, capacitaId, attore) {
    const cap = capDi(g, capacitaId);
    const ferite = attore ? p.compagni[attore]?.ferite ?? [] : p.ferite;
    const grave = ferite.find((f) => f.gravita === "serious" && f.ambito === cap.domain);
    if (grave) return g.frasi.woundPrevents(!!attore, grave.nome);
    if (ferite.some((f) => f.gravita === "mortal") && !g.amb.wounds.mortalOnlyDomains.includes(cap.domain)) return g.frasi.woundPrevents(!!attore);
    return void 0;
  }
  function femminile(g, id) {
    return !!g.storia.people.find((x) => x.id === id)?.feminine;
  }
  function nomeLivello(g, livello, attore) {
    return g.frasi.level(livello, !!attore && femminile(g, attore));
  }
  function vistaDi(g, p, attore) {
    if (!attore) return p;
    const def = g.storia.people.find((x) => x.id === attore)?.companion;
    return { ...p, tratti: Object.fromEntries((def?.traits ?? []).map((t) => [t, ""])), ferite: p.compagni[attore]?.ferite ?? [], statiAnimo: [] };
  }
  function livelloCompagno(g, id, capacita) {
    return g.storia.people.find((x) => x.id === id)?.companion?.skills[capacita] ?? 0;
  }
  function checkFrame(g, p0, spec) {
    const p = vistaDi(g, p0, spec.attore);
    const cap = capDi(g, spec.capacita);
    const voce = voceDi(g, spec.soglia);
    const generi = voce.kinds ?? [];
    const scena = scenaDi(g, p.scena);
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const props = proprietaAttive(g, p);
    const puoiRighe = [];
    let richiede;
    if (voce.needs) {
      const ok = voce.needs.any.find((c) => holds(g, p, c));
      if (ok) puoiRighe.push(g.frasi.haveNeed(voce.needs.text));
      else richiede = voce.needs.text;
    }
    for (const pa of props) {
      for (const sv of pa.def.needs ?? []) {
        if (!sv.kinds.some((x) => generi.includes(x))) continue;
        if (holds(g, p, sv.if)) puoiRighe.push(g.frasi.haveForPlace(pa.def.name, sv.text));
        else richiede ?? (richiede = sv.text);
      }
    }
    if (spec.aiuto && !puoAiutare(p, spec.aiuto)) richiede ?? (richiede = g.frasi.needsTrust(nomePersona(g, spec.aiuto)));
    const giu = [];
    const su = [];
    const note = [];
    const metti = (scatti, r) => (scatti < 0 ? giu : su).push(r);
    for (const s of voce.shifts ?? []) if (holds(g, p, s.if)) metti(s.steps, { testo: s.text, parte: parteDi(s.if) });
    for (const id of Object.keys(p.tratti)) {
      const t = g.amb.traits.find((x) => x.id === id);
      for (const s of t?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "trait" });
    }
    for (const pa of props) {
      for (const s of pa.def.shifts ?? []) {
        if (!applicabile(g, p, s, cap.id, generi)) continue;
        if (pa.annullata) note.push(pa.annullata);
        else metti(s.steps, { testo: s.text, parte: "property" });
      }
    }
    if (spec.persona) {
      const nome = nomePersona(g, spec.persona);
      if (g.amb.socialSkills.trust.includes(cap.id)) {
        if (dim(p, spec.persona, "trust") >= 2) giu.push({ testo: g.frasi.trustsYou(nome), parte: "bond" });
        if (dim(p, spec.persona, "grudge") >= 2) su.push({ testo: g.frasi.holdsGrudge(nome), parte: "bond" });
      }
      if (g.amb.socialSkills.fear.includes(cap.id) && dim(p, spec.persona, "fear") >= 2) giu.push({ testo: g.frasi.fearsYou(nome), parte: "bond" });
    }
    for (const st of p.statiAnimo) {
      const def = g.amb.moods.find((x) => x.id === st.id);
      for (const s of def?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "mood" });
    }
    for (const s of spec.sposta ?? []) metti(s.steps, { testo: s.text, parte: "scene" });
    const spinte = attrezzi(g, p, cap.id, generi).map((id) => ({ testo: g.frasi.toolLine(nomeCosa(g, id), g.storia.items.find((o) => o.id === id).tool.text), parte: "item" }));
    if (spec.aiuto && puoAiutare(p, spec.aiuto)) spinte.push({ testo: g.frasi.helpsYou(nomePersona(g, spec.aiuto)), parte: "help" });
    if (spec.aiutoCompagno) {
      if (puoAiutare(p, spec.aiutoCompagno)) spinte.push({ testo: g.frasi.helpsYou(nomePersona(g, spec.aiutoCompagno)), parte: "help" });
      else richiede ?? (richiede = g.frasi.needsTrust(nomePersona(g, spec.aiutoCompagno)));
    }
    const penalita = [];
    for (const f of p.ferite) if (f.gravita === "light" && f.ambito === cap.domain) penalita.push({ testo: `${f.nome}`, parte: "wound" });
    for (const l of g.amb.strains) if (p.logorio[l.id]?.stadio === 3) penalita.push({ testo: g.frasi.strainLine(l.name, l.stages[2]), parte: "strain" });
    for (const st of p.statiAnimo) {
      const def = g.amb.moods.find((x) => x.id === st.id);
      const pen = def?.penalty;
      if (pen && (pen.skills?.includes(cap.id) || pen.domains?.includes(cap.domain))) penalita.push({ testo: pen.text, parte: "mood" });
    }
    const livello = spec.attore ? livelloCompagno(g, spec.attore, cap.id) : p.livelli[cap.id] ?? 0;
    const ris = computeOdds({ testo: g.frasi.thresholdLine(g.frasi.threshold(voce.threshold), voce.item), soglia: voce.threshold }, giu, su, { testo: g.frasi.levelLine(nomeLivello(g, livello, spec.attore), cap.name, spec.attore && nomePersona(g, spec.attore)), valore: livello }, spinte, penalita, g.frasi);
    for (const n of note) ris.lines.push({ kind: "note", text: n, value: 0, shown: "", counts: false });
    if (ris.tooHard) richiede ?? (richiede = g.frasi.tooHard);
    let costo;
    if (spec.gradoFisso) costo = composeCost({ testo: spec.gradoFisso.testo, valore: spec.gradoFisso.grado }, [], 0, g.frasi);
    else {
      const ctx = { ambito: cap.domain, tag: scena.tags ?? [] };
      const ambiente = [];
      const causa = (pa) => {
        const c = pa.def.reasons[cap.domain] ?? pa.def.name;
        return pa.frase ? g.frasi.stateReason(pa.frase, c) : c;
      };
      for (const pa of props.filter((x) => x.da !== "momento")) if (!pa.annullata) ambiente.push({ tipo: "environment", testo: causa(pa), valore: pa.def.values[cap.domain] ?? 0 });
      for (const r of luogo.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "environment", testo: r.text, valore: r.value });
      for (const r of righeStati(g, p)) if (r.domain === cap.domain) ambiente.push({ tipo: "environment", testo: r.text, valore: r.value });
      for (const pa of props.filter((x) => x.da === "momento")) if (!pa.annullata) ambiente.push({ tipo: "environment", testo: pa.def.reasons[cap.domain] ?? pa.def.name, valore: pa.def.values[cap.domain] ?? 0 });
      for (const r of mom.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "environment", testo: r.text, valore: r.value });
      costo = composeCost({ testo: cap.reason, valore: cap.base }, [
        ...ambiente,
        ...(spec.righe ?? []).map((r) => ({ tipo: "scene", testo: r.text, valore: r.value })),
        ...g.amb.aggravators.filter((a2) => holds(g, p, a2.when, ctx)).map((a2) => ({ tipo: "aggravator", testo: a2.text, valore: 1 })),
        ...preparazioniAttive(g, p).map((id) => ({ tipo: "preparation", testo: g.amb.preparations.find((x) => x.id === id).text, valore: -1 }))
      ], cap.floor, g.frasi);
    }
    const grado = costo.grade;
    const pr = spec.prova;
    const ottieni = pr ? pr.gain ?? g.frasi.sceneAsGain(scenaDi(g, pr.success.goTo).title) : g.frasi.whatYouWanted;
    const quasi = [];
    if (grado < 2) quasi.push(g.frasi.almostAll);
    else if (!pr || tuttoPossibile(g, pr, grado)) quasi.push(g.frasi.almostAllReversal);
    const meta = pr ? testoMeta(g, scena, pr) : void 0;
    if (meta) quasi.push(g.frasi.almostHalf(meta));
    quasi.push(g.frasi.almostGiveUp);
    const persone = [];
    for (const x of [spec.aiuto, spec.aiutoCompagno]) if (x && puoAiutare(p, x)) persone.push(dim(p, x, "debt") > 0 ? g.frasi.favorPaid(nomePersona(g, x)) : g.frasi.favorOwed(nomePersona(g, x)));
    if (spec.attore) persone.push(g.frasi.companionAtRisk(nomePersona(g, spec.attore)));
    persone.push(...ricordi(g, p0, spec, grado));
    return {
      action: spec.azione,
      actor: spec.attore,
      skill: cap.name,
      domain: cap.domain,
      level: nomeLivello(g, livello, spec.attore),
      can: { open: !richiede, lines: puoiRighe, requiresText: richiede },
      odds: { ...ris, thresholdName: g.frasi.threshold(ris.threshold) },
      cost: costo,
      grade: grado,
      outcomes: {
        full: pr?.bonus?.text ?? g.frasi.somethingMore,
        success: ottieni,
        almost: quasi,
        failure: g.frasi.onFailure(grado),
        stake: spec.posta || (grado === 0 ? g.frasi.nothingWorse : ""),
        ...pr?.stake ? { stakeKey: chiaveDi(g, pr, "stake") } : {},
        deadly: spec.mortale ?? (pr ? checkCanKill(pr, (id) => g.scene.get(id), grado) : false),
        people: persone
      },
      isRetry: (p.tentativi[spec.chiave] ?? 0) > 0,
      oneShot: !!spec.unColpoSolo
    };
  }
  function ricordi(g, p, spec, grado) {
    const zona = luogoDi(g, p).zone;
    const attese = g.storia.people.flatMap((x) => (x.reactions ?? []).filter((r) => !p.reazioniFatte[`${x.id}:${r.id}`] && !holds(g, p, r.if)).map((r) => ({ id: x.id, se: r.if, legge: lette(r.if, zona) })));
    if (!attese.length) return bugieDette(g, p, spec);
    const chi = (esito2, altri) => {
      if (!esito2) return /* @__PURE__ */ new Set();
      const effetti = [...esito2.effects ?? [], ...altri, ...scenaDi(g, esito2.goTo).onEnter ?? []];
      const tocca = toccate(effetti, zona, grado >= 1);
      const forse = attese.filter((a2) => tocca.has("*") || [...a2.legge].some((k) => tocca.has(k)));
      if (!forse.length) return /* @__PURE__ */ new Set();
      const q = clona(p);
      applica(g, q, effetti, []);
      if (grado >= 1) aggiungiTraccia(g, q, zona, 1, []);
      return new Set(forse.filter((a2) => holds(g, q, a2.se)).map((a2) => a2.id));
    };
    const pr = spec.prova;
    const riesci = chi(pr?.success ?? spec.esitoRiesci, grado === 2 ? pr?.price?.effects ?? [] : []);
    const non = pr ? grado === 2 ? chi(pr.reversal, []) : chi(pr.failure, []) : /* @__PURE__ */ new Set();
    const righe = [.../* @__PURE__ */ new Set([...riesci, ...non])].map((id) => {
      const quando = riesci.has(id) && non.has(id) ? "always" : riesci.has(id) ? "success" : "failure";
      const qui = spec.persona === id || doveSta(g, p, id) === p.scena;
      return g.frasi.willRemember(quando, nomePersonaInFrase(g, id), qui);
    });
    return [...righe, ...bugieDette(g, p, spec)];
  }
  function bugieDette(g, p, spec) {
    const out = [];
    for (const e of (spec.prova?.success ?? spec.esitoRiesci)?.effects ?? []) {
      if (!("lie" in e) || p.bugie[e.lie]) continue;
      const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
      if (b) out.push(g.frasi.willBelieve(nomePersonaInFrase(g, b.person), b.text));
    }
    return out;
  }
  function lette(c, zona) {
    const out = /* @__PURE__ */ new Set();
    for (const x of condizioni(c)) {
      if ("all" in x || "any" in x || "not" in x) continue;
      if ("fact" in x) out.add(`fatto:${x.fact}`);
      else if ("notFact" in x) out.add(`fatto:${x.notFact}`);
      else if ("trace" in x) out.add(`traccia:${x.trace}`);
      else if ("traceHere" in x) out.add(`traccia:${zona}`);
      else out.add(Object.keys(x)[0]);
    }
    return out;
  }
  var TOCCA = {
    misura: ["misura"],
    cosa: ["cosa", "cosaProprieta"],
    rompi: ["cosa", "cosaProprieta"],
    trova: ["cosa"],
    riconosci: ["cosa"],
    notizia: ["notizia", "nonNotizia"],
    verifica: ["notizia", "nonNotizia"],
    convinzione: ["convinzione"],
    togliConvinzione: ["convinzione"],
    tratto: ["tratto", "trattoCompagno"],
    togliTratto: ["tratto", "trattoCompagno"],
    persona: ["persona", "tradisce"],
    conosci: ["conosci"],
    compagno: ["compagno", "qui", "trattoCompagno"],
    congeda: ["compagno", "qui", "trattoCompagno"],
    statoAnimo: ["statoAnimo"],
    passaStatoAnimo: ["statoAnimo"],
    logorio: ["logorio", "logorioSuAmbito"],
    rimedio: ["logorio", "logorioSuAmbito"],
    ferita: ["ferita"],
    cura: ["ferita"],
    filo: ["filo"],
    scadenza: ["scadenza"],
    stato: ["stato", "proprieta"],
    bugia: ["bugia", "bugiaScoperta"],
    preparazione: [],
    tacca: [],
    tempo: []
  };
  function toccate(effetti, zona, traccia) {
    const out = new Set(traccia ? [`traccia:${zona}`] : []);
    for (const e of effetti) {
      if ("fact" in e) out.add(`fatto:${e.fact}`);
      else if ("removeFact" in e) out.add(`fatto:${e.removeFact}`);
      else if ("trace" in e) out.add(`traccia:${e.trace === "qui" ? zona : e.trace}`);
      else {
        const generi = TOCCA[Object.keys(e)[0]];
        if (generi) for (const k of generi) out.add(k);
        else out.add("*");
      }
    }
    return out;
  }
  function testoMeta(g, scena, pr) {
    if (!pr.half) return void 0;
    if ("fallback" in pr.half) {
      const r = (scena.choices ?? []).find((s) => s.id === pr.half.fallback);
      return r ? g.frasi.sceneAsGain(scenaDi(g, r.goTo ?? scena.id).title) : void 0;
    }
    return pr.half.text;
  }
  function resoconto(sc) {
    const scritte = (sc.choices ?? []).filter((x) => !x.route);
    return !sc.ending && !sc.confrontation && !sc.items?.length && scritte.length <= 1 && !scritte.some((x) => x.check);
  }
  function guadagni(g, scena, s) {
    const dest = s.check ? s.check.success.goTo : s.goTo;
    const altrove = dest && dest !== scena.id ? scenaDi(g, dest) : void 0;
    if (altrove && !resoconto(altrove)) return [];
    const e = [...s.effects ?? []];
    if (altrove) e.push(...altrove.onEnter ?? []);
    if (s.check) e.push(...s.check.success.effects ?? []);
    return e.filter((x) => dona(x) && !("item" in x && g.storia.items.find((o) => o.id === x.item)?.supply));
  }
  function dona(x) {
    return "clue" in x || "verify" in x || "fact" in x || "preparation" in x || "belief" in x || "trait" in x || "item" in x && x.amount > 0;
  }
  function giaTuo(g, p, e) {
    if ("clue" in e) return !!p.notizie[e.clue];
    if ("verify" in e) return p.notizie[e.verify] === "verificata" || p.notizie[e.verify] === "smentita";
    if ("fact" in e) return !!p.fatti[e.fact];
    if ("preparation" in e) return preparazioniAttive(g, p).includes(e.preparation);
    if ("belief" in e) return !!p.convinzioni[e.belief];
    if ("trait" in e) return e.trait in p.tratti;
    if ("item" in e) return quante(p, e.item) > 0;
    return false;
  }
  function esaurita(g, p, scena, s) {
    if (s.always) return false;
    const gg = guadagni(g, scena, s);
    return gg.length > 0 && gg.every((e) => giaTuo(g, p, e));
  }
  function specDi(scena, s, modo) {
    const pr = s.check;
    const [tipo, chi] = (modo ?? "").split(":");
    return {
      azione: s.text,
      capacita: pr.skill,
      soglia: pr.threshold,
      righe: pr.lines,
      sposta: pr.shifts,
      persona: pr.person,
      aiuto: pr.helper,
      posta: pr.stake,
      unColpoSolo: pr.oneShot,
      chiave: `${scena.id}:${s.id}`,
      prova: pr,
      attore: tipo === "by" ? chi : void 0,
      aiutoCompagno: tipo === "help" ? chi : void 0
    };
  }
  function varianti(g, p, scena, s) {
    const out = [];
    const pr = s.check;
    for (const id of Object.keys(p.compagni ?? {})) {
      const liv = livelloCompagno(g, id, pr.skill);
      if (liv < 1) continue;
      const nome = nomePersona(g, id);
      for (const modo of [`help:${id}`, `by:${id}`]) {
        const spec = specDi(scena, s, modo);
        const attore = spec.attore;
        const pa = vistaDi(g, p, attore);
        const aperta = !s.requires || holds(g, pa, s.requires);
        const quadro = checkFrame(g, p, spec);
        const imp = impedimento(g, p, pr.skill, attore);
        const richiede = !aperta ? s.requiresText : imp ?? (!quadro.can.open ? quadro.can.requiresText : void 0);
        const testo = attore ? g.frasi.letCompanion(nome, s.text) : g.frasi.withHelpOf(nome, s.text);
        out.push({ id: `${s.id}@${modo}`, text: testo, kind: "check", available: !richiede && !p.usate[`${scena.id}:${s.id}`], requiresText: richiede, frame: quadro, ...s.noReturn ? { noReturn: true } : {} });
      }
    }
    return out;
  }
  function scelteScritte(g, p, scena) {
    const offerte = (ancheEsaurite) => (scena.choices ?? []).map((s) => sceltaNormale(g, p, scena, s, ancheEsaurite)).filter((v2) => v2 !== null);
    const v = offerte(false);
    return v.some((x) => x.available || x.variants?.some((y) => y.available)) ? v : offerte(true);
  }
  function sceltaNormale(g, p, scena, s, ancheEsaurite) {
    const chiave = `${scena.id}:${s.id}`;
    if (p.usate[chiave] && s.onceOnly) return null;
    if (!ancheEsaurite && esaurita(g, p, scena, s)) return null;
    const aperta = !s.requires || holds(g, p, s.requires);
    const conv = aperta ? void 0 : convinzioneCheChiude(g, p, s.requires);
    if (!aperta && s.hideIfClosed && !conv) return null;
    const chiusa = (richiede, chiusaDa) => ({ requiresText: richiede, closedBy: chiusaDa });
    const perRequisito = !aperta ? conv ? chiusa(g.frasi.againstBelief(conv), "belief") : chiusa(s.requiresText, "requirement") : void 0;
    if (s.check) {
      if (p.usate[chiave]) return { id: s.id, text: s.text, textKey: chiaveDi(g, s), kind: "check", available: false, requiresText: g.frasi.alreadyTried, closedBy: "used" };
      const imp = impedimento(g, p, s.check.skill);
      const quadro = checkFrame(g, p, specDi(scena, s));
      const altro = perRequisito ?? (imp ? chiusa(imp, "wound") : !quadro.can.open ? chiusa(quadro.can.requiresText, quadro.odds.tooHard ? "tooHard" : "strength") : void 0);
      const v = varianti(g, p, scena, s);
      return { id: s.id, text: s.text, textKey: chiaveDi(g, s), kind: "check", available: !altro, ...altro ?? {}, frame: quadro, ...v.length ? { variants: v } : {}, ...s.noReturn ? { noReturn: true } : {} };
    }
    if (s.route) {
      const testo = p.visitati?.[s.route.place] ? s.route.backText : s.route.goText;
      return { id: s.id, text: testo, kind: "go", available: aperta, ...perRequisito ?? {}, place: s.route.place };
    }
    return { id: s.id, text: s.text, textKey: chiaveDi(g, s), kind: "go", available: aperta, ...perRequisito ?? {}, fallback: s.fallback, ...s.noReturn ? { noReturn: true } : {} };
  }
  var uccide = (effetti) => (effetti ?? []).some((x) => "wound" in x && (x.wound.severity === "mortal" || x.wound.severity === "death"));
  function checkCanKill(pr, scena, grado = 2) {
    const meta = pr.half && !("fallback" in pr.half) ? [pr.half] : [];
    const arrivi = [pr.success, pr.failure, ...pr.reversal && grado === 2 ? [pr.reversal] : [], ...meta];
    return arrivi.some((e) => scena(e.goTo)?.ending?.kind === "death" || uccide(scena(e.goTo)?.onEnter) || uccide(e.effects)) || uccide(pr.price?.effects) || uccide(pr.bonus?.effects);
  }
  function armaUccide(g, avvId, grado) {
    const avv = g.amb.opponents.find((a2) => a2.id === avvId);
    const arma = avv.danger.weapon ? g.amb.weapons.find((a2) => a2.id === avv.danger.weapon) : void 0;
    if (!arma || grado === 0) return false;
    const ferita = grado === 1 ? arma.inSight : arma.inTheOpen;
    return ferita === "death" || ferita === "mortal";
  }
  function postaAvversario(g, avvId, grado) {
    const avv = g.amb.opponents.find((a2) => a2.id === avvId);
    if (avv.danger.weapon) {
      const arma = g.amb.weapons.find((a2) => a2.id === avv.danger.weapon);
      if (grado === 0) return g.frasi.weaponMisses(arma.name);
      const gr = grado === 1 ? arma.inSight : arma.inTheOpen;
      return g.frasi.weaponHits(arma.name, gr);
    }
    return grado === 2 ? g.frasi.dangerStake(avv.danger.social ?? "") : g.frasi.closesMore;
  }
  function describePerson(g, p, id) {
    const st = p.persone[id];
    if (!st) return "";
    const d = (x) => st.dim[x] ?? 0;
    if (st.livello === 0) {
      if (d("grudge") >= 2) return g.frasi.atFirstSight.grudge;
      if (d("fear") >= 2) return g.frasi.atFirstSight.fear;
      if (d("trust") >= 2) return g.frasi.atFirstSight.trust;
      return g.frasi.atFirstSight.unknown;
    }
    const parti = [];
    const f = !!g.storia.people.find((x) => x.id === id)?.feminine;
    for (const k of ["trust", "affection", "fear", "grudge"]) {
      if (!(k in st.dim)) continue;
      const w = g.frasi.bond(k, Math.max(0, Math.min(3, d(k))), f);
      if (w) parti.push(w);
    }
    const deb = d("debt");
    if (deb) parti.push(g.frasi.favors(deb));
    if (st.livello >= 2 && tradirebbe(g, p, id)) parti.push(g.frasi.wouldBetray);
    return parti.join(", ");
  }
  function statoVista(g, p) {
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    return {
      hours: p.ora,
      period: mom.name,
      deadlines: g.storia.deadlines.map((s) => g.frasi.counted(s.name, p.scadenze[s.id], s.boxes)),
      strains: g.amb.strains.map((l) => g.frasi.valued(l.name, l.stages[p.logorio[l.id].stadio - 1])),
      wounds: p.ferite.map((f) => g.frasi.woundStatus(f.nome, g.frasi.severities[f.gravita])),
      moods: p.statiAnimo.map((s) => g.amb.moods.find((x) => x.id === s.id)?.name ?? s.id),
      traceHere: p.traccia[luogo.zone] ?? 0,
      here: proprietaAttive(g, p).filter((x) => !x.annullata).map((x) => x.def.name),
      world: (g.storia.states ?? []).filter((s) => valoreDi(g, p, s.id).id !== s.initial).map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return g.frasi.worldStatus(s.name, valoreDi(g, p, s.id).name, ore ? nomeOre(g, ore) : void 0);
      }),
      items: Object.entries(p.cose).filter(([, n]) => n > 0).map(([id, n]) => ({ id, name: nomeVisto(g, p, id), count: n, slots: postiDi(g, id), state: p.statoCose[id] ? g.frasi.itemStates[p.statoCose[id]] : void 0 })),
      ...g.amb.slots ? { slots: { used: occupati(g, p), capacity: capienza(g, p) } } : {},
      keywords: Object.keys(p.fatti).map((f) => nomeFatto(g, f)),
      clues: Object.entries(p.notizie).map(([id, stato]) => {
        const def = g.storia.clues.find((x) => x.id === id);
        const contrasto = stato === "sentita" ? (def?.conflictsWith ?? []).filter((c) => p.notizie[c] === "sentita").map((c) => testoNotizia(g, c)) : [];
        return { id, text: testoNotizia(g, id), status: STATO_NOTIZIA[stato], conflictsWith: contrasto };
      }),
      beliefs: Object.entries(p.convinzioni).map(([id, s]) => ({ id, text: g.storia.beliefs.find((x) => x.id === id)?.text ?? id, inDoubt: s === "in dubbio" })),
      traits: Object.entries(p.tratti).map(([id, origine]) => {
        const t = g.amb.traits.find((x) => x.id === id);
        return { id, name: t?.name ?? id, effectsText: t?.effectsText ?? "", origin: origine };
      }),
      people: g.storia.people.filter((x) => (p.persone[x.id]?.livello ?? 0) >= 1).map((x) => ({ id: x.id, name: x.name, words: describePerson(g, p, x.id) })),
      present: g.storia.people.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => ({ id: x.id, name: x.name, words: describePerson(g, p, x.id) })),
      companions: Object.entries(p.compagni ?? {}).map(([id, c]) => {
        const def = g.storia.people.find((x) => x.id === id).companion;
        return {
          id,
          name: nomePersona(g, id),
          skills: Object.entries(def.skills).map(([k, v]) => g.frasi.valued(capDi(g, k).name, nomeLivello(g, v, id))),
          traits: def.traits.map((t) => g.amb.traits.find((x) => x.id === t)?.name ?? t),
          wounds: c.ferite.map((f) => g.frasi.woundStatus(f.nome, g.frasi.severities[f.gravita])),
          items: Object.entries(c.cose ?? {}).filter(([, n]) => n > 0).map(([x]) => nomeVisto(g, p, x))
        };
      }),
      lies: (g.storia.lies ?? []).filter((b) => p.bugie[b.id]).map((b) => {
        const chi = nomePersonaInFrase(g, b.person);
        return p.bugie[b.id] === "creduta" ? g.frasi.believesLie(chi, b.text) : g.frasi.foundLie(chi, b.text, femminile(g, b.person));
      }),
      skills: g.amb.skills.map((c) => g.frasi.valued(c.name, g.frasi.level(p.livelli[c.id] ?? 0))),
      protections: Object.entries(p.protezioni).map(([id, s]) => g.frasi.valued(g.amb.protections.find((x) => x.id === id)?.name ?? id, g.frasi.itemStates[s]))
    };
  }
  function oraNelMomento(g, p) {
    const m = g.amb.periods;
    const ciclo = m.reduce((s, x) => s + x.hours, 0);
    let i = m.findIndex((x) => x.id === g.storia.startPeriod);
    let resto = p.ora % ciclo;
    while (resto >= m[i].hours) {
      resto -= m[i].hours;
      i = (i + 1) % m.length;
    }
    return resto;
  }
  function memoriaVista(g, p) {
    const luogo = luogoDi(g, p);
    const zone = [...new Set(g.amb.places.map((l) => l.zone))];
    return {
      scene: p.scena,
      place: luogo.id,
      zone: luogo.zone,
      hours: p.ora,
      period: momentoDi(g, p).id,
      hourInPeriod: oraNelMomento(g, p),
      seed: p.seme,
      facts: { ...p.fatti },
      items: Object.fromEntries(Object.entries(p.cose).filter(([, n]) => n > 0)),
      clues: tradotto(p.notizie, STATO_NOTIZIA),
      beliefs: tradotto(p.convinzioni, STATO_CONVINZIONE),
      traits: Object.keys(p.tratti),
      levels: { ...p.livelli },
      protections: { ...p.protezioni },
      people: Object.fromEntries(Object.entries(p.persone).map(([id, st]) => [id, { level: st.livello, bond: { ...st.dim } }])),
      companions: Object.fromEntries(Object.keys(p.compagni ?? {}).map((id) => [id, true])),
      present: g.storia.people.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => x.id),
      world: Object.fromEntries((g.storia.states ?? []).map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return [s.id, { value: valoreDi(g, p, s.id).id, ...ore ? { hours: ore } : {} }];
      })),
      deadlines: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, { filled: p.scadenze[s.id] ?? 0, boxes: s.boxes }])),
      trace: Object.fromEntries(zone.map((z) => [z, p.traccia[z] ?? 0])),
      strains: Object.fromEntries(g.amb.strains.map((l) => [l.id, p.logorio[l.id]?.stadio ?? 1])),
      moods: p.statiAnimo.map((s) => s.id),
      wounds: p.ferite.map((f) => ({ name: f.nome, severity: f.gravita, domain: f.ambito })),
      lies: tradotto(p.bugie, STATO_BUGIA)
    };
  }
  function tuttoPossibile(g, pr, grado) {
    return grado < 2 || !scenaDi(g, pr.success.goTo).ending;
  }
  function scelteQuasi(g, p) {
    const q = p.quasi;
    const f = g.frasi;
    const segno = (gr) => gr === 0 ? f.costNothing : f.costTrace;
    if (q.tipo === "difesa") {
      const avv = g.amb.opponents.find((a2) => a2.id === p.confronto?.avversario);
      return [
        { id: "almost:graze", text: f.graze, kind: "almost", available: true, cost: f.grazeCost },
        { id: "almost:loseGround", text: avv?.loss?.text ?? f.loseGround, textKey: chiaveDi(g, avv?.loss), kind: "almost", available: true, cost: f.loseGroundCost(!avv?.loss) }
      ];
    }
    const out = [];
    const tutto = q.tipo === "prova" ? f.takeAll : q.tipo === "debole" ? f.takeAllWeak : f.takeAllTalk;
    const pr = q.tipo === "prova" ? (scenaDi(g, q.scena).choices ?? []).find((x) => x.id === q.scelta).check : void 0;
    const prezzo = f.costPrice(pr?.price?.text);
    if (!pr || tuttoPossibile(g, pr, q.grado)) out.push({ id: "almost:all", text: tutto, kind: "almost", available: true, cost: pr ? q.grado < 2 ? prezzo : f.costReversal : f.costExposed(Math.min(2, q.grado + 1)) });
    if (pr) {
      const meta = testoMeta(g, scenaDi(g, q.scena), pr);
      if (meta) out.push({ id: "almost:half", text: f.takeHalf(meta), kind: "almost", available: true, cost: q.grado === 2 ? prezzo : segno(q.grado) });
    }
    out.push({ id: "almost:giveUp", text: f.giveUp, kind: "almost", available: true, cost: q.tipo === "prova" ? f.learnAnd(segno(q.grado)) : segno(q.grado) });
    return out;
  }
  function tranquillo(g, p) {
    return !!luogoDi(g, p).quiet && !p.confronto;
  }
  function sovraccarico(g, p) {
    return occupati(g, p) > capienza(g, p) && !(scenaDi(g, p.scena).confrontation && p.confronto);
  }
  function sceltePosto(g, p) {
    const out = [];
    const nuova = p.prende?.cosa;
    const liberi = capienza(g, p) - occupati(g, p);
    for (const [id, n] of Object.entries(p.cose)) {
      const posti = postiDi(g, id);
      if (n <= 0 || posti === 0) continue;
      if (nuova && liberi + posti < postiDi(g, nuova)) continue;
      out.push({ id: `slot:drop:${id}`, text: g.frasi.dropHere(nomeInFrase(g, p, id)), kind: "slot", available: true, cost: g.frasi.dropCost });
    }
    for (const c of Object.keys(p.compagni)) {
      const nome = nomePersona(g, c);
      if (nuova) {
        if (ciSta(g, p, nuova, c)) out.push({ id: `slot:give:${c}`, text: g.frasi.giveTo(nomeInFrase(g, p, nuova), nome), kind: "slot", available: true });
        continue;
      }
      for (const [id, n] of Object.entries(p.cose)) {
        if (n > 0 && postiDi(g, id) > 0 && ciSta(g, p, id, c)) out.push({ id: `slot:give:${c}:${id}`, text: g.frasi.giveTo(nomeInFrase(g, p, id), nome), kind: "slot", available: true });
      }
    }
    if (nuova) out.push({ id: "slot:none", text: g.frasi.dontTake(nomeInFrase(g, p, nuova)), kind: "slot", available: true });
    return out;
  }
  function scelteAutomatiche(g, p, scena) {
    const out = [];
    if (p.ritento && p.ritento.verso === scena.id && p.ritento.scena !== scena.id) {
      out.push({ id: "retry", text: g.frasi.retry(nomeOre(g, 1)), kind: "retry", available: true, retries: p.ritento.scelta });
    }
    if (tranquillo(g, p)) {
      for (const d of g.storia.deductions) {
        if (p.notizie[d.clue]) continue;
        if (d.from.every((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `deduce:${d.id}`, text: g.frasi.putTogether(nomeOre(g, 1)), kind: "deduce", available: true });
      }
      for (const c of g.storia.beliefs) {
        if (p.convinzioni[c.id] !== "salda") continue;
        if (c.doubtedBy.some((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `rethink:${c.id}`, text: g.frasi.rethink(c.text, nomeOre(g, 1)), kind: "rethink", available: true });
      }
    }
    const buio = proprietaAttive(g, p).some((x) => x.def.cancelledBy && !x.annullata);
    for (const c of g.storia.combinations) {
      if (haCosa(p, c.item)) continue;
      if (g.storia.items.find((o) => o.id === c.item)?.properties?.includes("luce") && !buio) continue;
      if (c.from.every((x) => usa(g, p, x))) out.push({ id: `combine:${c.id}`, text: c.hours > 0 ? g.frasi.withHours(c.text, nomeOre(g, c.hours)) : c.text, textKey: chiaveDi(g, c), kind: "combine", available: true });
    }
    for (const { cosa } of coseQui(g, p)) {
      const forza = forzaPer(g, p, cosa);
      const posti = postiDi(g, cosa);
      const costa = !ciSta(g, p, cosa) ? g.frasi.noRoomCost : posti > 0 ? g.frasi.occupies(posti) : void 0;
      out.push({
        id: `take:${cosa}`,
        text: g.frasi.take(nomeInFrase(g, p, cosa)),
        kind: "take",
        available: forza.ok,
        ...forza.ok ? {} : { requiresText: forza.manca, closedBy: "strength" },
        ...costa ? { cost: costa } : {}
      });
    }
    out.push(...domande(g, p));
    return out;
  }
  function argomentiTuoi(g, p) {
    return (g.storia.topics ?? []).filter((a2) => g.storia.clues.some((n) => n.topic === a2.id && p.notizie[n.id])).map((a2) => a2.id);
  }
  function rispostaDi(g, p, persona, argomento) {
    const def = g.storia.people.find((x) => x.id === persona);
    const nonSa = { chiave: "non sa", testo: def.dontKnow ?? g.frasi.dontKnow, effetti: [], come: "dontKnow", ...def.dontKnow ? { textKey: chiaveDi(g, def, "dontKnow") } : {} };
    const i = (def.answers ?? []).findIndex((r2) => r2.topic === argomento && (!r2.if || holds(g, p, r2.if)));
    if (i < 0) return nonSa;
    const r = def.answers[i];
    if (dim(p, persona, "trust") >= (r.trust ?? 2)) return { chiave: String(i), testo: r.text, effetti: r.effects ?? [], come: "full", textKey: chiaveDi(g, r) };
    if (r.guarded) return { chiave: `${i}:meno`, testo: r.guarded.text, effetti: r.guarded.effects ?? [], come: "guarded", textKey: chiaveDi(g, r.guarded) };
    return nonSa;
  }
  function domande(g, p) {
    const argomenti = argomentiTuoi(g, p);
    if (!argomenti.length) return [];
    const out = [];
    for (const x of g.storia.people) {
      if (!x.answers?.length || doveSta(g, p, x.id) !== p.scena) continue;
      for (const a2 of argomenti) {
        const arg = g.storia.topics.find((y) => y.id === a2);
        if (arg.person === x.id || p.chiesti[`${x.id}:${a2}`] === rispostaDi(g, p, x.id, a2).chiave) continue;
        out.push({ id: `ask:${x.id}:${a2}`, text: g.frasi.ask(nomePersonaInFrase(g, x.id), arg.text), kind: "ask", available: true, person: x.id, topic: a2 });
      }
    }
    return out;
  }
  function prendiDaTerra(g, p, id, eventi) {
    const n = p.posate[p.scena]?.[id] ?? 0;
    if (n <= 0) throw new Error(`Qui non c'\xE8: ${id}`);
    delete p.posate[p.scena][id];
    p.cose[id] = (p.cose[id] ?? 0) + n;
    delete p.prende;
    eventi.push({ kind: "item", text: g.frasi.itemTaken(nomeInFrase(g, p, id)), data: datiCosa(g, p, id, "taken", n) });
  }
  function risolviPosto(g, p, id, eventi) {
    const resta = { verso: p.scena, tempo: 0 };
    const v = sceltePosto(g, p).find((x) => x.id === id);
    if (!v) throw new Error(`Scelta inesistente: ${id}`);
    const nuova = p.prende?.cosa;
    const [, azione, a2, b] = id.split(":");
    if (azione === "none") {
      delete p.prende;
      return resta;
    }
    if (azione === "drop") {
      const n2 = p.cose[a2];
      delete p.cose[a2];
      posa(g, p, a2, n2, eventi);
      if (nuova && ciSta(g, p, nuova)) prendiDaTerra(g, p, nuova, eventi);
      return resta;
    }
    const cosa = b ?? nuova;
    const c = p.compagni[a2];
    c.cose ?? (c.cose = {});
    let n;
    if (b) {
      n = p.cose[b];
      delete p.cose[b];
    } else {
      n = p.posate[p.scena][cosa];
      delete p.posate[p.scena][cosa];
      delete p.prende;
    }
    c.cose[cosa] = (c.cose[cosa] ?? 0) + n;
    eventi.push({ kind: "item", text: g.frasi.itemCarriedBy(nomePersona(g, a2), nomeInFrase(g, p, cosa)), data: datiCosa(g, p, cosa, "carried", n, { companion: a2 }) });
    return resta;
  }
  function view(g, p) {
    normalizza(p);
    const scena = scenaDi(g, p.scena);
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const scelte = [];
    let confronto;
    let sospeso;
    if (!p.finita && scena.confrontation && p.confronto) {
      const c = p.confronto;
      const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
      confronto = { opponent: avv.name, opponentId: avv.id, nature: g.frasi.nature[avv.nature], cover: g.frasi.grades[c.esposizione], grade: c.esposizione, window: c.esposizione === 2 && !c.inDifesa, defending: c.inDifesa };
    }
    if (p.finita) {
    } else if (p.quasi) {
      const q = p.quasi;
      const azione = g.scene.get(q.scena)?.choices?.find((x) => x.id === q.scelta)?.text ?? q.scelta;
      sospeso = { kind: "almost", text: g.frasi.almostPending, check: { scene: q.scena, choice: q.scelta, action: azione, grade: q.grado } };
      scelte.push(...scelteQuasi(g, p));
    } else if (p.ripensa) {
      const c = g.storia.beliefs.find((x) => x.id === p.ripensa);
      sospeso = { kind: "rethink", text: g.frasi.rethinkPending(c.text) };
      scelte.push({ id: "rethink:letGo", text: c.letGo.text, textKey: chiaveDi(g, c.letGo), kind: "rethink", available: true });
      scelte.push({ id: "rethink:keep", text: c.keep.text, textKey: chiaveDi(g, c.keep), kind: "rethink", available: true });
    } else if (p.prende || sovraccarico(g, p)) {
      sospeso = p.prende ? { kind: "slot", text: g.frasi.noRoomPending(nomeInFrase(g, p, p.prende.cosa)) } : { kind: "slot", text: g.frasi.tooMuchPending(occupati(g, p), capienza(g, p)) };
      scelte.push(...sceltePosto(g, p));
    } else if (scena.confrontation && p.confronto) {
      const c = p.confronto;
      const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
      if (c.inDifesa) {
        for (const capId of g.amb.defense) {
          const cap = capDi(g, capId);
          const imp = impedimento(g, p, capId);
          const quadro = checkFrame(g, p, { azione: g.frasi.defendAction(cap.name), capacita: capId, soglia: avv.defenseThreshold, posta: postaAvversario(g, avv.id, c.ultimoGrado), mortale: armaUccide(g, avv.id, c.ultimoGrado), chiave: `${scena.id}:difesa`, gradoFisso: { testo: g.frasi.lastGrade, grado: c.ultimoGrado } });
          scelte.push({ id: `defend:${capId}`, text: g.frasi.defendWith(cap.name), kind: "defend", available: !imp, requiresText: imp, closedBy: imp ? "wound" : void 0, frame: quadro });
        }
        if (!scelte.some((s) => s.available)) {
          scelte.push({ id: "takeHit", text: g.frasi.takeHit(postaAvversario(g, avv.id, c.ultimoGrado)), kind: "defend", available: true });
        }
      } else if (c.esposizione === 2) {
        for (const f of scena.confrontation.endings) scelte.push({ id: `end:${f.id}`, text: f.text, textKey: chiaveDi(g, f), kind: "window", available: true, ...f.noReturn ? { noReturn: true } : {} });
      } else {
        for (const pd of avv.weakPoints) {
          const aperta = !pd.requires || holds(g, p, pd.requires);
          if (!aperta && !pd.requiresText) continue;
          const imp = impedimento(g, p, pd.skill);
          const posta = g.frasi.weakPointStake(postaAvversario(g, avv.id, 2), pd.grades);
          const quadro = checkFrame(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta, mortale: armaUccide(g, avv.id, 2), chiave: `${scena.id}:debole:${pd.id}` });
          scelte.push({ id: `weak:${pd.id}`, text: pd.text, textKey: chiaveDi(g, pd), kind: "check", available: aperta && !imp, requiresText: aperta ? imp : pd.requiresText, closedBy: !aperta ? "requirement" : imp ? "wound" : void 0, frame: quadro });
        }
        const parl = scena.confrontation.talk;
        if (parl && !c.parlato) {
          const aperta = !parl.requires || holds(g, p, parl.requires);
          const quadro = checkFrame(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: g.frasi.talkStake, chiave: `${scena.id}:parlare`, unColpoSolo: true, esitoRiesci: parl.success });
          scelte.push({ id: "talk", text: parl.text, textKey: chiaveDi(g, parl), kind: "talk", available: aperta, requiresText: aperta ? void 0 : parl.requiresText, closedBy: aperta ? void 0 : "requirement", frame: quadro });
        }
        scelte.push({ id: "leave", text: scena.confrontation.leave.text, textKey: chiaveDi(g, scena.confrontation.leave), kind: "leave", available: true, fallback: true });
      }
    } else {
      scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id === "retry"));
      scelte.push(...scelteScritte(g, p, scena));
      scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id !== "retry"));
    }
    return {
      scene: { id: scena.id, title: scena.title, titleKey: chiaveDi(g, scena, "title"), text: testoDi(g, p, scena.text), textKeys: chiaviDelTesto(g, p, scena), place: luogo.name, period: mom.name, presentation: scena.presentation },
      status: statoVista(g, p),
      memory: memoriaVista(g, p),
      confrontation: confronto,
      pending: sospeso,
      choices: scelte,
      ending: p.finita ? FINALE[p.finita.tipo] : void 0
    };
  }
  function tira(g, p, q, chi, eventi) {
    const r = q.odds;
    const t = rollTwoDice(p.rng);
    p.rng = t.stato;
    const totale = t.totale + r.bonus;
    const margine = totale - r.threshold;
    const f = bandOf(margine);
    eventi.push({
      kind: "roll",
      text: g.frasi.rolled(q.action, t.dadi, r.bonus, totale, r.threshold, f, q.grade),
      data: { dice: t.dadi, bonus: r.bonus, total: totale, threshold: r.threshold, margin: margine, band: f, grade: q.grade, action: q.action, ...chi }
    });
    return f;
  }
  function esito(g, eventi, fascia, grado, result, come) {
    eventi.push({ kind: "outcome", text: g.frasi.outcome(fascia, grado, come), data: { band: fascia, grade: grado, result, how: come } });
  }
  function consumaPreparazioni(g, p) {
    p.preparazioni = p.preparazioni.filter((x) => g.amb.preparations.find((d) => d.id === x.id)?.duration !== "check");
  }
  function mostraCrescita(g, p, capacita, tentativi, fascia, eventi) {
    const prima = p.primaVolta[capacita];
    if (prima === void 0) p.primaVolta[capacita] = { tentativi, fascia };
    else {
      eventi.push({ kind: "growth", text: g.frasi.compared(capDi(g, capacita).name, fascia, tentativi, prima.fascia, prima.tentativi), data: { change: "compared", skill: capacita, attempts: tentativi, band: fascia, first: { attempts: prima.tentativi, band: prima.fascia } } });
    }
  }
  function costoOttenuto(g, p, grado, pr, dove, eventi) {
    let tempo = 0;
    if (grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (grado === 2) {
      if (pr?.price) {
        eventi.push({ kind: "price", text: g.frasi.price(pr.price.text), textKey: chiaveDi(g, pr.price), data: { price: "written", ...dove } });
        tempo += applica(g, p, pr.price.effects, eventi);
      } else tempo += prezzoPredefinito(g, p, eventi);
    }
    return tempo;
  }
  function rovescio(g, p, capacita, pr, usati, eventi, attore) {
    const cap = capDi(g, capacita);
    let tempo = 0;
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (!attore) {
      for (const l of g.amb.strains) if (l.risesWith.includes("reversal") && l.domains.includes(cap.domain)) tempo += applica(g, p, [{ strain: l.id, amount: 1 }], eventi);
    }
    for (const def of g.amb.preparations) if (def.duration === "item" && def.item && haCosa(p, def.item)) tempo += applica(g, p, [{ item: def.item, amount: -1 }], eventi);
    for (const id of usati) rompi(g, p, id, eventi);
    const effetti = pr.reversal?.effects ?? [];
    if (attore) {
      for (const e of effetti) if ("wound" in e) ferisciCompagno(g, p, attore, e.wound.name, e.wound.severity, e.wound.domain, eventi);
      tempo += applica(g, p, effetti.filter((e) => !("wound" in e)), eventi);
    } else tempo += applica(g, p, effetti, eventi);
    return tempo;
  }
  function dopoAiuto(g, p, pr, rovesciata, eventi, modo) {
    const [tipo, chi] = (modo ?? "").split(":");
    const aiutante = tipo === "help" ? chi : pr.helper;
    if (aiutante && puoAiutare(p, aiutante)) {
      cambiaPersona(g, p, aiutante, { debt: -1 }, eventi, g.frasi.because.helped, { because: "helped" });
      if (rovesciata) cambiaPersona(g, p, aiutante, { grudge: 1 }, eventi, g.frasi.because.dragged, { because: "dragged" });
    }
    if (tipo === "by" && rovesciata) cambiaPersona(g, p, chi, { grudge: 1 }, eventi, g.frasi.because.paid, { because: "paid" });
  }
  function risolviProva(g, p, scena, s, q, eventi, modo) {
    const pr = s.check;
    const chiave = `${scena.id}:${s.id}`;
    const spec = specDi(scena, s, modo);
    const attore = spec.attore;
    const cap = capDi(g, pr.skill);
    const usati = attrezzi(g, p, cap.id, voceDi(g, pr.threshold).kinds ?? []);
    p.tentativi[chiave] = (p.tentativi[chiave] ?? 0) + 1;
    const chi = { skill: cap.id, ...attore ? { actor: attore } : {} };
    const fascia = q.odds.noRoll ? "success" : tira(g, p, q, chi, eventi);
    if (q.odds.noRoll) eventi.push({ kind: "noRoll", text: g.frasi.noRoll(s.text), data: { grade: q.grade, action: s.text, ...chi } });
    consumaPreparazioni(g, p);
    if (pr.oneShot) p.usate[chiave] = true;
    if (g.amb.socialSkills.fear.includes(cap.id) && pr.person && (fascia === "full" || fascia === "success")) cambiaPersona(g, p, pr.person, { fear: 1, grudge: 1 }, eventi, g.frasi.because.threatened, { because: "threatened" });
    if (fascia === "almost") {
      p.quasi = { tipo: "prova", modo, scena: scena.id, scelta: s.id, grado: q.grade, capacita: cap.id, chiave };
      esito(g, eventi, fascia, q.grade, "pending", g.frasi.how.pending);
      return { verso: scena.id, tempo: 0 };
    }
    if (fascia === "full" || fascia === "success") {
      let tempo2 = 0;
      if (!attore) {
        tacca(g, p, cap.id, eventi);
        mostraCrescita(g, p, cap.id, p.tentativi[chiave], fascia, eventi);
      }
      delete p.tentativi[chiave];
      esito(g, eventi, fascia, q.grade, "success", attore ? g.frasi.how.companionSuccess(nomePersona(g, attore)) : g.frasi.how.success);
      tempo2 += costoOttenuto(g, p, q.grade, pr, { scene: scena.id, choice: s.id }, eventi);
      if (fascia === "full") tempo2 -= dono(g, p, pr, s, { scene: scena.id, choice: s.id }, eventi);
      dopoAiuto(g, p, pr, false, eventi, modo);
      tempo2 += applica(g, p, pr.success.effects, eventi);
      return { verso: pr.success.goTo, tempo: tempo2 };
    }
    let tempo = 0;
    esito(g, eventi, fascia, q.grade, q.grade === 2 ? "reversal" : "failure", q.grade === 2 ? g.frasi.how.reversal : q.grade === 1 ? g.frasi.how.failureInSight : g.frasi.how.failureCovered);
    tempo += applica(g, p, [{ clue: pr.failure.clue }], eventi);
    for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.onFirstFailure) passaStatoAnimo(g, p, st.id, eventi);
    for (const id of usati) if (g.storia.items.find((o) => o.id === id)?.fragile) rompi(g, p, id, eventi);
    if (q.grade === 2) {
      if (!pr.reversal) throw new Error(`La prova ${chiave} \xE8 allo scoperto e non ha un rovescio.`);
      tempo += rovescio(g, p, cap.id, pr, usati, eventi, attore);
      dopoAiuto(g, p, pr, true, eventi, modo);
      return { verso: pr.reversal.goTo, tempo };
    }
    if (q.grade === 1) {
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      tempo += complicazione(g, p, eventi);
    }
    tempo += applica(g, p, pr.failure.effects, eventi);
    dopoAiuto(g, p, pr, false, eventi, modo);
    if (!pr.oneShot) p.ritento = { scena: scena.id, scelta: s.id, verso: pr.failure.goTo };
    return { verso: pr.failure.goTo, tempo };
  }
  function dono(g, p, pr, s, dove, eventi) {
    if (pr.bonus) {
      eventi.push({ kind: "bonus", text: g.frasi.bonus(pr.bonus.text), textKey: chiaveDi(g, pr.bonus), data: { bonus: "written", ...dove } });
      applica(g, p, pr.bonus.effects, eventi);
      return 0;
    }
    if (!p.notizie[pr.failure.clue]) {
      eventi.push({ kind: "bonus", text: g.frasi.bonusClue, data: { bonus: "clue" } });
      applica(g, p, [{ clue: pr.failure.clue }], eventi);
      return 0;
    }
    const ore = (s.effects ?? []).reduce((n, e) => n + ("time" in e ? e.time : 0), 0);
    if (ore > 0) {
      eventi.push({ kind: "bonus", text: g.frasi.bonusHour, data: { bonus: "hour" } });
      return 1;
    }
    return 0;
  }
  function risolviQuasi(g, p, id, eventi) {
    const q = p.quasi;
    delete p.quasi;
    const scena = scenaDi(g, q.scena);
    const resta = { verso: scena.id, tempo: 0 };
    if (q.tipo === "difesa") return risolviQuasiDifesa(g, p, id, eventi);
    if (q.tipo === "debole" || q.tipo === "parlare") {
      const c = p.confronto;
      const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
      if (id === "almost:giveUp") {
        esito(g, eventi, "almost", q.grado, "giveUp", g.frasi.how.giveUpFight);
        if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
        if (avv.nature === "advances") reazione(g, p, scena, false, eventi);
        return resta;
      }
      const su = Math.min(2, q.grado + 1);
      esito(g, eventi, "almost", q.grado, "all", g.frasi.how.exposed(su));
      c.ultimoGrado = su;
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      tacca(g, p, q.capacita, eventi);
      if (q.tipo === "parlare") {
        const parl = scena.confrontation.talk;
        return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
      }
      const pd = avv.weakPoints.find((x) => `${scena.id}:debole:${x.id}` === q.chiave);
      return scopri(g, p, scena, pd.grades, eventi);
    }
    const s = (scena.choices ?? []).find((x) => x.id === q.scelta);
    const pr = s.check;
    const usati = [];
    const attore = q.modo?.startsWith("by:") ? q.modo.slice("by:".length) : void 0;
    if (id === "almost:all") {
      if (!tuttoPossibile(g, pr, q.grado)) throw new Error("Allo scoperto non si pu\xF2 prendere tutto, se tutto \xE8 la fine della storia.");
      if (!attore) tacca(g, p, q.capacita, eventi);
      delete p.tentativi[q.chiave];
      dopoAiuto(g, p, pr, q.grado === 2, eventi, q.modo);
      if (q.grado < 2) {
        esito(g, eventi, "almost", q.grado, "all", g.frasi.how.all);
        let tempo2 = costoOttenuto(g, p, 2, pr, { scene: scena.id, choice: s.id }, eventi);
        tempo2 += applica(g, p, pr.success.effects, eventi);
        return { verso: pr.success.goTo, tempo: tempo2 };
      }
      esito(g, eventi, "almost", q.grado, "allReversal", g.frasi.how.allReversal);
      const dentro = (scenaDi(g, pr.success.goTo).onEnter ?? []).filter((e) => !("time" in e));
      let tempo = applica(g, p, [...pr.success.effects ?? [], ...dentro], eventi);
      tempo += rovescio(g, p, q.capacita, pr, usati, eventi, attore);
      return { verso: pr.reversal.goTo, tempo };
    }
    if (id === "almost:half") {
      const m = pr.half;
      if (!m) throw new Error("Questa prova non ha una met\xE0.");
      esito(g, eventi, "almost", q.grado, "half", g.frasi.how.half);
      delete p.tentativi[q.chiave];
      let tempo = costoOttenuto(g, p, q.grado, pr, { scene: scena.id, choice: s.id }, eventi);
      if ("fallback" in m) {
        const r = (scena.choices ?? []).find((x) => x.id === m.fallback);
        tempo += applica(g, p, (r.effects ?? []).filter(dona), eventi);
        return { verso: r.goTo ?? scena.id, tempo };
      }
      tempo += applica(g, p, m.effects, eventi);
      return { verso: m.goTo, tempo };
    }
    if (id === "almost:giveUp") {
      esito(g, eventi, "almost", q.grado, "giveUp", g.frasi.how.giveUp);
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      return { verso: scena.id, tempo: applica(g, p, [{ clue: pr.failure.clue }], eventi) };
    }
    throw new Error(`Scelta del Quasi inesistente: ${id}`);
  }
  function risolviQuasiDifesa(g, p, id, eventi) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
    const arma = g.amb.weapons.find((a2) => a2.id === avv.danger.weapon);
    const resta = { verso: c.scena, tempo: 0 };
    if (id === "almost:graze") {
      const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
      const lieve = { death: "mortal", mortal: "serious", serious: "light", light: null }[gr];
      esito(g, eventi, "almost", c.ultimoGrado, "graze", g.frasi.how.graze);
      if (lieve) ferisci(g, p, g.frasi.grazingBlow(arma.name), lieve, arma.hits, arma.kind, eventi, arma.scar);
      else eventi.push({ kind: "wound", text: g.frasi.barelyTouched, data: { change: "unhurt" } });
      return resta;
    }
    if (id === "almost:loseGround") {
      esito(g, eventi, "almost", c.ultimoGrado, "loseGround", g.frasi.how.loseGround);
      if (avv.loss) {
        eventi.push({ kind: "price", text: avv.loss.text, textKey: chiaveDi(g, avv.loss), data: { price: "loss", opponent: avv.id } });
        return { verso: c.scena, tempo: applica(g, p, avv.loss.effects, eventi) };
      }
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      return resta;
    }
    throw new Error(`Scelta del Quasi inesistente: ${id}`);
  }
  function scopri(g, p, scena, gradi, eventi) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
    c.esposizione = Math.min(2, c.esposizione + gradi);
    eventi.push({ kind: "confrontation", text: g.frasi.opponentIs(avv.name, c.esposizione), data: { opponent: avv.id, grade: c.esposizione, change: "exposed" } });
    if (c.esposizione === 2) eventi.push({ kind: "confrontation", text: g.frasi.window, data: { opponent: avv.id, grade: c.esposizione, change: "window" } });
    else reazione(g, p, scena, false, eventi);
    return { verso: scena.id, tempo: 0 };
  }
  function reazione(g, p, scena, fallita, eventi) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
    if (avv.nature === "withdraws") {
      if (fallita && c.esposizione > c.partenza) {
        c.esposizione = c.esposizione - 1;
        eventi.push({ kind: "confrontation", text: g.frasi.opponentCovers(avv.name, c.esposizione), data: { opponent: avv.id, grade: c.esposizione, change: "covered" } });
      }
      if (fallita && c.ultimoGrado === 2) {
        if (avv.danger.weapon) {
          c.inDifesa = true;
          eventi.push({ kind: "confrontation", text: g.frasi.opponentAttacks(avv.name), data: { opponent: avv.id, grade: c.esposizione, change: "attacks" } });
        } else if (avv.danger.social && scena.confrontation?.ifCaught) {
          eventi.push({ kind: "confrontation", text: g.frasi.opponentDanger(avv.name, avv.danger.social), data: { opponent: avv.id, grade: c.esposizione, change: "danger" } });
          p.deviazione = scena.confrontation.ifCaught;
        }
      }
    } else {
      if (c.esposizione < 2) c.esposizione = c.esposizione + 1;
      eventi.push({ kind: "confrontation", text: g.frasi.opponentAdvances(avv.name, c.esposizione), data: { opponent: avv.id, grade: c.esposizione, change: "advances" } });
      if (c.esposizione >= 1 && avv.danger.weapon) {
        c.inDifesa = true;
        eventi.push({ kind: "confrontation", text: g.frasi.opponentStrikes(avv.name), data: { opponent: avv.id, grade: c.esposizione, change: "attacks" } });
      }
    }
  }
  function agisciConfronto(g, p, scena, id, eventi) {
    const c = p.confronto;
    const conf = scena.confrontation;
    const avv = g.amb.opponents.find((a2) => a2.id === c.avversario);
    const resta = { verso: scena.id, tempo: 0 };
    if (id.startsWith("defend:") || id === "takeHit") {
      if (!c.inDifesa) throw new Error("Non c'\xE8 niente da cui difendersi.");
      const capId = id.slice("defend:".length);
      const v = view(g, p).choices.find((x) => x.id === id);
      if (!v || !v.available || id !== "takeHit" && !v.frame) throw new Error(`Difesa non disponibile: ${capId}`);
      const f = id === "takeHit" ? "failure" : tira(g, p, v.frame, { skill: capId }, eventi);
      c.inDifesa = false;
      const arma = g.amb.weapons.find((a2) => a2.id === avv.danger.weapon);
      if (c.ultimoGrado === 0) {
        esito(g, eventi, f, 0, "avoided", g.frasi.how.outOfReach);
        return resta;
      }
      if (f === "full" || f === "success") {
        tacca(g, p, capId, eventi);
        esito(g, eventi, f, c.ultimoGrado, "avoided", f === "full" ? g.frasi.how.avoidedFull : g.frasi.how.avoided);
        aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
        if (f === "full") return scopri(g, p, scena, 1, eventi);
        return resta;
      }
      if (f === "almost") {
        p.quasi = { tipo: "difesa", scena: scena.id, scelta: id, grado: c.ultimoGrado, capacita: capId, chiave: `${scena.id}:difesa` };
        esito(g, eventi, f, c.ultimoGrado, "pending", g.frasi.how.pending);
        return resta;
      }
      const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
      esito(g, eventi, f, c.ultimoGrado, "hit", g.frasi.how.hit);
      ferisci(g, p, g.frasi.blow(arma.name), gr, arma.hits, arma.kind, eventi, arma.scar);
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      return resta;
    }
    if (id.startsWith("end:")) {
      if (c.esposizione !== 2 || c.inDifesa) throw new Error("La finestra non \xE8 aperta.");
      const f = conf.endings.find((x) => `end:${x.id}` === id);
      if (!f) throw new Error(`Fine inesistente: ${id}`);
      return { verso: f.goTo, tempo: applica(g, p, f.effects, eventi) };
    }
    if (c.inDifesa) throw new Error("Prima devi difenderti.");
    if (c.esposizione === 2) throw new Error("La finestra \xE8 aperta: scegli come finisce.");
    if (id === "leave") return { verso: conf.leave.goTo, tempo: applica(g, p, conf.leave.effects, eventi) };
    if (id === "talk") {
      const parl = conf.talk;
      if (!parl || c.parlato) throw new Error("Non puoi pi\xF9 parlare.");
      if (parl.requires && !holds(g, p, parl.requires)) throw new Error("Scelta chiusa.");
      const q = checkFrame(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "", chiave: `${scena.id}:parlare`, unColpoSolo: true });
      c.parlato = true;
      c.ultimoGrado = q.grade;
      const f = tira(g, p, q, { skill: parl.skill }, eventi);
      consumaPreparazioni(g, p);
      if (f === "almost") {
        p.quasi = { tipo: "parlare", scena: scena.id, scelta: "talk", grado: q.grade, capacita: parl.skill, chiave: `${scena.id}:parlare` };
        esito(g, eventi, f, q.grade, "pending", g.frasi.how.pending);
        return resta;
      }
      if (q.grade >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (f === "full" || f === "success") {
        esito(g, eventi, f, q.grade, "success", g.frasi.how.listens);
        tacca(g, p, parl.skill, eventi);
        return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
      }
      esito(g, eventi, f, q.grade, "failure", g.frasi.how.wontListen);
      reazione(g, p, scena, true, eventi);
      return resta;
    }
    if (id.startsWith("weak:")) {
      const pd = avv.weakPoints.find((x) => `weak:${x.id}` === id);
      if (!pd) throw new Error(`Punto debole inesistente: ${id}`);
      if (pd.requires && !holds(g, p, pd.requires)) throw new Error("Scelta chiusa.");
      if (impedimento(g, p, pd.skill)) throw new Error("Una ferita te lo impedisce.");
      const chiave = `${scena.id}:debole:${pd.id}`;
      const q = checkFrame(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta: "", chiave });
      c.ultimoGrado = q.grade;
      const f = tira(g, p, q, { skill: pd.skill }, eventi);
      consumaPreparazioni(g, p);
      if (f === "almost") {
        p.quasi = { tipo: "debole", scena: scena.id, scelta: id, grado: q.grade, capacita: pd.skill, chiave };
        esito(g, eventi, f, q.grade, "pending", g.frasi.how.pending);
        return resta;
      }
      if (q.grade >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (f === "full" || f === "success") {
        tacca(g, p, pd.skill, eventi);
        esito(g, eventi, f, q.grade, "success", f === "full" ? g.frasi.how.uncoveredFull : g.frasi.how.uncovered);
        return scopri(g, p, scena, pd.grades + (f === "full" ? 1 : 0), eventi);
      }
      esito(g, eventi, f, q.grade, "failure", g.frasi.how.notUncovered);
      reazione(g, p, scena, true, eventi);
      return resta;
    }
    return null;
  }
  function entra(g, p, verso, eventi) {
    const primaLuogo = luogoDi(g, p).id;
    const da = p.scena;
    p.scena = verso;
    const scena = scenaDi(g, verso);
    eventi.push({ kind: "scene", text: "", data: { from: da, to: verso, fromPlace: primaLuogo, toPlace: scena.place } });
    if (scena.place !== primaLuogo) p.preparazioni = p.preparazioni.filter((x) => !x.luogo);
    p.visitati[scena.place] = true;
    p.taccheScena = {};
    if (p.ritento && p.ritento.verso !== verso && p.ritento.scena !== verso) delete p.ritento;
    if (scena.confrontation) {
      const avv = g.amb.opponents.find((a2) => a2.id === scena.confrontation.opponent);
      if (!p.confronto || p.confronto.scena !== verso) {
        p.confronto = { scena: verso, avversario: avv.id, esposizione: avv.cover, partenza: avv.cover, ultimoGrado: 0, parlato: false, inDifesa: false };
      }
    } else delete p.confronto;
    if (luogoDi(g, p).quiet) {
      for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.inQuietPlace) passaStatoAnimo(g, p, st.id, eventi);
    }
    const tempo = applica(g, p, scena.onEnter, eventi);
    if (tempo) avanza(g, p, tempo, eventi);
    if (scena.ending) p.finita = { tipo: { victory: "vittoria", defeat: "sconfitta", death: "morte" }[scena.ending.kind] };
  }
  function seguiDeviazione(g, p, eventi) {
    for (let giri = 0; p.deviazione && !p.finita && giri < 20; giri++) {
      const verso = p.deviazione;
      delete p.deviazione;
      delete p.quasi;
      delete p.ripensa;
      delete p.prende;
      if (verso !== p.scena) entra(g, p, verso, eventi);
    }
    if (p.finita) delete p.deviazione;
  }
  function agisciAutomatica(g, p, scena, id, eventi) {
    const v = scelteAutomatiche(g, p, scena).find((x) => x.id === id);
    if (!v) return null;
    if (id === "retry") return { verso: p.ritento.scena, tempo: 0 };
    if (id.startsWith("deduce:")) {
      const d = g.storia.deductions.find((x) => `deduce:${x.id}` === id);
      eventi.push({ kind: "text", text: d.text, textKey: chiaveDi(g, d) });
      applica(g, p, [{ clue: d.clue }], eventi);
      return { verso: scena.id, tempo: 1 };
    }
    if (id.startsWith("rethink:")) {
      p.ripensa = id.slice("rethink:".length);
      return { verso: scena.id, tempo: 1 };
    }
    if (id.startsWith("combine:")) {
      const c = g.storia.combinations.find((x) => `combine:${x.id}` === id);
      for (const x of c.consumes ?? []) applica(g, p, [{ item: x, amount: -1 }], eventi);
      applica(g, p, [{ item: c.item, amount: 1 }], eventi);
      return { verso: scena.id, tempo: c.hours };
    }
    if (id.startsWith("ask:")) {
      const persona = v.person, argomento = v.topic;
      const r = rispostaDi(g, p, persona, argomento);
      p.chiesti[`${persona}:${argomento}`] = r.chiave;
      eventi.push({ kind: "answer", text: r.testo, textKey: r.textKey, data: { person: persona, topic: argomento, answer: r.come } });
      return { verso: scena.id, tempo: applica(g, p, r.effetti, eventi) };
    }
    if (id.startsWith("take:")) {
      if (!v.available) throw new Error(`Non puoi prenderla: ${v.requiresText}`);
      const cosa = id.slice("take:".length);
      if (ciSta(g, p, cosa)) prendiDaTerra(g, p, cosa, eventi);
      else p.prende = { cosa, scena: scena.id };
      return { verso: scena.id, tempo: 0 };
    }
    return null;
  }
  function risolviRipensa(g, p, id, eventi) {
    const c = g.storia.beliefs.find((x) => x.id === p.ripensa);
    delete p.ripensa;
    if (id === "rethink:letGo") {
      delete p.convinzioni[c.id];
      eventi.push({ kind: "belief", text: g.frasi.beliefLetGo(c.text), textKey: chiaveDi(g, c), data: { belief: c.id, change: "letGo" } });
      return { verso: p.scena, tempo: applica(g, p, c.letGo.effects, eventi) };
    }
    if (id === "rethink:keep") {
      p.convinzioni[c.id] = "in dubbio";
      eventi.push({ kind: "belief", text: g.frasi.beliefKept(c.text), textKey: chiaveDi(g, c), data: { belief: c.id, change: "kept" } });
      return { verso: p.scena, tempo: applica(g, p, c.keep.effects, eventi) };
    }
    throw new Error(`Scelta inesistente: ${id}`);
  }
  function passHours(g, p0, ore) {
    const p = clona(p0);
    normalizza(p);
    const eventi = [];
    avanza(g, p, ore, eventi);
    seguiDeviazione(g, p, eventi);
    return { game: p, events: eventi };
  }
  function jumpTo(g, p0, scena, fatti = {}) {
    scenaDi(g, scena);
    const p = clona(p0);
    p.scena = scena;
    Object.assign(p.fatti, fatti);
    return p;
  }
  function act(g, p0, sceltaId) {
    const p = normalizza(clona(p0));
    const eventi = [];
    if (p.finita) throw new Error("La partita \xE8 finita.");
    const scena = scenaDi(g, p.scena);
    let uscita = null;
    if (p.quasi) {
      if (!sceltaId.startsWith("almost:")) throw new Error("Prima scegli come va a finire il Quasi.");
      uscita = risolviQuasi(g, p, sceltaId, eventi);
    } else if (p.ripensa) {
      uscita = risolviRipensa(g, p, sceltaId, eventi);
    } else if (p.prende || sovraccarico(g, p)) {
      if (!sceltaId.startsWith("slot:")) throw new Error("Prima decidi che cosa portare.");
      uscita = risolviPosto(g, p, sceltaId, eventi);
    } else if (sceltaId.startsWith("drop:")) {
      if (scena.confrontation && p.confronto) throw new Error("Nel mezzo di un confronto non si posa niente.");
      const id = sceltaId.slice("drop:".length);
      const n = p.cose[id] ?? 0;
      if (n <= 0) throw new Error(`Non porti: ${id}`);
      delete p.cose[id];
      posa(g, p, id, n, eventi);
      uscita = { verso: scena.id, tempo: 0 };
    } else if (scena.confrontation && p.confronto) {
      uscita = agisciConfronto(g, p, scena, sceltaId, eventi);
    }
    if (!uscita) uscita = agisciAutomatica(g, p, scena, sceltaId, eventi);
    if (!uscita) {
      const [base, modo] = sceltaId.split("@");
      const s = (scena.choices ?? []).find((x) => x.id === base);
      if (!s) throw new Error(`Scelta inesistente: ${sceltaId}`);
      const v0 = scelteScritte(g, p, scena).find((x) => x.id === base);
      const v = modo ? v0?.variants?.find((x) => x.id === sceltaId) : v0;
      if (!v || !v.available) throw new Error(`Scelta non disponibile: ${sceltaId}`);
      if (s.onceOnly) p.usate[`${scena.id}:${s.id}`] = true;
      if (s.check) {
        const q = checkFrame(g, p, specDi(scena, s, modo));
        const nuovoTentativo = q.isRetry ? 1 : 0;
        const tempoScelta = applica(g, p, s.effects, eventi);
        uscita = risolviProva(g, p, scena, s, q, eventi, modo);
        uscita.tempo += tempoScelta + nuovoTentativo;
      } else {
        uscita = { verso: s.goTo ?? scena.id, tempo: applica(g, p, s.effects, eventi) };
      }
    }
    if (uscita.tempo > 0) avanza(g, p, uscita.tempo, eventi);
    if (!p.deviazione && uscita.verso !== p.scena) entra(g, p, uscita.verso, eventi);
    seguiDeviazione(g, p, eventi);
    reagisci(g, p, eventi);
    seguiDeviazione(g, p, eventi);
    return { game: p, events: eventi };
  }

  // strumento/motore/src/salvataggi.ts
  var SAVE_FORMAT = 3;
  var FASCE_DI_PRIMA = { pieno: "full", riesci: "success", quasi: "almost", non: "failure" };
  var MIGRAZIONI = {
    1: (p) => {
      normalizza(p);
    },
    2: (p) => {
      for (const v of Object.values(p.primaVolta ?? {})) v.fascia = FASCE_DI_PRIMA[v.fascia] ?? v.fascia;
      if (p.quasi) {
        p.quasi.scelta = p.quasi.scelta.replace(/^debole:/, "weak:").replace(/^difesa:/, "defend:").replace(/^parlare$/, "talk");
        if (p.quasi.modo) p.quasi.modo = p.quasi.modo.replace(/^fa:/, "by:").replace(/^aiuto:/, "help:");
      }
    }
  };
  function improntaDiPrima(g) {
    const { amb, storia: scritta } = g.originali;
    const storia = structuredClone(completa(amb, scritta));
    for (const s of storia.scenes) for (const c of s.choices ?? []) if (c.id.startsWith("route:")) c.id = `strada:${c.id.slice("route:".length)}`;
    return improntaDi(amb, storia);
  }
  function eInvolucroDiPrima(x) {
    return "formato" in x && "partita" in x;
  }
  function impronta(g) {
    return improntaDi(g.originali.amb, completa(g.originali.amb, g.originali.storia));
  }
  function improntaDi(amb, storia) {
    const t = JSON.stringify({ amb, storia });
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  }
  function save(g, p) {
    return { format: SAVE_FORMAT, story: { id: g.storia.id, fingerprint: impronta(g) }, place: g.scene.get(p.scena)?.place ?? "", game: structuredClone(p) };
  }
  function eUnaPartita(x) {
    return !!x && typeof x === "object" && typeof x.scena === "string" && typeof x.ora === "number";
  }
  function load(g, dati) {
    let s;
    if (dati && typeof dati === "object" && "format" in dati && "game" in dati) s = structuredClone(dati);
    else if (dati && typeof dati === "object" && eInvolucroDiPrima(dati)) {
      const d = structuredClone(dati);
      s = { format: d.formato, story: { id: d.storia.id, fingerprint: d.storia.impronta }, place: d.luogo, game: d.partita };
    } else if (eUnaPartita(dati)) s = { format: 1, story: { id: g.storia.id, fingerprint: "" }, place: "", game: structuredClone(dati) };
    else throw new Error("Non \xE8 un salvataggio di ESPOSIZIONE.");
    if (!eUnaPartita(s.game)) throw new Error("Il salvataggio \xE8 rovinato: dentro non c'\xE8 una partita.");
    if (s.format > SAVE_FORMAT) throw new Error("Questo salvataggio viene da una versione pi\xF9 nuova del gioco: aggiornalo per aprirlo.");
    if (s.story.id !== g.storia.id) throw new Error(`Questo salvataggio \xE8 di un'altra storia (\xAB${s.story.id}\xBB): qui si gioca \xAB${g.storia.title}\xBB.`);
    try {
      return apri(g, s);
    } catch (e) {
      throw new Error("Il salvataggio \xE8 rovinato: la partita dentro non \xE8 intera.", { cause: e });
    }
  }
  function apri(g, s) {
    const p = s.game;
    for (let f = s.format; f < SAVE_FORMAT; f++) MIGRAZIONI[f]?.(p);
    normalizza(p);
    const uguale = s.story.fingerprint === impronta(g) || s.format === 2 && s.story.fingerprint === improntaDiPrima(g);
    const avvisi = uguale ? [] : ripara(g, p, s.place);
    if (!uguale && s.story.fingerprint && !avvisi.length) avvisi.push("La storia \xE8 stata corretta da quando hai salvato: la partita continua da dove eri.");
    if (p.deviazione) {
      seguiDeviazione(g, p, []);
      avvisi.push(`Quando hai salvato era gi\xE0 successo qualcosa che cambia la storia: riparti da \xAB${g.scene.get(p.scena).title}\xBB.`);
    }
    view(g, p);
    return { game: p, notices: avvisi };
  }
  function tieni(r, ok) {
    if (!r) return [];
    const via = Object.keys(r).filter((k) => !ok(k));
    for (const k of via) delete r[k];
    return via;
  }
  function ripara(g, p, luogo) {
    var _a, _b, _c, _d, _e, _f;
    const avvisi = [];
    const s = g.storia, a2 = g.amb;
    const ids = (xs) => new Set((xs ?? []).map((x) => x.id));
    const fatti = ids(s.facts), notizie = ids(s.clues), convinzioni = ids(s.beliefs), cose = ids(s.items), persone = ids(s.people);
    const bugie = ids(s.lies), fili = ids(s.threads), scadenze = ids(s.deadlines), misure = ids(s.measures);
    const capacita = ids(a2.skills), tratti = ids(a2.traits), protezioni = ids(a2.protections), logorii = ids(a2.strains), luoghi = ids(a2.places);
    const stati = new Map((s.states ?? []).map((x) => [x.id, new Set(x.values.map((v) => v.id))]));
    const sceltaC = (scena, scelta) => !!g.scene.get(scena)?.choices?.some((c) => c.id === scelta.split("@")[0]);
    if (!g.scene.has(p.scena)) {
      p.scena = g.ingressi.get(luogo) ?? s.start;
      avvisi.push(`La scena in cui avevi salvato non c'\xE8 pi\xF9: riparti da \xAB${g.scene.get(p.scena).title}\xBB.`);
    }
    let sospeso = false;
    if (p.quasi && (p.quasi.tipo === "prova" ? !sceltaC(p.quasi.scena, p.quasi.scelta) : !g.scene.get(p.quasi.scena)?.confrontation)) {
      delete p.quasi;
      sospeso = true;
    }
    if (p.ritento && (!sceltaC(p.ritento.scena, p.ritento.scelta) || !g.scene.has(p.ritento.verso))) {
      delete p.ritento;
      sospeso = true;
    }
    if (p.confronto && (!g.scene.get(p.confronto.scena)?.confrontation || !a2.opponents.some((x) => x.id === p.confronto.avversario))) {
      delete p.confronto;
      sospeso = true;
    }
    if (p.prende && (!cose.has(p.prende.cosa) || !g.scene.has(p.prende.scena))) {
      delete p.prende;
      sospeso = true;
    }
    if (p.ripensa && !convinzioni.has(p.ripensa)) {
      delete p.ripensa;
      sospeso = true;
    }
    if (p.deviazione && !g.scene.has(p.deviazione)) {
      delete p.deviazione;
      sospeso = true;
    }
    if (sospeso) avvisi.push("Ci\xF2 che avevi in sospeso non c'\xE8 pi\xF9 nella storia: riprendi dalla scena.");
    const via = [
      ...tieni(p.fatti, (k) => fatti.has(k)),
      ...tieni(p.notizie, (k) => notizie.has(k)),
      ...tieni(p.convinzioni, (k) => convinzioni.has(k)),
      ...tieni(p.cose, (k) => cose.has(k)),
      ...tieni(p.riconosciute, (k) => cose.has(k)),
      ...tieni(p.statoCose, (k) => cose.has(k)),
      ...tieni(p.bugie, (k) => bugie.has(k)),
      ...tieni(p.fili, (k) => fili.has(k)),
      ...tieni(p.scadenze, (k) => scadenze.has(k)),
      ...tieni(p.spinte, (k) => scadenze.has(k)),
      ...tieni(p.misure, (k) => misure.has(k)),
      ...tieni(p.livelli, (k) => capacita.has(k)),
      ...tieni(p.tacche, (k) => capacita.has(k)),
      ...tieni(p.tratti, (k) => tratti.has(k)),
      ...tieni(p.protezioni, (k) => protezioni.has(k)),
      ...tieni(p.logorio, (k) => logorii.has(k)),
      ...tieni(p.visitati, (k) => luoghi.has(k)),
      ...tieni(p.compagni, (k) => persone.has(k)),
      ...tieni(p.persone, (k) => persone.has(k)),
      ...Object.values(p.posate).flatMap((x) => tieni(x, (k) => cose.has(k))),
      ...Object.values(p.compagni).flatMap((x) => tieni(x.cose, (k) => cose.has(k))),
      ...tieni(p.mondo, (k) => !!stati.get(k)?.has(p.mondo[k].valore))
    ];
    const umori = p.statiAnimo.filter((x) => !a2.moods.some((m) => m.id === x.id)).map((x) => x.id);
    p.statiAnimo = p.statiAnimo.filter((x) => !umori.includes(x.id));
    const prep = p.preparazioni.filter((x) => !a2.preparations.some((d) => d.id === x.id)).map((x) => x.id);
    p.preparazioni = p.preparazioni.filter((x) => !prep.includes(x.id));
    via.push(...umori, ...prep);
    if (via.length) avvisi.push(`La storia \xE8 stata corretta da quando hai salvato: dalla partita \xE8 uscito ci\xF2 che non c'\xE8 pi\xF9 (${[...new Set(via)].join(", ")}).`);
    const modello = newGame(g, p.seme);
    for (const x of s.people) (_a = p.persone)[_b = x.id] ?? (_a[_b] = modello.persone[x.id]);
    for (const l of a2.strains) (_c = p.logorio)[_d = l.id] ?? (_c[_d] = modello.logorio[l.id]);
    for (const c of a2.skills) (_e = p.livelli)[_f = c.id] ?? (_e[_f] = modello.livelli[c.id]);
    for (const x of s.scenes) if (modello.posate[x.id] && !p.posate[x.id]) p.posate[x.id] = modello.posate[x.id];
    for (const x of s.deadlines) {
      if (p.scadenze[x.id] !== void 0) continue;
      p.scadenze[x.id] = 0;
      p.spinte = { ...p.spinte ?? {}, [x.id]: -Math.floor(p.ora / x.everyHours) };
    }
    return avvisi;
  }
  return __toCommonJS(ingresso_exports);
})();
