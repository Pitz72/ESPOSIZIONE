#!/usr/bin/env node
/**
 * esposizione — la riga di comando del motore 3.0.
 *
 *   node src/cli.ts gioca     [--seme N] [--scelte 1,2,3]   gioca nel terminale
 *   node src/cli.ts controlla                                i controlli del §47
 *   node src/cli.ts libro     [--uscita file.md]             genera il librogame
 *   node src/cli.ts simula    [--partite N]                  giocatori automatici (§54.2)
 *
 * Opzioni comuni: --ambientazione file.json --storia file.json
 */

import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Ambientazione, Storia } from "./tipi.ts";
import { prepara, nuovaPartita, type Evento, type Partita } from "./stato.ts";
import { agisci, vista, type Quadro, type Vista } from "./motore.ts";
import { controlla } from "./controlli.ts";
import { libro } from "./libro.ts";
import { POLITICHE, riassumiBivi, rigiocaBivi, simula } from "./simulazione.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const comando = args[0] ?? "gioca";
const opzione = (nome: string, predefinito?: string) => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? args[i + 1] : predefinito;
};

const amb: Ambientazione = JSON.parse(readFileSync(opzione("ambientazione", join(QUI, "../dati/porto.ambientazione.json"))!, "utf8"));
const storia: Storia = JSON.parse(readFileSync(opzione("storia", join(QUI, "../dati/santa-rita.storia.json"))!, "utf8"));
const g = prepara(amb, storia);
const A_CAPO = "\n";

const segno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : ` ${v}`);

function quadro(q: Quadro): string {
  const out: string[] = [];
  out.push(`      PUOI?    ${q.puoi.aperta ? "sì" : `no: ${q.puoi.richiede}`}${q.puoi.righe.length ? ` · ${q.puoi.righe.join(" · ")}` : ""}`);
  const r = q.riesci;
  r.righe.forEach((x, i) => {
    out.push(`      ${i === 0 ? "RIESCI?" : "       "}  ${x.mostra.padStart(4)}  ${x.testo}${x.nota ? `   — ${x.nota}` : ""}`);
  });
  out.push(r.nonSiTira ? "                ──  sotto Facile: non si tira" : `                ──  i dadi devono fare ${r.dadi}: in pieno ${r.fasce.pieno} · riesci ${r.fasce.riesci} · quasi ${r.fasce.quasi} · non riesci ${r.fasce.non}`);
  q.costo.righe.forEach((x, i) => {
    const v = x.tipo === "partenza" ? ` ${x.valore}` : segno(x.valore);
    out.push(`      ${i === 0 ? "COSTA? " : "       "}  ${v.padStart(4)}  ${x.testo}${x.nota ? `   — ${x.nota}` : ""}`);
  });
  out.push(`                ──  ${q.costo.somma}  ${["AL COPERTO", "IN VISTA", "ALLO SCOPERTO"][q.grado]}${q.costo.nota ? `   — ${q.costo.nota}` : ""}`);
  out.push(`      DOPO?    riesci: ${q.dopo.riesci} · quasi: ${q.dopo.quasi.join(" / ")} · non riesci: ${q.dopo.nonRiesci}`);
  for (const x of q.dopo.persone) out.push(`               ${x}`);
  if (q.dopo.posta) out.push(`               ${q.dopo.posta}`);
  if (q.unColpoSolo) out.push("               Una volta sola.");
  if (q.ritento) out.push("               Ritentare ti costa un'ora.");
  return out.join(A_CAPO);
}

