/**
 * Gli eventi: che cosa è successo, uno per uno e in ordine, dopo una scelta (§48.4). Ogni evento
 * dice la stessa cosa due volte. `text` sono le parole per chi gioca; `data` sono gli id e i numeri,
 * per gli effetti, i suoni, le animazioni e le voci. Un gioco non cerca mai niente dentro le parole.
 *
 * Quando `text` è vuoto non c'è niente da scrivere: l'evento serve soltanto a chi mette in scena,
 * per esempio per sapere che si è cambiata scena.
 *
 * Presi in ordine, gli eventi raccontano tutto ciò che cambia nella `memory` della vista: chi parte
 * dalla memoria di prima e li applica arriva a quella di dopo (test/eventi.test.ts).
 */

import type { Band, Dimension, Grade, Severity } from "./tipi.ts";

/** Lo stato di una notizia per chi gioca (§9): sentita dire, verificata, smentita. */
export type ClueStatus = "heard" | "verified" | "disproved";

// --- Le prove -------------------------------------------------------------

/** Il tiro di una prova: i dadi, già tirati. `skill` è l'id della capacità, `actor` il compagno che la fa al posto tuo, `action` la scelta a parole. */
export interface RollData {
  dice: [number, number];
  bonus: number;
  total: number;
  threshold: number;
  margin: number;
  band: Band;
  grade: Grade;
  skill: string;
  action: string;
  actor?: string;
}

/**
 * Com'è andata una prova. `result` dice che cosa ne segue, oltre alla fascia:
 * - `pending`: è un *Quasi*, e adesso sceglie chi gioca;
 * - `success`, `failure`, `reversal`: ottieni; non ottieni; non ottieni, e arriva il rovescio;
 * - `all`, `allReversal`, `half`, `giveUp`: la scelta fatta nel *Quasi*; `allReversal` è tutto, con il rovescio lo stesso;
 * - `avoided`, `hit`, `graze`, `loseGround`: come finisce una difesa (§38).
 */
export interface OutcomeData {
  band: Band;
  grade: Grade;
  result: "pending" | "success" | "failure" | "reversal" | "all" | "allReversal" | "half" | "giveUp" | "avoided" | "hit" | "graze" | "loseGround";
  /** La stessa cosa a parole: «ottieni ciò che volevi». */
  how: string;
}

/** Una prova sotto Facile: non si tira, e riesce (§18.1). */
export interface NoRollData {
  grade: Grade;
  skill: string;
  action: string;
  actor?: string;
}

/** La resistenza allo stremo (§34): come un tiro, senza grado. La tira il tempo che passa, non chi gioca. */
export interface EnduranceData extends Omit<RollData, "grade" | "actor" | "action"> {
  strain: string;
}

/**
 * Il prezzo pagato (§28.6): scritto nella prova (quale, lo dicono la scena e la scelta), preso dal
 * repertorio della zona (`mishap` dice quale voce), un'ora persa, o il terreno perso difendendosi.
 */
export type PriceData =
  | { price: "written"; scene: string; choice: string }
  | { price: "repertoire"; mishap: string }
  | { price: "hour" }
  | { price: "loss"; opponent: string };

/** Il dono di «In pieno» (§28.1): scritto nella prova, la notizia che avresti avuto non riuscendo, o un'ora risparmiata. */
export type BonusData = { bonus: "written"; scene: string; choice: string } | { bonus: "clue" } | { bonus: "hour" };

// --- Il mondo ---------------------------------------------------------------

/** Si cambia scena: gli eventi che seguono succedono in quella nuova. Il testo è vuoto: la scena la dice la vista. */
export interface SceneData {
  from: string;
  to: string;
  /** I luoghi delle due scene: se sono diversi, ci si è spostati. */
  fromPlace: string;
  toPlace: string;
}

/** Il tempo passato, e il momento in cui si è adesso. */
export interface TimeData {
  hours: number;
  period: string;
}

/** Una casella piena in più. `change` è 0 quando l'evento racconta soltanto perché. */
export interface DeadlineData {
  deadline: string;
  filled: number;
  boxes: number;
  change: number;
}

/** Uno stato del mondo ha preso un valore, per tante ore se dura (§11.4). */
export interface WorldData {
  state: string;
  value: string;
  hours?: number;
}

/** La Traccia di una zona: quant'è adesso, e di quanto è cambiata. */
export interface TraceData {
  zone: string;
  trace: number;
  change: number;
}

/** Un imprevisto o una complicazione: l'id della voce del repertorio, e la zona (§46). */
export interface MishapData {
  mishap: string;
  zone: string;
}

// --- Il personaggio ---------------------------------------------------------

/**
 * Un logorio: lo stadio di adesso, e di quanti stadi si è spostato. `change` è 0 quando l'evento racconta
 * soltanto, e `because` dice che cosa: l'ambiente che logora (`property` è la proprietà), la sosta dopo un
 * *Quasi* della resistenza, il crollo.
 */
export interface StrainData {
  strain: string;
  stage: 1 | 2 | 3;
  change: number;
  because?: "environment" | "rest" | "collapse";
  property?: string;
}

export interface MoodData {
  mood: string;
  change: "gained" | "ended";
}

/**
 * Una ferita, a te o a un compagno (`companion`). `unhurt`: il colpo c'è stato, e non ha lasciato niente.
 * `severity` è quella di adesso: dopo una cura più lieve, senza cure più grave.
 */
