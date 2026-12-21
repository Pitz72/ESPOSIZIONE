/**
 * Due dadi a sei facce, con un generatore riproducibile: la stessa partita con lo
 * stesso seme dà gli stessi tiri (§48.3, requisito 8). E le quattro fasce (§18).
 */

import type { Band } from "./tipi.ts";

/** Un passo del generatore mulberry32. Restituisce un valore in [0, 1) e il nuovo stato. */
export function prossimo(stato: number): { valore: number; stato: number } {
  let a = stato | 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { valore: ((t ^ (t >>> 14)) >>> 0) / 4294967296, stato: a };
}

/** Un intero fra min e max, estremi compresi. */
export function intero(stato: number, min: number, max: number): { valore: number; stato: number } {
  const r = prossimo(stato);
  return { valore: min + Math.floor(r.valore * (max - min + 1)), stato: r.stato };
}

export function rollTwoDice(stato: number): { dadi: [number, number]; totale: number; stato: number } {
  const a = intero(stato, 1, 6);
  const b = intero(a.stato, 1, 6);
  return { dadi: [a.valore, b.valore], totale: a.valore + b.valore, stato: b.stato };
}

const COMBINAZIONI = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];

/** Probabilità che due dadi facciano almeno `bisogno`. */
export function chanceAtLeast(bisogno: number): number {
  if (bisogno <= 2) return 1;
  if (bisogno > 12) return 0;
  let casi = 0;
  for (let n = bisogno; n <= 12; n++) casi += COMBINAZIONI[n];
  return casi / 36;
}

/** Probabilità di riuscire una prova (In pieno o Riesci): due dadi + bonus − penalità ≥ soglia. */
export function chance(soglia: number, bonus: number, penalita: number): number {
  return chanceAtLeast(soglia - bonus + penalita);
}

/** Quante combinazioni su 36 fanno almeno `bisogno`. */
export function almenoSu36(bisogno: number): number {
  return Math.round(chanceAtLeast(bisogno) * 36);
}

export interface Bands {
  full: number;
  success: number;
  almost: number;
  failure: number;
}

/** Le quattro fasce in trentaseiesimi, quando i dadi devono fare `d` (appendice A). */
export function bands(d: number): Bands {
  const a = almenoSu36;
  return { full: a(d + 4), success: a(d) - a(d + 4), almost: a(d - 2) - a(d), failure: 36 - a(d - 2) };
}

/** Le fasce in percentuale arrotondata, come le mostra il quadro. */
export function bandsPercent(d: number): Bands {
  const f = bands(d);
  const p = (n: number) => Math.round((n / 36) * 100);
  return { full: p(f.full), success: p(f.success), almost: p(f.almost), failure: p(f.failure) };
}

/** La fascia di un margine (§18.2): +4 o più, da 0 a +3, −1 o −2, −3 o meno. */
export function bandOf(margine: number): Band {
  if (margine >= 4) return "full";
  if (margine >= 0) return "success";
  if (margine >= -2) return "almost";
  return "failure";
}

export const BAND_NAMES: Record<Band, string> = { full: "In pieno", success: "Riesci", almost: "Quasi", failure: "Non riesci" };

/** Percentuale arrotondata, come la mostra il quadro. */
export function percentuale(p: number): number {
  return Math.round(p * 100);
}
