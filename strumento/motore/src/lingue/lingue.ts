/** Le lingue in cui il motore sa parlare. Una lingua nuova si aggiunge qui, con il suo file. */

import { it, type Phrases } from "./it.ts";
import { en } from "./en.ts";

export const LINGUE: Record<string, Phrases> = { it, en };
