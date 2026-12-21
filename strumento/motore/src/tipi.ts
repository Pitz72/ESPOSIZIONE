/**
 * Il formato dei dati di ESPOSIZIONE 3.0: l'ambientazione (la scheda del §43 del
 * documento di design) e la storia (scene, scelte, memoria). Nessuna delle due
 * sa come verrà mostrata: testo, libro o grafica sono affare di chi le presenta.
 */

export type Grado = 0 | 1 | 2;
export type Valore = -1 | 0 | 1;
export type Gravita = "light" | "serious" | "mortal" | "death";
export type Dimensione = "trust" | "debt" | "fear" | "affection" | "grudge";
/** Le quattro fasce del tiro (§18.2): In pieno, Riesci, Quasi, Non riesci. */
export type Fascia = "pieno" | "riesci" | "quasi" | "non";

// ---------------------------------------------------------------------------
// Condizioni ed effetti: il linguaggio della memoria della storia (§14)
// ---------------------------------------------------------------------------

export type Condizione =
  | { fact: string }
  | { notFact: string }
  | { measure: string; atLeast?: number; atMost?: number }
  | { item: string; atLeast?: number }
  /** Porti una cosa con questa proprietà: «luce», «compromettente»… */
  | { itemProperty: string }
  | { clue: string }
  | { notClue: string }
  | { trait: string }
  | { belief: string }
  | { mood: string }
  | { person: string; dimension: Dimensione; atLeast?: number; atMost?: number }
  /** Conosci la persona almeno a questo livello: 1 ci hai parlato, 2 la conosci bene. */
  | { know: string; atLeast?: number }
  /** La persona tradirebbe, se ne avesse l'occasione (§30.4). */
  | { wouldBetray: string }
  /** La persona viaggia con te come compagno (§33). */
  | { companion: string }
  /** La persona è qui, nella scena in cui sei: ce la porta la sua routine, oppure viaggia con te (§11.6). */
  | { here: string }
  /** Uno dei compagni che viaggiano con te ha questo tratto. */
  | { companionTrait: string }
  | { trace: string; atLeast: number }
  | { period: string | string[] }
  | { place: string | string[] }
  | { strain: string; atLeast: number }
  | { wound: Gravita }
  | { thread: string; atLeast: number }
  | { deadline: string; atLeast: number }
  /** Uno stato del mondo ha questo valore, o uno di questi (§11.4). */
  | { state: string; value: string | string[] }
  /** La persona crede ancora alla bugia che le hai detto: non l'ha scoperta (§31). */
  | { lie: string }
  /** La persona ha scoperto che le hai mentito (§30.5). */
  | { lieFound: string }
  /** Nel luogo in cui sei vale adesso questa proprietà, e niente la annulla: «buio», «nebbia». */
  | { property: string }
  | { all: Condizione[] }
  | { any: Condizione[] }
  | { not: Condizione }
  // Solo per le aggravanti: si valutano nel contesto di una prova.
  | { traceHere: number }
  | { strainOnDomain: number }
  | { sceneTag: string };

export type Effetto =
  | { fact: string }
  | { removeFact: string }
  | { measure: string; amount: number }
  | { item: string; amount: number }
  /** Una cosa scende di uno stato: intatta, rovinata, rotta (§7.1). */
  | { break: string }
  | { clue: string }
  | { verify: string }
  | { belief: string }
  | { removeBelief: string }
  | { trait: string; origin?: string }
  | { removeTrait: string }
  | { person: string; change: Partial<Record<Dimensione, number>> }
  | { know: string; level: 1 | 2 }
  /** La persona si unisce al personaggio come compagno (§33). */
  | { companion: string }
  /** Il compagno se ne va. */
  | { dismiss: string }
  | { mood: string }
  | { endMood: string }
  | { trace: string; amount: number } // "qui" = la zona del luogo attuale
  | { strain: string; amount: number }
  | { remedy: string }
  | { wound: { name: string; severity: Gravita; domain: string; kind?: string; scar?: string } }
  | { heal: true }
  | { time: number }
  | { thread: string; amount: number }
  /** Una scadenza avanza di tante caselle, per ciò che hai fatto: la nave salpa prima (§15.4). */
  | { deadline: string; amount: number; text?: string }
  | { preparation: string }
  | { mark: string }
  /** Uno stato del mondo prende un valore (§11.4). */
  | { state: string; value: string }
  /** Una cosa nascosta di questa scena adesso la vedi (§7.3). */
  | { find: string }
  /** Adesso sai che cos'è una cosa (§7.3). */
  | { recognize: string }
  /** Hai detto una bugia, e la persona ci crede (§31). */
  | { lie: string };

