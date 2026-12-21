/**
 * L'app web della Santa Rita: un'interfaccia sul motore, come la riga di comando
 * e il librogame. Chiede al motore `view` e `act`, e disegna quello che riceve:
 * tutte le regole stanno nel motore, qui ci sono soltanto luce, carta e dadi.
 */

import ambJson from "../dati/porto.ambientazione.json" with { type: "json" };
import storiaJson from "../dati/santa-rita.storia.json" with { type: "json" };
// Il motore si usa soltanto dalla sua interfaccia pubblica: la partita si conserva e si passa, ma non si legge.
import {
  act,
  load,
  newGame,
  paragraphNumbers,
  SEVERITY_NAMES,
  prepare,
  save as salvaPartita,
  view,
  type Setting,
  type RollData,
  type Event,
  type Band,
  type Memory,
  type Game,
  type Frame,
  type Story,
  type View,
  type ChoiceView,
} from "../src/index.ts";
import { CIELI, disegna as disegnaPanorama } from "./panorama.ts";
import * as suono from "./suono.ts";
import { leggiConservata, mettiDaParte } from "./custodia.ts";
import { chiFa, CHIUSA, CLASSE_EVENTO, NOTIZIA, SOSPESO } from "./nomi.ts";

const amb = ambJson as unknown as Setting;
const storia = storiaJson as unknown as Story;
const g = prepare(amb, storia);
const paragrafo = paragraphNumbers(storia);
const CHIAVE = "esposizione:santa-rita:app:4";
const GRADI = ["al coperto", "in vista", "allo scoperto"];
const FASCE: Record<Band, string> = { full: "In pieno", success: "Riesci", almost: "Quasi", failure: "Non riesci" };
const PARTE: Record<string, string> = { trait: "tratto", clue: "notizia", property: "luogo", bond: "legame", mood: "umore", scene: "scena", item: "cosa", help: "aiuto", wound: "ferita", strain: "logorio", catalog: "catalogo", skill: "capacità" };
const moto = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;

interface VoceDiario {
  scena: string;
  titolo: string;
  luogo: string;
  momento: string;
  n?: number;
  testo: string;
  continua?: boolean;
  scelta?: string;
  eventi: Event[];
}

/**
 * Ciò che serve alla prova con le persone (§54.3): quanto tempo resta aperto ogni quadro
 * prima di tirare, e che cosa si sceglie nei Quasi, con la situazione in cui lo si sceglie.
 */
interface Misure {
  quadri: Array<{ n: number; scena: string; azione: string; grado: number; probabilita: number; secondi: number; tirato: boolean }>;
  quasi: Array<{ scena: string; azione: string; grado: number; ora: number; nave: string; tracciaQui: number; scelto: string }>;
}

let partita: Game;
let diario: VoceDiario[] = [];
let misure: Misure = { quadri: [], quasi: [] };
/** Quando si è aperto il quadro in lettura. */
let apertoAlle: number | null = null;
let ultimi: Event[] = [];
let quadri = 0;
let iniziata = false;
let rollio: { id: string; esito: ReturnType<typeof act>; prima: Game; testo: string } | null = null;
let fase: "quadro" | "tiro" | "timbro" = "quadro";
let aperta: ChoiceView | null = null;
/** La prova di partenza, con le sue varianti: da solo, con l'aiuto di un compagno, fatta da lui. */
let base: ChoiceView | null = null;

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;

// ---------------------------------------------------------------------------
// Salvataggio
// ---------------------------------------------------------------------------

/** Gli avvisi dell'apertura di una partita salvata: la storia corretta, ciò che non c'è più. */
let avvisiApertura: string[] = [];
/** Un salvataggio che non si apre, ancora al suo posto: finché c'è, l'app non salva niente e non ci scrive sopra. */
let illeggibile: { perche: string; testo: string } | null = null;

function salva(): void {
  if (illeggibile) return;
  try {
    // La partita va nel salvataggio con la sua versione (src/salvataggi.ts): si riapre anche dopo una correzione della storia.
    localStorage.setItem(CHIAVE, JSON.stringify({ salvataggio: salvaPartita(g, partita), diario: diario.slice(-40), quadri, misure, suono: suono.eAcceso() }));
  } catch {
    /* il browser non conserva: si gioca lo stesso */
  }
}

/** Il browser può negare `localStorage` già a nominarlo: allora si gioca senza conservare. */
function localStorageOppureNiente(): Pick<Storage, "getItem" | "setItem"> {
  try {
    return localStorage;
  } catch {
    return { getItem: () => null, setItem: () => {} };
  }
}

/** Chi gioca ha scelto di cominciare da capo: il salvataggio che non si apre va da parte, e il suo posto si libera. */
function liberaIlPosto(): void {
  if (!illeggibile) return;
  if (!mettiDaParte(localStorageOppureNiente(), CHIAVE, illeggibile.testo)) {
    // Non c'è posto per conservarlo: meglio non salvare la partita nuova che perdere quella vecchia.
    avviso("rosso", "Questa partita non viene salvata", "Il browser non ha posto per mettere da parte quella di prima, e non la cancello.");
    return;
  }
  illeggibile = null;
  $("#t-salvataggio").hidden = true;
  salva();
}

function voceDi(p: Game, continua = false): VoceDiario {
  const v = view(g, p);
  return { scena: v.scene.id, titolo: v.scene.title, luogo: v.scene.place, momento: v.scene.period, n: paragrafo.get(v.scene.id), testo: v.scene.text, continua, eventi: [] };
}

function nuova(): void {
  partita = newGame(g, Math.floor(Math.random() * 1_000_000));
  diario = [voceDi(partita)];
  ultimi = [];
  quadri = 0;
  misure = { quadri: [], quasi: [] };
  salva();
}

// ---------------------------------------------------------------------------
// Testo
// ---------------------------------------------------------------------------

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function prosa(s: string): string {
  return s
    .split(/\n\n+/)
    .map((p) => `<p>${esc(p).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/«([^»]+)»/g, '<span class="battuta">«$1»</span>')}</p>`)
    .join("");
}

/** La partita in id e numeri, come la dà il motore: luogo, momento, ore, Traccia, scadenze. */
const memoria = (p: Game): Memory => view(g, p).memory;

// ---------------------------------------------------------------------------
// Il panorama
// ---------------------------------------------------------------------------

const tela = () => $<HTMLCanvasElement>("#panorama");
let panoramaStato = { luogo: "banchina", momento: "alba", tensione: 0 };
const inizioTempo = performance.now();

function ridimensiona(): void {
  const c = tela();
  const r = c.getBoundingClientRect();
  const d = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.max(1, Math.round(r.width * d));
  c.height = Math.max(1, Math.round(r.height * d));
  c.getContext("2d")!.setTransform(d, 0, 0, d, 0, 0);
  panorama();
}

function panorama(): void {
  const c = tela();
  const r = c.getBoundingClientRect();
  const t = moto() ? (performance.now() - inizioTempo) / 1000 : 12;
  disegnaPanorama(c.getContext("2d")!, r.width, r.height, panoramaStato.luogo, panoramaStato.momento, t, panoramaStato.tensione);
}

function anima(): void {
  if (moto() && !document.hidden) panorama();
  requestAnimationFrame(anima);
}

