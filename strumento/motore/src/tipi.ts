/**
 * Il formato dei dati di ESPOSIZIONE 3.0: l'ambientazione (la scheda del §43 del
 * documento di design) e la storia (scene, scelte, memoria). Nessuna delle due
 * sa come verrà mostrata: testo, libro o grafica sono affare di chi le presenta.
 */

export type Grado = 0 | 1 | 2;
export type Valore = -1 | 0 | 1;
export type Gravita = "lieve" | "grave" | "mortale" | "morte";
export type Dimensione = "fiducia" | "debito" | "paura" | "affetto" | "rancore";
/** Le quattro fasce del tiro (§18.2): In pieno, Riesci, Quasi, Non riesci. */
export type Fascia = "pieno" | "riesci" | "quasi" | "non";

// ---------------------------------------------------------------------------
// Condizioni ed effetti: il linguaggio della memoria della storia (§14)
// ---------------------------------------------------------------------------

export type Condizione =
  | { fatto: string }
  | { nonFatto: string }
  | { misura: string; almeno?: number; alPiu?: number }
  | { cosa: string; almeno?: number }
  /** Porti una cosa con questa proprietà: «luce», «compromettente»… */
  | { cosaProprieta: string }
  | { notizia: string }
  | { nonNotizia: string }
  | { tratto: string }
  | { convinzione: string }
  | { statoAnimo: string }
  | { persona: string; dimensione: Dimensione; almeno?: number; alPiu?: number }
  /** Conosci la persona almeno a questo livello: 1 ci hai parlato, 2 la conosci bene. */
  | { conosci: string; almeno?: number }
  /** La persona tradirebbe, se ne avesse l'occasione (§30.4). */
  | { tradisce: string }
  /** La persona viaggia con te come compagno (§33). */
  | { compagno: string }
  /** La persona è qui, nella scena in cui sei: ce la porta la sua routine, oppure viaggia con te (§11.6). */
  | { qui: string }
  /** Uno dei compagni che viaggiano con te ha questo tratto. */
  | { trattoCompagno: string }
  | { traccia: string; almeno: number }
  | { momento: string | string[] }
  | { luogo: string | string[] }
  | { logorio: string; almeno: number }
  | { ferita: Gravita }
  | { filo: string; almeno: number }
  | { scadenza: string; almeno: number }
  /** Uno stato del mondo ha questo valore, o uno di questi (§11.4). */
  | { stato: string; valore: string | string[] }
  /** La persona crede ancora alla bugia che le hai detto: non l'ha scoperta (§31). */
  | { bugia: string }
  /** La persona ha scoperto che le hai mentito (§30.5). */
  | { bugiaScoperta: string }
  /** Nel luogo in cui sei vale adesso questa proprietà, e niente la annulla: «buio», «nebbia». */
  | { proprieta: string }
  | { tutte: Condizione[] }
  | { una: Condizione[] }
  | { non: Condizione }
  // Solo per le aggravanti: si valutano nel contesto di una prova.
  | { tracciaQui: number }
  | { logorioSuAmbito: number }
  | { tagScena: string };

export type Effetto =
  | { fatto: string }
  | { togliFatto: string }
  | { misura: string; piu: number }
  | { cosa: string; piu: number }
  /** Una cosa scende di uno stato: intatta, rovinata, rotta (§7.1). */
  | { rompi: string }
  | { notizia: string }
  | { verifica: string }
  | { convinzione: string }
  | { togliConvinzione: string }
  | { tratto: string; origine?: string }
  | { togliTratto: string }
  | { persona: string; cambia: Partial<Record<Dimensione, number>> }
  | { conosci: string; livello: 1 | 2 }
  /** La persona si unisce al personaggio come compagno (§33). */
  | { compagno: string }
  /** Il compagno se ne va. */
  | { congeda: string }
  | { statoAnimo: string }
  | { passaStatoAnimo: string }
  | { traccia: string; piu: number } // "qui" = la zona del luogo attuale
  | { logorio: string; piu: number }
  | { rimedio: string }
  | { ferita: { nome: string; gravita: Gravita; ambito: string; tipo?: string; segno?: string } }
  | { cura: true }
  | { tempo: number }
  | { filo: string; piu: number }
  /** Una scadenza avanza di tante caselle, per ciò che hai fatto: la nave salpa prima (§15.4). */
  | { scadenza: string; piu: number; testo?: string }
  | { preparazione: string }
  | { tacca: string }
  /** Uno stato del mondo prende un valore (§11.4). */
  | { stato: string; valore: string }
  /** Una cosa nascosta di questa scena adesso la vedi (§7.3). */
  | { trova: string }
  /** Adesso sai che cos'è una cosa (§7.3). */
  | { riconosci: string }
  /** Hai detto una bugia, e la persona ci crede (§31). */
  | { bugia: string };

