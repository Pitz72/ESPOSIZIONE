/**
 * Le frasi del motore in italiano, con la loro grammatica: gli articoli, le preposizioni, gli accordi.
 *
 * Qui stanno tutte le parole che il motore scrive da sé, quelle che non scrive l'autore: «Vado alla taverna
 * (un'ora)», «Ci riprovo», le righe del quadro, i testi degli eventi. Nessun altro file di `src/` ne contiene:
 * un test gioca una partita in una lingua inventata e controlla che non ne scappi una (test/testi.test.ts).
 *
 * Una lingua nuova è un file come questo: TypeScript dice quali frasi mancano. Un gioco può anche cambiarne
 * qualcuna, per farla dire in prima persona per esempio, passandola a `prepare` (`phrases`).
 */

import type { Band, Dimension, Grade, Severity } from "../tipi.ts";

const NUMERI = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici"];
const minuscola = (t: string) => t.replace(/^./, (x) => x.toLowerCase());
const maiuscola = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** «La taverna» → «alla taverna», «il nostromo» → «al nostromo», «Bressan» → «a Bressan». */
function a(nome: string): string {
  const art: Array<[RegExp, string]> = [[/^la /i, "alla "], [/^il /i, "al "], [/^i /i, "ai "], [/^l'/i, "all'"], [/^lo /i, "allo "], [/^gli /i, "agli "], [/^le /i, "alle "]];
  for (const [re, con] of art) if (re.test(nome)) return nome.replace(re, con);
  return `a ${nome}`;
}
const elenco = (xs: string[], e: string) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${e} ${xs[xs.length - 1]}`);

const bands: Record<Band, string> = { full: "In pieno", success: "Riesci", almost: "Quasi", failure: "Non riesci" };
const grades: Record<Grade, string> = { 0: "al coperto", 1: "in vista", 2: "allo scoperto" };
const severities: Record<Severity, string> = { light: "lieve", serious: "grave", mortal: "mortale", death: "morte" };
const itemStates: Record<0 | 1 | 2, string> = { 0: "intatta", 1: "rovinata", 2: "rotta" };
const dimensions: Record<Dimension, string> = { trust: "fiducia", debt: "debito", fear: "paura", affection: "affetto", grudge: "rancore" };
const LIVELLI = ["Inesperto", "Pratico", "Esperto", "Maestro"];
const SOGLIE: Record<number, string> = { 4: "Sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "Oltre Estrema" };

export const it = {
  language: "it",

  // --- I nomi ---------------------------------------------------------------
  bands, grades, severities, itemStates, dimensions,
  /** Il livello di una capacità, accordato con chi la ha: «Esperto», «Esperta». */
  level: (n: number, feminine = false) => (feminine ? LIVELLI[n].replace(/o$/, "a") : LIVELLI[n]),
  threshold: (n: number) => SOGLIE[n] ?? String(n),
  /** Una durata: «un'ora», «tre ore». */
  hours: (n: number, unit: string, plural: string) => (n === 1 ? (/^[aeiou]/i.test(unit) ? `un'${unit}` : `un ${unit}`) : `${NUMERI[n] ?? n} ${plural}`),
  /** Il nome di una cosa dentro una frase: «la leva di ferro». */
  itemInSentence: minuscola,
  /** Il nome di una persona dentro una frase: «Bressan, l'archivista» → «Bressan»; «Il capitano Serra» → «il capitano Serra». */
  personInSentence: (name: string) => { const n = name.split(",")[0]; return /^(Il |Lo |La |L'|I |Gli |Le )/.test(n) ? minuscola(n) : n; },
  capital: maiuscola,

  // --- La mappa e le routine ------------------------------------------------
  goTo: (place: { name: string; goingThere?: string }, hours?: string) => `Vado ${place.goingThere ?? a(place.name)}${hours ? ` (${hours})` : ""}`,
  goBack: (place: { name: string; goingThere?: string }, hours?: string) => `Torno ${place.goingThere ?? a(place.name)}${hours ? ` (${hours})` : ""}`,
  /** Quando si trova qualcuno: «l'alba, il giorno o la sera»; se è quasi sempre, «sempre, tranne la notte». */
  whenHere: (inside: string[], outside: string[]) => (inside.length > outside.length ? `sempre, tranne ${elenco(outside, "e")}` : elenco(inside, "o")),
  needsPerson: (person: string, when?: string) => `che ci sia ${person}${when ? ` (${when})` : ""}`,
  andAlso: (parts: string[]) => parts.join(", e "),

  // --- Il quadro: ci riesci? ------------------------------------------------
  stepHarder: "uno scatto più difficile",
  stepEasier: "uno scatto più facile",
  stepUnused: "non conta: basta uno scatto",
  boostUnused: "non conta: attrezzi e aiuti valgono al massimo +2",
  penaltyUnused: "non conta: le penalità arrivano al massimo a −3",
  thresholdLine: (threshold: string, item: string) => `${threshold}: ${item}`,
  /** «sei Esperto in Osservare», «Lucia è Esperta in Mentire». */
  levelLine: (level: string, skill: string, person?: string) => `${person ? `${person} è` : "sei"} ${level} in ${skill}`,
  trustsYou: (person: string) => `${person} si fida di te`,
  holdsGrudge: (person: string) => `${person} ce l'ha con te`,
  fearsYou: (person: string) => `${person} ha paura di te`,
  helpsYou: (person: string) => `${person} ti aiuta`,
  toolLine: (item: string, text: string) => `${item.toLowerCase()}: ${text}`,
  strainLine: (strain: string, stage: string) => `${strain.toLowerCase()}: ${stage}`,
  tooHard: "troppo difficile per te adesso",

  // --- Il quadro: puoi farlo? -----------------------------------------------
  haveNeed: (need: string) => `${need.split(":")[0]}: ce l'hai`,
  haveForPlace: (property: string, need: string) => `${property}: ${need.replace(/^serve /, "hai ")}`,
  needsTrust: (person: string) => `che ${person} si fidi di te, o ti debba un favore`,
  /** Una ferita impedisce la prova, a te o a un compagno. Senza nome è una ferita mortale. */
  woundPrevents: (companion: boolean, wound?: string) => `${wound ?? "una ferita mortale"} ${companion ? "glielo" : "te lo"} impedisce`,
  woundTakesStrength: (wound: string) => `${wound} ti toglie la forza`,
  againstBelief: (belief: string) => `è contro ciò che credi: «${belief}»`,
  alreadyTried: "l'hai già tentata: si poteva fare una volta sola",

  // --- Il quadro: quanto ti costa? ------------------------------------------
  environmentMax: "non conta: l'ambiente conta al massimo 2",
  alwaysMax: "questa azione costa sempre il massimo",
  uselessAlwaysMax: "non serve: questa azione costa sempre il massimo",
  notEnough: (n: number) => `non basta: ${n === 1 ? "ne servirebbe un'altra" : `ne servirebbero altre ${n}`}`,
  ceiling: "più su di allo scoperto non si va",
  floor: (g: Grade) => (g === 0 ? "il grado più basso è al coperto" : `il grado più basso di questa azione è ${grades[g]}`),
  uselessFloor: (g: Grade) => `non serve: ${g === 0 ? "sei già al coperto" : `il grado più basso di questa azione è ${grades[g]}`}`,
  stateReason: (state: string, reason: string) => `${state}: ${reason}`,
  lastGrade: "il grado della tua ultima azione",

  // --- Il quadro: che cosa cambia dopo? -------------------------------------
  whatYouWanted: "ciò che volevi",
  sceneAsGain: (title: string) => title.toLowerCase(),
  somethingMore: "qualcosa in più",
  almostAll: "tutto, e paghi il prezzo",
  almostAllReversal: "tutto, e il rovescio lo stesso",
  almostHalf: (half: string) => `la metà: ${half}`,
  almostGiveUp: "lasci perdere, e scopri qualcosa sull'ostacolo",
  onFailure: (g: Grade) => ["scopri qualcosa sull'ostacolo", "scopri qualcosa sull'ostacolo, e la scena si complica", "scopri qualcosa sull'ostacolo, e arriva il rovescio"][g],
  nothingWorse: "Se va male: niente di peggio che non riuscire.",
  favorPaid: (person: string) => `${person} non ti dovrà più un favore`,
  favorOwed: (person: string) => `dovrai un favore a ${person}`,
  companionAtRisk: (person: string) => `se va male, ci va di mezzo ${person}`,
  /** «se riesci, Bressan lo saprà»; chi è lì, invece, «se lo ricorderà». */
  willRemember: (when: "always" | "success" | "failure", person: string, here: boolean) => `${{ always: "comunque vada", success: "se riesci", failure: "se non riesci" }[when]}, ${person} ${here ? "se lo ricorderà" : "lo saprà"}`,
  willBelieve: (person: string, lie: string) => `se riesci, ${person} crederà ${lie}`,

  // --- Le scelte ------------------------------------------------------------
  letCompanion: (person: string, action: string) => `Lascio fare a ${person}: «${action}»`,
  withHelpOf: (person: string, action: string) => `${action}, con l'aiuto di ${person}`,
  retry: (hours: string) => `Ci riprovo (mi costa ${hours})`,
  putTogether: (hours: string) => `Metto insieme quello che so (${hours})`,
  rethink: (belief: string, hours: string) => `Ci ripenso: «${belief}» (${hours})`,
  withHours: (action: string, hours: string) => `${action} (${hours})`,
  ask: (person: string, topic: string) => `Chiedo ${a(person)} ${topic}`,
  dontKnow: "«Non ne so niente.»",
  take: (item: string) => `Prendo ${item}`,
  dontTake: (item: string) => `Non prendo ${item}`,
  dropHere: (item: string) => `Lascio qui ${item}`,
  giveTo: (item: string, person: string) => `Do ${item} a ${person}`,
  dropCost: "resta qui: la ritrovi se torni",
  noRoomCost: "non hai posto: dovrai lasciare qualcosa qui",
  occupies: (slots: number) => `occupa ${["nessun posto", "un posto", "due posti", "tre posti", "quattro posti", "cinque posti", "sei posti"][slots] ?? `${slots} posti`}`,

  // --- Le scelte sospese ----------------------------------------------------
  almostPending: "Ti è mancato poco. Scegli tu come va a finire.",
  rethinkPending: (belief: string) => `Ci ripensi: «${belief}»`,
  noRoomPending: (item: string) => `Non hai più posto per ${item}. Che cosa fai?`,
  tooMuchPending: (used: number, capacity: number) => `Non riesci a portare tutto: occupi ${used} posti, e adesso ne hai ${capacity}. Che cosa lasci qui?`,
  takeAll: "Prendo tutto, e pago quello che costa",
  takeAllWeak: "Lo scopro, anche se mi espongo di più",
  takeAllTalk: "Insisto, anche se mi espongo di più",
  takeHalf: (half: string) => `Mi accontento della metà: ${half}`,
  giveUp: "Lascio perdere, prima che qualcuno se ne accorga",
  graze: "Il colpo mi prende di striscio",
  grazeCost: "la ferita dell'arma, un grado più lieve",
  loseGround: "Mi scanso, e perdo terreno",
  loseGroundCost: (trace: boolean): string => (trace ? "nessuna ferita, +1 Traccia" : "nessuna ferita"),
  costNothing: "niente",
  costTrace: "+1 Traccia",
  costPrice: (price?: string) => `+1 Traccia e il prezzo${price ? `: ${price}` : ""}`,
  costReversal: "+1 Traccia e il rovescio",
  costExposed: (g: Grade) => `+1 Traccia, e da qui in poi sei ${grades[g]}`,
  learnAnd: (cost: string) => `scopri qualcosa sull'ostacolo · ${cost}`,

  // --- Il confronto ---------------------------------------------------------
  nature: { advances: "chi avanza", withdraws: "chi si chiude" },
  weaponMisses: (weapon: string) => `Al coperto: ${weapon} non ti raggiunge.`,
  weaponHits: (weapon: string, s: Severity) => `Se ti colpisce: ${s === "death" ? "la vita" : s === "mortal" ? "una ferita mortale, che può costarti la vita" : `ferita ${severities[s]}`} (${weapon}).`,
  dangerStake: (danger: string) => `Se va male: ${danger}.`,
  closesMore: "Se va male: si chiude di più.",
  weakPointStake: (stake: string, grades: 1 | 2) => `${stake} Se riesci, lo scopri di ${grades === 1 ? "un grado" : "due gradi"}.`,
  talkStake: "Se non riesci, questa porta si chiude per tutto il confronto.",
  defendAction: (skill: string) => `Mi difendo (${skill})`,
  defendWith: (skill: string) => `Mi difendo: ${skill}`,
  takeHit: (stake: string) => `Non posso difendermi: subisco il colpo. ${stake}`,

  // --- La scheda ------------------------------------------------------------
  counted: (name: string, n: number, of: number | string) => `${name}: ${n} su ${of}`,
  valued: (name: string, value: string | number) => `${name}: ${value}`,
  woundStatus: (wound: string, severity: string) => `${wound} (${severity})`,
  worldStatus: (state: string, value: string, hours?: string) => `${maiuscola(state)}: ${value}${hours ? `, ancora ${hours}` : ""}`,
  /** Come si vede una persona che conosci: una parte di frase per ogni dimensione, vuota se non c'è niente da dire. */
  bond: (d: "trust" | "fear" | "affection" | "grudge", n: 0 | 1 | 2 | 3, feminine: boolean) =>
    ({
      trust: ["non si fida di te", "ti ascolta", "si fida di te", "si fiderebbe di te a occhi chiusi"],
      fear: ["", "ha un po' paura di te", "ha paura di te", `è terrorizzat${feminine ? "a" : "o"} da te`],
      affection: ["", `ti è affezionat${feminine ? "a" : "o"}`, "ti vuole bene", "rischierebbe per te"],
      grudge: ["", "ce l'ha un po' con te", "ce l'ha con te", "ti odia"],
    })[d][n],
  /** Quanti favori ti deve, o le devi se sono meno di zero. */
  favors: (n: number) => (n > 0 ? (n === 1 ? "ti deve un favore" : `ti deve ${n} favori`) : n === -1 ? "gli devi un favore" : `gli devi ${-n} favori`),
  wouldBetray: "ti tradirebbe, se potesse",
  /** Una persona che hai soltanto visto. */
  atFirstSight: { grudge: "ti guarda storto", fear: "sembra temerti", trust: "sembra fidarsi di te", unknown: "non sai ancora che cosa pensi di te" },
  believesLie: (person: string, lie: string) => `${maiuscola(person)} crede ${lie}`,
  foundLie: (person: string, lie: string, feminine: boolean) => `${maiuscola(person)} ha scoperto che ${feminine ? "le" : "gli"} hai mentito: non è vero ${lie}`,

  // --- Gli eventi: le prove -------------------------------------------------
  rolled: (action: string, dice: [number, number], bonus: number, total: number, threshold: number, band: Band, g: Grade) => `${action}: ${dice[0]} + ${dice[1]} ${bonus >= 0 ? `+ ${bonus}` : `− ${-bonus}`} = ${total} contro ${threshold}. ${bands[band]}, ${grades[g]}.`,
  noRoll: (action: string) => `${action}: è sotto Facile, non si tira.`,
  enduranceRolled: (strain: string, dice: [number, number], level: number, total: number, threshold: number, band: Band) => `${strain} allo stremo: prova di resistenza, ${dice[0]} + ${dice[1]} + ${level} − 1 = ${total} contro ${threshold}: ${bands[band]}.`,
  outcome: (band: Band, g: Grade, how: string) => `${bands[band]}, ${grades[g]}: ${how}.`,
  /** Com'è andata, in breve: finisce la frase di `outcome`. */
  how: {
    pending: "scegli tu",
    success: "ottieni ciò che volevi",
    companionSuccess: (person: string) => `${person} ci riesce`,
    failureCovered: "non ottieni, ma impari qualcosa",
    failureInSight: "non ottieni, e la scena si complica",
    reversal: "il rovescio",
    all: "prendi tutto, e paghi il prezzo",
    allReversal: "prendi tutto, e arriva il rovescio lo stesso",
    half: "ti accontenti della metà",
    giveUp: "lasci perdere, e scopri qualcosa sull'ostacolo",
    giveUpFight: "lasci perdere",
    exposed: (g: Grade) => `ci riesci, ma adesso sei ${grades[g]}`,
    graze: "il colpo ti prende di striscio",
    loseGround: "eviti la ferita, e perdi qualcosa",
    outOfReach: "al coperto il colpo non ti raggiunge",
    avoided: "eviti il colpo",
    avoidedFull: "eviti il colpo, e lui resta sbilanciato",
    hit: "il colpo ti prende",
    listens: "ti ascolta",
    wontListen: "non ti ascolta, e non ti ascolterà più",
    uncovered: "lo scopri",
    uncoveredFull: "lo scopri più di quanto speravi",
    notUncovered: "non lo scopri",
  },
  compared: (skill: string, band: Band, attempts: number, firstBand: Band, firstAttempts: number) => {
    const t = (n: number) => (n === 1 ? "al primo tentativo" : `al tentativo numero ${n}`);
    return `${skill}: ${bands[band].toLowerCase()}, ${t(attempts)}. La prima volta: ${bands[firstBand].toLowerCase()}, ${t(firstAttempts)}.`;
  },
  levelUp: (skill: string, level: string) => `${skill}: ora sei ${level}.`,
  price: (price: string) => `Il prezzo: ${price}`,
  priceHour: "Il prezzo: ci perdi un'ora.",
  bonus: (bonus: string) => `In più: ${bonus}`,
  bonusClue: "In più: vedi anche ciò che avresti scoperto non riuscendo.",
  bonusHour: "In più: fai presto, e risparmi un'ora.",

  // --- Gli eventi: il confronto ---------------------------------------------
  opponentIs: (opponent: string, g: Grade) => `${opponent} è ${grades[g]}.`,
  window: "Si apre la finestra: decidi tu come finisce.",
  opponentCovers: (opponent: string, g: Grade) => `${opponent} si ricopre: ora è ${grades[g]}.`,
  opponentAdvances: (opponent: string, g: Grade) => `${opponent} si avvicina: ora è ${grades[g]}.`,
  opponentAttacks: (opponent: string) => `${opponent} ti attacca.`,
  opponentStrikes: (opponent: string) => `${opponent} ti è addosso e colpisce.`,
  opponentDanger: (opponent: string, danger: string) => `${opponent}: ${danger}.`,

  // --- Gli eventi: il mondo e il tempo ---------------------------------------
  worldChanged: (state: string, value: string, hours?: string) => `${maiuscola(state)}: ${value}${hours ? `, per ${hours}` : ""}.`,
  timePassed: (n: number, hours: string, period: string) => `Passa${n === 1 ? "" : "no"} ${hours} (${period}).`,
  /** `change` dice se la Traccia è salita o scesa. */
  traceNow: (place: string, trace: number, _change: number) => `Traccia (${place}): ${trace}`,

  // --- Gli eventi: il corpo e la testa ----------------------------------------
  strainFixed: "a posto",
  restHour: "Tieni duro, ma devi fermarti un'ora.",
  moodGained: (mood: string) => `Adesso sei ${mood.toLowerCase()}.`,
  moodEnded: (mood: string) => `Non sei più ${mood.toLowerCase()}.`,
  wounded: (severity: string, wound: string, domain: string) => `Ferita ${severity}: ${wound} (${domain}).`,
  companionWounded: (person: string, feminine: boolean, severity: string, wound: string, domain: string) => `${person} è ferit${feminine ? "a" : "o"}, ${severity}: ${wound} (${domain}).`,
  noWound: "Il colpo non lascia ferite.",
  barelyTouched: "Il colpo ti sfiora appena.",
  treated: (wound: string, severity?: string) => `Curata: ${wound}, ora ${severity ?? "guarita"}.`,
  healed: (wound: string) => `${wound}: guarita.`,
  worsened: (wound: string) => `${wound}: senza cure, è diventata mortale.`,
  worsenedCompanion: (person: string, wound: string) => `${person}: ${wound}, senza cure, è diventata mortale.`,
  protected: (protection: string, state: string) => `${protection} attutisce il colpo (ora ${state}).`,
  /** I nomi delle ferite che dà un'arma. */
  blow: (weapon: string) => `un colpo (${weapon})`,
  grazingBlow: (weapon: string) => `un colpo di striscio (${weapon})`,
  killed: (wound: string) => `${wound}: un colpo mortale.`,
  diedUntreated: (wound: string) => `${wound}: nessuno ti ha curato in tempo.`,
  companionKilled: (person: string, wound: string) => `${person} muore: ${wound}.`,
  companionDiedUntreated: (person: string) => `${person} muore: nessuno l'ha curato in tempo.`,
  traitGained: (trait: string, origin?: string) => `Tratto nuovo: ${trait}${origin ? `, ${origin}` : ""}`,
  traitLost: (trait: string) => `Non più: ${trait}`,
  /** Da dove viene un tratto che lascia una ferita. */
  fromWound: (wound: string) => `da ${wound}`,

  // --- Gli eventi: la memoria --------------------------------------------------
  factLearned: (keyword: string) => `Parola chiave: ${keyword}`,
  prepared: (preparation: string) => `Preparazione: ${preparation}`,
  clueHeard: (clue: string) => `Sai che: ${clue}`,
  clueSeen: (clue: string) => `Hai visto: ${clue}`,
  clueVerified: (clue: string) => `Verificata: ${clue}`,
  clueDisproved: (clue: string) => `Smentita: ${clue}`,
  beliefShaken: (belief: string) => `Una notizia mette in dubbio ciò che credi: ${belief}`,
  beliefGained: (belief: string) => `Adesso credi che: ${belief}`,
  beliefLetGo: (belief: string) => `Non ci credi più: «${belief}»`,
  beliefKept: (belief: string) => `Ci credi ancora: ${belief}`,

  // --- Gli eventi: le cose -------------------------------------------------------
  itemCount: (item: string, amount: number, now: number) => `${item}: ${amount > 0 ? "+" : ""}${amount} (ora ${now})`,
  itemTaken: (item: string) => `Prendi: ${item}.`,
  itemDropped: (item: string) => `Lasci qui: ${item}.`,
  itemNoRoom: (item: string) => `Non hai posto, e resta qui: ${item}.`,
  itemLeftBy: (person: string, item: string) => `${person} lascia qui: ${item}.`,
  itemCarriedBy: (person: string, item: string) => `${person} porta per te: ${item}.`,
  itemFound: (item: string) => `Trovi: ${item}.`,
  itemRecognized: (item: string) => `Adesso sai che cos'è: ${item}.`,
  itemDamaged: (item: string, state: string) => `${item}: ${state}.`,

  // --- Gli eventi: le persone ------------------------------------------------------
  bondChanged: (person: string, changes: Array<[Dimension, number]>, why?: string) => `${person}: ${why ? `${why} ` : ""}(${changes.map(([d, v]) => `${dimensions[d]} ${v > 0 ? "+" : "−"}${Math.abs(v)}`).join(", ")})`,
  /** Perché un legame è cambiato, quando viene da ciò che avete fatto insieme. */
  because: { helped: "ti ha aiutato", dragged: "ci è finito dentro con te", paid: "ha pagato al posto tuo", threatened: "l'hai minacciato" },
  joins: (person: string) => `${person} viene con te.`,
  leaves: (person: string) => `${person} non è più con te.`,
  hadEnough: (person: string) => `${person} ne ha abbastanza di te, e se ne va.`,
  nowBelieves: (person: string, lie: string) => `${maiuscola(person)} crede ${lie}.`,
  findsOut: (person: string, feminine: boolean) => `${maiuscola(person)} ha scoperto che ${feminine ? "le" : "gli"} hai mentito.`,

  // --- I controlli per chi scrive ----------------------------------------------------
  /** La posta di una prova che uccide deve dirlo: con una di queste parole (§47, controllo 4). */
  deadlyWords: /vita/i,
};

/** Tutte le frasi del motore in una lingua. */
export type Phrases = typeof it;