/**
 * Uno spostamento della soglia di uno scatto (§18.1). Vale per le prove di uno dei
 * generi indicati, o di una delle capacità indicate, e se la condizione è vera.
 */
export interface Spostamento {
  kinds?: string[];
  skills?: string[];
  if?: Condizione;
  steps: -1 | 1;
  text: string;
}

// ---------------------------------------------------------------------------
// L'ambientazione (§43)
// ---------------------------------------------------------------------------

export interface Capacita {
  id: string;
  name: string;
  domain: string;
  base: Grado;
  floor: Grado;
  /** La frase della partenza: la prima riga del costo nel quadro. */
  reason: string;
}

export interface Tratto {
  id: string;
  name: string;
  /** Gli effetti detti a parole, per la scheda e per il libro. */
  effectsText: string;
  shifts?: Spostamento[];
  /** Il tratto del corpo che manca apre una via con un'alternativa (§6.1). */
  bodily?: boolean;
  /** Si ottiene solo con la storia, non si sceglie all'inizio. */
  earned?: boolean;
}

export interface Proprieta {
  id: string;
  name: string;
  /** Quanto costa, per ambito (−1, 0, +1). */
  values: Partial<Record<string, Valore>>;
  /** La frase del quadro per ogni ambito con valore diverso da zero. */
  reasons: Partial<Record<string, string>>;
  shifts?: Spostamento[];
  /** Ciò che in questo luogo non si può fare senza una condizione: leggere al buio, nuotare. */
  needs?: Array<{ kinds: string[]; if: Condizione; text: string }>;
  /** Una condizione che annulla la proprietà: una luce accesa annulla il buio. */
  cancelledBy?: { if: Condizione; text: string };
  /** L'ambiente che logora (§11.4): un logorio sale di uno stadio ogni tante ore passate qui. */
  drains?: { strain: string; everyHours: number; text: string };
}

export interface RigaPropria {
  domain: string;
  value: Valore;
  text: string;
}

export interface Luogo {
  id: string;
  name: string;
  zone: string;
  properties: string[];
  lines?: RigaPropria[];
  /** Proprietà dei momenti che qui non valgono: «all'alba i magazzini restano vuoti». */
  suspends?: Array<{ property: string; period?: string; text: string }>;
  /** Gli stati del luogo (§11.3): se la condizione vale, aggiunge o toglie proprietà. */
  states?: Array<{ if: Condizione; add?: string[]; remove?: string[]; /** Il perché, detto a chi legge il librogame: «l'equipaggio ha acceso le lanterne». */ phrase?: string }>;
  /** Un posto tranquillo: qui si ripensa e si mettono insieme le notizie (§8.3–8.5). */
  quiet?: boolean;
  /** All'aperto: il tempo che fa (§11.4) arriva qui. */
  outdoors?: boolean;
  /**
   * Come si dice andarci, dopo «Vado» e «Torno» (§11.5): «sulla banchina». Se manca, il
   * motore lo ricava dal nome: «La taverna del Gallo» → «alla taverna del Gallo».
   */
  goingThere?: string;
}

/**
 * Una strada della mappa (§11.5): collega due luoghi, nei due sensi, e percorrerla costa
 * tante ore. Può essere chiusa da una condizione: si vede con ciò che manca, se l'autore
 * lo scrive in `requiresText`, altrimenti non si vede.
 */
export interface Strada {
  between: [string, string];
  hours: number;
  if?: Condizione;
  requiresText?: string;
}

export interface Momento {
  id: string;
  name: string;
  hours: number;
  properties: string[];
  lines?: RigaPropria[];
}

export interface Aggravante {
  id: string;
  text: string;
  when: Condizione;
}