/**
 * Uno spostamento della soglia di uno scatto (§18.1). Vale per le prove di uno dei
 * generi indicati, o di una delle capacità indicate, e se la condizione è vera.
 */
export interface Spostamento {
  generi?: string[];
  capacita?: string[];
  se?: Condizione;
  scatti: -1 | 1;
  testo: string;
}

// ---------------------------------------------------------------------------
// L'ambientazione (§43)
// ---------------------------------------------------------------------------

export interface Capacita {
  id: string;
  nome: string;
  ambito: string;
  partenza: Grado;
  fondo: Grado;
  /** La frase della partenza: la prima riga del costo nel quadro. */
  causa: string;
}

export interface Tratto {
  id: string;
  nome: string;
  /** Gli effetti detti a parole, per la scheda e per il libro. */
  effetti: string;
  sposta?: Spostamento[];
  /** Il tratto del corpo che manca apre una via con un'alternativa (§6.1). */
  delCorpo?: boolean;
  /** Si ottiene solo con la storia, non si sceglie all'inizio. */
  siGuadagna?: boolean;
}

export interface Proprieta {
  id: string;
  nome: string;
  /** Quanto costa, per ambito (−1, 0, +1). */
  valori: Partial<Record<string, Valore>>;
  /** La frase del quadro per ogni ambito con valore diverso da zero. */
  cause: Partial<Record<string, string>>;
  sposta?: Spostamento[];
  /** Ciò che in questo luogo non si può fare senza una condizione: leggere al buio, nuotare. */
  serve?: Array<{ generi: string[]; se: Condizione; testo: string }>;
  /** Una condizione che annulla la proprietà: una luce accesa annulla il buio. */
  annullataDa?: { se: Condizione; testo: string };
  /** L'ambiente che logora (§11.4): un logorio sale di uno stadio ogni tante ore passate qui. */
  logora?: { logorio: string; ogniOre: number; testo: string };
}

export interface RigaPropria {
  ambito: string;
  valore: Valore;
  testo: string;
}

export interface Luogo {
  id: string;
  nome: string;
  zona: string;
  proprieta: string[];
  righe?: RigaPropria[];
  /** Proprietà dei momenti che qui non valgono: «all'alba i magazzini restano vuoti». */
  sospende?: Array<{ proprieta: string; momento?: string; testo: string }>;
  /** Gli stati del luogo (§11.3): se la condizione vale, aggiunge o toglie proprietà. */
  stati?: Array<{ se: Condizione; aggiungi?: string[]; togli?: string[]; /** Il perché, detto a chi legge il librogame: «l'equipaggio ha acceso le lanterne». */ frase?: string }>;
  /** Un posto tranquillo: qui si ripensa e si mettono insieme le notizie (§8.3–8.5). */
  tranquillo?: boolean;
  /** All'aperto: il tempo che fa (§11.4) arriva qui. */
  allAperto?: boolean;
  /**
   * Come si dice andarci, dopo «Vado» e «Torno» (§11.5): «sulla banchina». Se manca, il
   * motore lo ricava dal nome: «La taverna del Gallo» → «alla taverna del Gallo».
   */
  andarci?: string;
}

/**
 * Una strada della mappa (§11.5): collega due luoghi, nei due sensi, e percorrerla costa
 * tante ore. Può essere chiusa da una condizione: si vede con ciò che manca, se l'autore
 * lo scrive in `richiede`, altrimenti non si vede.
 */
export interface Strada {
  tra: [string, string];
  ore: number;
  se?: Condizione;
  richiede?: string;
}

export interface Momento {
  id: string;
  nome: string;
  ore: number;
  proprieta: string[];
  righe?: RigaPropria[];
}