function mostra(v: Vista, eventi: Evento[]): string {
  const out: string[] = [];
  if (eventi.length) {
    out.push("");
    for (const e of eventi) out.push(`  · ${e.testo}`);
  }
  out.push("", `━━ ${v.scena.titolo} ━━  ${v.scena.luogo}, ${v.stato.momento} (ora ${v.stato.ora})`, "", v.scena.testo.replaceAll("*", ""), "");
  const stati = v.stato.statiAnimo.length ? ` · ${v.stato.statiAnimo.join(", ")}` : "";
  const ferite = v.stato.ferite.length ? ` · Ferite: ${v.stato.ferite.join(", ")}` : "";
  out.push(`  ${v.stato.scadenze.join(" · ")} · Traccia qui: ${v.stato.tracciaQui} · ${v.stato.logorio.join(" · ")}${stati}${ferite}`);
  if (v.stato.qui.length || v.stato.mondo.length) out.push(`  Qui: ${v.stato.qui.join(", ").toLowerCase() || "niente di particolare"}${v.stato.mondo.length ? ` · ${v.stato.mondo.join(" · ")}` : ""}`);
  if (v.confronto) out.push(`  Confronto: ${v.confronto.avversario} (${v.confronto.natura}), ora ${v.confronto.copertura}.${v.confronto.finestra ? " LA FINESTRA È APERTA." : ""}${v.confronto.inDifesa ? " TI ATTACCA: DIFENDITI." : ""}`);
  if (v.sospeso) out.push(`  ${v.sospeso.testo}`);
  if (v.finale) {
    out.push("", `  FINE (${v.finale}).`);
    return out.join(A_CAPO);
  }
  out.push("");
  let i = 0;
  for (const s of scelteInElenco(v)) {
    if (s.disponibile) {
      i++;
      out.push(`  ${i}. ${s.ripiego ? "[ripiego] " : ""}${s.snodo ? "[senza ritorno] " : ""}${s.testo}${s.costa ? `  (${s.costa})` : ""}`);
    } else out.push(`   · ${s.testo}  (chiusa: ${s.richiede ?? "non disponibile"})`);
    if (s.quadro && s.disponibile) out.push(quadro(s.quadro));
  }
  return out.join(A_CAPO);
}

/** Le scelte con le varianti dei compagni subito dopo la loro prova (§33). */
function scelteInElenco(v: Vista) {
  return v.scelte.flatMap((s) => [s, ...(s.varianti ?? [])]);
}

function scheda(v: Vista): string {
  const s = v.stato;
  return [
    "",
    `  ${s.capacita.join(" · ")}`,
    `  Tratti: ${s.tratti.map((x) => `${x.nome}${x.origine ? ` (${x.origine})` : ""}`).join(", ")}`,
    `  Cose${s.posti ? ` (${s.posti.occupati} posti su ${s.posti.capienza})` : ""}: ${s.cose.map((x) => `${x.nome}${x.quante > 1 ? ` ×${x.quante}` : ""}${x.stato ? ` (${x.stato})` : ""}`).join(", ")}`,
    `  Protezioni: ${s.protezioni.join(", ")}`,
    `  Parole chiave: ${s.parole.join(", ") || "nessuna"}`,
    "  Convinzioni:",
    ...s.convinzioni.map((k) => `    - ${k.testo}${k.inDubbio ? " (in dubbio)" : ""}`),
    "  Persone:",
    ...s.persone.map((k) => `    - ${k.nome}: ${k.parole}`),
    ...(s.bugie.length ? ["  Bugie:", ...s.bugie.map((b) => `    - ${b}`)] : []),
    ...(s.compagni.length ? ["  Con te:", ...s.compagni.map((c) => `    - ${c.nome}: ${c.capacita.join(", ")}; ${c.tratti.join(", ")}${c.ferite.length ? `; ferite: ${c.ferite.join(", ")}` : ""}${c.cose.length ? `; porta: ${c.cose.join(", ")}` : ""}`)] : []),
    "  Taccuino:",
    ...s.notizie.map((k) => `    - ${k.testo} [${k.stato}]${k.contrasto.length ? ` (in contrasto con: ${k.contrasto.join("; ")})` : ""}`),
  ].join(A_CAPO);
}

async function gioca(): Promise<void> {
  let p: Partita = nuovaPartita(g, Number(opzione("seme", String(Date.now() % 100000))));
  let eventi: Evento[] = [];
  const copione = opzione("scelte")?.split(",").map(Number);
  const rl = copione ? null : createInterface({ input: process.stdin, output: process.stdout });
  let passo = 0;
  while (true) {
    const v = vista(g, p);
    console.log(mostra(v, eventi));
    if (v.finale) break;
    const disponibili = scelteInElenco(v).filter((s) => s.disponibile);
    let n: number;
    if (copione) {
      if (passo >= copione.length) break;
      n = copione[passo++];
      console.log(`${A_CAPO}> ${n}`);
    } else {
      const r = (await rl!.question(`${A_CAPO}> `)).trim();
      if (r === "q" || r === "esci") break;
      if (r === "scheda") {
        console.log(scheda(v));
        eventi = [];
        continue;
      }
      n = Number(r);
    }
    const scelta = disponibili[n - 1];
    if (!scelta) {
      console.log("  Scegli un numero dell'elenco (oppure: scheda, esci).");
      eventi = [];
      continue;
    }
    const r = agisci(g, p, scelta.id);
    p = r.partita;
    eventi = r.eventi;
  }
  rl?.close();
}