function aggiornaPanorama(p: Game): void {
  const m = memoria(p);
  const { place: luogo, period: momento } = m;
  const cambia = luogo !== panoramaStato.luogo || momento !== panoramaStato.momento;
  panoramaStato = { luogo, momento, tensione: m.trace[m.zone] ?? 0 };
  document.documentElement.style.setProperty("--acc", CIELI[momento]?.accento ?? "#8ccde2");
  if (cambia && moto()) {
    const pan = $(".panorama");
    pan.classList.remove("cambio");
    void pan.offsetWidth;
    pan.classList.add("cambio");
  }
  suono.mareA({ nave: 1.4, banchina: 1, chiesa: 0.8, magazzini: 0.5, archivio: 0.3, gallo: 0.2 }[luogo] ?? 0.6);
  panorama();
}

// ---------------------------------------------------------------------------
// Il diario
// ---------------------------------------------------------------------------

const DADO = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

function eventiHtml(ev: Event[]): string {
  const out: string[] = [];
  for (const e of ev) {
    // Senza testo non c'è niente da scrivere. I registri conservati prima del 21 dicembre 2026 possono non avere i dati: resta il testo.
    if (!e.text) continue;
    if (e.kind === "roll" && e.data?.action) {
      const d = e.data;
      const b = d.bonus >= 0 ? `+ ${d.bonus}` : `− ${-d.bonus}`;
      out.push(`<li class="ev tiro"><span class="glifi">${DADO[d.dice[0]]}${DADO[d.dice[1]]}</span>${esc(d.action)}: ${d.dice[0]} + ${d.dice[1]} ${b} = ${d.total} contro ${d.threshold}</li>`);
    } else if (e.kind === "outcome" && e.data) {
      out.push(`<li class="ev esito" data-g="${e.data.grade}" data-f="${e.data.band}">${esc(e.text)}</li>`);
    } else {
      out.push(`<li class="ev ${CLASSE_EVENTO[e.kind]}">${esc(e.text)}</li>`);
    }
  }
  return out.length ? `<ul class="eventi">${out.join("")}</ul>` : "";
}

function disegnaDiario(): void {
  const el = $("#diario");
  el.innerHTML = diario
    .map((v, i) => {
      const ultima = i === diario.length - 1;
      const testa = v.continua
        ? `<p class="sopra">${esc(v.titolo)} · la scena continua</p>`
        : `<p class="sopra">${esc(v.luogo)} · ${esc(v.momento.split(",")[0])}${v.n ? ` · paragrafo ${v.n}` : ""}</p><h2>${esc(v.titolo)}</h2>`;
      return `<article class="voce${ultima ? " presente" : " passata"}">
        ${testa}
        ${v.continua ? "" : `<div class="prosa">${prosa(v.testo)}</div>`}
        ${v.scelta ? `<p class="scelto"><span>»</span> ${esc(v.scelta)}</p>` : ""}
        ${eventiHtml(v.eventi)}
      </article>`;
    })
    .join("");
  const presente = el.querySelector(".presente") as HTMLElement | null;
  if (presente) {
    const alto = presente.offsetTop - 12;
    el.scrollTo({ top: alto, behavior: moto() && iniziata ? "smooth" : "auto" });
  }
}

// ---------------------------------------------------------------------------
// Le scelte
// ---------------------------------------------------------------------------

function etichetta(s: ChoiceView): string {
  const tipo = etichettaTipo(s);
  // Uno snodo lo si dice sempre, accanto al resto (§15.5).
  return s.noReturn ? (tipo ? `${tipo} · senza ritorno` : "senza ritorno") : tipo;
}

function etichettaTipo(s: ChoiceView): string {
  if (s.kind === "window") return "finestra";
  if (s.kind === "defend") return "difesa";
  if (s.kind === "talk" || s.frame?.oneShot) return "una volta sola";
  if (s.fallback) return "ripiego";
  if (s.kind === "retry") return "ti costa un'ora";
  if (s.kind === "rethink") return "ci ripensi";
  if (s.kind === "deduce") return "ragioni";
  return "";
}

function disegnaScelte(v: View): void {
  let i = 0;
  const conf = v.confrontation
    ? `<div class="confronto" data-finestra="${v.confrontation.window}" data-difesa="${v.confrontation.defending}">
        <div class="conf-testa"><span class="conf-nome">${esc(v.confrontation.opponent)}</span><span class="conf-natura">${esc(v.confrontation.nature)}</span></div>
        <div class="copertura">${GRADI.map((gr, k) => `<span data-g="${k}" class="${gr === v.confrontation!.cover ? "attuale" : ""}">${gr}</span>`).join("")}</div>
        ${v.confrontation.defending ? '<p class="allarme">Ti attacca. Difenditi.</p>' : v.confrontation.window ? '<p class="allarme finestra">La finestra è aperta: decidi tu come finisce.</p>' : ""}
      </div>`
    : "";
  const sospeso = v.pending ? `<p class="sospeso" data-t="${SOSPESO[v.pending.kind]}">${esc(v.pending.text)}</p>` : "";
  // Prima le scelte che puoi fare, poi, raccolte in fondo, quelle chiuse con ciò che manca.
  const aperte = v.choices.filter(sceglibile);
  const chiuse = v.choices.filter((s) => !sceglibile(s));
  numerate = aperte.map((s) => s.id);
  const chiuseHtml = chiuse
    .map((s) => `<li><div class="risposta chiusa" data-da="${s.closedBy ? CHIUSA[s.closedBy].classe : ""}"><span class="num">·</span><span class="t">${esc(s.text)}<small>${s.closedBy && !CHIUSA[s.closedBy].richiede ? "" : "Richiede: "}${esc(s.requiresText ?? "non disponibile")}</small></span></div></li>`)
    .join("");
  const voci = aperte
    .map((s) => {
      // Una prova che da solo non puoi tentare, ma con un compagno sì, resta cliccabile (§33).
      const conAltri = !s.available && s.variants?.some((x) => x.available);
      i++;
      const q = s.frame;
      const tag = etichetta(s);
      return `<li><button type="button" class="risposta${q ? " prova" : ""}${s.kind === "almost" ? " quasi" : ""}${s.noReturn ? " snodo" : ""}" data-scelta="${esc(s.id)}" aria-keyshortcuts="${i}">
        <span class="num">${i}</span>
        <span class="t">${esc(s.text)}${tag ? `<em class="tag">${tag}</em>` : ""}${s.cost ? `<small>Costa: ${esc(s.cost)}</small>` : ""}${conAltri ? `<small>Da solo no: ${esc(s.requiresText ?? "")}. Con un compagno sì.</small>` : s.variants?.some((x) => x.available) ? "<small>Puoi farti aiutare, o lasciarla fare a chi è con te.</small>" : ""}</span>
        ${q ? `<span class="pill" data-g="${q.grade}">${GRADI[q.grade]}<b>${q.odds.noRoll ? "sicuro" : `${q.odds.chance}%`}</b></span>` : ""}
      </button></li>`;
    })
    .join("");
  const titolo = v.pending || v.confrontation ? "" : '<p class="dock-titolo">Che cosa fai?</p>';
  $("#dock").innerHTML = v.ending
    ? ""
    : `${conf}${sospeso}${titolo}<ol class="risposte">${voci}</ol>${chiuseHtml ? `<details class="chiuse"${chiuse.length <= 3 ? " open" : ""}><summary>Per ora non puoi (${chiuse.length})</summary><ul class="risposte">${chiuseHtml}</ul></details>` : ""}`;
}

