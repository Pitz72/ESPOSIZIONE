/**
 * La storia come la gioca il motore: quella scritta dall'autore, con in più le scelte della
 * mappa (§11.5) e le presenze delle routine (§11.6). La usano `prepara`, il librogame e i
 * controlli, così tutti vedono le stesse scelte.
 */

import type { Ambientazione, Storia } from "./tipi.ts";
import { conMappa } from "./mappa.ts";
import { conRoutine } from "./routine.ts";

export function completa(amb: Ambientazione, grezza: Storia): Storia {
  return conRoutine(amb, conMappa(amb, grezza));
}