export interface Preparazione {
  id: string;
  text: string;
  cost: string;
  /** "luogo": vale finché resti nel luogo; "prova": si consuma alla prossima prova; "cosa": vale finché hai la cosa. */
  duration: "place" | "check" | "item";
  item?: string;
}

/** Una voce del catalogo delle difficoltà (§44). */
export interface VoceCatalogo {
  id: string;
  item: string;
  threshold: 6 | 8 | 10 | 12;
  /** I generi della prova: li leggono tratti, proprietà, stati d'animo e attrezzi. */
  kinds?: string[];
  shifts?: Array<{ if: Condizione; steps: -1 | 1; text: string }>;
  /** Ciò che serve per tentare: una delle condizioni (per esempio la forza). */
  needs?: { text: string; any: Condizione[] };
}

export interface StatoAnimo {
  id: string;
  name: string;
  effectsText: string;
  shifts?: Spostamento[];
  penalty?: { skills?: string[]; domains?: string[]; text: string };
  fades: { text: string; hours?: number; inQuietPlace?: boolean; onFirstFailure?: boolean };
}

export interface Logorio {
  id: string;
  name: string;
  stages: [string, string, string];
  /** Sale di uno stadio ogni tante ore senza rimedio (0 = non sale col tempo). */
  everyHours: number;
  /** Sale anche con questi eventi. */
  risesWith: Array<"wound" | "reversal">;
  domains: string[];
  remedy: string;
  /** Che cosa succede se la prova di resistenza allo stremo va in Non riesci. */
  collapse: { text: string; effects: Effetto[] };
}

export interface Arma {
  id: string;
  name: string;
  kind: string;
  /** L'ambito che la ferita colpisce, e quindi le capacità che impedisce. */
  hits: string;
  inSight: Gravita;
  inTheOpen: Gravita;
  /** Il tratto che una ferita grave lascia, guarendo (§36). */
  scar?: string;
}

export interface Protezione {
  id: string;
  name: string;
  against: string[];
}

export interface PuntoDebole {
  id: string;
  text: string;
  skill: string;
  grades: 1 | 2;
  threshold: string;
  requires?: Condizione;
  requiresText?: string;
}

export interface Avversario {
  id: string;
  name: string;
  /** La persona che l'avversario è, se ha un legame (§32). */
  person?: string;
  nature: "withdraws" | "advances";
  cover: Grado;
  weakPoints: PuntoDebole[];
  danger: { weapon?: string; social?: string };
  defenseThreshold?: string;
  motive: { wants: string; stopsIf: string; keepsWord: boolean };
  /** Che cosa perdi con il Quasi della difesa, se non scegli la ferita (§38). */
  loss?: { text: string; effects: Effetto[] };
}

export interface VoceRepertorio {
  id: string;
  zone: string;
  text: string;
  /** "prezzo": si usa solo come prezzo di un successo allo scoperto (§28.6). */
  kind?: "price";
  when?: Condizione;
  effects: Effetto[];
  /** Un imprevisto che apre una scena (un agguato, per esempio). */
  goTo?: string;
}

export interface Ambientazione {
  id: string;
  title: string;
  tagline: string;
  floorRule: string;
  domains: Array<{ id: string; name: string }>;
  skills: Capacita[];
  traits: Tratto[];
  properties: Proprieta[];
  places: Luogo[];
  /** La mappa (§11.5): le strade fra i luoghi. Se manca, gli spostamenti li scrive l'autore, scena per scena. */
  routes?: Strada[];
  periods: Momento[];
  aggravators: Aggravante[];
  preparations: Preparazione[];
  catalog: VoceCatalogo[];
  time: { unit: string; plural: string };
  strains: Logorio[];
  moods: StatoAnimo[];
  weapons: Arma[];
  wounds: { lightHealsIn: number; seriousTurnsMortalIn: number; mortalKillsIn: number; mortalOnlyDomains: string[]; canDie: boolean };
  trace: { fadesEveryHours: number; mishapUpTo: [number, number, number, number] };
  opponents: Avversario[];
  protections: Protezione[];
  repertoire: VoceRepertorio[];
  growth: { kind: "arc" | "fixed"; marks: [number, number, number] };
  /** Le capacità che la fiducia e il rancore rendono più facili o più difficili, e quelle che la paura facilita (§29). */
  socialSkills: { trust: string[]; fear: string[] };
  /**
   * Quanto porta il personaggio (§7.3): i posti a mani vuote, e l'ambito in cui una
   * ferita grave toglie un posto e la forza di prendere le cose pesanti (§11.4).
   * Se manca, il personaggio porta tutto.
   */
  slots?: { emptyHanded: number; wound?: { domain: string; text: string } };
  defense: string[];
  endurance: string;
}

