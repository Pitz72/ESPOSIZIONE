#!/usr/bin/env node
/**
 * esposizione — la riga di comando del motore 3.0.
 *
 *   node src/cli.ts gioca     [--seme N] [--scelte 1,2,3]   gioca nel terminale
 *   node src/cli.ts controlla                                i controlli del §47
 *   node src/cli.ts libro     [--uscita file.md]             genera il librogame
 *   node src/cli.ts simula    [--partite N]                  giocatori automatici (§54.2)
 *   node src/cli.ts testi     --lingua en                    il file da tradurre, o da aggiornare (§48.5)
 *
 * Opzioni comuni: --ambientazione file.json --storia file.json, e --lingua en per giocare con una traduzione.
 * Le traduzioni stanno nella cartella testi/, o in quella che dice --testi.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Setting, Story } from "./tipi.ts";
import { prepare, newGame, type Event, type Game } from "./stato.ts";
import { act, view, type Frame, type View } from "./motore.ts";
import { audit } from "./controlli.ts";
import { LINGUE } from "./lingue/lingue.ts";
import { translationFor, translationReport, type Translation } from "./testi.ts";
import { gamebook } from "./libro.ts";
import { STRATEGIES, riassumiBivi, rigiocaBivi, simulate, type Strategy } from "./simulazione.ts";

/** Le strategie come le chiama il documento (§54.2): nella stampa restano in italiano. */
const NOMI_STRATEGIE: Record<Strategy, string> = {
  random: "casuale", careful: "prudente", reckless: "temeraria", thorough: "scrupolosa", opportunist: "opportunista",
  "always-all": "sempre-tutto", "always-half": "sempre-meta", "always-giveUp": "sempre-lascio", situational: "situazione",
  goal: "obiettivo", "goal-all": "obiettivo-tutto", "goal-half": "obiettivo-meta", "goal-giveUp": "obiettivo-lascio",
};

const QUI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const comando = args[0] ?? "gioca";
const opzione = (nome: string, predefinito?: string) => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? args[i + 1] : predefinito;
};

const amb: Setting = JSON.parse(readFileSync(opzione("ambientazione", join(QUI, "../dati/porto.ambientazione.json"))!, "utf8"));
const storia: Story = JSON.parse(readFileSync(opzione("storia", join(QUI, "../dati/santa-rita.storia.json"))!, "utf8"));
// Le traduzioni: un file per l'ambientazione e uno per la storia, «porto.en.json» e «santa-rita.en.json».
const lingua = opzione("lingua");
const cartella = opzione("testi", join(QUI, "../testi"))!;
const fileTesti = (id: string, l: string) => join(cartella, `${id}.${l}.json`);
const traduzione = (id: string, l: string): Translation | undefined => (existsSync(fileTesti(id, l)) ? JSON.parse(readFileSync(fileTesti(id, l), "utf8")) : undefined);
const traduzioni = lingua && comando !== "testi" ? [traduzione(amb.id, lingua), traduzione(storia.id, lingua)].filter((t) => t !== undefined) : [];
const g = prepare(amb, storia, lingua && comando !== "testi" ? { language: lingua, texts: traduzioni } : {});
const A_CAPO = "\n";

const segno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : ` ${v}`);

function quadro(q: Frame): string {
  const out: string[] = [];
  out.push(`      PUOI?    ${q.can.open ? "sì" : `no: ${q.can.requiresText}`}${q.can.lines.length ? ` · ${q.can.lines.join(" · ")}` : ""}`);
  const r = q.odds;
  r.lines.forEach((x, i) => {
    out.push(`      ${i === 0 ? "RIESCI?" : "       "}  ${x.shown.padStart(4)}  ${x.text}${x.note ? `   — ${x.note}` : ""}`);
  });
  out.push(r.noRoll ? "                ──  sotto Facile: non si tira" : `                ──  i dadi devono fare ${r.diceNeeded}: in pieno ${r.bands.full} · riesci ${r.bands.success} · quasi ${r.bands.almost} · non riesci ${r.bands.failure}`);
  q.cost.lines.forEach((x, i) => {
    const v = x.kind === "base" ? ` ${x.value}` : segno(x.value);
    out.push(`      ${i === 0 ? "COSTA? " : "       "}  ${v.padStart(4)}  ${x.text}${x.note ? `   — ${x.note}` : ""}`);
  });
  out.push(`                ──  ${q.cost.total}  ${["AL COPERTO", "IN VISTA", "ALLO SCOPERTO"][q.grade]}${q.cost.note ? `   — ${q.cost.note}` : ""}`);
  out.push(`      DOPO?    riesci: ${q.outcomes.success} · quasi: ${q.outcomes.almost.join(" / ")} · non riesci: ${q.outcomes.failure}`);
  for (const x of q.outcomes.people) out.push(`               ${x}`);
  if (q.outcomes.stake) out.push(`               ${q.outcomes.stake}`);
  if (q.oneShot) out.push("               Una volta sola.");
  if (q.isRetry) out.push("               Ritentare ti costa un'ora.");
  return out.join(A_CAPO);
}

