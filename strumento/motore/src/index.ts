/**
 * ESPOSIZIONE, il motore narrativo: l'interfaccia pubblica.
 *
 * Un gioco (testuale, avventura grafica, gioco di ruolo narrativo, con grafica, suono e
 * voci) usa il motore soltanto da qui. `prepara` e `nuovaPartita` per cominciare, `vista`
 * per sapere che cosa mostrare (a parole in `scena` e `stato`, in id e numeri in
 * `memoria`), `agisci` per risolvere una scelta, `salva` e `apri` per i salvataggi, `vale`
 * per chiedere se una condizione dei dati è vera adesso. La partita è del motore: un gioco
 * la conserva e la passa, ma non la legge e non la cambia. La guida è in README.md, «Per
 * chi costruisce un gioco».
 */

export type * from "./tipi.ts";
export { prepara, nuovaPartita, vale, NOMI_GRAVITA, type Partita, type Gioco, type Evento, type DatiTiro, type DatiEsito, type DatiRisposta } from "./stato.ts";
export { vista, agisci, quadroProva, parolePersona, provaUccide, passaOre, saltaA, type Vista, type VistaScelta, type Quadro, type Memoria } from "./motore.ts";
export { componi, riuscita, tieni, NOMI_GRADO, NOMI_GRADO_MINUSCOLI, type Composizione, type Riga, type Riuscita, type RigaRiuscita } from "./quadro.ts";
export { almeno, fasce, fascePercento, fasciaDi, probabilita, tiraDueDadi, NOMI_FASCIA } from "./dadi.ts";
export { controlla, type Rilievo } from "./controlli.ts";
export { libro, numerazione } from "./libro.ts";
export { simula, POLITICHE, type Politica, type Resoconto } from "./simulazione.ts";
export { salva, apri, FORMATO, type Salvataggio, type Apertura } from "./salvataggi.ts";
export { validaSchema, type ProblemaDiSchema } from "./schema.ts";