/** Le scelte che i tasti numerati raggiungono, nell'ordine in cui sono mostrate. */
let numerate: string[] = [];

function sceglibile(s: ChoiceView): boolean {
  return s.available || !!s.variants?.some((x) => x.available);
}

// ---------------------------------------------------------------------------
// La scheda
// ---------------------------------------------------------------------------

type Linguetta = "adesso" | "tu" | "cose" | "taccuino" | "persone";
const LINGUETTE: Array<{ id: Linguetta; nome: string }> = [
  { id: "adesso", nome: "Adesso" },
  { id: "tu", nome: "Tu" },
  { id: "cose", nome: "Cose" },
  { id: "taccuino", nome: "Taccuino" },
  { id: "persone", nome: "Persone" },
];
const CHIAVE_LINGUETTA = "esposizione:santa-rita:linguetta";
/** La linguetta aperta della scheda: una comodità di chi gioca, ricordata dal browser se può. */
let linguetta: Linguetta = (() => {
  try {
    const x = localStorage.getItem(CHIAVE_LINGUETTA);
    return LINGUETTE.some((l) => l.id === x) ? (x as Linguetta) : "tu";
  } catch {
    return "tu";
  }
})();
/** Le linguette in cui è cambiato qualcosa che chi gioca non ha ancora guardato. */
const nuove = new Set<Linguetta>();
/** Sullo schermo largo «Adesso» ha una colonna sua, a sinistra. */
const schermoLargo = () => matchMedia("(min-width: 1200px)").matches;

function scegliLinguetta(id: Linguetta): void {
  linguetta = id;
  nuove.delete(id);
  try {
    localStorage.setItem(CHIAVE_LINGUETTA, id);
  } catch {
    /* si ricorda solo finché la pagina è aperta */
  }
  disegnaScheda(view(g, partita));
}

function pip(n: number, pieni: number, cls = ""): string {
  return `<span class="pips ${cls}">${Array.from({ length: n }, (_, i) => `<i class="${i < pieni ? "on" : ""}"></i>`).join("")}</span>`;
}

