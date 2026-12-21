/**
 * ESPOSIZIONE, il motore narrativo: l'interfaccia pubblica.
 *
 * Un gioco (testuale, avventura grafica, gioco di ruolo narrativo, con grafica, suono e
 * voci) usa il motore soltanto da qui. `prepare` e `newGame` per cominciare, `view` per
 * sapere che cosa mostrare (a parole in `scene` e `status`, in id e numeri in `memory`),
 * `act` per risolvere una scelta, `save` e `load` per i salvataggi, `holds` per chiedere
 * se una condizione dei dati vale adesso. La partita (`Game`) è del motore: un gioco la
 * conserva e la passa, ma non la legge e non la cambia. I nomi sono quelli del glossario
 * (GLOSSARIO-CHIAVI.md, seconda parte); la guida è in README.md, «Per chi costruisce un
 * gioco».
 */

export type * from "./tipi.ts";
export { prepare, newGame, holds, type Game, type Engine, type PrepareOptions } from "./stato.ts";
export type * from "./eventi.ts";
export { view, act, checkFrame, describePerson, checkCanKill, passHours, jumpTo, type View, type ChoiceView, type Frame, type Memory } from "./motore.ts";
export { composeCost, computeOdds, gradeOf, type Cost, type CostLine, type Odds, type OddsLine } from "./quadro.ts";
export { chanceAtLeast, bands, bandsPercent, bandOf, chance, rollTwoDice } from "./dadi.ts";
export { audit, type Finding } from "./controlli.ts";
export { gamebook, paragraphNumbers } from "./libro.ts";
export { simulate, STRATEGIES, type Strategy, type Report } from "./simulazione.ts";
export { save, load, SAVE_FORMAT, type Save, type Loaded } from "./salvataggi.ts";
export { validateSchema, type SchemaProblem } from "./schema.ts";
export { textsOf, translationFor, translationReport, type Translation, type TranslatedText } from "./testi.ts";
export { LINGUE as LANGUAGES } from "./lingue/lingue.ts";
export type { Phrases } from "./lingue/it.ts";
export { wordsOf } from "./motore.ts";