export type WoundData =
  | { change: "wounded" | "treated" | "worsened" | "healed"; name: string; severity: Exclude<Severity, "death">; domain: string; companion?: string }
  | { change: "unhurt" };

/** Una protezione ha attutito un colpo: 1 rovinata, 2 rotta. */
export interface ProtectionData {
  protection: string;
  state: 1 | 2;
}

/** Muori tu, oppure un compagno. `cause` è il nome della ferita; `untreated` se ha ucciso perché nessuno l'ha curata. */
export interface DeathData {
  companion?: string;
  cause: string;
  untreated: boolean;
}

/** Una capacità sale di livello, oppure si confronta com'è andata adesso con la prima volta (§42). */
export type GrowthData =
  | { change: "level"; skill: string; level: 1 | 2 | 3 }
  | { change: "compared"; skill: string; attempts: number; band: Band; first: { attempts: number; band: Band } };

export interface TraitData {
  trait: string;
  change: "gained" | "lost";
}

// --- La memoria della storia ------------------------------------------------

/** Un fatto (`value` falso se non vale più), una misura, una tappa di un filo, una preparazione. */
export type MemoryData =
  | { fact: string; value: boolean }
  | { measure: string; value: number }
  | { thread: string; value: number; milestones?: number }
  | { preparation: string };

export interface ClueData {
  clue: string;
  status: ClueStatus;
}

/** Una convinzione: ci credi da adesso, una notizia la mette in dubbio, ci credi ancora ma in dubbio, non ci credi più. */
export interface BeliefData {
  belief: string;
  change: "gained" | "shaken" | "kept" | "letGo";
}

/**
 * Una cosa. `name` è il nome con cui la conosci adesso, `amount` quante, `count` quante ne porti tu dopo.
 * - `gained`, `lost`: la storia te la dà, o te la toglie; `taken`: la prendi da terra;
 * - `dropped`: la lasci nella scena; `noRoom`: non hai posto, e resta nella scena;
 * - `carried`: la porta per te un compagno; `left`: un compagno che se ne va la lascia nella scena (`companion`);
 * - `found`: la vedi, prima era nascosta; `recognized`: adesso sai che cos'è;
 * - `damaged`: si è rovinata (`state` 1) o rotta (2).
 */
export interface ItemData {
  item: string;
  name: string;
  change: "gained" | "lost" | "taken" | "dropped" | "noRoom" | "carried" | "left" | "found" | "recognized" | "damaged";
  amount: number;
  count: number;
  companion?: string;
  state?: 1 | 2;
}

/**
 * Una persona:
 * - `bond`: il legame è cambiato, di tanto in ogni dimensione. Se è una sua reazione (§30.2), `reaction` è il suo id;
 *   se viene da ciò che avete fatto insieme lo dice `because`: ti ha aiutato (`helped`), ci è finito dentro con te
 *   (`dragged`), ha pagato al posto tuo (`paid`), l'hai minacciato (`threatened`);
 * - `known`: adesso la conosci fino a questo livello;
 * - `joined`, `left`: viene con te, o se ne va;
 * - `lieBelieved`, `lieFound`: ha creduto a una bugia, o l'ha scoperta.
 */
export type PersonData =
  | { person: string; change: "bond"; bond: Partial<Record<Dimension, number>>; reaction?: string; because?: "helped" | "dragged" | "paid" | "threatened" }
  | { person: string; change: "known"; level: 0 | 1 | 2 }
  | { person: string; change: "joined" | "left" }
  | { person: string; change: "lieBelieved" | "lieFound"; lie: string };

/** Che cosa risponde una persona a una domanda (§31): chi, di che cosa, e se dice tutto, solo una parte, o che non sa. */
export interface AnswerData {
  person: string;
  topic: string;
  answer: "full" | "guarded" | "dontKnow";
}

/**
 * Il confronto (§32): `grade` è quanto è scoperto l'avversario adesso.
 * - `exposed`, `covered`: si è scoperto, si è ricoperto; `advances`: ti viene addosso, e si scopre;
 * - `window`: è allo scoperto, e decidi tu come finisce;
 * - `attacks`: ti attacca, e devi difenderti; `danger`: il suo pericolo non è un'arma (chiama la guardia).
 */
export interface ConfrontationData {
  opponent: string;
  grade: Grade;
  change: "exposed" | "covered" | "advances" | "window" | "attacks" | "danger";
}

/** I dati di ogni evento. */
export interface EventData {
  roll: RollData;
  noRoll: NoRollData;
  outcome: OutcomeData;
  price: PriceData;
  bonus: BonusData;
  endurance: EnduranceData;
  scene: SceneData;
  time: TimeData;
  deadline: DeadlineData;
  world: WorldData;
  trace: TraceData;
  mishap: MishapData;
  strain: StrainData;
  mood: MoodData;
  wound: WoundData;
  protection: ProtectionData;
  death: DeathData;
  growth: GrowthData;
  trait: TraitData;
  memory: MemoryData;
  clue: ClueData;
  belief: BeliefData;
  item: ItemData;
  person: PersonData;
  answer: AnswerData;
  confrontation: ConfrontationData;
}

export type Event = (
  | { [K in keyof EventData]: { kind: K; text: string; data: EventData[K] } }[keyof EventData]
  /** Un pezzo di racconto, e basta: che cosa hai capito mettendo insieme due notizie. */
  | { kind: "text"; text: string; data?: undefined }
) & {
  /** La chiave del testo dell'autore che l'evento dice, se ce n'è uno (§48.5): a questa si lega la voce registrata. */
  textKey?: string;
};
