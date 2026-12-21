/**
 * La storia come la gioca il motore: quella scritta dall'autore, con in più le scelte della
 * mappa (§11.5) e le presenze delle routine (§11.6). La usano `prepare`, il librogame e i
 * controlli, così tutti vedono le stesse scelte.
 */

import type { Setting, Story } from "./tipi.ts";
import { it, type Phrases } from "./lingue/it.ts";
import { conMappa } from "./mappa.ts";
import { conRoutine } from "./routine.ts";

export function completa(amb: Setting, grezza: Story, frasi: Phrases = it): Story {
  return conRoutine(amb, conMappa(amb, grezza, frasi), frasi);
}