export interface Aggravante {
  id: string;
  testo: string;
  quando: Condizione;
}

export interface Preparazione {
  id: string;
  testo: string;
  costo: string;
  /** "luogo": vale finché resti nel luogo; "prova": si consuma alla prossima prova; "cosa": vale finché hai la cosa. */
  durata: "luogo" | "prova" | "cosa";
  cosa?: string;
}

/** Una voce del catalogo delle difficoltà (§44). */
export interface VoceCatalogo {
  id: string;
  cosa: string;
  soglia: 6 | 8 | 10 | 12;
  /** I generi della prova: li leggono tratti, proprietà, stati d'animo e attrezzi. */
  generi?: string[];
  sposta?: Array<{ se: Condizione; scatti: -1 | 1; testo: string }>;
  /** Ciò che serve per tentare: una delle condizioni (per esempio la forza). */
  serve?: { testo: string; una: Condizione[] };
}

export interface StatoAnimo {
  id: string;
  nome: string;
  effetti: string;
  sposta?: Spostamento[];
  penalita?: { capacita?: string[]; ambiti?: string[]; testo: string };
  passa: { testo: string; ore?: number; inLuogoTranquillo?: boolean; alPrimoNonRiesci?: boolean };
}

export interface Logorio {
  id: string;
  nome: string;
  stadi: [string, string, string];
  /** Sale di uno stadio ogni tante ore senza rimedio (0 = non sale col tempo). */
  ogniOre: number;
  /** Sale anche con questi eventi. */
  saleCon: Array<"ferita" | "rovescio">;
  ambiti: string[];
  rimedio: string;
  /** Che cosa succede se la prova di resistenza allo stremo va in Non riesci. */
  crollo: { testo: string; effetti: Effetto[] };
}

export interface Arma {
  id: string;
  nome: string;
  tipo: string;
  /** L'ambito che la ferita colpisce, e quindi le capacità che impedisce. */
  colpisce: string;
  inVista: Gravita;
  alloScoperto: Gravita;
  /** Il tratto che una ferita grave lascia, guarendo (§36). */
  segno?: string;
}

export interface Protezione {
  id: string;
  nome: string;
  contro: string[];
}

export interface PuntoDebole {
  id: string;
  testo: string;
  capacita: string;
  gradi: 1 | 2;
  soglia: string;
  requisito?: Condizione;
  richiede?: string;
}

export interface Avversario {
  id: string;
  nome: string;
  /** La persona che l'avversario è, se ha un legame (§32). */
  persona?: string;
  natura: "si-chiude" | "avanza";
  copertura: Grado;
  puntiDeboli: PuntoDebole[];
  pericolo: { arma?: string; sociale?: string };
  sogliaDifesa?: string;
  movente: { vuole: string; smette: string; mantieneLaParola: boolean };
  /** Che cosa perdi con il Quasi della difesa, se non scegli la ferita (§38). */
  perdi?: { testo: string; effetti: Effetto[] };
}

export interface VoceRepertorio {
  id: string;
  zona: string;
  testo: string;
  /** "prezzo": si usa solo come prezzo di un successo allo scoperto (§28.6). */
  tipo?: "prezzo";
  quando?: Condizione;
  effetti: Effetto[];
  /** Un imprevisto che apre una scena (un agguato, per esempio). */
  vai?: string;
}

export interface Ambientazione {
  id: string;
  titolo: string;
  frase: string;
  criterioFondo: string;
  ambiti: Array<{ id: string; nome: string }>;
  capacita: Capacita[];
  tratti: Tratto[];
  proprieta: Proprieta[];
  luoghi: Luogo[];
  /** La mappa (§11.5): le strade fra i luoghi. Se manca, gli spostamenti li scrive l'autore, scena per scena. */
  strade?: Strada[];
  momenti: Momento[];
  aggravanti: Aggravante[];
  preparazioni: Preparazione[];
  catalogo: VoceCatalogo[];
  tempo: { unita: string; plurale: string };
  logorii: Logorio[];
  statiAnimo: StatoAnimo[];
  armi: Arma[];
  ferite: { lieveGuarisceIn: number; graveDiventaMortaleIn: number; mortaleUccideIn: number; conMortaleSoloAmbiti: string[]; siMuore: boolean };
  traccia: { calaOgniOre: number; imprevistoFinoA: [number, number, number, number] };
  avversari: Avversario[];
  protezioni: Protezione[];
  repertorio: VoceRepertorio[];
  crescita: { tipo: "arco" | "fissa"; tacche: [number, number, number] };
  /** Le capacità che la fiducia e il rancore rendono più facili o più difficili, e quelle che la paura facilita (§29). */
  sociali: { fiducia: string[]; paura: string[] };
  /**
   * Quanto porta il personaggio (§7.3): i posti a mani vuote, e l'ambito in cui una
   * ferita grave toglie un posto e la forza di prendere le cose pesanti (§11.4).
   * Se manca, il personaggio porta tutto.
   */
  posti?: { aManiVuote: number; ferita?: { ambito: string; testo: string } };
  difesa: string[];
  resistenza: string;
}

