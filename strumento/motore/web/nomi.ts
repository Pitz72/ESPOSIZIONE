/**
 * Come l'app chiama, nelle sue pagine, i valori fissi del motore. Le tabelle sono complete per
 * tipo: se il motore cambia o aggiunge un valore, `npm run tipi` lo dice qui, invece di
 * lasciare una scritta «undefined» nel gioco. Le classi sono quelle di `pagina.html`, e un test
 * controlla che ci siano (`test/nomi.test.ts`).
 */

import type { ChoiceView, Event, View } from "../src/index.ts";

type StatoNotizia = View["status"]["clues"][number]["status"];
type PerChe = NonNullable<ChoiceView["closedBy"]>;
type Sospeso = NonNullable<View["pending"]>["kind"];

/** Una notizia del taccuino: la parola che si legge, e la classe che la colora o la sbarra. */
export const NOTIZIA: Record<StatoNotizia, { parola: string; classe: string }> = {
  heard: { parola: "sentita dire", classe: "sentita" },
  verified: { parola: "verificata", classe: "verificata" },
  disproved: { parola: "smentita", classe: "smentita" },
};

/** La classe di ogni evento nel registro della partita. */
export const CLASSE_EVENTO: Record<Event["kind"], string> = {
  text: "testo", roll: "tiro", outcome: "esito", trace: "traccia", mishap: "imprevisto", wound: "ferita", time: "tempo", strain: "logorio",
  growth: "crescita", protection: "protezione", deadline: "scadenza", death: "morte", confrontation: "confronto", memory: "memoria",
  clue: "notizia", belief: "convinzione", trait: "tratto", person: "persona", mood: "statoAnimo", item: "cosa", world: "mondo", answer: "risposta",
  price: "esito", bonus: "esito", noRoll: "testo", endurance: "logorio", scene: "testo",
};

/** Perché una scelta è chiusa: la classe, e se ciò che manca è una cosa che la scelta «richiede». */
export const CHIUSA: Record<PerChe, { classe: string; richiede: boolean }> = {
  requirement: { classe: "requisito", richiede: true },
  strength: { classe: "forza", richiede: true },
  belief: { classe: "convinzione", richiede: false },
  wound: { classe: "ferita", richiede: false },
  tooHard: { classe: "difficile", richiede: false },
  used: { classe: "usata", richiede: false },
};

export const SOSPESO: Record<Sospeso, string> = { almost: "quasi", rethink: "ripensa", slot: "posto" };

/** Chi fa la prova, dall'id della sua variante (§33): «tetto@help:lucia» ti aiuta, «tetto@by:lucia» la fa al posto tuo. */
export function chiFa(id: string): { come: "solo" | "aiuto" | "al posto tuo"; chi?: string } {
  const [, modo] = id.split("@");
  if (!modo) return { come: "solo" };
  const [tipo, chi] = modo.split(":");
  if (tipo === "help") return { come: "aiuto", chi };
  if (tipo === "by") return { come: "al posto tuo", chi };
  throw new Error(`Variante che l'app non conosce: ${id}`);
}