// ---------------------------------------------------------------------------
// La storia
// ---------------------------------------------------------------------------

export type Testo = string | Array<{ if?: Condizione; text: string }>;

export interface Esito {
  goTo: string;
  effects?: Effetto[];
}

export interface Prova {
  skill: string;
  /** La voce del catalogo delle difficoltà. */
  threshold: string;
  /** Righe di costo scritte dall'autore (il ritocco del §45.1). */
  lines?: Array<{ text: string; value: Valore }>;
  /** Spostamenti di soglia scritti dall'autore: al massimo uno scatto per parte. */
  shifts?: Array<{ text: string; steps: -1 | 1 }>;
  /** La persona con cui si fa la prova: i suoi legami spostano la soglia (§29). */
  person?: string;
  /** Una persona che fa la cosa con te: +1 al tiro, e un favore (§30.3). */
  helper?: string;
  stake: string;
  oneShot?: boolean;
  /** Che cosa ottieni, detto in breve per il quadro. Se manca, il titolo della scena di arrivo. */
  gain?: string;
  success: Esito;
  /** La notizia del Non riesci è obbligatoria (§28.4). */
  failure: Esito & { clue: string };
  /** Obbligatorio se la prova può essere allo scoperto (controllo 11). */
  reversal?: Esito;
  bonus?: { text: string; effects: Effetto[] };
  /** La metà del Quasi: scritta, oppure presa da un ripiego della scena (§28.3). */
  half?: { text: string; goTo: string; effects?: Effetto[] } | { fallback: string };
  price?: { text: string; effects: Effetto[] };
}

export interface Scelta {
  id: string;
  /** In prima persona, al presente (§15.3). */
  text: string;
  requires?: Condizione;
  /** Il requisito detto a parole, mostrato accanto a una scelta chiusa. */
  requiresText?: string;
  hideIfClosed?: boolean;
  onceOnly?: boolean;
  /** Non si esaurisce mai (§15.6). */
  always?: boolean;
  /** È il ripiego dell'ostacolo: non si tira e costa (§15.2). */
  fallback?: boolean;
  /** È uno snodo (§15.5): una scelta senza ritorno. Il gioco lo dice prima che la si prenda. */
  noReturn?: boolean;
  effects?: Effetto[];
  goTo?: string;
  check?: Prova;
  /**
   * Messo dal motore, non dall'autore: la scelta viene da una strada della mappa (§11.5).
   * Porta al luogo indicato, e si dice «Torno…» se ci sei già stato, «Vado…» se no.
   */
  route?: { place: string; goText: string; backText: string };
}

export interface Confronto {
  opponent: string;
  leave: { text: string; effects: Effetto[]; goTo: string };
  talk?: { text: string; skill: string; threshold: string; requires?: Condizione; requiresText?: string; success: Esito };
  /** Le fini che la finestra rende possibili, senza tiro. */
  endings: Array<{ id: string; text: string; effects?: Effetto[]; goTo: string; noReturn?: boolean }>;
  /** Dove si va se il pericolo sociale scatta. */
  ifCaught?: string;
}

/** Una cosa che sta in una scena, da prendere (§7.3). */
export interface CosaDelLuogo {
  item: string;
  count?: number;
  /** Che cosa serve per vederla: una luce, al buio; una notizia. Senza, la scelta di prenderla non compare. */
  hidden?: { if: Condizione; text: string };
}