// ---------------------------------------------------------------------------
// La storia
// ---------------------------------------------------------------------------

export type Testo = string | Array<{ se?: Condizione; testo: string }>;

export interface Esito {
  vai: string;
  effetti?: Effetto[];
}

export interface Prova {
  capacita: string;
  /** La voce del catalogo delle difficoltà. */
  soglia: string;
  /** Righe di costo scritte dall'autore (il ritocco del §45.1). */
  righe?: Array<{ testo: string; valore: Valore }>;
  /** Spostamenti di soglia scritti dall'autore: al massimo uno scatto per parte. */
  sposta?: Array<{ testo: string; scatti: -1 | 1 }>;
  /** La persona con cui si fa la prova: i suoi legami spostano la soglia (§29). */
  persona?: string;
  /** Una persona che fa la cosa con te: +1 al tiro, e un favore (§30.3). */
  aiuto?: string;
  posta: string;
  unColpoSolo?: boolean;
  /** Che cosa ottieni, detto in breve per il quadro. Se manca, il titolo della scena di arrivo. */
  ottieni?: string;
  riesci: Esito;
  /** La notizia del Non riesci è obbligatoria (§28.4). */
  nonRiesci: Esito & { notizia: string };
  /** Obbligatorio se la prova può essere allo scoperto (controllo 11). */
  rovescio?: Esito;
  dono?: { testo: string; effetti: Effetto[] };
  /** La metà del Quasi: scritta, oppure presa da un ripiego della scena (§28.3). */
  meta?: { testo: string; vai: string; effetti?: Effetto[] } | { ripiego: string };
  prezzo?: { testo: string; effetti: Effetto[] };
}

export interface Scelta {
  id: string;
  /** In prima persona, al presente (§15.3). */
  testo: string;
  requisito?: Condizione;
  /** Il requisito detto a parole, mostrato accanto a una scelta chiusa. */
  richiede?: string;
  nascondiSeChiusa?: boolean;
  unaVolta?: boolean;
  /** Non si esaurisce mai (§15.6). */
  sempre?: boolean;
  /** È il ripiego dell'ostacolo: non si tira e costa (§15.2). */
  ripiego?: boolean;
  /** È uno snodo (§15.5): una scelta senza ritorno. Il gioco lo dice prima che la si prenda. */
  snodo?: boolean;
  effetti?: Effetto[];
  vai?: string;
  prova?: Prova;
  /**
   * Messo dal motore, non dall'autore: la scelta viene da una strada della mappa (§11.5).
   * Porta al luogo indicato, e si dice «Torno…» se ci sei già stato, «Vado…» se no.
   */
  strada?: { luogo: string; vado: string; torno: string };
}

export interface Confronto {
  avversario: string;
  andarsene: { testo: string; effetti: Effetto[]; vai: string };
  parlare?: { testo: string; capacita: string; soglia: string; requisito?: Condizione; richiede?: string; riesci: Esito };
  /** Le fini che la finestra rende possibili, senza tiro. */
  fini: Array<{ id: string; testo: string; effetti?: Effetto[]; vai: string; snodo?: boolean }>;
  /** Dove si va se il pericolo sociale scatta. */
  seTiPrende?: string;
}

/** Una cosa che sta in una scena, da prendere (§7.3). */
export interface CosaDelLuogo {
  cosa: string;
  quante?: number;
  /** Che cosa serve per vederla: una luce, al buio; una notizia. Senza, la scelta di prenderla non compare. */
  nascosta?: { se: Condizione; testo: string };
}

