/** Scorrere le condizioni: chi le legge (i controlli, il librogame, il motore) le vuole tutte, anche quelle annidate. */

import type { Condizione } from "./tipi.ts";

/** Una condizione e tutte quelle che contiene, anche dentro «all», «any» e «not». */
export function* condizioni(c: Condizione | undefined): Generator<Condizione> {
  if (!c) return;
  yield c;
  if ("all" in c) for (const x of c.all) yield* condizioni(x);
  if ("any" in c) for (const x of c.any) yield* condizioni(x);
  if ("not" in c) yield* condizioni(c.not);
}