function disegnaScheda(v: View): void {
  const m = v.memory;
  // A che ora della giornata siamo, contando i momenti nell'ordine dell'ambientazione: quelli prima di adesso, più le ore di questo.
  const iMomento = amb.periods.findIndex((x) => x.id === m.period);
  const nelGiorno = amb.periods.slice(0, iMomento).reduce((s, x) => s + x.hours, 0) + m.hourInPeriod;
  let k = 0;
  const tempo = amb.periods
    .map((m) => `<div class="giornata-m" data-m="${m.id}" style="grid-template-columns: repeat(${m.hours}, 1fr)">${Array.from({ length: m.hours }, () => { const c = k < nelGiorno ? "fatto" : k === nelGiorno ? "ora" : ""; k++; return `<span class="${c}"></span>`; }).join("")}<em>${esc(m.name.split(",")[0].replace(/^(l'|il |la )/, ""))}</em></div>`)
    .join("");
  // La prima scadenza è quella che chiude la storia; le altre annunciano che cosa sta per cambiare (§11.4).
  const scadenza = storia.deadlines
    .map((sc, i) => {
      const pieno = m.deadlines[sc.id].filled;
      if (i > 0 && pieno >= sc.boxes) return "";
      return `<div class="scadenza${i === 0 && pieno >= sc.boxes - 2 ? " urgente" : ""}${i > 0 ? " annuncio" : ""}"><div class="sez"><span>${esc(sc.name)}</span><span>${pieno} / ${sc.boxes}</span></div><span class="pips nave" style="grid-template-columns: repeat(${sc.boxes}, 1fr)">${Array.from({ length: sc.boxes }, (_, k) => `<i class="${k < pieno ? "on" : ""}"></i>`).join("")}</span></div>`;
    })
    .join("");
  const mondo = [
    v.status.here.length ? `<li class="qui-ora"><span>Qui</span><b>${esc(v.status.here.join(", ").toLowerCase())}</b></li>` : "",
    // Chi c'è, per la sua routine (§11.6): il nome breve, «Bressan» e non «Bressan, l'archivista».
    v.status.present.length ? `<li class="qui-ora"><span>Chi c'è</span><b>${esc(v.status.present.map((x) => x.name.split(",")[0]).join(", "))}</b></li>` : "",
    ...v.status.world.map((m) => `<li class="mondo"><span>${esc(m)}</span></li>`),
  ].join("");
  const logorio = amb.strains
    .map((l) => {
      const st = m.strains[l.id];
      return `<div class="metro" data-s="${st}"><span class="nome">${esc(l.name)}</span><span class="stato">${esc(l.stages[st - 1])}</span>${pip(3, st, "stadio")}</div>`;
    })
    .join("");
  const umori = v.status.moods.map((s) => `<li class="umore"><span>${esc(s)}</span></li>`).join("");
  const ferite = m.wounds.length
    ? m.wounds.map((f) => `<li class="ferita" data-g="${SEVERITY_NAMES[f.severity]}"><span>${esc(f.name)}</span><b>${SEVERITY_NAMES[f.severity]}</b></li>`).join("")
    : '<li class="vuoto">Nessuna ferita</li>';
  const prot = Object.entries(m.protections).map(([id, s]) => `<li><span>${esc(amb.protections.find((x) => x.id === id)?.name ?? id)}</span><b>${["intatta", "rovinata", "rotta"][s]}</b></li>`).join("");
  const qui = m.place;
  const traccia = amb.places
    .map((l) => `<li class="${l.id === qui ? "qui" : ""}"><span>${esc(l.name.replace(/^(La |L'|I |Il )/, ""))}</span>${pip(3, m.trace[l.zone] ?? 0, "occhi")}</li>`)
    .join("");
  const capacita = amb.skills
    .map((c) => {
      const liv = m.levels[c.id] ?? 0;
      return `<li><span>${esc(c.name)}</span><span class="liv">${["Inesperto", "Pratico", "Esperto", "Maestro"][liv]}</span>${pip(3, liv, "liv")}</li>`;
    })
    .join("");
  const tratti = v.status.traits.map((t) => `<li><b class="nome-t">${esc(t.name)}</b><small>${esc(t.effectsText)}${t.origin ? ` · ${esc(t.origin)}` : ""}</small></li>`).join("");
  const convinzioni = v.status.beliefs.length
    ? v.status.beliefs.map((c) => `<li class="${c.inDoubt ? "dubbio" : ""}">«${esc(c.text)}»${c.inDoubt ? "<small>in dubbio</small>" : ""}</li>`).join("")
    : '<li class="vuoto">Nessuna</li>';
  const persone = v.status.people.length ? v.status.people.map((p) => `<li><b class="nome-t">${esc(p.name)}</b><small>${esc(p.words)}</small></li>`).join("") : '<li class="vuoto">Non conosci ancora nessuno.</li>';
  const taccuino = v.status.clues.length
    ? v.status.clues.map((n) => `<li data-s="${NOTIZIA[n.status].classe}">${esc(n.text)}<small>${NOTIZIA[n.status].parola}${n.conflictsWith.length ? " · non può essere vera insieme a un'altra" : ""}</small></li>`).join("")
    : '<li class="vuoto">Non sai ancora niente di preciso.</li>';
  // Lasciare una cosa si può quando non c'è altro da decidere (§7.3): fuori dai confronti e dalle scelte sospese.
  const puoiLasciare = !v.pending && !v.confrontation && !v.ending;
  const POSTI = ["", "un posto", "due posti", "tre posti"];
  const cose = v.status.items
    .map((o) => `<li><span>${esc(o.name)}${o.count > 1 ? ` ×${o.count}` : ""}</span><span class="cosa-dx">${o.state ? `<b>${esc(o.state)}</b>` : ""}${o.slots ? `<b>${POSTI[o.slots] ?? `${o.slots} posti`}</b>` : ""}${puoiLasciare && o.slots ? `<button type="button" class="lascia" data-lascia="${esc(o.id)}" aria-label="Lascia qui: ${esc(o.name)}">lascia</button>` : ""}</span></li>`)
    .join("") || '<li class="vuoto">Niente</li>';
  const posti = v.status.slots ? `<span>${v.status.slots.used} / ${v.status.slots.capacity} posti</span>` : "";
  const compagni = v.status.companions.length
    ? `<section><div class="sez"><span>Con te</span></div><ul class="lista-scheda">${v.status.companions.map((c) => `<li><b class="nome-t">${esc(c.name)}</b><small>${esc(c.skills.join(" · "))} · ${esc(c.traits.join(", "))}${c.wounds.length ? ` · ferite: ${esc(c.wounds.join(", "))}` : ""}${c.items.length ? ` · porta per te: ${esc(c.items.join(", ").toLowerCase())}` : ""}</small></li>`).join("")}</ul></section>`
    : "";

  // Ciò che cambia a ogni scelta sta sempre sotto gli occhi; ciò che si consulta sta nelle linguette.
  const adesso = `
    <section class="carta-ora"><div class="sez"><span>La giornata</span><span>ora ${m.hours}</span></div><div class="giornata">${tempo}</div></section>
    <section class="carta-ora">${scadenza}${mondo ? `<ul class="righe-scheda mondo-lista">${mondo}</ul>` : ""}</section>
    <section class="carta-ora"><div class="sez"><span>Come stai</span></div>${logorio}<ul class="righe-scheda">${umori}${ferite}${prot}</ul></section>
    <section class="carta-ora"><div class="sez"><span>Traccia</span><span>chi ti ha notato</span></div><ul class="righe-scheda">${traccia}</ul></section>`;
  const pannelli: Record<Linguetta, string> = {
    adesso,
    tu: `<section><div class="sez"><span>Tratti</span></div><ul class="lista-scheda">${tratti}</ul></section>
      <section><div class="sez"><span>Capacità</span></div><ul class="righe-scheda capacita">${capacita}</ul></section>`,
    cose: `<section><div class="sez"><span>Cose</span>${posti}</div><ul class="righe-scheda cose-lista">${cose}</ul>${puoiLasciare && v.status.items.some((o) => o.slots) ? '<p class="nota-scheda">Ciò che lasci resta qui, e lo ritrovi se torni.</p>' : ""}</section>${compagni}`,
    taccuino: `<section><div class="sez"><span>Taccuino</span><span>${v.status.clues.length} notizie</span></div><ul class="taccuino">${taccuino}</ul>${v.status.keywords.length ? `<p class="parole">${v.status.keywords.map((p) => `<span>${esc(p)}</span>`).join("")}</p>` : ""}</section>
      <section><div class="sez"><span>Convinzioni</span></div><ul class="taccuino convinzioni">${convinzioni}</ul></section>`,
    persone: `${compagni}<section><div class="sez"><span>Persone</span></div><ul class="lista-scheda">${persone}</ul></section>${v.status.lies.length ? `<section><div class="sez"><span>Bugie</span></div><ul class="lista-scheda">${v.status.lies.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></section>` : ""}`,
  };
  $("#ora-corpo").innerHTML = adesso;

  const largo = schermoLargo();
  if (largo && linguetta === "adesso") linguetta = "tu";
  const conta: Partial<Record<Linguetta, string>> = {
    cose: v.status.slots ? `${v.status.slots.used}/${v.status.slots.capacity}` : String(v.status.items.length),
    taccuino: String(v.status.clues.length),
    persone: String(v.status.people.length),
  };
  $("#linguette").innerHTML = LINGUETTE.filter((l) => !(largo && l.id === "adesso"))
    .map((l) => `<button type="button" role="tab" class="linguetta${l.id === linguetta ? " attiva" : ""}${nuove.has(l.id) ? " nuova" : ""}" data-linguetta="${l.id}" aria-selected="${l.id === linguetta}">${l.nome}${conta[l.id] ? `<b>${conta[l.id]}</b>` : ""}</button>`)
    .join("");
  $("#scheda-corpo").innerHTML = pannelli[linguetta];

  // La striscia sotto il panorama, per chi non ha la colonna di sinistra: la nave e come stai, in una riga.
  const nave = storia.deadlines[0];
  const fatica = amb.strains.map((l) => ({ l, s: m.strains[l.id] })).filter((x) => x.s > 1);
  $("#striscia").innerHTML = `<span class="st-nave${m.deadlines[nave.id].filled >= nave.boxes - 2 ? " urgente" : ""}">${esc(nave.name)} <b>${m.deadlines[nave.id].filled}/${nave.boxes}</b></span>${v.status.world.map((m) => `<span class="st-mondo">${esc(m.split(",")[0])}</span>`).join("")}${fatica.map((x) => `<span class="st-male">${esc(x.l.name)}: ${esc(x.l.stages[x.s - 1])}</span>`).join("")}${m.wounds.length ? `<span class="st-male">${m.wounds.length === 1 ? "ferito" : `${m.wounds.length} ferite`}</span>` : ""}`;
}

// ---------------------------------------------------------------------------
// Il quadro, i dadi e i timbri
// ---------------------------------------------------------------------------

const PUNTI: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACCE: Record<number, [number, number]> = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };

