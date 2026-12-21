/**
 * La partita conservata nel browser. Un salvataggio che non si apre non è un salvataggio che non
 * c'è: chi gioca deve sapere perché non si apre, e la partita resta dov'è finché non decide lui.
 * Fino al 21 dicembre 2026 l'app li trattava allo stesso modo, e ci scriveva sopra una partita nuova.
 *
 * Il cassetto è `localStorage`, passato da fuori: così i test lo provano senza browser.
 */

import { load, view, type Band, type Engine, type Event, type Game } from "../src/index.ts";

export type Cassetto = Pick<Storage, "getItem" | "setItem">;

/** Una voce del diario com'è conservata: qui interessa soltanto ciò che serve a rileggerla. */
interface VoceConservata {
  titolo: string;
  testo: string;
  eventi: Event[];
}

export type Conservata<D extends VoceConservata, M> =
  | { come: "vuoto" }
  | { come: "aperta"; partita: Game; avvisi: string[]; diario: D[]; quadri: number; misure?: M }
  /** Non si apre: `perche` lo dice a chi gioca, `testo` è il salvataggio com'era. */
  | { come: "illeggibile"; perche: string; testo: string };

/**
 * Il diario salvato nel browser prima del 21 dicembre 2026 porta gli eventi con le chiavi italiane
 * (`tipo`, `testo`, `dati`): qui prendono quelle dell'interfaccia di adesso.
 */
const TIPI_DI_PRIMA: Record<string, Event["kind"]> = {
  testo: "text", tiro: "roll", esito: "outcome", traccia: "trace", imprevisto: "mishap", ferita: "wound", tempo: "time", logorio: "strain",
  crescita: "growth", protezione: "protection", scadenza: "deadline", morte: "death", confronto: "confrontation", memoria: "memory",
  notizia: "clue", convinzione: "belief", tratto: "trait", persona: "person", statoAnimo: "mood", cosa: "item", mondo: "world", risposta: "answer",
};
const FASCE_DI_PRIMA: Record<string, Band> = { pieno: "full", riesci: "success", quasi: "almost", non: "failure" };
function eventoDiPrima(e: Event | { tipo: string; testo: string; dati?: Record<string, unknown> }): Event {
  if (!("tipo" in e)) return e;
  const d = e.dati as Record<string, never> | undefined;
  const data = !d ? undefined
    : "dadi" in d ? { dice: d.dadi, bonus: d.bonus, total: d.totale, threshold: d.soglia, margin: d.margine, band: FASCE_DI_PRIMA[d.fascia], grade: d.grado }
    : "come" in d ? { band: FASCE_DI_PRIMA[d.fascia], grade: d.grado, how: d.come }
    : "persona" in d ? { person: d.persona, topic: d.argomento }
    : undefined;
  return { kind: TIPI_DI_PRIMA[e.tipo] ?? "text", text: e.testo, ...(data ? { data } : {}) } as Event;
}

const ROVINATO = "Il salvataggio è rovinato.";

/** Legge la partita conservata. Non scrive niente, e non lancia errori. */
export function leggiConservata<D extends VoceConservata, M>(cassetto: Cassetto, chiave: string, g: Engine): Conservata<D, M> {
  let testo: string | null;
  try {
    testo = cassetto.getItem(chiave);
  } catch {
    return { come: "vuoto" }; // il browser non conserva niente: non c'è niente da perdere
  }
  if (!testo) return { come: "vuoto" };
  const illeggibile = (perche: string) => ({ come: "illeggibile" as const, perche, testo: testo! });

  let d: { salvataggio?: unknown; partita?: unknown; diario?: D[]; quadri?: number; misure?: M };
  try {
    d = JSON.parse(testo);
  } catch {
    return illeggibile(ROVINATO);
  }
  let aperta: ReturnType<typeof load>;
  try {
    // Le partite salvate prima del 21 dicembre 2026 sono nude, senza involucro: sono il formato 1.
    aperta = load(g, d?.salvataggio ?? d?.partita);
  } catch (e) {
    // Il motore dice perché non si apre; gli altri errori sono di una partita guasta, e a chi gioca non dicono niente.
    return illeggibile(e instanceof Error && e.constructor === Error ? e.message : ROVINATO);
  }
  try {
    view(g, aperta.game);
  } catch {
    return illeggibile(ROVINATO);
  }
  // Il diario è soltanto ciò che si rilegge: se è guasto si perde lui, non la partita.
  let diario: D[] = [];
  try {
    diario = (d.diario ?? []).filter((voce) => typeof voce.testo === "string" && typeof voce.titolo === "string").map((voce) => ({ ...voce, eventi: (voce.eventi ?? []).map(eventoDiPrima) }));
  } catch {
    /* la partita continua senza le pagine di prima */
  }
  return { come: "aperta", partita: aperta.game, avvisi: aperta.notices, diario, quadri: Number(d.quadri) || 0, misure: d.misure };
}

/**
 * Mette da parte un salvataggio che non si apre, prima che una partita nuova prenda il suo posto.
 * Risponde `false` se il browser non lo conserva: allora non bisogna scriverci sopra.
 */
export function mettiDaParte(cassetto: Cassetto, chiave: string, testo: string, adesso = new Date()): boolean {
  const altra = `${chiave}:da-parte:${adesso.toISOString()}`;
  try {
    cassetto.setItem(altra, testo);
    return cassetto.getItem(altra) === testo;
  } catch {
    return false;
  }
}
