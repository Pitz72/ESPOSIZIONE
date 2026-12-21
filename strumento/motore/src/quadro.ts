/**
 * Il quadro (§21): le righe della riuscita e del costo, con le righe che non contano.
 * Qui ci sono soltanto funzioni pure: ricevono le righe già scelte dal motore e
 * restituiscono le sezioni segnate. Il motore (motore.ts) sceglie le righe.
 */

import type { Grade } from "./tipi.ts";
import { bandsPercent, bands, type Bands } from "./dadi.ts";

// ---------------------------------------------------------------------------
// Quanto ti costa (§19)
// ---------------------------------------------------------------------------

export type CostLineKind = "base" | "environment" | "scene" | "aggravator" | "preparation";

export interface CostLine {
  kind: CostLineKind;
  text: string;
  value: number;
  counts: boolean;
  note?: string;
}

export interface Cost {
  lines: CostLine[];
  total: number;
  floor: Grade;
  grade: Grade;
  /** Una nota per tutta la sezione (per esempio quando il Fondo è 2). */
  note?: string;
}

export const GRADE_NAMES = ["AL COPERTO", "IN VISTA", "ALLO SCOPERTO"] as const;
export const GRADE_NAMES_LOWER = ["al coperto", "in vista", "allo scoperto"] as const;

export function gradeOf(somma: number, fondo: Grade): Grade {
  if (somma < fondo) return fondo;
  if (somma > 2) return 2;
  return somma as Grade;
}

function altreDue(n: number): string {
  return n === 1 ? "ne servirebbe un'altra" : `ne servirebbero altre ${n}`;
}

/** Il grado più basso di un'azione, detto in una frase che regge anche con «al coperto». */
function piuInBasso(fondo: Grade): string {
  return fondo === 0 ? "il grado più basso è al coperto" : `il grado più basso di questa azione è ${GRADE_NAMES_LOWER[fondo]}`;
}

/**
 * Compone il costo e segna le righe che non contano (§21.3). Le righe dell'ambiente
 * contano al massimo 2 in su o in giù (§11.1): quelle in più restano nel quadro,
 * segnate, e non entrano nella somma. Il Fondo e il tetto non spengono nessuna riga:
 * li dice una nota sotto il totale. Si segnano soltanto le preparazioni che non
 * cambiano il grado, perché chi le ha pagate deve saperlo prima di tirare. Le righe a
 * zero non si scrivono, tranne la partenza. Garanzia: togliendo insieme tutte le
 * righe segnate, il grado non cambia (vedi i test).
 */
export function composeCost(partenza: { testo: string; valore: number }, altre: Array<{ tipo: CostLineKind; testo: string; valore: number }>, fondo: Grade): Cost {
  const righe: CostLine[] = [{ kind: "base", text: partenza.testo, value: partenza.valore, counts: true }];
  const fuori = new Set<CostLine>();
  let ambiente = 0;
  for (const r of altre) {
    if (r.valore === 0) continue;
    const riga: CostLine = { kind: r.tipo, text: r.testo, value: r.valore, counts: true };
    if (r.tipo === "environment") {
      if (Math.abs(ambiente + r.valore) > 2) {
        riga.counts = false;
        riga.note = "non conta: l'ambiente conta al massimo 2";
        fuori.add(riga);
      } else ambiente += r.valore;
    }
    righe.push(riga);
  }

  const dentro = righe.filter((r) => !fuori.has(r));
  const somma = dentro.reduce((s, r) => s + r.value, 0);
  const grado = gradeOf(somma, fondo);
  const preparazioni = dentro.filter((r) => r.kind === "preparation");

  const spegni = (r: CostLine, nota: string) => {
    r.counts = false;
    r.note = nota;
  };

  if (fondo === 2) {
    for (const r of preparazioni) spegni(r, "non serve: questa azione costa sempre il massimo");
    return { lines: righe, total: somma, floor: fondo, grade: grado, note: "questa azione costa sempre il massimo" };
  }

  if (somma >= 2) {
    // Al tetto: nessuna preparazione basta a scendere.
    const mancano = somma - 1;
    for (const r of preparazioni) spegni(r, `non basta: ${altreDue(mancano)}`);
    return { lines: righe, total: somma, floor: fondo, grade: grado, note: somma > 2 ? "più su di allo scoperto non si va" : undefined };
  }
  if (somma < fondo) {
    // Sotto il Fondo: le ultime preparazioni, tante quanti i punti di troppo, non servono.
    const sotto = fondo - somma;
    for (const r of preparazioni.slice(Math.max(0, preparazioni.length - sotto))) spegni(r, `non serve: ${fondo === 0 ? "sei già al coperto" : piuInBasso(fondo)}`);
    return { lines: righe, total: somma, floor: fondo, grade: grado, note: piuInBasso(fondo) };
  }
  return { lines: righe, total: somma, floor: fondo, grade: grado };
}

