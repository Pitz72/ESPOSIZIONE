/**
 * Il librogame, l'app testuale e la demo grafica vanno di pari passo col motore e con i dati:
 * dopo ogni cambiamento devono essere quelli che escono dai sorgenti di adesso.
 * Se uno di questi test fallisce, il messaggio dice quale comando rifà il file.
 * Lo stesso vale per lo schema dei dati, che si ricava dai tipi del motore.
 * Il PDF del librogame non si controlla qui: si impagina dal Markdown con typst/build.ps1.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { gamebook } from "../src/libro.ts";
// @ts-ignore: un modulo JavaScript della demo, senza tipi
import { DEMO, MOTORE, dati, esbuild, fileDellaDemo, impronte, puntiSenzaScelta } from "../../../demo/strumenti/allineamento.mjs";

const eb = await esbuild();
const senzaEsbuild = eb ? false : "manca esbuild: npm install in strumento/motore";
const leggi = (p: string) => readFileSync(p, "utf8");

test("lo schema dei dati è quello che esce dai tipi di adesso", () => {
  // @ts-ignore: TypeScript serve al generatore; se manca, il test lo dice.
  const uscite = JSON.parse(execFileSync(process.execPath, [join(MOTORE, "schema/costruisci.mjs"), "--stampa"], { encoding: "utf8" }));
  for (const [f, testo] of Object.entries(uscite)) assert.ok(testo === leggi(join(MOTORE, "schema", f)), `rifallo: npm run schema (${f})`);
});

test("il librogame è quello che esce dai dati di adesso", () => {
  const { amb, storia } = dati();
  assert.ok(gamebook(amb, storia) === leggi(join(MOTORE, "libro/santa-rita.md")), "rifallo: node src/cli.ts libro, poi l'impaginazione con typst/build.ps1");
});

test("l'app testuale è quella che esce dai sorgenti di adesso", { skip: senzaEsbuild }, async () => {
  const r = await eb.build({ entryPoints: [join(MOTORE, "web/gioco.ts")], bundle: true, format: "iife", target: "es2022", minify: true, write: false, legalComments: "none" });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const pagina = leggi(join(MOTORE, "web/pagina.html")).replace("<!--MOTORE-->", () => `<script>${js}</script>`);
  assert.ok(pagina === leggi(join(MOTORE, "libro/santa-rita.html")), "rifalla: npm run app");
});

test("la demo usa il motore e i dati di adesso", { skip: senzaEsbuild }, async () => {
  const f = await fileDellaDemo(eb);
  assert.ok(f.motore === leggi(join(DEMO, "sr/motore.js")), "rifallo: node demo/strumenti/costruisci-motore.mjs");
  assert.ok(f.dati === leggi(join(DEMO, "sr/dati.js")), "rifallo: node demo/strumenti/costruisci-motore.mjs");
});

test("ogni punto della demo porta a una scelta che il motore offre", async () => {
  assert.deepEqual(await puntiSenzaScelta(), [], "correggi demo/sr/messa-in-scena.js");
});

test("la messa in scena della demo è stata rivista dopo l'ultimo cambiamento di ogni scena", async () => {
  const salvate: Record<string, string> = JSON.parse(leggi(join(DEMO, "impronte.json"))).scene;
  const adesso: Record<string, string> = await impronte();
  const cambiate = Object.keys(adesso).filter((id) => salvate[id] !== adesso[id]);
  const tolte = Object.keys(salvate).filter((id) => !(id in adesso));
  assert.deepEqual({ cambiate, tolte }, { cambiate: [], tolte: [] },
    "rivedi queste scene in demo/sr/messa-in-scena.js, poi: node demo/strumenti/costruisci-motore.mjs --impronte");
});