switch (comando) {
  case "gioca":
    await gioca();
    break;
  case "controlla": {
    const r = controlla(amb, storia);
    for (const x of r) console.log(`${x.grave ? "ERRORE" : "avviso"}  [${x.controllo}] ${x.dove}: ${x.testo}`);
    const errori = r.filter((x) => x.grave).length;
    console.log(`${A_CAPO}${storia.scenes.length} scene, ${errori} errori, ${r.length - errori} avvisi.`);
    process.exitCode = errori ? 1 : 0;
    break;
  }
  case "libro": {
    const uscita = opzione("uscita", join(QUI, `../libro/${storia.id}.md`))!;
    writeFileSync(uscita, libro(amb, storia));
    console.log(`Librogame scritto in ${uscita}`);
    break;
  }
  case "simula": {
    const partite = Number(opzione("partite", "500"));
    const tutte = new Set<string>();
    for (const pol of POLITICHE) {
      const r = simula(g, pol, partite);
      r.sceneViste.forEach((s) => tutte.add(s));
      const perc = (k: string) => `${Math.round(((r.esiti[k] ?? 0) / partite) * 100)}%`;
      const f = r.fasce;
      const totF = f.pieno + f.riesci + f.quasi + f.non || 1;
      const q = (x: number) => `${Math.round((x / totF) * 100)}`;
      console.log(`${pol.padEnd(12)} vittorie ${perc("vittoria")} · sconfitte ${perc("sconfitta")} · morti ${perc("morte")} · ore medie ${r.oreMedie.toFixed(1)} · azioni ${r.azioniMedie.toFixed(1)} · rovesci per partita ${r.rovesciMedi.toFixed(2)}`);
      console.log(`             fasce: in pieno ${q(f.pieno)} · riesci ${q(f.riesci)} · quasi ${q(f.quasi)} · non riesci ${q(f.non)}   quasi scelti: tutto ${r.quasi.tutto} · metà ${r.quasi.meta} · lascio ${r.quasi.lascia}`);
      console.log(`             partite con un rovescio, una ferita o la morte: ${Math.round((r.colpite / partite) * 100)}%   ai bivi: in vista ${r.bivi.vista} · al coperto ${r.bivi.coperto}`);
      if (r.margineMedio) console.log(`             nelle vittorie restavano in media ${r.margineMedio.toFixed(1)} ore prima della scadenza`);
      if (r.bloccate.length) console.log(`             BLOCCATE: ${r.bloccate.slice(0, 5).join("; ")}`);
      if (r.errori.length) console.log(`             ERRORI: ${r.errori.slice(0, 5).join("; ")}`);
    }
    const mai = storia.scenes.filter((s) => !tutte.has(s.id)).map((s) => s.id);
    console.log(`${A_CAPO}Scene mai raggiunte: ${mai.length ? mai.join(", ") : "nessuna"}`);

    // Il criterio 4: i bivi incontrati dai cinque giocatori semplici, rigiocati una volta in vista e una al coperto.
    const semplici = ["casuale", "prudente", "temeraria", "scrupolosa", "opportunista"] as const;
    const righe = riassumiBivi(g, semplici.flatMap((pol) => rigiocaBivi(g, pol, partite)));
    const c = storia.deadlines[0]?.everyHours ?? 0;
    const ore = (t: string) => ({ molto: `più di ${5 * c} ore`, medio: `da ${3 * c + 1} a ${5 * c} ore`, poco: `${3 * c} ore o meno` })[t];
    console.log(`${A_CAPO}I bivi fra una prova in vista e una strada al coperto (criterio 4), vittorie su 100 di chi poi gioca bene:`);
    for (const b of righe.filter((x) => x.volte >= 20)) {
      const segno = b.conviene === "vista" ? "   ← conviene in vista" : b.conviene === "coperto" ? "   ← conviene al coperto" : "";
      console.log(`  ${`${b.scena} → ${b.verso}, ${ore(b.tempo)}`.padEnd(42)} ${String(b.volte).padStart(5)} volte   in vista ${String(b.vista.su100).padStart(3)} (${b.vista.id}) · al coperto ${String(b.coperto.su100).padStart(3)} (${b.coperto.id})${segno}`);
    }
    break;
  }
  default:
    console.log("Comandi: gioca, controlla, libro, simula");
}