function mostra(v: View, eventi: Event[]): string {
  const out: string[] = [];
  if (eventi.length) {
    out.push("");
    for (const e of eventi) if (e.text) out.push(`  · ${e.text}`);
  }
  out.push("", `━━ ${v.scene.title} ━━  ${v.scene.place}, ${v.status.period} (ora ${v.status.hours})`, "", v.scene.text.replaceAll("*", ""), "");
  const stati = v.status.moods.length ? ` · ${v.status.moods.join(", ")}` : "";
  const ferite = v.status.wounds.length ? ` · Ferite: ${v.status.wounds.join(", ")}` : "";
  out.push(`  ${v.status.deadlines.join(" · ")} · Traccia qui: ${v.status.traceHere} · ${v.status.strains.join(" · ")}${stati}${ferite}`);
  if (v.status.here.length || v.status.world.length) out.push(`  Qui: ${v.status.here.join(", ").toLowerCase() || "niente di particolare"}${v.status.world.length ? ` · ${v.status.world.join(" · ")}` : ""}`);
  if (v.confrontation) out.push(`  Confronto: ${v.confrontation.opponent} (${v.confrontation.nature}), ora ${v.confrontation.cover}.${v.confrontation.window ? " LA FINESTRA È APERTA." : ""}${v.confrontation.defending ? " TI ATTACCA: DIFENDITI." : ""}`);
  if (v.pending) out.push(`  ${v.pending.text}`);
  if (v.ending) {
    out.push("", `  FINE (${{ victory: "vittoria", defeat: "sconfitta", death: "morte" }[v.ending]}).`);
    return out.join(A_CAPO);
  }
  out.push("");
  let i = 0;
  for (const s of scelteInElenco(v)) {
    if (s.available) {
      i++;
      out.push(`  ${i}. ${s.fallback ? "[ripiego] " : ""}${s.noReturn ? "[senza ritorno] " : ""}${s.text}${s.cost ? `  (${s.cost})` : ""}`);
    } else out.push(`   · ${s.text}  (chiusa: ${s.requiresText ?? "non disponibile"})`);
    if (s.frame && s.available) out.push(quadro(s.frame));
  }
  return out.join(A_CAPO);
}

/** Le scelte con le varianti dei compagni subito dopo la loro prova (§33). */
function scelteInElenco(v: View) {
  return v.choices.flatMap((s) => [s, ...(s.variants ?? [])]);
}

function scheda(v: View): string {
  const s = v.status;
  return [
    "",
    `  ${s.skills.join(" · ")}`,
    `  Tratti: ${s.traits.map((x) => `${x.name}${x.origin ? ` (${x.origin})` : ""}`).join(", ")}`,
    `  Cose${s.slots ? ` (${s.slots.used} posti su ${s.slots.capacity})` : ""}: ${s.items.map((x) => `${x.name}${x.count > 1 ? ` ×${x.count}` : ""}${x.state ? ` (${x.state})` : ""}`).join(", ")}`,
    `  Protezioni: ${s.protections.join(", ")}`,
    `  Parole chiave: ${s.keywords.join(", ") || "nessuna"}`,
    "  Convinzioni:",
    ...s.beliefs.map((k) => `    - ${k.text}${k.inDoubt ? " (in dubbio)" : ""}`),
    "  Persone:",
    ...s.people.map((k) => `    - ${k.name}: ${k.words}`),
    ...(s.lies.length ? ["  Bugie:", ...s.lies.map((b) => `    - ${b}`)] : []),
    ...(s.companions.length ? ["  Con te:", ...s.companions.map((c) => `    - ${c.name}: ${c.skills.join(", ")}; ${c.traits.join(", ")}${c.wounds.length ? `; ferite: ${c.wounds.join(", ")}` : ""}${c.items.length ? `; porta: ${c.items.join(", ")}` : ""}`)] : []),
    "  Taccuino:",
    ...s.clues.map((k) => `    - ${k.text} [${{ heard: "sentita", verified: "verificata", disproved: "smentita" }[k.status]}]${k.conflictsWith.length ? ` (in contrasto con: ${k.conflictsWith.join("; ")})` : ""}`),
  ].join(A_CAPO);
}

async function gioca(): Promise<void> {
  let p: Game = newGame(g, Number(opzione("seme", String(Date.now() % 100000))));
  let eventi: Event[] = [];
  const copione = opzione("scelte")?.split(",").map(Number);
  const rl = copione ? null : createInterface({ input: process.stdin, output: process.stdout });
  let passo = 0;
  while (true) {
    const v = view(g, p);
    console.log(mostra(v, eventi));
    if (v.ending) break;
    const disponibili = scelteInElenco(v).filter((s) => s.available);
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
    const r = act(g, p, scelta.id);
    p = r.game;
    eventi = r.events;
  }
  rl?.close();
}

