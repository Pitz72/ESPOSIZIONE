// Impacchetta il motore di ESPOSIZIONE e i dati della Santa Rita in due file che la pagina
// carica con un <script>, senza moduli e senza altri passaggi. Si rifà a ogni cambiamento
// del motore o dei dati: i test del motore se ne accorgono se ci si dimentica.
//
//   node demo/strumenti/costruisci-motore.mjs             riscrive sr/motore.js e sr/dati.js
//   node demo/strumenti/costruisci-motore.mjs --impronte  riscrive anche impronte.json, dopo aver rivisto
//                                                         la messa in scena delle scene cambiate
//
// Usa esbuild dalla cartella del motore (npm install in strumento/motore). I due file che escono
// stanno nel repository: per giocare non serve rigenerarli.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEMO, esbuild, fileDellaDemo, impronte, puntiSenzaScelta } from "./allineamento.mjs";

const eb = await esbuild();
if (!eb) { console.error("Manca esbuild: in strumento/motore, npm install."); process.exit(1); }
const f = await fileDellaDemo(eb);
writeFileSync(join(DEMO, "sr/motore.js"), f.motore);
writeFileSync(join(DEMO, "sr/dati.js"), f.dati);
console.log(`motore ${f.versione}: sr/motore.js ${Math.round(f.motore.length / 1024)} KB, sr/dati.js ${Math.round(f.dati.length / 1024)} KB`);

if (process.argv.includes("--impronte")) {
  const scene = await impronte();
  writeFileSync(join(DEMO, "impronte.json"), JSON.stringify({ nota: "Com'era ogni scena della storia l'ultima volta che la sua messa in scena è stata rivista. Si riscrive con costruisci-motore.mjs --impronte.", scene }, null, 2) + "\n");
  console.log(`impronte.json: ${Object.keys(scene).length} scene`);
}

const errori = await puntiSenzaScelta();
if (errori.length) console.log("Punti che non portano a niente:\n  " + errori.join("\n  "));