export interface Scena {
  id: string;
  place: string;
  title: string;
  text: Testo;
  tags?: string[];
  /** La scena in cui arrivi quando vieni in questo luogo per la mappa (§11.5). Una per luogo, al massimo. */
  entrance?: boolean;
  /** Anche da qui si va negli altri luoghi per le strade della mappa, come dalla scena d'ingresso (§11.5). */
  exits?: boolean;
  onEnter?: Effetto[];
  /** Le cose che ci sono qui. Ciò che lasci resta nella scena in cui l'hai lasciato. */
  items?: CosaDelLuogo[];
  choices?: Scelta[];
  confrontation?: Confronto;
  ending?: { kind: "victory" | "defeat" | "death" };
  /** Indicazioni per un'interfaccia grafica; il motore non le legge. */
  presentation?: Record<string, string>;
}

export interface Notizia {
  id: string;
  text: string;
  truth: "true" | "partial" | "false";
  /** Le notizie che, se le hai, la smentiscono (solo per le false). */
  disprovedBy?: string[];
  /** Le notizie con cui non può essere vera insieme. */
  conflictsWith?: string[];
  /** L'argomento di cui, sapendo questa notizia, puoi chiedere alle persone (§31). */
  topic?: string;
}

/**
 * Un argomento delle domande (§31): «Chiedo a Bressan di Grimani». Lo hai quando sai almeno una
 * delle notizie che lo nominano, e lo puoi chiedere a chiunque sia nella scena e abbia delle risposte.
 */
export interface Argomento {
  id: string;
  /** Come si dice dopo «Chiedo a Bressan»: «di Grimani», «della Santa Rita». */
  text: string;
  /** Se l'argomento è una persona: a lei non lo si chiede. */
  person?: string;
}

/**
 * Una risposta di una persona su un argomento (§31). Per un argomento vale la prima la cui
 * condizione vale. Chi non si fida abbastanza dice meno, oppure che non lo sa.
 */
export interface Risposta {
  topic: string;
  if?: Condizione;
  /** Quanta fiducia serve per questa risposta. Se manca, 2. */
  trust?: number;
  /** Che cosa dice, con le parole della scena: «Zeno abbassa la voce. "…"». */
  text: string;
  effects?: Effetto[];
  /** Che cosa dice a chi non si fida abbastanza. Se manca, dice che non lo sa. */
  guarded?: { text: string; effects?: Effetto[] };
}

/** Una bugia che puoi dire a una persona (§31): se ci riesci, ci crede, finché non la scopre. */
export interface Bugia {
  id: string;
  person: string;
  /** Che cosa crede, detto dopo «crede»: «che ti manda Grimani». */
  text: string;
  /** Quando la scopre: una condizione come le altre. */
  discovery: Condizione;
  /** Che cosa cambia quando la scopre. Se manca, fiducia −1 e rancore +1 (§30.5). */
  effects?: Effetto[];
}

export interface Convinzione {
  id: string;
  text: string;
  /** Le notizie che la mettono in dubbio; vuoto se nessuna può farlo. */
  doubtedBy: string[];
  letGo: { text: string; effects?: Effetto[] };
  keep: { text: string; effects?: Effetto[] };
}

export interface Deduzione {
  id: string;
  from: string[];
  clue: string;
  text: string;
}

export interface Cosa {
  id: string;
  name: string;
  /** Le proprietà della cosa: «luce», «compromettente», «ingombrante»… */
  properties?: string[];
  fragile?: boolean;
  supply?: boolean;
  /** +1 al tiro per questi generi o capacità (§7). */
  tool?: { kinds?: string[]; skills?: string[]; text: string };
  /** Quanti posti occupa (§7.3). Se manca: nessuno se è «piccola», due se è «ingombrante», altrimenti uno. */
  slots?: number;
  /** I posti che aggiunge finché la porti: una borsa, uno zaino. */
  holds?: number;
  /** Ci vuole forza per prenderla: una delle condizioni (§7.3, §6.1). */
  heavy?: { text: string; any: Condizione[] };
  /** Finché non la riconosci si chiama così, e non la puoi usare per ciò che è (§7.3). */
  recognize?: { name: string; any: Condizione[] };
}

export interface Combinazione {
  id: string;
  from: string[];
  item: string;
  text: string;
  hours: number;
  /** Le parti che si consumano combinando. */
  consumes?: string[];
}