export interface Scena {
  id: string;
  luogo: string;
  titolo: string;
  testo: Testo;
  tag?: string[];
  /** La scena in cui arrivi quando vieni in questo luogo per la mappa (§11.5). Una per luogo, al massimo. */
  ingresso?: boolean;
  /** Anche da qui si va negli altri luoghi per le strade della mappa, come dalla scena d'ingresso (§11.5). */
  uscite?: boolean;
  entrando?: Effetto[];
  /** Le cose che ci sono qui. Ciò che lasci resta nella scena in cui l'hai lasciato. */
  cose?: CosaDelLuogo[];
  scelte?: Scelta[];
  confronto?: Confronto;
  finale?: { tipo: "vittoria" | "sconfitta" | "morte" };
  /** Indicazioni per un'interfaccia grafica; il motore non le legge. */
  presentazione?: Record<string, string>;
}

export interface Notizia {
  id: string;
  testo: string;
  verita: "vera" | "incompleta" | "falsa";
  /** Le notizie che, se le hai, la smentiscono (solo per le false). */
  smentitaDa?: string[];
  /** Le notizie con cui non può essere vera insieme. */
  contrasto?: string[];
  /** L'argomento di cui, sapendo questa notizia, puoi chiedere alle persone (§31). */
  argomento?: string;
}

/**
 * Un argomento delle domande (§31): «Chiedo a Bressan di Grimani». Lo hai quando sai almeno una
 * delle notizie che lo nominano, e lo puoi chiedere a chiunque sia nella scena e abbia delle risposte.
 */
export interface Argomento {
  id: string;
  /** Come si dice dopo «Chiedo a Bressan»: «di Grimani», «della Santa Rita». */
  testo: string;
  /** Se l'argomento è una persona: a lei non lo si chiede. */
  persona?: string;
}

/**
 * Una risposta di una persona su un argomento (§31). Per un argomento vale la prima la cui
 * condizione vale. Chi non si fida abbastanza dice meno, oppure che non lo sa.
 */
export interface Risposta {
  argomento: string;
  se?: Condizione;
  /** Quanta fiducia serve per questa risposta. Se manca, 2. */
  fiducia?: number;
  /** Che cosa dice, con le parole della scena: «Zeno abbassa la voce. "…"». */
  testo: string;
  effetti?: Effetto[];
  /** Che cosa dice a chi non si fida abbastanza. Se manca, dice che non lo sa. */
  meno?: { testo: string; effetti?: Effetto[] };
}

/** Una bugia che puoi dire a una persona (§31): se ci riesci, ci crede, finché non la scopre. */
export interface Bugia {
  id: string;
  persona: string;
  /** Che cosa crede, detto dopo «crede»: «che ti manda Grimani». */
  testo: string;
  /** Quando la scopre: una condizione come le altre. */
  scoperta: Condizione;
  /** Che cosa cambia quando la scopre. Se manca, fiducia −1 e rancore +1 (§30.5). */
  effetti?: Effetto[];
}

export interface Convinzione {
  id: string;
  testo: string;
  /** Le notizie che la mettono in dubbio; vuoto se nessuna può farlo. */
  dubbioDa: string[];
  lasciare: { testo: string; effetti?: Effetto[] };
  tenere: { testo: string; effetti?: Effetto[] };
}

export interface Deduzione {
  id: string;
  da: string[];
  notizia: string;
  testo: string;
}

export interface Cosa {
  id: string;
  nome: string;
  /** Le proprietà della cosa: «luce», «compromettente», «ingombrante»… */
  proprieta?: string[];
  fragile?: boolean;
  scorta?: boolean;
  /** +1 al tiro per questi generi o capacità (§7). */
  attrezzo?: { generi?: string[]; capacita?: string[]; testo: string };
  /** Quanti posti occupa (§7.3). Se manca: nessuno se è «piccola», due se è «ingombrante», altrimenti uno. */
  posti?: number;
  /** I posti che aggiunge finché la porti: una borsa, uno zaino. */
  contiene?: number;
  /** Ci vuole forza per prenderla: una delle condizioni (§7.3, §6.1). */
  pesante?: { testo: string; una: Condizione[] };
  /** Finché non la riconosci si chiama così, e non la puoi usare per ciò che è (§7.3). */
  riconosci?: { nome: string; una: Condizione[] };
}