// ---------------------------------------------------------------------------
// Ci riesci (§18)
// ---------------------------------------------------------------------------

/** Da quale parte della scheda, o del mondo, viene una riga della riuscita. */
export type LineSource = "catalog" | "trait" | "clue" | "property" | "bond" | "mood" | "scene" | "skill" | "item" | "help" | "wound" | "strain";

export interface OddsLine {
  kind: "threshold" | "step" | "level" | "boost" | "penalty" | "note";
  text: string;
  value: number;
  /**
   * Il numero da scrivere accanto alla riga. La soglia e i suoi scatti scrivono la
   * soglia che ne risulta («8», poi «→ 10»); il livello, gli attrezzi, gli aiuti e le
   * penalità scrivono quanto aggiungono al tiro («+1», «−1»). Così nella stessa
   * sezione un «+» vuol dire sempre «ti aiuta».
   */
  shown: string;
  source?: LineSource;
  counts: boolean;
  note?: string;
}

export interface Odds {
  lines: OddsLine[];
  baseThreshold: number;
  threshold: number;
  /** Livello + attrezzi e aiuti − penalità. */
  bonus: number;
  /** Quanto devono fare i dadi (§18.3). */
  diceNeeded: number;
  /** Le fasce in trentaseiesimi e in percentuale. */
  exact: Bands;
  bands: Bands;
  /** In pieno più Riesci, in percentuale. */
  chance: number;
  /** La soglia è scesa sotto Facile: non si tira (§18.1). */
  noRoll: boolean;
  /** La soglia è salita sopra Estrema: la via è chiusa (§17). */
  tooHard: boolean;
}

export interface Ragione {
  testo: string;
  parte: LineSource;
}

/**
 * Compone la riuscita. La soglia si sposta al massimo di uno scatto in giù e di uno
 * in su: le altre ragioni restano nel quadro, segnate. Attrezzi e aiuti valgono al
 * massimo +2, le penalità al massimo −3.
 */
export function computeOdds(
  base: { testo: string; soglia: number },
  giu: Ragione[],
  su: Ragione[],
  livello: { testo: string; valore: number },
  spinte: Ragione[],
  penalita: Ragione[],
): Odds {
  const segno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "+0");
  const righe: OddsLine[] = [{ kind: "threshold", text: base.testo, value: base.soglia, shown: String(base.soglia), source: "catalog", counts: true }];
  let corrente = base.soglia;
  const scatto = (r: Ragione, i: number, verso: -1 | 1) => {
    if (i === 0) corrente += 2 * verso;
    righe.push({ kind: "step", text: r.testo, value: 2 * verso, shown: i === 0 ? `→ ${corrente}` : "", source: r.parte, counts: i === 0, note: i === 0 ? (verso > 0 ? "uno scatto più difficile" : "uno scatto più facile") : "non conta: basta uno scatto" });
  };
  giu.forEach((r, i) => scatto(r, i, -1));
  su.forEach((r, i) => scatto(r, i, 1));
  righe.push({ kind: "level", text: livello.testo, value: livello.valore, shown: segno(livello.valore), source: "skill", counts: true });
  spinte.forEach((r, i) => righe.push({ kind: "boost", text: r.testo, value: 1, shown: "+1", source: r.parte, counts: i < 2, note: i < 2 ? undefined : "non conta: attrezzi e aiuti valgono al massimo +2" }));
  penalita.forEach((r, i) => righe.push({ kind: "penalty", text: r.testo, value: -1, shown: "−1", source: r.parte, counts: i < 3, note: i < 3 ? undefined : "non conta: le penalità arrivano al massimo a −3" }));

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
    chance: Math.round(((esatte.full + esatte.success) / 36) * 100),
    noRoll: nonSiTira,
    tooHard: troppoDifficile,
  };
}