export interface Persona {
  id: string;
  name: string;
  bond: Partial<Record<Dimensione, number>>;
  /** Quanto la conosci all'inizio: 1 ci hai già parlato, 2 la conosci bene. */
  known?: 1 | 2;
  reactions?: Array<{ id: string; if: Condizione; change: Partial<Record<Dimensione, number>>; text: string }>;
  /** Le risposte alle domande per argomento (§31). Si fanno domande soltanto a chi ne ha. */
  answers?: Risposta[];
  /** Che cosa dice di un argomento su cui non ha niente da dire. Se manca, «Non ne so niente». */
  dontKnow?: string;
  /** Se il suo movente le permette di tradire (§30.4). */
  canBetray?: boolean;
  /** Per accordare le parole con cui il gioco la descrive: «affezionata», «terrorizzata». */
  feminine?: boolean;
  /** Se può viaggiare con il personaggio: le sue capacità (da due a quattro), i suoi tratti (uno o due) e, se diversi da quelli del personaggio, i suoi posti. */
  companion?: { skills: Record<string, 0 | 1 | 2 | 3>; traits: string[]; slots?: number };
  /**
   * Dove sta (§11.6): la prima voce che vale dice dove la trovi adesso. Se nessuna vale, è
   * altrove. Chi viaggia con te come compagno sta con te, qualunque cosa dica la routine.
   */
  routine?: VoceRoutine[];
}

/**
 * Una voce della routine (§11.6): in un luogo, cioè nella sua scena d'ingresso, oppure in una
 * scena precisa; in certi momenti del giorno, se li dice, e se vale la condizione, se la dice.
 */
export interface VoceRoutine {
  place?: string;
  scene?: string;
  periods?: string[];
  if?: Condizione;
}

/** Un valore che uno stato del mondo può prendere (§11.4). */
export interface ValoreStato {
  id: string;
  /** Come si dice sulla scheda: «in allarme», «nebbia». */
  name: string;
  /** Come si dice nel quadro, davanti alle sue righe: «il porto è in allarme». */
  phrase?: string;
  add?: string[];
  remove?: string[];
  lines?: RigaPropria[];
  /** Dopo tante ore lo stato torna a `then`, o al valore iniziale. */
  lasts?: number;
  then?: string;
  /** Che cosa succede quando lo stato prende questo valore: così un cambiamento se ne porta dietro altri. */
  onEnter?: Effetto[];
}

/** Lo stato di un luogo, di una cosa di un luogo, o del mondo intero (§11.4). */
export interface StatoMondo {
  id: string;
  /** «Il porto», «il portone dell'archivio», «il tempo». */
  name: string;
  /** Dove vale: in certi luoghi, oppure in tutti i luoghi all'aperto. Se manca, dappertutto. */
  where?: { places?: string[]; outdoors?: boolean };
  initial: string;
  values: ValoreStato[];
}

export interface Scadenza {
  id: string;
  name: string;
  boxes: number;
  everyHours: number;
  /** La scena in cui la storia devia quando la scadenza è piena. */
  onExpiry?: string;
  /** Che cosa cambia nel mondo quando è piena: il tempo che fa, per esempio. */
  effects?: Effetto[];
  unless?: Condizione;
}

export interface Storia {
  id: string;
  title: string;
  setting: string;
  start: string;
  startPeriod: string;
  death: string;
  protagonist: {
    levels: Record<string, 0 | 1 | 2 | 3>;
    items: Record<string, number>;
    protections: string[];
    traits: string[];
    beliefs: string[];
  };
  facts: Array<{ id: string; keyword: string }>;
  measures: Array<{ id: string; name: string; max: number }>;
  clues: Notizia[];
  /** Gli argomenti delle domande (§31). */
  topics?: Argomento[];
  /** Le bugie che si possono dire (§31). */
  lies?: Bugia[];
  beliefs: Convinzione[];
  deductions: Deduzione[];
  items: Cosa[];
  combinations: Combinazione[];
  people: Persona[];
  threads: Array<{ id: string; name: string; milestones: number }>;
  deadlines: Scadenza[];
  /** Gli stati del mondo (§11.4). */
  states?: StatoMondo[];
  scenes: Scena[];
}
