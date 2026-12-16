// Impacchetta il motore di ESPOSIZIONE e i dati della Santa Rita in due file che la pagina
// carica con un <script>, senza moduli e senza altri passaggi.
//
//   node tools/costruisci-motore.mjs [cartella di strumento/motore]
//
// Usa esbuild dalla cartella del motore (lì è già installato). I due file che escono,
// sr/motore.js e sr/dati.js, stanno nel repository: per giocare non serve rigenerarli.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";

const qui = dirname(fileURLToPath(import.meta.url));
const motore = resolve(process.argv[2] ?? join(qui, "../../01_ESPOSIZIONE-ENGINE/strumento/motore"));
const uscita = join(qui, "../sr");
mkdirSync(uscita, { recursive: true });

const esbuild = await import(pathToFileURL(join(motore, "node_modules/esbuild/lib/main.js")).href);

const ingresso = `
export { prepara, nuovaPartita, vista, agisci, parolePersona } from "./src/index.ts";
export { vale, avanza, testoDi, momentoDi, luogoDi, clona } from "./src/stato.ts";
`;
const r = await esbuild.build({
  stdin: { contents: ingresso, resolveDir: motore, loader: "ts", sourcefile: "ingresso.ts" },
  bundle: true,
  format: "iife",
  globalName: "Esposizione",
  target: "es2020",
  minify: false,
  write: false,
  legalComments: "none",
});
// Il numero del pacchetto non cambia a ogni passo del motore: il commit e la data dicono quale è davvero.
const pacchetto = JSON.parse(readFileSync(join(motore, "package.json"), "utf8")).version;
let commit = "";
try { commit = execFileSync("git", ["-C", motore, "log", "-1", "--format=%h del %cs"], { encoding: "utf8" }).trim(); } catch { /* senza git resta il solo numero */ }
const versione = commit ? `${pacchetto}, commit ${commit}` : pacchetto;
const testa = `/* ESPOSIZIONE, il motore ${versione} (CC-BY-SA-4.0). File generato da tools/costruisci-motore.mjs: non modificarlo a mano. */\n`;
writeFileSync(join(uscita, "motore.js"), testa + r.outputFiles[0].text);

const amb = JSON.parse(readFileSync(join(motore, "dati/porto.ambientazione.json"), "utf8"));
const storia = JSON.parse(readFileSync(join(motore, "dati/santa-rita.storia.json"), "utf8"));
writeFileSync(
  join(uscita, "dati.js"),
  `/* Il porto e «Il registro della Santa Rita»: i dati di ESPOSIZIONE, copiati così come sono. File generato: non modificarlo a mano. */\nwindow.SR_DATI = ${JSON.stringify({ ambientazione: amb, storia })};\n`,
);
console.log(`motore ${versione}: sr/motore.js ${Math.round(r.outputFiles[0].text.length / 1024)} KB, sr/dati.js ${Math.round(JSON.stringify(storia).length / 1024 + JSON.stringify(amb).length / 1024)} KB`);