switch (comando) {
  case "gioca":
    await gioca();
    break;
  case "controlla": {
    const r = audit(amb, storia);
    for (const x of r) console.log(`${x.isError ? "ERRORE" : "avviso"}  [${x.rule}] ${x.where}: ${x.text}`);
    const errori = r.filter((x) => x.isError).length;
    console.log(`${A_CAPO}${storia.scenes.length} scene, ${errori} errori, ${r.length - errori} avvisi.`);
    // Come stanno le traduzioni che ci sono: quelle che mancano non fermano il gioco, ma chi traduce lo deve sapere.
    for (const l of Object.keys(LINGUE)) for (const [dati, parte] of [[amb, "setting"], [storia, "story"]] as const) {
      const t = traduzione(dati.id, l);
      if (!t) continue;
      const x = translationReport(dati, parte, t);
      console.log(`Traduzione ${dati.id}.${l}: ${x.total - x.missing.length} testi su ${x.total}${x.review.length ? `, ${x.review.length} da rivedere` : ""}.`);
    }
    process.exitCode = errori ? 1 : 0;
    break;
  }
  case "libro": {
    const uscita = opzione("uscita", join(QUI, `../libro/${storia.id}.md`))!;
    writeFileSync(uscita, gamebook(amb, storia));
    console.log(`Librogame scritto in ${uscita}`);
    break;
  }
  case "simula": {
    const partite = Number(opzione("partite", "500"));
    const tutte = new Set<string>();
    for (const pol of STRATEGIES) {
      const r = simulate(g, pol, partite);
      r.scenesSeen.forEach((s) => tutte.add(s));
      const perc = (k: string) => `${Math.round(((r.outcomes[k] ?? 0) / partite) * 100)}%`;
      const f = r.bands;
      const totF = f.full + f.success + f.almost + f.failure || 1;
      const q = (x: number) => `${Math.round((x / totF) * 100)}`;
      console.log(`${NOMI_STRATEGIE[pol].padEnd(12)} vittorie ${perc("victory")} · sconfitte ${perc("defeat")} · morti ${perc("death")} · ore medie ${r.averageHours.toFixed(1)} · azioni ${r.averageActions.toFixed(1)} · rovesci per partita ${r.averageReversals.toFixed(2)}`);
      console.log(`             fasce: in pieno ${q(f.full)} · riesci ${q(f.success)} · quasi ${q(f.almost)} · non riesci ${q(f.failure)}   quasi scelti: tutto ${r.almost.all} · metà ${r.almost.half} · lascio ${r.almost.giveUp}`);
      console.log(`             partite con un rovescio, una ferita o la morte: ${Math.round((r.hurt / partite) * 100)}%   ai bivi: in vista ${r.forks.inSight} · al coperto ${r.forks.covered}`);
      if (r.averageMargin) console.log(`             nelle vittorie restavano in media ${r.averageMargin.toFixed(1)} ore prima della scadenza`);
      if (r.stuck.length) console.log(`             BLOCCATE: ${r.stuck.slice(0, 5).join("; ")}`);
      if (r.errors.length) console.log(`             ERRORI: ${r.errors.slice(0, 5).join("; ")}`);
    }
    const mai = storia.scenes.filter((s) => !tutte.has(s.id)).map((s) => s.id);
    console.log(`${A_CAPO}Scene mai raggiunte: ${mai.length ? mai.join(", ") : "nessuna"}`);

    // Il criterio 4: i bivi incontrati dai cinque giocatori semplici, rigiocati una volta in vista e una al coperto.
    const semplici = ["random", "careful", "reckless", "thorough", "opportunist"] as const;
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
  case "testi": {
    if (!lingua) {
      console.log("Di' in che lingua si traduce: node src/cli.ts testi --lingua en");
      process.exitCode = 1;
      break;
    }
    mkdirSync(cartella, { recursive: true });
    for (const [dati, parte] of [[amb, "setting"], [storia, "story"]] as const) {
      const t = translationFor(dati, parte, lingua, traduzione(dati.id, lingua));
      writeFileSync(fileTesti(dati.id, lingua), JSON.stringify(t, null, 2) + A_CAPO);
      const x = translationReport(dati, parte, t);
      console.log(`${fileTesti(dati.id, lingua)}: ${x.total} testi, ${x.missing.length} da tradurre, ${x.review.length} da rivedere`);
    }
    if (!LINGUE[lingua]) console.log(`Attenzione: il motore non ha ancora le sue frasi in «${lingua}». Servono in src/lingue/${lingua}.ts.`);
    break;
  }
  default:
    console.log("Comandi: gioca, controlla, libro, simula, testi");
}
