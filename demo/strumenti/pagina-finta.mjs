// La demo senza browser: un documento finto, quanto basta perché santa-rita.html giri in Node.
// Lo usano i test del motore (strumento/motore/test/demo.test.ts), che giocano partite intere come le
// giocherebbe chi clicca. Non disegna niente: l'aspetto si guarda nel browser.

import vm from "node:vm";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DEMO } from "./allineamento.mjs";

/** Apre la pagina con un seme, oppure senza, come la apre chi gioca: allora la partita si conserva in `conservato`. Restituisce la finestra (con Game, UI, Palco, MessaInScena), gli elementi per id e gli errori scritti in console. */
export function pagina(seme, conservato = new Map()) {
  const perId = new Map();
  class Elemento {
    constructor(tag) {
      Object.assign(this, { tagName: tag, attrs: {}, children: [], parentNode: null, html: "", testo: "", hidden: false, disabled: false, className: "", style: { setProperty() {} }, ascolta: {}, trovati: {}, offsetWidth: 1, scrollTop: 0, dataset: {} });
      const io = this, classi = () => io.className.split(/\s+/).filter(Boolean);
      this.classList = {
        add: (...c) => { io.className = [...new Set([...classi(), ...c])].join(" "); },
        remove: (...c) => { io.className = classi().filter((x) => !c.includes(x)).join(" "); },
        contains: (c) => classi().includes(c),
        toggle(c, v) { const si = v === undefined ? !this.contains(c) : !!v; if (si) this.add(c); else this.remove(c); return si; },
      };
    }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === "id") perId.set(String(v), this); }
    getAttribute(k) { return this.attrs[k] ?? null; }
    hasAttribute(k) { return k in this.attrs; }
    removeAttribute(k) { delete this.attrs[k]; }
    set innerHTML(v) { this.html = String(v); this.testo = this.html.replace(/<[^>]+>/g, " "); this.children = []; this.trovati = {}; }
    get innerHTML() { return this.html; }
    set textContent(v) { this.html = this.testo = String(v); this.children = []; }
    get textContent() { return this.testo; }
    get firstChild() { return this.children[0] ?? (this.trovati[":primo"] ??= new Elemento("div")); }
    get childNodes() { return this.children; }
    appendChild(c) { c.parentNode?.removeChild(c); this.children.push(c); c.parentNode = this; return c; }
    insertBefore(c, r) { c.parentNode?.removeChild(c); const i = this.children.indexOf(r); this.children.splice(i < 0 ? this.children.length : i, 0, c); c.parentNode = this; return c; }
    removeChild(c) { const i = this.children.indexOf(c); if (i < 0) throw new Error("removeChild: non è figlio"); this.children.splice(i, 1); c.parentNode = null; return c; }
    remove() { this.parentNode?.removeChild(this); }
    insertAdjacentHTML(_, h) { this.html += h; }
    querySelector(s) { return (s[0] === "#" && perId.get(s.slice(1))) || (this.trovati[s] ??= new Elemento(s)); }
    querySelectorAll(s) { return s === ".ombra" || s === ".dado3" ? (this.trovati["*" + s] ??= [new Elemento(s), new Elemento(s)]) : []; }
    addEventListener(t, f) { (this.ascolta[t] ??= []).push(f); }
    removeEventListener() {}
    /** Un evento come lo manderebbe il browser: un clic su un pulsante, un tasto. */
    manda(t, ev = {}) { const e = { target: this, preventDefault() {}, stopPropagation() {}, ...ev }; for (const f of this.ascolta[t] ?? []) f(e); this["on" + t]?.(e); }
    closest(s) { return s === "button" && /^button$/i.test(this.tagName) ? this : null; }
    focus() {} blur() {}
    getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 560, right: 1000, bottom: 560 }; }
    getBBox() { return { x: 0, y: 0, width: 10, height: 10 }; }
    getTotalLength() { return 100; }
    getPointAtLength() { return { x: 0, y: 0 }; }
  }
  // Gli elementi con un id, e quali partono nascosti, sono quelli della pagina vera.
  const html = readFileSync(join(DEMO, "santa-rita.html"), "utf8");
  for (const [, tag, a, id, b] of html.matchAll(/<(\w+)([^>]*)\bid="([^"]+)"([^>]*)>/g)) {
    const e = new Elemento(tag);
    e.attrs.id = id;
    e.hidden = /\bhidden\b/.test(a + b);
    e.className = /class="([^"]*)"/.exec(a + b)?.[1] ?? "";
    perId.set(id, e);
  }
  const mancanti = new Set(), errori = [], ricarica = { volte: 0 };
  const documento = Object.assign(new Elemento("document"), {
    getElementById(id) { if (!perId.has(id)) { mancanti.add(id); perId.set(id, new Elemento("div")); } return perId.get(id); },
    createElement: (t) => new Elemento(t), createElementNS: (_, t) => new Elemento(t), createDocumentFragment: () => new Elemento("f"),
    body: new Elemento("body"), documentElement: new Elemento("html"), head: new Elemento("head"),
  });
  const w = {
    document: documento, location: { search: seme === undefined ? "" : `?seme=${seme}`, pathname: "/", href: "/", reload() { ricarica.volte++; } },
    localStorage: { getItem: (k) => conservato.get(k) ?? null, setItem: (k, v) => void conservato.set(k, String(v)), removeItem: (k) => void conservato.delete(k) },
    matchMedia: () => ({ matches: true, addEventListener() {} }), requestAnimationFrame: () => 0, performance: { now: () => 0 }, getComputedStyle: () => ({}), addEventListener() {},
    console: { error: (...a) => errori.push(a.map((x) => x?.stack ?? String(x)).join(" ")), log() {}, warn() {} },
    setTimeout, clearTimeout, structuredClone, Image: function () {},
  };
  w.window = w.self = w;
  vm.createContext(w);
  for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(readFileSync(join(DEMO, f), "utf8"), w, { filename: f });
  return { w, elemento: (id) => documento.getElementById(id), documento, errori, mancanti, ricarica, conservato };
}

/** Lascia finire le promesse in corso: il gioco le usa per ogni attesa. */
export async function respiro() { for (let k = 0; k < 25; k++) await null; }

/** Fa scorrere il gioco finché non tocca a chi gioca: camminare, scegliere, tirare, o leggere la fine. */
export async function avanti({ w }, passi = 8000) {
  const G = w.Game;
  for (let i = 0; i < passi; i++) {
    G.step(0.05);
    await respiro();
    if (G.modo === "battute") G.avanti();
    if (G.modo === "fine" || (G.modo === "libero" && G.mov.tipo !== "cammina") || w.UI.foglioAperto || (G.modo === "scelta" && w.UI.sceltaAperta)) return;
  }
  throw new Error(`la demo non torna a chi gioca: scena ${G.scena}, modo ${G.modo}, movimento ${G.mov.tipo}`);
}