function dado(id: string): string {
  const facce = [1, 2, 3, 4, 5, 6]
    .map((n) => `<div class="faccia f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PUNTI[n].includes(i) ? "p" : ""}"></i>`).join("")}</div>`)
    .join("");
  return `<div class="dado-lancio"><div class="dado" id="${id}">${facce}</div></div>`;
}

const segno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");

function sezioneRiesci(q: Frame): string {
  const r = q.odds;
  const righe = r.lines
    .map((x) => {
      const v = x.shown;
      const parte = x.source && x.kind !== "threshold" && x.kind !== "level" ? `<em class="parte">${PARTE[x.source] ?? x.source}</em>` : "";
      return `<li class="${x.counts ? "" : "spenta"}"><span class="v">${v}</span><span class="c">${esc(x.text)}${parte}${x.note ? `<small>${esc(x.note)}</small>` : ""}</span></li>`;
    })
    .join("");
  const f = r.bands;
  const barra = r.noRoll
    ? '<p class="carta-nota">Sotto Facile: non si tira, riesci.</p>'
    : `<div class="fasce" role="img" aria-label="In pieno ${f.full}, riesci ${f.success}, quasi ${f.almost}, non riesci ${f.failure}, su 100">
        ${(["full", "success", "almost", "failure"] as Band[]).map((k) => `<span data-f="${k}" style="flex-grow:${Math.max(f[k], 0.001)}"><b>${f[k]}</b><i>${FASCE[k]}</i></span>`).join("")}
      </div>
      <p class="carta-dadi">I dadi devono fare ${r.diceNeeded}</p>`;
  return `<section class="sez-carta"><h4>Ci riesci?</h4><ol class="carta-righe">${righe}</ol>${barra}</section>`;
}

function sezioneCosta(q: Frame): string {
  const c = q.cost;
  const righe = c.lines
    .map((x) => {
      const v = x.kind === "base" ? String(x.value) : segno(x.value);
      return `<li class="${x.counts ? "" : "spenta"}"><span class="v">${v}</span><span class="c">${esc(x.text)}${x.note ? `<small>${esc(x.note)}</small>` : ""}</span></li>`;
    })
    .join("");
  return `<section class="sez-carta"><h4>Quanto ti costa?</h4><ol class="carta-righe">${righe}</ol>
    <div class="carta-totale"><span class="v">${segno(c.total).replace("+", "")}</span><span class="grado" data-g="${q.grade}">${GRADI[q.grade]}</span></div>
    ${c.note ? `<p class="carta-nota">${esc(c.note)}</p>` : ""}</section>`;
}

function sezioneDopo(q: Frame): string {
  const d = q.outcomes;
  return `<section class="sez-carta"><h4>Che cosa cambia?</h4><ul class="carta-dopo">
      <li><b>Riesci</b> ${esc(d.success)}${q.odds.bands.full ? `; in pieno, ${esc(d.full)}` : ""}</li>
      <li><b>Quasi</b> scegli tu: ${esc(d.almost.join(" · "))}</li>
      <li><b>Non riesci</b> ${esc(d.failure)}</li>
      ${d.people.map((x) => `<li><b>Persone</b> ${esc(x)}</li>`).join("")}
    </ul>
    ${d.stake ? `<p class="carta-posta${d.deadly ? " mortale" : ""}">${d.deadly ? "<b>Può ucciderti.</b> " : ""}${esc(d.stake)}</p>` : ""}
    ${q.oneShot ? '<p class="carta-nota">Una volta sola: non si ritenta.</p>' : ""}
    ${q.isRetry ? '<p class="carta-nota">Ritentare ti costa un\'ora.</p>' : ""}</section>`;
}

function apriFoglio(s: ChoiceView): void {
  const q = s.frame!;
  aperta = s;
  fase = "quadro";
  $("#foglio-carta").innerHTML = `
    <header class="carta-testa">
      <span>Capitaneria del porto</span>
      <span>Quadro n. ${String(quadri + 1).padStart(4, "0")}</span>
    </header>
    <p class="carta-quando">${esc(view(g, partita).scene.period.split(",")[0])} · ora ${memoria(partita).hours} · ${esc(q.skill)}, ${esc(q.domain)}</p>
    <h3 class="carta-azione">${esc(s.text)}</h3>
    <section class="sez-carta"><h4>Puoi farlo?</h4><p class="carta-puoi">${q.can.open ? "Sì" : "No"}${q.can.lines.length ? ` · ${esc(q.can.lines.join(" · "))}` : ""}</p></section>
    ${sezioneRiesci(q)}
    ${sezioneCosta(q)}
    ${sezioneDopo(q)}
    <div class="timbri" id="timbri" hidden></div>`;
  const modi = base ? [base, ...(base.variants ?? [])] : [s];
  $("#chi").innerHTML = modi.length > 1
    ? modi.map((m) => `<button type="button" class="chi-b${m.id === s.id ? " attivo" : ""}" data-chi="${esc(m.id)}" ${m.available ? "" : "disabled"}>${m.id === base!.id ? "Da solo" : chiFa(m.id).come === "aiuto" ? `Con ${esc(nomeDi(m.id))}` : `${esc(nomeDi(m.id))} al posto tuo`}</button>`).join("")
    : "";
  $("#chi").hidden = modi.length <= 1;
  $("#vassoio").innerHTML = dado("d1") + dado("d2");
  $("#vassoio").hidden = true;
  $("#conto").textContent = "";
  $("#tira").hidden = false;
  $("#tira").textContent = q.odds.noRoll ? "Procedi" : "Tira i dadi";
  $("#altra").hidden = false;
  $("#foglio").hidden = false;
  $("#foglio").scrollTop = 0;
  requestAnimationFrame(() => $("#foglio").classList.add("aperto"));
  $<HTMLButtonElement>("#tira").focus();
}

function nomeDi(id: string): string {
  const chi = id.split(":")[1];
  return storia.people.find((x) => x.id === chi)?.name.split(",")[0] ?? chi;
}

function chiudiFoglio(): void {
  $("#foglio").classList.remove("aperto");
  $("#foglio").hidden = true;
  aperta = null;
}

/** Registra quanto è rimasto aperto il quadro (§54.3): che si tiri o che si scelga un'altra via. */
function misuraLettura(s: ChoiceView, tirato: boolean): void {
  if (apertoAlle === null || !s.frame) return;
  const secondi = Math.round((performance.now() - apertoAlle) / 100) / 10;
  apertoAlle = null;
  misure.quadri.push({ n: misure.quadri.length + 1, scena: memoria(partita).scene, azione: s.text, grado: s.frame.grade, probabilita: s.frame.odds.noRoll ? 100 : s.frame.odds.chance, secondi, tirato });
}

/** Registra una scelta nel Quasi, con la situazione in cui la si fa (§54.3, domanda 3). */
function misuraQuasi(s: ChoiceView): void {
  const v = view(g, partita);
  const q = v.pending?.check;
  if (!q || s.kind !== "almost") return;
  const sc = storia.deadlines[0];
  misure.quasi.push({
    scena: q.scene,
    azione: q.action,
    grado: q.grade,
    ora: v.memory.hours,
    nave: `${v.memory.deadlines[sc.id].filled} su ${sc.boxes}`,
    tracciaQui: v.status.traceHere,
    scelto: { "almost:all": "tutto", "almost:half": "la metà", "almost:giveUp": "lascio perdere", "almost:graze": "di striscio", "almost:loseGround": "perdo terreno" }[s.id] ?? s.id,
  });
}

function lancia(el: HTMLElement, faccia: number): void {
  const [fx, fy] = FACCE[faccia];
  if (!moto()) {
    el.style.transition = "none";
    el.style.transform = `rotateX(${fx}deg) rotateY(${fy}deg)`;
    return;
  }
  el.style.transition = "none";
  el.style.transform = `rotateX(${Math.random() * 360}deg) rotateY(${Math.random() * 360}deg) rotateZ(${Math.random() * 360}deg)`;
  void el.offsetWidth;
  const giri = 2 + Math.floor(Math.random() * 2);
  el.style.transition = "transform 1.15s cubic-bezier(.15,.75,.25,1)";
  el.style.transform = `rotateX(${fx + 360 * giri}deg) rotateY(${fy + 360 * giri}deg) rotateZ(0deg)`;
}

function tira(): void {
  if (!aperta || fase !== "quadro") return;
  const s = aperta;
  misuraLettura(s, true);
  const prima = partita;
  const esito = act(g, partita, s.id);
  rollio = { id: s.id, esito, prima, testo: s.text };
  quadri++;
  // La partita si registra subito: ricaricare la pagina non cambia i dadi.
  partita = esito.game;
  salvaConRollio();
  const tiro = esito.events.find((e) => e.kind === "roll")?.data;
  fase = "tiro";
  $("#tira").hidden = true;
  $("#altra").hidden = true;
  $("#chi").hidden = true;
  const vassoio = $("#vassoio");
  if (tiro) {
    vassoio.hidden = false;
    suono.dadi();
    lancia($("#d1"), tiro.dice[0]);
    lancia($("#d2"), tiro.dice[1]);
  }
  setTimeout(() => timbra(tiro, esito.events), moto() && tiro ? 1250 : 50);
}

function salvaConRollio(): void {
  // Il diario si completa quando si chiude il foglio; se la pagina si ricarica prima, lo completa adesso.
  const d = diario;
  diario = [...diario];
  if (rollio) registra(rollio.testo, rollio.esito.events, rollio.prima, true);
  salva();
  diario = d;
}

function timbra(tiro: RollData | undefined, ev: Event[]): void {
  fase = "timbro";
  const esitoEv = ev.find((e) => e.kind === "outcome")?.data;
  const fascia: Band = tiro?.band ?? esitoEv?.band ?? "success";
  const grado = tiro?.grade ?? esitoEv?.grade ?? 0;
  const t = $("#timbri");
  t.innerHTML = `<div class="timbro" data-f="${fascia}"><b>${FASCE[fascia]}</b><span>${fascia === "almost" ? "scegli tu" : tiro ? `margine ${segno(tiro.margin)}` : "non si tira"}</span></div>
    <div class="timbro grado-t" data-g="${grado}"><b>${GRADI[grado]}</b><span>il costo</span></div>`;
  t.hidden = false;
  if (tiro) {
    const b = tiro.bonus >= 0 ? `+ ${tiro.bonus}` : `− ${-tiro.bonus}`;
    $("#conto").innerHTML = `${tiro.dice[0]} + ${tiro.dice[1]} ${b} = <b>${tiro.total}</b> contro ${tiro.threshold}`;
  }
  const bene = fascia === "full" || fascia === "success";
  suono.timbro(bene);
  effetto(bene ? "luce" : fascia === "almost" ? "scossa" : grado === 2 ? "scossa-forte" : "scossa");
  $("#tira").hidden = false;
  $("#tira").textContent = fascia === "almost" ? "Scegli come finisce" : "Continua";
  $<HTMLButtonElement>("#tira").focus();
}

function continua(): void {
  if (!rollio) return;
  const r = rollio;
  rollio = null;
  chiudiFoglio();
  registra(r.testo, r.esito.events, r.prima);
  reazioni(r.esito.events, partita);
  salva();
  disegnaTutto();
  controllaFinale();
}

// ---------------------------------------------------------------------------
// Agire
// ---------------------------------------------------------------------------

function registra(scelta: string, ev: Event[], prima: Game, soloDati = false): void {
  const ultima = diario[diario.length - 1];
  diario[diario.length - 1] = { ...ultima, scelta, eventi: ev };
  const nuovaVoce = voceDi(partita, memoria(partita).scene === memoria(prima).scene);
  diario.push(nuovaVoce);
  if (!soloDati) ultimi = ev;
}

function esegui(s: ChoiceView): void {
  const prima = partita;
  misuraQuasi(s);
  const r = act(g, partita, s.id);
  partita = r.game;
  registra(s.text, r.events, prima);
  reazioni(r.events, partita);
  salva();
  disegnaTutto();
  controllaFinale();
}

function scegli(id: string): void {
  if (rollio) return;
  const s = view(g, partita).choices.find((x) => x.id === id && (x.available || x.variants?.some((y) => y.available)));
  if (!s) return;
  if (s.frame) {
    base = s;
    apertoAlle = performance.now();
    apriFoglio(s.available ? s : s.variants!.find((x) => x.available)!);
  } else esegui(s);
}

function altraVia(): void {
  if (aperta) misuraLettura(aperta, false);
  chiudiFoglio();
}

// ---------------------------------------------------------------------------
// Le reazioni: avvisi, luce, scosse
// ---------------------------------------------------------------------------

function effetto(nome: string): void {
  if (!moto() && nome !== "ferita") return;
  const app = $("#app");
  app.classList.remove("luce", "scossa", "scossa-forte", "ferita", "notato");
  void app.offsetWidth;
  app.classList.add(nome);
  setTimeout(() => app.classList.remove(nome), 1300);
}

function avviso(tipo: string, titolo: string, testo: string): void {
  const box = $("#avvisi");
  const el = document.createElement("div");
  el.className = `avviso ${tipo}`;
  el.innerHTML = `<b>${esc(titolo)}</b><span>${esc(testo)}</span>`;
  box.appendChild(el);
  while (box.children.length > 3) box.firstElementChild!.remove();
  setTimeout(() => el.classList.add("via"), 5200);
  setTimeout(() => el.remove(), 5800);
}

function reazioni(ev: Event[], dopo: Game): void {
  // Un segno sulle linguette in cui è cambiato qualcosa.
  const dove: Partial<Record<Event["kind"], Linguetta>> = { clue: "taccuino", belief: "taccuino", memory: "taccuino", item: "cose", person: "persone", trait: "tu", growth: "tu" };
  if (!schermoLargo()) Object.assign(dove, { strain: "adesso", wound: "adesso", mood: "adesso", world: "adesso", deadline: "adesso", trace: "adesso" });
  for (const e of ev) {
    const l = dove[e.kind];
    if (l && l !== linguetta) nuove.add(l);
  }
  const zonaQui = memoria(dopo).zone;
  const ambito = (id: string) => amb.domains.find((x) => x.id === id)?.name ?? id;
  const nave = storia.deadlines[0];
  const tracce = new Map<string, { trace: number; change: number }>();
  let naveAdesso: number | undefined;
  for (const e of ev) {
    switch (e.kind) {
      case "wound":
        // Le ferite dei compagni si leggono nel registro: l'avviso rosso è per te.
        if (e.data.change === "unhurt" || e.data.companion) break;
        if (e.data.change === "wounded" || e.data.change === "worsened") {
          effetto("ferita");
          suono.ferita();
          avviso("rosso", e.data.change === "wounded" ? "Sei ferito" : "La ferita peggiora", e.data.change === "wounded" ? `${e.data.name} (${ambito(e.data.domain)}).` : e.text);
        }
        break;
      case "protection": avviso("", "La giacca ti salva", e.text); break;
      case "mishap": avviso("imprevisto", "Imprevisto", e.text); break;
      case "growth": avviso("oro", e.data.change === "level" ? "Stai migliorando" : "Rispetto alla prima volta", e.text); break;
      case "clue":
        suono.penna();
        avviso(e.data.status === "disproved" ? "rosso" : "inchiostro", `Nel taccuino · ${NOTIZIA[e.data.status].parola}`, storia.clues.find((x) => x.id === e.data.clue)?.text ?? e.text);
        break;
      case "belief": if (e.text) avviso("inchiostro", "Ciò che credi", e.text); break;
      case "trait": avviso("oro", "Chi sei", e.text); break;
      case "person": if (e.text) avviso("", "Persone", e.text); break;
      case "mood": if (e.text) avviso("ambra", "Come ti senti", e.text); break;
      case "memory":
        if ("fact" in e.data && e.data.value) {
          const { fact } = e.data;
          avviso("inchiostro", "Parola chiave", storia.facts.find((x) => x.id === fact)?.keyword ?? fact);
        }
        break;
      case "strain": avviso("ambra", "Come stai", e.text); break;
      case "world": avviso("ambra", "Il mondo cambia", e.text); break;
      case "item": if (["noRoom", "found", "recognized", "left"].includes(e.data.change)) avviso("inchiostro", "Le cose", e.text); break;
      case "death": effetto("ferita"); break;
      case "trace": {
        const t = tracce.get(e.data.zone);
        tracce.set(e.data.zone, { trace: e.data.trace, change: (t?.change ?? 0) + e.data.change });
        break;
      }
      case "deadline": if (e.data.deadline === nave.id && e.data.change > 0) naveAdesso = e.data.filled; break;
      default: break; // il resto si legge nel registro
    }
  }
  // Per ultimi, perché restino in vista: chi ti ha notato, e la nave. Una volta sola, con il conto finale: in nove ore la Traccia può salire e ricalare.
  for (const [zona, { trace, change }] of tracce) {
    if (change <= 0) continue;
    avviso("occhi", "Ti hanno notato", `${amb.places.find((l) => l.zone === zona)?.name ?? zona}: Traccia ${trace}${trace >= 2 ? ". Qui ti guardano." : ""}`);
    if (zona === zonaQui) effetto("notato");
  }
  if (naveAdesso !== undefined && naveAdesso >= nave.boxes - 2) {
    avviso("rosso", "Il tempo stringe", `${nave.name}: ${naveAdesso} su ${nave.boxes}`);
    suono.campana();
  }
}

// ---------------------------------------------------------------------------
// Il finale: la scheda di adesso accanto a quella dell'inizio (§42)
// ---------------------------------------------------------------------------

function controllaFinale(): void {
  const v = view(g, partita);
  if (!v.ending) return;
  const tipo = v.ending;
  const m = v.memory;
  const tiri = diario.flatMap((d) => d.eventi).filter((e) => e.kind === "roll").length;
  const traccia = Object.values(m.trace).reduce((a, b) => a + b, 0);
  const iniziali = new Set(storia.protagonist.traits);
  const guadagnati = v.status.traits.filter((t) => !iniziali.has(t.id));
  const persi = storia.protagonist.traits.filter((t) => !m.traits.includes(t)).map((t) => amb.traits.find((x) => x.id === t)?.name ?? t);
  const lasciate = storia.protagonist.beliefs.filter((c) => !m.beliefs[c]).map((c) => storia.beliefs.find((x) => x.id === c)?.text ?? c);
  const cresciute = amb.skills.filter((c) => (m.levels[c.id] ?? 0) > (storia.protagonist.levels[c.id] ?? 0)).map((c) => `${c.name}: ${["Inesperto", "Pratico", "Esperto", "Maestro"][m.levels[c.id]]}`);
  const cambio = [
    ...cresciute.map((x) => `<li>${esc(x)}</li>`),
    ...guadagnati.map((t) => `<li>Adesso: <b>${esc(t.name)}</b>${t.origin ? `, ${esc(t.origin)}` : ""}</li>`),
    ...persi.map((t) => `<li>Non più: <b>${esc(t)}</b></li>`),
    ...lasciate.map((c) => `<li>Non credi più: «${esc(c)}»</li>`),
    ...v.status.people.map((p) => `<li>${esc(p.name)}: ${esc(p.words)}</li>`),
  ].join("");
  $("#finale").dataset.tipo = tipo;
  $("#finale-corpo").innerHTML = `
    <p class="fin-sopra">${{ victory: "Vittoria", defeat: "Sconfitta", death: "Morte" }[tipo]} · ${esc(v.scene.period.split(",")[0])} · ora ${m.hours}</p>
    <h2>${{ victory: "Ce l'hai fatta.", defeat: "La storia finisce qui.", death: "La tua storia finisce qui." }[tipo]}</h2>
    <p class="fin-titolo">${esc(v.scene.title)}</p>
    <dl class="fin-conti">
      <div><dt>Ore</dt><dd>${m.hours}</dd></div>
      <div><dt>Dadi tirati</dt><dd>${tiri}</dd></div>
      <div><dt>Traccia lasciata</dt><dd>${traccia}</dd></div>
      <div><dt>Nel taccuino</dt><dd>${v.status.clues.length} / ${storia.clues.length}</dd></div>
    </dl>
    ${cambio ? `<h3 class="fin-cambio">Com'è cambiato il tuo personaggio</h3><ul class="fin-lista">${cambio}</ul>` : ""}`;
  setTimeout(() => {
    $("#finale").hidden = false;
    suono.campana();
  }, moto() ? 900 : 0);
}

function testoRegistro(): string {
  const partitaTesto = diario
    .map((d) => `${d.continua ? "" : `${d.titolo.toUpperCase()} (${d.luogo}, ${d.momento})\n${d.testo.replaceAll("*", "")}\n`}${d.scelta ? `» ${d.scelta}\n` : ""}${d.eventi.filter((e) => e.text && e.kind !== "time").map((e) => `  · ${e.text}`).join("\n")}`)
    .join("\n\n");
  return `${partitaTesto}\n\n${testoMisure()}`;
}

/** I dati per la prova con le persone (§54.3), in fondo al registro: si leggono e si ricalcolano a mano. */
function testoMisure(): string {
  const virgola = (x: number) => String(x).replace(".", ",");
  const tempi = misure.quadri.map((q) => q.secondi).sort((a, b) => a - b);
  const mediana = (xs: number[]) => (xs.length ? (xs.length % 2 ? xs[(xs.length - 1) / 2] : (xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2) : 0);
  const primi = misure.quadri.slice(0, 5).map((q) => q.secondi).sort((a, b) => a - b);
  const sc = storia.deadlines[0];
  const v = view(g, partita);
  const m = v.memory;
  const righe = [
    "————————————————————————————————————————",
    "PER CHI STUDIA LA PARTITA (§54.3 del documento di design)",
    `Seme ${m.seed} · ora ${m.hours} · ${sc.name}: ${m.deadlines[sc.id].filled} su ${sc.boxes}${v.ending ? ` · finale: ${v.ending}` : " · partita non finita"}`,
    "",
    `Quadri aperti: ${misure.quadri.length} · tempo di lettura, mediana: ${virgola(Math.round(mediana(tempi) * 10) / 10)} s · nei primi cinque: ${virgola(Math.round(mediana(primi) * 10) / 10)} s`,
    ...misure.quadri.map((q) => `  ${q.n}. ${virgola(q.secondi)} s · ${q.azione} · ${GRADI[q.grado]}, ${q.probabilita}% · ${q.tirato ? "tirato" : "un'altra via"}`),
    "",
    `Scelte nei Quasi: ${misure.quasi.length}`,
    ...misure.quasi.map((q) => `  - ora ${q.ora} · ${q.azione} · ${GRADI[q.grado]} · Traccia qui ${q.tracciaQui} · la nave ${q.nave} · scelto: ${q.scelto}`),
  ];
  return righe.join("\n");
}

async function copiaRegistro(b: HTMLButtonElement, fatto: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(testoRegistro());
    b.textContent = fatto;
  } catch {
    b.textContent = "Copia non riuscita";
  }
}

// ---------------------------------------------------------------------------
// Sotto il cofano
// ---------------------------------------------------------------------------

function disegnaCofano(v: View): void {
  const dati = {
    scena: v.scene.id,
    luogo: v.scene.place,
    momento: v.scene.period,
    confronto: v.confrontation ?? null,
    sospeso: v.pending ?? null,
    scelte: v.choices.map((s) => ({
      id: s.id,
      tipo: s.kind,
      disponibile: s.available,
      ...(s.requiresText ? { richiede: s.requiresText, chiusaDa: s.closedBy } : {}),
      ...(s.frame ? { soglia: s.frame.odds.threshold, dadi: s.frame.odds.diceNeeded, fasce: s.frame.odds.bands, grado: s.frame.grade } : {}),
    })),
    eventiUltimaAzione: ultimi.map((e) => (e.data ? { tipo: e.kind, testo: e.text, dati: e.data } : { tipo: e.kind, testo: e.text })),
  };
  $("#cofano-dati").textContent = JSON.stringify(dati, null, 2);
}

// ---------------------------------------------------------------------------
// Tutto insieme
// ---------------------------------------------------------------------------

function disegnaTutto(): void {
  const v = view(g, partita);
  aggiornaPanorama(partita);
  $("#sopra").textContent = `${v.scene.period.split(",")[0]} · ora ${v.memory.hours}`;
  $("#luogo").textContent = v.scene.place;
  disegnaDiario();
  disegnaScelte(v);
  disegnaScheda(v);
  disegnaCofano(v);
}

function sovrapposto(id: string, apri: boolean): void {
  $(id).hidden = !apri;
}

function avvia(dati: { partita?: Game; diario?: VoceDiario[]; quadri?: number; misure?: Misure }): void {
  let salvata: { partita: Game; diario: VoceDiario[]; quadri: number; misure?: Misure } | null = null;
  if (dati.partita) salvata = { partita: load(g, dati.partita).game, diario: dati.diario ?? [], quadri: dati.quadri ?? 0, misure: dati.misure };
  else {
    const c = leggiConservata<VoceDiario, Misure>(localStorageOppureNiente(), CHIAVE, g);
    if (c.come === "aperta") {
      salvata = c;
      avvisiApertura = c.avvisi;
    } else if (c.come === "illeggibile") {
      illeggibile = c;
      const nota = $("#t-salvataggio");
      nota.textContent = `La partita salvata non si apre. ${c.perche} È ancora qui: se cominci una storia nuova la metto da parte, in questo browser, e non si cancella.`;
      nota.hidden = false;
    }
  }
  if (salvata) {
    partita = salvata.partita;
    diario = salvata.diario.length ? salvata.diario : [voceDi(partita)];
    quadri = salvata.quadri;
    misure = salvata.misure ?? { quadri: [], quasi: [] };
    const finita = !!view(g, partita).ending;
    $("#continua-partita").hidden = finita;
    $("#inizia").textContent = finita ? "Comincia la storia" : "Nuova partita";
    if (!finita) $("#inizia").className = "secondario";
  } else nuova();

  document.body.classList.add("in-titolo");
  new ResizeObserver(ridimensiona).observe(tela());
  matchMedia("(min-width: 1200px)").addEventListener("change", () => disegnaScheda(view(g, partita)));
  ridimensiona();
  requestAnimationFrame(anima);
  disegnaTutto();
  for (const t of avvisiApertura) avviso("ambra", "La partita salvata", t);

  document.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (!b) return;
    switch (b.id) {
      case "inizia":
        // Accanto a «Continua la partita» c'è una partita vera: buttarla si chiede due volte, come in «Ricomincia».
        if (!$("#continua-partita").hidden && b.dataset.conferma !== "si") {
          b.dataset.conferma = "si";
          b.textContent = "Sicuro? Butto quella salvata";
          setTimeout(() => {
            b.dataset.conferma = "";
            b.textContent = "Nuova partita";
          }, 4000);
          return;
        }
        if (illeggibile) liberaIlPosto();
        if (salvata || view(g, partita).ending) nuova();
        iniziata = true;
        document.body.classList.remove("in-titolo");
        sovrapposto("#titolo", false);
        disegnaTutto();
        return;
      case "continua-partita":
        iniziata = true;
        document.body.classList.remove("in-titolo");
        sovrapposto("#titolo", false);
        disegnaTutto();
        controllaFinale();
        return;
      case "btn-scheda-chiudi":
        document.body.classList.remove("scheda-aperta");
        return;
      case "tira":
        return fase === "timbro" ? continua() : tira();
      case "altra":
        return altraVia();
      case "cofano-copia":
        return void copiaRegistro(b, "Registro copiato: incollalo in un messaggio");
      case "btn-come":
        return sovrapposto("#come", true);
      case "btn-cofano":
        return sovrapposto("#cofano", true);
      case "btn-scheda":
        return void document.body.classList.toggle("scheda-aperta");
      case "btn-suono": {
        const acceso = suono.eAcceso() ? (suono.spegni(), false) : suono.accendi();
        b.textContent = acceso ? "Suono sì" : "Suono no";
        b.setAttribute("aria-pressed", String(acceso));
        if (acceso) aggiornaPanorama(partita);
        return;
      }
      case "btn-ricomincia":
        if (b.dataset.conferma === "si") {
          nuova();
          b.dataset.conferma = "";
          b.textContent = "Ricomincia";
          sovrapposto("#finale", false);
          disegnaTutto();
        } else {
          b.dataset.conferma = "si";
          b.textContent = "Sicuro? Ricomincia";
          setTimeout(() => {
            b.dataset.conferma = "";
            b.textContent = "Ricomincia";
          }, 4000);
        }
        return;
      case "fin-nuova":
        nuova();
        sovrapposto("#finale", false);
        disegnaTutto();
        return;
      case "fin-rileggi":
        return sovrapposto("#finale", false);
      case "fin-copia":
        return void copiaRegistro(b, "Registro copiato");
    }
    if (b.dataset.linguetta) return scegliLinguetta(b.dataset.linguetta as Linguetta);
    if (b.dataset.lascia && !rollio) {
      const cosa = view(g, partita).status.items.find((x) => x.id === b.dataset.lascia);
      if (cosa) esegui({ id: `drop:${cosa.id}`, text: `Lascio qui ${cosa.name.replace(/^./, (x) => x.toLowerCase())}`, kind: "slot", available: true });
      return;
    }
    if (b.dataset.chi && fase === "quadro" && base) {
      const m = [base, ...(base.variants ?? [])].find((x) => x.id === b.dataset.chi && x.available);
      if (m) apriFoglio(m);
      return;
    }
    if (b.dataset.chiudi !== undefined) {
      (b.closest(".velo") as HTMLElement).hidden = true;
      return;
    }
    if (b.dataset.scelta) scegli(b.dataset.scelta);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#foglio").hidden && fase === "quadro") altraVia();
      for (const id of ["#come", "#cofano"]) $(id).hidden = true;
      document.body.classList.remove("scheda-aperta");
      return;
    }
    if (!$("#foglio").hidden) {
      if (e.key === "Enter") {
        // Se il fuoco è su un altro pulsante (un'altra via, chi fa la prova) Invio preme quello: un tiro non si disfa.
        const fuoco = document.activeElement;
        if (fuoco instanceof HTMLButtonElement && fuoco.id !== "tira" && $("#foglio").contains(fuoco)) return;
        e.preventDefault();
        if (fase === "timbro") continua();
        else if (fase === "quadro") tira();
      }
      return;
    }
    if (!$("#titolo").hidden || !$("#finale").hidden) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 9) {
      if (numerate[n - 1]) scegli(numerate[n - 1]);
    }
  });
}

const hot = (window as unknown as { claude?: { hot?: { snapshot?: (f: () => unknown) => void; ready?: (f: (d: object) => void) => void; data?: object } } }).claude?.hot;
hot?.snapshot?.(() => ({ partita, diario, quadri, misure }));
if (hot?.ready) hot.ready(avvia);
else avvia(hot?.data ?? {});
