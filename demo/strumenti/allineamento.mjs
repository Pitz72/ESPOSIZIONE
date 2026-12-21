// Ciò che tiene la demo al passo con il motore di questo repository. Lo usano due:
// costruisci-motore.mjs, che scrive i file, e i test del motore (strumento/motore/test/allineamento.test.ts),
// che controllano che i file scritti siano ancora quelli giusti.
//
// La demo prende dal motore tre cose, e ognuna ha il suo controllo:
// - il motore e i dati, impacchettati in sr/motore.js e sr/dati.js: devono essere quelli che escono dai sorgenti di adesso;
// - gli id delle scelte, a cui la messa in scena (sr/messa-in-scena.js) lega i punti della scena: devono esistere;
// - le scene, che la messa in scena riscrive per il gioco grafico: le impronte in impronte.json dicono com'era
//   ogni scena l'ultima volta che la sua messa in scena è stata rivista. Se una scena cambia, va rivista.

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const qui = dirname(fileURLToPath(import.meta.url));
export const DEMO = join(qui, "..");
export const MOTORE = join(qui, "../../strumento/motore");

/** esbuild, dalla cartella del motore (lo installa `npm install`); null se non c'è. */
export async function esbuild() {
  try { return await import(pathToFileURL(join(MOTORE, "node_modules/esbuild/lib/main.js")).href); } catch { return null; }
}

export function dati() {
  return {
    amb: JSON.parse(readFileSync(join(MOTORE, "dati/porto.ambientazione.json"), "utf8")),
    storia: JSON.parse(readFileSync(join(MOTORE, "dati/santa-rita.storia.json"), "utf8")),
  };
}

/** Il testo di sr/motore.js e di sr/dati.js come devono essere adesso. */
export async function fileDellaDemo(eb) {
  const ingresso = `
export { prepare, newGame, view, act, save, load, describePerson, holds, wordsOf, passHours, jumpTo } from "./src/index.ts";
`;
  const r = await eb.build({
    stdin: { contents: ingresso, resolveDir: MOTORE, loader: "ts", sourcefile: "ingresso.ts" },
    bundle: true, format: "iife", globalName: "Esposizione", target: "es2020", minify: false, write: false, legalComments: "none",
    // i commenti con i nomi dei file partono dalla radice del repository, da qualunque cartella si lanci
    absWorkingDir: join(MOTORE, "../.."),
  });
  const versione = JSON.parse(readFileSync(join(MOTORE, "package.json"), "utf8")).version;
  const { amb, storia } = dati();
  return {
    versione,
    motore: `/* ESPOSIZIONE, il motore ${versione} (CC-BY-SA-4.0). File generato da demo/strumenti/costruisci-motore.mjs dai sorgenti di strumento/motore: non modificarlo a mano. */\n` + r.outputFiles[0].text,
    dati: `/* Il porto e «Il registro della Santa Rita»: i dati di strumento/motore/dati, copiati così come sono. File generato: non modificarlo a mano. */\nwindow.SR_DATI = ${JSON.stringify({ ambientazione: amb, storia })};\n`,
  };
}

/** La storia come la gioca il motore, con le scelte della mappa e le presenze delle routine. */
export async function storiaCompleta() {
  const { prepare } = await import(pathToFileURL(join(MOTORE, "src/index.ts")).href);
  const { amb, storia } = dati();
  return prepare(amb, storia).storia;
}

/** L'impronta di ogni scena: cambia se cambia qualunque cosa della scena (testo, scelte, prove, effetti). */
export async function impronte() {
  const out = {};
  for (const s of (await storiaCompleta()).scenes) out[s.id] = createHash("sha256").update(JSON.stringify(s)).digest("hex").slice(0, 16);
  return out;
}

/** La messa in scena della demo, letta senza browser: definisce le scene, e i suoi gesti non vengono chiamati. */
export function messaInScena() {
  return leggi("messa-in-scena").MessaInScena.scene;
}
/** I gesti legati agli id delle scelte, scena per scena; sotto «*» quelli che valgono dappertutto. */
export function gestiDellaDemo() {
  return leggi("messa-in-scena").MessaInScena.gesti;
}
/** Ciò che la demo passa a `prepare` per parlare in prima persona: le frasi del motore e i testi dell'autore (sr/prima-persona.js). */
export function primaPersona() {
  const { amb, storia } = dati();
  return leggi("prima-persona").PrimaPersona.opzioni(amb, storia);
}
function leggi(file) {
  const finestra = {};
  vm.runInNewContext(readFileSync(join(DEMO, `sr/${file}.js`), "utf8"), { window: finestra });
  return finestra;
}

/**
 * I punti della messa in scena che portano a scelte che il motore non offre in quella scena.
 * Un id sbagliato non dà errori nel gioco: il punto, semplicemente, non fa niente. Per questo si controlla qui.
 */
export async function puntiSenzaScelta() {
  const scene = new Map((await storiaCompleta()).scenes.map((s) => [s.id, new Set((s.choices ?? []).map((x) => x.id))]));
  const S = messaInScena(), errori = [];
  // le condizioni della messa in scena chiedono al gioco com'è la partita: qui ogni domanda ha risposta «no»
  const partita = (momento) => new Proxy({ momento, da: "banchina" }, { get: (o, k) => (k in o ? o[k] : () => false) });
  for (const [id, sc] of Object.entries(S)) {
    const scelte = scene.get(id);
    if (!scelte) { errori.push(`la scena «${id}» della messa in scena non c'è nella storia`); continue; }
    const usa = (dove, sid) => { if (sid !== "*" && !/^take:/.test(sid) && !scelte.has(sid)) errori.push(`${id}, ${dove}: la scelta «${sid}» non c'è`); };
    for (const momento of ["alba", "giorno", "sera", "notte"]) {
      let punti = sc.punti;
      if (typeof punti === "function") { try { punti = punti(partita(momento)); } catch { continue; } }
      for (const [punto, ids] of Object.entries(punti ?? {})) if (Array.isArray(ids)) for (const sid of ids) usa(`punto «${punto}» (${momento})`, sid);
    }
    for (const campo of ["prima", "pensa", "tenta", "dove", "chiusa"]) for (const sid of Object.keys(sc[campo] ?? {})) usa(campo, sid);
  }
  return [...new Set(errori)];
}