export interface Combinazione {
  id: string;
  da: string[];
  cosa: string;
  testo: string;
  ore: number;
  /** Le parti che si consumano combinando. */
  consuma?: string[];
}

export interface Persona {
  id: string;
  nome: string;
  dimensioni: Partial<Record<Dimensione, number>>;
  /** Quanto la conosci all'inizio: 1 ci hai già parlato, 2 la conosci bene. */
  conosciuta?: 1 | 2;
  reazioni?: Array<{ id: string; se: Condizione; cambia: Partial<Record<Dimensione, number>>; testo: string }>;
  /** Le risposte alle domande per argomento (§31). Si fanno domande soltanto a chi ne ha. */
  risposte?: Risposta[];
  /** Che cosa dice di un argomento su cui non ha niente da dire. Se manca, «Non ne so niente». */
  nonSa?: string;
  /** Se il suo movente le permette di tradire (§30.4). */
  puoTradire?: boolean;
  /** Per accordare le parole con cui il gioco la descrive: «affezionata», «terrorizzata». */
  femminile?: boolean;
  /** Se può viaggiare con il personaggio: le sue capacità (da due a quattro), i suoi tratti (uno o due) e, se diversi da quelli del personaggio, i suoi posti. */
  compagno?: { capacita: Record<string, 0 | 1 | 2 | 3>; tratti: string[]; posti?: number };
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
  luogo?: string;
  scena?: string;
  momenti?: string[];
  se?: Condizione;
}

/** Un valore che uno stato del mondo può prendere (§11.4). */
export interface ValoreStato {
  id: string;
  /** Come si dice sulla scheda: «in allarme», «nebbia». */
  nome: string;
  /** Come si dice nel quadro, davanti alle sue righe: «il porto è in allarme». */
  frase?: string;
  aggiungi?: string[];
  togli?: string[];
  righe?: RigaPropria[];
  /** Dopo tante ore lo stato torna a `poi`, o al valore iniziale. */
  dura?: number;
  poi?: string;
  /** Che cosa succede quando lo stato prende questo valore: così un cambiamento se ne porta dietro altri. */
  entrando?: Effetto[];
}

/** Lo stato di un luogo, di una cosa di un luogo, o del mondo intero (§11.4). */
export interface StatoMondo {
  id: string;
  /** «Il porto», «il portone dell'archivio», «il tempo». */
  nome: string;
  /** Dove vale: in certi luoghi, oppure in tutti i luoghi all'aperto. Se manca, dappertutto. */
  dove?: { luoghi?: string[]; allAperto?: boolean };
  iniziale: string;
  valori: ValoreStato[];
}

export interface Scadenza {
  id: string;
  nome: string;
  caselle: number;
  ogniOre: number;
  /** La scena in cui la storia devia quando la scadenza è piena. */
  alScadere?: string;
  /** Che cosa cambia nel mondo quando è piena: il tempo che fa, per esempio. */
  effetti?: Effetto[];
  salvoSe?: Condizione;
}

export interface Storia {
  id: string;
  titolo: string;
  ambientazione: string;
  inizio: string;
  momentoIniziale: string;
  morte: string;
  personaggio: {
    livelli: Record<string, 0 | 1 | 2 | 3>;
    cose: Record<string, number>;
    protezioni: string[];
    tratti: string[];
    convinzioni: string[];
  };
  fatti: Array<{ id: string; parola: string }>;
  misure: Array<{ id: string; nome: string; max: number }>;
  notizie: Notizia[];
  /** Gli argomenti delle domande (§31). */
  argomenti?: Argomento[];
  /** Le bugie che si possono dire (§31). */
  bugie?: Bugia[];
  convinzioni: Convinzione[];
  deduzioni: Deduzione[];
  cose: Cosa[];
  combinazioni: Combinazione[];
  persone: Persona[];
  fili: Array<{ id: string; nome: string; tappe: number }>;
  scadenze: Scadenza[];
  /** Gli stati del mondo (§11.4). */
  stati?: StatoMondo[];
  scene: Scena[];
}
