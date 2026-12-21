/* ESPOSIZIONE, il motore 3.0.0-alpha.2 (CC-BY-SA-4.0). File generato da demo/strumenti/costruisci-motore.mjs dai sorgenti di strumento/motore: non modificarlo a mano. */
var Esposizione = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // strumento/motore/ingresso.ts
  var ingresso_exports = {};
  __export(ingresso_exports, {
    agisci: () => agisci,
    nuovaPartita: () => nuovaPartita,
    parolePersona: () => parolePersona,
    passaOre: () => passaOre,
    prepara: () => prepara,
    saltaA: () => saltaA,
    vale: () => vale,
    vista: () => vista
  });

  // strumento/motore/src/dadi.ts
  function prossimo(stato) {
    let a = stato | 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return { valore: ((t ^ t >>> 14) >>> 0) / 4294967296, stato: a };
  }
  function intero(stato, min, max) {
    const r = prossimo(stato);
    return { valore: min + Math.floor(r.valore * (max - min + 1)), stato: r.stato };
  }
  function tiraDueDadi(stato) {
    const a = intero(stato, 1, 6);
    const b = intero(a.stato, 1, 6);
    return { dadi: [a.valore, b.valore], totale: a.valore + b.valore, stato: b.stato };
  }
  var COMBINAZIONI = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  function almeno(bisogno) {
    if (bisogno <= 2) return 1;
    if (bisogno > 12) return 0;
    let casi = 0;
    for (let n = bisogno; n <= 12; n++) casi += COMBINAZIONI[n];
    return casi / 36;
  }
  function almenoSu36(bisogno) {
    return Math.round(almeno(bisogno) * 36);
  }
  function fasce(d) {
    const a = almenoSu36;
    return { pieno: a(d + 4), riesci: a(d) - a(d + 4), quasi: a(d - 2) - a(d), non: 36 - a(d - 2) };
  }
  function fascePercento(d) {
    const f = fasce(d);
    const p = (n) => Math.round(n / 36 * 100);
    return { pieno: p(f.pieno), riesci: p(f.riesci), quasi: p(f.quasi), non: p(f.non) };
  }
  function fasciaDi(margine) {
    if (margine >= 4) return "pieno";
    if (margine >= 0) return "riesci";
    if (margine >= -2) return "quasi";
    return "non";
  }
  var NOMI_FASCIA = { pieno: "In pieno", riesci: "Riesci", quasi: "Quasi", non: "Non riesci" };

  // strumento/motore/src/mappa.ts
  var NUMERI = ["", "", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici"];
  function inOre(amb, n) {
    const u = amb.time.unit;
    if (n === 1) return /^[aeiou]/i.test(u) ? `un'${u}` : `un ${u}`;
    return `${NUMERI[n] ?? n} ${amb.time.plural}`;
  }
  function andarci(l) {
    if (l.goingThere) return l.goingThere;
    const art = [[/^La /, "alla "], [/^Il /, "al "], [/^I /, "ai "], [/^L'/, "all'"], [/^Lo /, "allo "], [/^Gli /, "agli "], [/^Le /, "alle "]];
    for (const [re, a] of art) if (re.test(l.name)) return l.name.replace(re, a);
    return `a ${l.name}`;
  }
  function stradeDa(amb, luogo) {
    const out = [];
    for (const s of amb.routes ?? []) {
      if (s.between[0] === luogo) out.push({ strada: s, verso: s.between[1] });
      else if (s.between[1] === luogo) out.push({ strada: s, verso: s.between[0] });
    }
    return out;
  }
  function ingressi(storia) {
    const m = /* @__PURE__ */ new Map();
    for (const s of storia.scenes) if (s.entrance && !m.has(s.place)) m.set(s.place, s.id);
    return m;
  }
  function conMappa(amb, storia) {
    if (!amb.routes?.length) return storia;
    const ingresso = ingressi(storia);
    const partenza = storia.scenes.find((s) => s.id === storia.start)?.place;
    const scene = storia.scenes.map((sc) => {
      if (!(sc.entrance || sc.exits) || sc.confrontation || sc.ending) return sc;
      const nuove = [];
      for (const { strada, verso } of stradeDa(amb, sc.place)) {
        const arrivo = ingresso.get(verso);
        const luogo = amb.places.find((l) => l.id === verso);
        if (!arrivo || !luogo || verso === sc.place) continue;
        const ore = strada.hours > 0 ? ` (${inOre(amb, strada.hours)})` : "";
        const vado = `Vado ${andarci(luogo)}${ore}`;
        const torno = `Torno ${andarci(luogo)}${ore}`;
        nuove.push({
          id: `strada:${verso}`,
          text: verso === partenza ? torno : vado,
          goTo: arrivo,
          ...strada.hours > 0 ? { effects: [{ time: strada.hours }] } : {},
          ...strada.if ? { requires: strada.if, ...strada.requiresText ? { requiresText: strada.requiresText } : { hideIfClosed: true } } : {},
          route: { place: verso, goText: vado, backText: torno }
        });
      }
      return nuove.length ? { ...sc, choices: [...sc.choices ?? [], ...nuove] } : sc;
    });
    return { ...storia, scenes: scene };
  }

  // strumento/motore/src/routine.ts
  function scenaDellaVoce(v, ingresso) {
    return v.scene ?? (v.place ? ingresso.get(v.place) : void 0);
  }
  function nomeInFrase(p) {
    const n = p.name.split(",")[0];
    return /^(Il |Lo |La |L'|I |Gli |Le )/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n;
  }
  function momentiDi(amb, v) {
    if (!v.periods) return void 0;
    return amb.periods.every((m) => v.periods.includes(m.id)) ? void 0 : v.periods;
  }
  function condizioneVoce(amb, v) {
    const parti = [];
    const m = momentiDi(amb, v);
    if (m) parti.push({ period: m });
    if (v.if) parti.push(v.if);
    return parti.length === 0 ? true : parti.length === 1 ? parti[0] : { all: parti };
  }
  function presenza(amb, storia, persona, scena) {
    const def = storia.people.find((x) => x.id === persona);
    const ingresso = ingressi(storia);
    const voci = def?.routine ?? [];
    const casi = [];
    for (const [i, v] of voci.entries()) {
      const c = condizioneVoce(amb, v);
      if (scenaDellaVoce(v, ingresso) === scena) {
        const mie = momentiDi(amb, v);
        const prima = [];
        for (const w of voci.slice(0, i)) {
          if (scenaDellaVoce(w, ingresso) === scena) continue;
          const sue = momentiDi(amb, w);
          if (mie && sue && !sue.some((m) => mie.includes(m))) continue;
          const cw = condizioneVoce(amb, w);
          if (cw === true) return casi.length ? casi.length === 1 ? casi[0] : { any: casi } : false;
          prima.push({ not: cw });
        }
        const parti = [...prima, ...c === true ? [] : [c]];
        if (parti.length === 0) return true;
        casi.push(parti.length === 1 ? parti[0] : { all: parti });
      } else if (c === true) break;
    }
    return casi.length === 0 ? false : casi.length === 1 ? casi[0] : { any: casi };
  }
  function chiede(c, persona) {
    if (!c) return false;
    if ("here" in c) return c.here === persona;
    if ("all" in c) return c.all.some((x) => chiede(x, persona));
    if ("any" in c) return c.any.some((x) => chiede(x, persona));
    if ("not" in c) return chiede(c.not, persona);
    return false;
  }
  function quandoAParole(amb, momenti) {
    const breve = (id) => amb.periods.find((m) => m.id === id)?.name.split(",")[0] ?? id;
    const elenco = (ids, e) => ids.length <= 1 ? ids.map(breve).join("") : `${ids.slice(0, -1).map(breve).join(", ")} ${e} ${breve(ids[ids.length - 1])}`;
    const fuori = amb.periods.map((m) => m.id).filter((m) => !momenti.includes(m));
    return momenti.length * 2 > amb.periods.length ? `sempre, tranne ${elenco(fuori, "e")}` : elenco(momenti, "o");
  }
  function chiServe(amb, storia, persona, scena) {
    const def = storia.people.find((x) => x.id === persona);
    const c = presenza(amb, storia, persona, scena);
    const quando = typeof c === "object" && "period" in c ? ` (${quandoAParole(amb, [c.period].flat())})` : "";
    return `che ci sia ${nomeInFrase(def)}${quando}`;
  }
  function conRoutine(amb, storia) {
    const conVoci = new Set(storia.people.filter((x) => x.routine?.length).map((x) => x.id));
    if (!conVoci.size) return storia;
    const scene = storia.scenes.map((sc) => {
      let cambiata = false;
      const scelte = (sc.choices ?? []).map((s) => {
        const chi = [s.check?.person, s.check?.helper].filter((x) => !!x && conVoci.has(x));
        const da = [...new Set(chi)].filter((x) => presenza(amb, storia, x, sc.id) !== true && !chiede(s.requires, x));
        if (!da.length) return s;
        cambiata = true;
        const qui = da.map((x) => ({ here: x }));
        const tutte = [...s.requires ? [s.requires] : [], ...qui];
        const requisito = tutte.length === 1 ? tutte[0] : { all: tutte };
        const serve = da.map((x) => chiServe(amb, storia, x, sc.id)).join(", e ");
        const richiede = s.hideIfClosed ? s.requiresText : s.requiresText ? `${s.requiresText}, e ${serve}` : serve;
        return { ...s, requires: requisito, ...richiede ? { requiresText: richiede } : {} };
      });
      return cambiata ? { ...sc, choices: scelte } : sc;
    });
    return { ...storia, scenes: scene };
  }

  // strumento/motore/src/completa.ts
  function completa(amb, grezza) {
    return conRoutine(amb, conMappa(amb, grezza));
  }

  // strumento/motore/src/stato.ts
  function prepara(amb, grezza) {
    const storia = completa(amb, grezza);
    return { amb, storia, scene: new Map(storia.scenes.map((s) => [s.id, s])), ingressi: ingressi(storia) };
  }
  function doveSta(g, p, id) {
    if (p.compagni?.[id]) return p.scena;
    const def = g.storia.people.find((x) => x.id === id);
    const mom = momentoDi(g, p).id;
    for (const v of def?.routine ?? []) {
      if (v.periods && !v.periods.includes(mom)) continue;
      if (v.if && !vale(g, p, v.if)) continue;
      return v.scene ?? (v.place ? g.ingressi.get(v.place) : void 0);
    }
    return void 0;
  }
  function clona(p) {
    return structuredClone(p);
  }
  function scenaDi(g, id) {
    const s = g.scene.get(id);
    if (!s) throw new Error(`Scena inesistente: ${id}`);
    return s;
  }
  function luogoDi(g, p) {
    const id = scenaDi(g, p.scena).place;
    const l = g.amb.places.find((x) => x.id === id);
    if (!l) throw new Error(`Luogo inesistente: ${id}`);
    return l;
  }
  function momentoDi(g, p) {
    const m = g.amb.periods;
    const ciclo = m.reduce((s, x) => s + x.hours, 0);
    let i = m.findIndex((x) => x.id === g.storia.startPeriod);
    let resto = p.ora % ciclo;
    while (resto >= m[i].hours) {
      resto -= m[i].hours;
      i = (i + 1) % m.length;
    }
    return m[i];
  }
  function statoMondo(g, id) {
    const s = (g.storia.states ?? []).find((x) => x.id === id);
    if (!s) throw new Error(`Stato del mondo inesistente: ${id}`);
    return s;
  }
  function valoreDi(g, p, id) {
    const s = statoMondo(g, id);
    const v = p.mondo?.[id]?.valore ?? s.initial;
    return s.values.find((x) => x.id === v) ?? s.values[0];
  }
  function statiQui(g, p) {
    const luogo = luogoDi(g, p);
    return (g.storia.states ?? []).filter((s) => !s.where || (s.where.places?.includes(luogo.id) ?? false) || !!s.where.outdoors && !!luogo.outdoors).map((s) => ({ stato: s, valore: valoreDi(g, p, s.id) }));
  }
  function righeStati(g, p) {
    return statiQui(g, p).flatMap((x) => x.valore.lines ?? []);
  }
  function cambiaStato(g, p, id, valore, eventi) {
    const s = statoMondo(g, id);
    const v = s.values.find((x) => x.id === valore);
    if (!v) throw new Error(`Valore inesistente per ${id}: ${valore}`);
    const prima = valoreDi(g, p, id).id;
    if (valore === s.initial && !v.lasts) delete p.mondo[id];
    else p.mondo[id] = { valore, ...v.lasts ? { ore: v.lasts } : {} };
    if (prima === valore) return 0;
    const nome = s.name.charAt(0).toUpperCase() + s.name.slice(1);
    eventi.push({ tipo: "mondo", testo: `${nome}: ${v.name}${v.lasts ? `, per ${nomeOre(g, v.lasts)}` : ""}.` });
    return applica(g, p, v.onEnter, eventi);
  }
  function proprietaAttive(g, p) {
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const ids = /* @__PURE__ */ new Map();
    const frasi = /* @__PURE__ */ new Map();
    const tolte = /* @__PURE__ */ new Set();
    for (const id of luogo.properties) ids.set(id, "luogo");
    for (const st of luogo.states ?? []) {
      if (!vale(g, p, st.if)) continue;
      for (const id of st.add ?? []) ids.set(id, "luogo");
      for (const id of st.remove ?? []) {
        ids.delete(id);
        tolte.add(id);
      }
    }
    for (const { valore } of statiQui(g, p)) {
      for (const id of valore.add ?? []) {
        if (ids.has(id)) continue;
        ids.set(id, "stato");
        if (valore.phrase) frasi.set(id, valore.phrase);
      }
      for (const id of valore.remove ?? []) {
        ids.delete(id);
        tolte.add(id);
      }
    }
    for (const id of mom.properties) {
      if (ids.has(id) || tolte.has(id)) continue;
      if ((luogo.suspends ?? []).some((s) => s.property === id && (!s.period || s.period === mom.id))) continue;
      ids.set(id, "momento");
    }
    const out = [];
    for (const [id, da] of ids) {
      const def = g.amb.properties.find((x) => x.id === id);
      if (!def) throw new Error(`Propriet\xE0 inesistente: ${id}`);
      const annullata = def.cancelledBy && vale(g, p, def.cancelledBy.if) ? def.cancelledBy.text : void 0;
      out.push({ def, da, ...frasi.has(id) ? { frase: frasi.get(id) } : {}, annullata });
    }
    return out;
  }
  function haProprieta(g, p, id) {
    return proprietaAttive(g, p).some((x) => x.def.id === id && !x.annullata);
  }
  function dim(p, persona, d) {
    return p.persone[persona]?.dim[d] ?? 0;
  }
  function tradirebbe(g, p, persona) {
    const def = g.storia.people.find((x) => x.id === persona);
    if (!def?.canBetray) return false;
    const r = dim(p, persona, "grudge");
    return r >= 3 || r >= 2 && dim(p, persona, "fear") >= 2;
  }
  function quante(p, id) {
    let n = p.cose[id] ?? 0;
    for (const c of Object.values(p.compagni ?? {})) n += c.cose?.[id] ?? 0;
    return n;
  }
  function haCosa(p, id, almeno2 = 1) {
    return quante(p, id) >= almeno2 && (p.statoCose[id] ?? 0) < 2;
  }
  function riconosciuta(g, p, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def?.recognize || p.riconosciute?.[id]) return true;
    return def.recognize.any.some((c) => vale(g, p, c));
  }
  function usa(g, p, id, almeno2 = 1) {
    return haCosa(p, id, almeno2) && riconosciuta(g, p, id);
  }
  function nomeVisto(g, p, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def) return id;
    return def.recognize && !riconosciuta(g, p, id) ? def.recognize.name : def.name;
  }
  function nomeInFrase2(g, p, id) {
    return nomeVisto(g, p, id).replace(/^./, (x) => x.toLowerCase());
  }
  function postiDi(g, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def) return 1;
    if (def.slots !== void 0) return def.slots;
    if (def.holds || def.properties?.includes("piccola")) return 0;
    return def.properties?.includes("ingombrante") ? 2 : 1;
  }
  function feritaCheToglie(g, ferite) {
    const amb = g.amb.slots?.wound?.domain;
    return amb ? ferite.find((f) => f.ambito === amb && (f.gravita === "serious" || f.gravita === "mortal")) : void 0;
  }
  function capienza(g, p, chi) {
    const posti = g.amb.slots;
    if (!posti) return Infinity;
    const def = chi ? g.storia.people.find((x) => x.id === chi)?.companion : void 0;
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    const ferite = chi ? p.compagni[chi]?.ferite ?? [] : p.ferite;
    let n = def?.slots ?? posti.emptyHanded;
    for (const [id, q] of Object.entries(cose)) {
      const c = g.storia.items.find((o) => o.id === id);
      if (q > 0 && c?.holds && (p.statoCose[id] ?? 0) < 2) n += c.holds;
    }
    return feritaCheToglie(g, ferite) ? n - 1 : n;
  }
  function occupati(g, p, chi) {
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    return Object.entries(cose).reduce((n, [id, q]) => n + (q > 0 ? postiDi(g, id) : 0), 0);
  }
  function ciSta(g, p, id, chi) {
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    if ((cose[id] ?? 0) > 0) return true;
    return occupati(g, p, chi) + postiDi(g, id) <= capienza(g, p, chi);
  }
  function forzaPer(g, p, id) {
    const def = g.storia.items.find((o) => o.id === id);
    if (!def?.heavy) return { ok: true };
    const f = feritaCheToglie(g, p.ferite);
    if (f) return { ok: false, manca: `${f.nome} ti toglie la forza` };
    return def.heavy.any.some((c) => vale(g, p, c)) ? { ok: true } : { ok: false, manca: def.heavy.text };
  }
  function coseQui(g, p) {
    const qui = p.posate?.[p.scena] ?? {};
    const def = scenaDi(g, p.scena).items ?? [];
    return Object.entries(qui).filter(([id, n]) => {
      if (n <= 0) return false;
      const d = def.find((x) => x.item === id);
      return !d?.hidden || !!p.trovate[`${p.scena}:${id}`] || vale(g, p, d.hidden.if);
    }).map(([cosa, n]) => ({ cosa, quante: n }));
  }
  function posa(g, p, id, n, eventi, testo = "Lasci qui") {
    var _a, _b;
    if (n <= 0) return;
    (_a = p.posate)[_b = p.scena] ?? (_a[_b] = {});
    p.posate[p.scena][id] = (p.posate[p.scena][id] ?? 0) + n;
    p.trovate[`${p.scena}:${id}`] = true;
    eventi.push({ tipo: "cosa", testo: `${testo}: ${nomeInFrase2(g, p, id)}.` });
  }
  function lasciaCoseDi(g, p, id, eventi) {
    for (const [c, n] of Object.entries(p.compagni[id]?.cose ?? {})) posa(g, p, c, n, eventi, `${nomePersona(g, id)} lascia qui`);
  }
  var GRAVITA_VECCHIE = { lieve: "light", grave: "serious", mortale: "mortal", morte: "death" };
  var DIMENSIONI_VECCHIE = { fiducia: "trust", debito: "debt", paura: "fear", affetto: "affection", rancore: "grudge" };
  function normalizza(p) {
    p.compagni ?? (p.compagni = {});
    p.posate ?? (p.posate = {});
    p.trovate ?? (p.trovate = {});
    p.riconosciute ?? (p.riconosciute = {});
    p.mondo ?? (p.mondo = {});
    p.logoraOre ?? (p.logoraOre = {});
    p.visitati ?? (p.visitati = {});
    p.chiesti ?? (p.chiesti = {});
    p.bugie ?? (p.bugie = {});
    for (const f of [...p.ferite ?? [], ...Object.values(p.compagni).flatMap((c) => c.ferite)]) f.gravita = GRAVITA_VECCHIE[f.gravita] ?? f.gravita;
    for (const st of Object.values(p.persone ?? {})) {
      for (const [k, v] of Object.entries(st.dim)) {
        const nuova = DIMENSIONI_VECCHIE[k];
        if (nuova) {
          delete st.dim[k];
          st.dim[nuova] = v;
        }
      }
    }
    return p;
  }
  function vale(g, p, c, ctx) {
    if ("all" in c) return c.all.every((x) => vale(g, p, x, ctx));
    if ("any" in c) return c.any.some((x) => vale(g, p, x, ctx));
    if ("not" in c) return !vale(g, p, c.not, ctx);
    if ("fact" in c) return !!p.fatti[c.fact];
    if ("notFact" in c) return !p.fatti[c.notFact];
    if ("measure" in c) {
      const v = p.misure[c.measure] ?? 0;
      return v >= (c.atLeast ?? -Infinity) && v <= (c.atMost ?? Infinity);
    }
    if ("item" in c) return usa(g, p, c.item, c.atLeast ?? 1);
    if ("itemProperty" in c) return g.storia.items.some((o) => o.properties?.includes(c.itemProperty) && haCosa(p, o.id));
    if ("here" in c) return doveSta(g, p, c.here) === p.scena;
    if ("clue" in c) return !!p.notizie[c.clue] && p.notizie[c.clue] !== "smentita";
    if ("notClue" in c) return !p.notizie[c.notClue];
    if ("trait" in c) return c.trait in p.tratti;
    if ("belief" in c) return !!p.convinzioni[c.belief];
    if ("mood" in c) return p.statiAnimo.some((s) => s.id === c.mood);
    if ("person" in c) {
      const v = dim(p, c.person, c.dimension);
      return v >= (c.atLeast ?? -Infinity) && v <= (c.atMost ?? Infinity);
    }
    if ("know" in c) return (p.persone[c.know]?.livello ?? 0) >= (c.atLeast ?? 1);
    if ("wouldBetray" in c) return tradirebbe(g, p, c.wouldBetray);
    if ("companion" in c) return !!p.compagni?.[c.companion];
    if ("companionTrait" in c) return Object.keys(p.compagni ?? {}).some((id) => g.storia.people.find((x) => x.id === id)?.companion?.traits.includes(c.companionTrait));
    if ("trace" in c) return (p.traccia[c.trace] ?? 0) >= c.atLeast;
    if ("period" in c) {
      const m = momentoDi(g, p).id;
      return Array.isArray(c.period) ? c.period.includes(m) : c.period === m;
    }
    if ("place" in c) {
      const l = scenaDi(g, p.scena).place;
      return Array.isArray(c.place) ? c.place.includes(l) : c.place === l;
    }
    if ("strain" in c) return (p.logorio[c.strain]?.stadio ?? 1) >= c.atLeast;
    if ("wound" in c) {
      const ordine = ["light", "serious", "mortal", "death"];
      return p.ferite.some((f) => ordine.indexOf(f.gravita) >= ordine.indexOf(c.wound));
    }
    if ("thread" in c) return (p.fili[c.thread] ?? 0) >= c.atLeast;
    if ("deadline" in c) return (p.scadenze[c.deadline] ?? 0) >= c.atLeast;
    if ("state" in c) {
      const v = valoreDi(g, p, c.state).id;
      return Array.isArray(c.value) ? c.value.includes(v) : c.value === v;
    }
    if ("property" in c) return haProprieta(g, p, c.property);
    if ("lie" in c) return p.bugie?.[c.lie] === "creduta";
    if ("lieFound" in c) return p.bugie?.[c.lieFound] === "scoperta";
    if ("traceHere" in c) return (p.traccia[luogoDi(g, p).zone] ?? 0) >= c.traceHere;
    if ("strainOnDomain" in c) {
      if (!ctx) return false;
      return g.amb.strains.some((l) => l.domains.includes(ctx.ambito) && (p.logorio[l.id]?.stadio ?? 1) >= c.strainOnDomain);
    }
    if ("sceneTag" in c) return !!ctx && ctx.tag.includes(c.sceneTag);
    return false;
  }
  function convinzioneCheChiude(g, p, c) {
    if (!c) return void 0;
    if ("all" in c) {
      for (const x of c.all) if (!vale(g, p, x)) return convinzioneCheChiude(g, p, x);
      return void 0;
    }
    if ("not" in c && "belief" in c.not && p.convinzioni[c.not.belief]) {
      return g.storia.beliefs.find((x) => x.id === c.not.belief)?.text;
    }
    return void 0;
  }
  function testoDi(g, p, t) {
    if (typeof t === "string") return t;
    return t.filter((b) => !b.if || vale(g, p, b.if)).map((b) => b.text).join("\n\n");
  }
  function nuovaPartita(g, seme) {
    const pers = g.storia.protagonist;
    return {
      seme,
      rng: seme,
      scena: g.storia.start,
      ora: 0,
      visitati: { [scenaDi(g, g.storia.start).place]: true },
      fatti: {},
      misure: {},
      cose: { ...pers.items },
      posate: Object.fromEntries(g.storia.scenes.filter((s) => s.items?.length).map((s) => [s.id, Object.fromEntries(s.items.map((c) => [c.item, c.count ?? 1]))])),
      trovate: {},
      riconosciute: {},
      mondo: {},
      logoraOre: {},
      statoCose: {},
      notizie: {},
      convinzioni: Object.fromEntries(pers.beliefs.map((id) => [id, "salda"])),
      tratti: Object.fromEntries(pers.traits.map((id) => [id, ""])),
      persone: Object.fromEntries(g.storia.people.map((x) => [x.id, { dim: { ...x.bond }, livello: x.known ?? 0 }])),
      compagni: {},
      reazioniFatte: {},
      chiesti: {},
      bugie: {},
      statiAnimo: [],
      traccia: {},
      quiete: {},
      logorio: Object.fromEntries(g.amb.strains.map((l) => [l.id, { stadio: 1, ore: 0 }])),
      ferite: [],
      protezioni: Object.fromEntries(pers.protections.map((id) => [id, 0])),
      livelli: Object.fromEntries(g.amb.skills.map((c) => [c.id, pers.levels[c.id] ?? 0])),
      tacche: {},
      taccheScena: {},
      fili: {},
      scadenze: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, 0])),
      spinte: {},
      preparazioni: [],
      usate: {},
      tentativi: {},
      primaVolta: {}
    };
  }
  var DECLASSA = { death: "mortal", mortal: "serious", serious: "light", light: null };
  var NOMI_GRAVITA = { light: "lieve", serious: "grave", mortal: "mortale", death: "morte" };
  var STATI_COSA = ["intatta", "rovinata", "rotta"];
  var NOMI_DIMENSIONE = { trust: "fiducia", debt: "debito", fear: "paura", affection: "affetto", grudge: "rancore" };
  function nomeFatto(g, id) {
    return g.storia.facts.find((f) => f.id === id)?.keyword ?? id;
  }
  function nomeCosa(g, id) {
    return g.storia.items.find((o) => o.id === id)?.name ?? id;
  }
  function nomePersona(g, id) {
    return g.storia.people.find((x) => x.id === id)?.name ?? id;
  }
  function nomePersonaInFrase(g, id) {
    const x = g.storia.people.find((y) => y.id === id);
    return x ? nomeInFrase(x) : id;
  }
  function maiuscola(t) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function nomeTratto(g, id) {
    return g.amb.traits.find((x) => x.id === id)?.name ?? id;
  }
  function testoNotizia(g, id) {
    return g.storia.clues.find((x) => x.id === id)?.text ?? id;
  }
  function smentisci(g, p, eventi) {
    for (const n of g.storia.clues) {
      if (!p.notizie[n.id] || p.notizie[n.id] === "smentita") continue;
      if ((n.disprovedBy ?? []).some((id) => p.notizie[id] && p.notizie[id] !== "smentita")) {
        p.notizie[n.id] = "smentita";
        eventi.push({ tipo: "notizia", testo: `Smentita: ${n.text}` });
      }
    }
  }
  function aggiungiNotizia(g, p, id, verificata, eventi) {
    const prima = p.notizie[id];
    if (prima === "smentita" || prima === "verificata") return;
    if (prima === "sentita" && !verificata) return;
    p.notizie[id] = verificata ? "verificata" : "sentita";
    eventi.push({ tipo: "notizia", testo: `${verificata ? prima ? "Verificata" : "Hai visto" : "Sai che"}: ${testoNotizia(g, id)}` });
    smentisci(g, p, eventi);
    for (const c of g.storia.beliefs) {
      if (p.convinzioni[c.id] === "salda" && c.doubtedBy.includes(id)) eventi.push({ tipo: "convinzione", testo: `Una notizia mette in dubbio ci\xF2 che credi: ${c.text}` });
    }
  }
  function cambiaPersona(g, p, persona, cambia, eventi, perche) {
    const st = p.persone[persona];
    if (!st) return;
    const parti = [];
    for (const [d, v] of Object.entries(cambia)) {
      if (!v) continue;
      const min = d === "debt" ? -3 : 0;
      const prima = st.dim[d] ?? 0;
      st.dim[d] = Math.max(min, Math.min(3, prima + v));
      if (st.dim[d] !== prima) parti.push(`${NOMI_DIMENSIONE[d]} ${v > 0 ? "+" : "\u2212"}${Math.abs(v)}`);
    }
    if (parti.length) eventi.push({ tipo: "persona", testo: `${nomePersona(g, persona)}: ${perche ? `${perche} ` : ""}(${parti.join(", ")})` });
  }
  function applica(g, p, effetti, eventi) {
    let tempo = 0;
    for (const e of effetti ?? []) {
      if ("fact" in e) {
        if (!p.fatti[e.fact]) eventi.push({ tipo: "memoria", testo: `Parola chiave: ${nomeFatto(g, e.fact)}` });
        p.fatti[e.fact] = true;
      } else if ("removeFact" in e) delete p.fatti[e.removeFact];
      else if ("measure" in e) {
        const m = g.storia.measures.find((x) => x.id === e.measure);
        p.misure[e.measure] = Math.max(0, Math.min(m?.max ?? 99, (p.misure[e.measure] ?? 0) + e.amount));
        eventi.push({ tipo: "memoria", testo: `${m?.name ?? e.measure}: ${p.misure[e.measure]}` });
      } else if ("item" in e) {
        if (e.amount > 0) {
          if (quante(p, e.item) === 0) delete p.statoCose[e.item];
          if (!ciSta(g, p, e.item)) {
            posa(g, p, e.item, e.amount, eventi, "Non hai posto, e resta qui");
            continue;
          }
          p.cose[e.item] = (p.cose[e.item] ?? 0) + e.amount;
        } else {
          let resto = -e.amount;
          for (const cose of [p.cose, ...Object.values(p.compagni).map((c) => c.cose ?? {})]) {
            const tolte = Math.min(cose[e.item] ?? 0, resto);
            if (tolte > 0) cose[e.item] -= tolte;
            resto -= tolte;
          }
        }
        eventi.push({ tipo: "cosa", testo: `${nomeVisto(g, p, e.item)}: ${e.amount > 0 ? "+" : ""}${e.amount} (ora ${quante(p, e.item)})` });
      } else if ("break" in e) rompi(g, p, e.break, eventi);
      else if ("clue" in e) aggiungiNotizia(g, p, e.clue, false, eventi);
      else if ("verify" in e) aggiungiNotizia(g, p, e.verify, true, eventi);
      else if ("belief" in e) {
        if (!p.convinzioni[e.belief]) {
          p.convinzioni[e.belief] = "salda";
          eventi.push({ tipo: "convinzione", testo: `Adesso credi che: ${g.storia.beliefs.find((x) => x.id === e.belief)?.text ?? e.belief}` });
        }
      } else if ("removeBelief" in e) delete p.convinzioni[e.removeBelief];
      else if ("trait" in e) {
        if (!(e.trait in p.tratti)) {
          p.tratti[e.trait] = e.origin ?? "";
          eventi.push({ tipo: "tratto", testo: `Tratto nuovo: ${nomeTratto(g, e.trait)}${e.origin ? `, ${e.origin}` : ""}` });
        }
      } else if ("removeTrait" in e) {
        if (e.removeTrait in p.tratti) {
          delete p.tratti[e.removeTrait];
          eventi.push({ tipo: "tratto", testo: `Non pi\xF9: ${nomeTratto(g, e.removeTrait)}` });
        }
      } else if ("person" in e) cambiaPersona(g, p, e.person, e.change, eventi);
      else if ("know" in e) {
        const st = p.persone[e.know];
        if (st && st.livello < e.level) st.livello = e.level;
      } else if ("companion" in e) {
        if (!p.compagni[e.companion] && g.storia.people.find((x) => x.id === e.companion)?.companion) {
          p.compagni[e.companion] = { ferite: [] };
          const st = p.persone[e.companion];
          if (st && st.livello < 1) st.livello = 1;
          eventi.push({ tipo: "persona", testo: `${nomePersona(g, e.companion)} viene con te.` });
        }
      } else if ("dismiss" in e) {
        if (p.compagni[e.dismiss]) {
          lasciaCoseDi(g, p, e.dismiss, eventi);
          delete p.compagni[e.dismiss];
          eventi.push({ tipo: "persona", testo: `${nomePersona(g, e.dismiss)} non \xE8 pi\xF9 con te.` });
        }
      } else if ("mood" in e) aggiungiStatoAnimo(g, p, e.mood, eventi);
      else if ("endMood" in e) passaStatoAnimo(g, p, e.endMood, eventi);
      else if ("trace" in e) aggiungiTraccia(g, p, e.trace === "qui" ? luogoDi(g, p).zone : e.trace, e.amount, eventi);
      else if ("strain" in e) sposta(g, p, e.strain, e.amount, eventi);
      else if ("remedy" in e) {
        p.logorio[e.remedy] = { stadio: 1, ore: 0 };
        const l = g.amb.strains.find((x) => x.id === e.remedy);
        eventi.push({ tipo: "logorio", testo: `${l?.name ?? e.remedy}: ${l?.stages[0] ?? "a posto"}` });
      } else if ("wound" in e) ferisci(g, p, e.wound.name, e.wound.severity, e.wound.domain, e.wound.kind, eventi, e.wound.scar);
      else if ("heal" in e) cura(g, p, eventi);
      else if ("time" in e) tempo += e.time;
      else if ("deadline" in e) {
        const def = g.storia.deadlines.find((x) => x.id === e.deadline);
        if (!def) throw new Error(`Scadenza inesistente: ${e.deadline}`);
        p.spinte = { ...p.spinte ?? {}, [e.deadline]: (p.spinte?.[e.deadline] ?? 0) + e.amount };
        if (e.text) eventi.push({ tipo: "scadenza", testo: e.text });
        aggiornaScadenze(g, p, eventi);
      } else if ("thread" in e) {
        p.fili[e.thread] = (p.fili[e.thread] ?? 0) + e.amount;
        const f = g.storia.threads.find((x) => x.id === e.thread);
        eventi.push({ tipo: "memoria", testo: `${f?.name ?? e.thread}: ${p.fili[e.thread]} su ${f?.milestones ?? "?"}` });
      } else if ("preparation" in e) {
        const def = g.amb.preparations.find((x) => x.id === e.preparation);
        if (def && !p.preparazioni.some((x) => x.id === def.id)) {
          p.preparazioni.push({ id: def.id, luogo: def.duration === "place" ? luogoDi(g, p).id : void 0 });
          eventi.push({ tipo: "memoria", testo: `Preparazione: ${def.text}` });
        }
      } else if ("mark" in e) tacca(g, p, e.mark, eventi, true);
      else if ("state" in e) tempo += cambiaStato(g, p, e.state, e.value, eventi);
      else if ("find" in e) {
        if (!p.trovate[`${p.scena}:${e.find}`]) eventi.push({ tipo: "cosa", testo: `Trovi: ${nomeInFrase2(g, p, e.find)}.` });
        p.trovate[`${p.scena}:${e.find}`] = true;
      } else if ("recognize" in e) {
        if (!riconosciuta(g, p, e.recognize)) {
          p.riconosciute[e.recognize] = true;
          eventi.push({ tipo: "cosa", testo: `Adesso sai che cos'\xE8: ${nomeInFrase2(g, p, e.recognize)}.` });
        }
        p.riconosciute[e.recognize] = true;
      } else if ("lie" in e) {
        const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
        if (b && !p.bugie[b.id]) {
          p.bugie[b.id] = "creduta";
          eventi.push({ tipo: "persona", testo: `${maiuscola(nomePersonaInFrase(g, b.person))} crede ${b.text}.` });
        }
      }
    }
    return tempo;
  }
  function rompi(g, p, id, eventi) {
    if (!haCosa(p, id)) return;
    const s = Math.min(2, (p.statoCose[id] ?? 0) + 1);
    p.statoCose[id] = s;
    eventi.push({ tipo: "cosa", testo: `${nomeCosa(g, id)}: ${STATI_COSA[s]}.` });
  }
  function aggiungiStatoAnimo(g, p, id, eventi) {
    const def = g.amb.moods.find((x) => x.id === id);
    if (!def) return;
    p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
    p.statiAnimo.push({ id, ore: 0 });
    if (p.statiAnimo.length > 2) p.statiAnimo.shift();
    eventi.push({ tipo: "statoAnimo", testo: `Adesso sei ${def.name.toLowerCase()}.` });
  }
  function passaStatoAnimo(g, p, id, eventi) {
    if (!p.statiAnimo.some((s) => s.id === id)) return;
    p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
    const def = g.amb.moods.find((x) => x.id === id);
    eventi.push({ tipo: "statoAnimo", testo: `Non sei pi\xF9 ${def?.name.toLowerCase() ?? id}.` });
  }
  function aggiungiTraccia(g, p, zona, piu, eventi) {
    const prima = p.traccia[zona] ?? 0;
    p.traccia[zona] = Math.max(0, Math.min(3, prima + piu));
    if (piu > 0) p.quiete[zona] = 0;
    if (p.traccia[zona] !== prima) {
      const nome = g.amb.places.find((l) => l.zone === zona)?.name ?? zona;
      eventi.push({ tipo: "traccia", testo: `Traccia (${nome}): ${p.traccia[zona]}` });
    }
  }
  function sposta(g, p, id, piu, eventi) {
    const l = g.amb.strains.find((x) => x.id === id);
    if (!l) return;
    const s = p.logorio[id];
    const nuovo = Math.max(1, Math.min(3, s.stadio + piu));
    if (nuovo !== s.stadio) {
      s.stadio = nuovo;
      eventi.push({ tipo: "logorio", testo: `${l.name}: ${l.stages[nuovo - 1]}` });
    }
  }
  function ferisci(g, p, nome, gravita, ambito, tipo, eventi, segno) {
    let gr = gravita;
    if (tipo) {
      for (const [id, stato] of Object.entries(p.protezioni)) {
        const prot = g.amb.protections.find((x) => x.id === id);
        if (prot && stato < 2 && prot.against.includes(tipo) && gr) {
          p.protezioni[id] = stato + 1;
          gr = DECLASSA[gr];
          eventi.push({ tipo: "protezione", testo: `${prot.name} attutisce il colpo (ora ${STATI_COSA[p.protezioni[id]]}).` });
          break;
        }
      }
    }
    if (!gr) {
      eventi.push({ tipo: "ferita", testo: "Il colpo non lascia ferite." });
      return;
    }
    if (gr === "death") {
      muori(g, p, eventi, `${nome}: un colpo mortale.`);
      return;
    }
    p.ferite.push({ nome, gravita: gr, ambito, ore: 0, segno });
    eventi.push({ tipo: "ferita", testo: `Ferita ${NOMI_GRAVITA[gr]}: ${nome} (${ambito}).` });
    for (const l of g.amb.strains) if (l.risesWith.includes("wound")) sposta(g, p, l.id, 1, eventi);
  }
  function cura(g, p, eventi) {
    const elenchi = [p.ferite, ...Object.values(p.compagni).map((c) => c.ferite)];
    const ferite = elenchi.find((x) => x.length) ?? p.ferite;
    const ordine = ["mortal", "serious", "light"];
    for (const gr of ordine) {
      const f = ferite.find((x) => x.gravita === gr);
      if (!f) continue;
      if (gr === "light") ferite.splice(ferite.indexOf(f), 1);
      else {
        f.gravita = gr === "mortal" ? "serious" : "light";
        f.ore = 0;
      }
      eventi.push({ tipo: "ferita", testo: `Curata: ${f.nome}, ora ${gr === "light" ? "guarita" : NOMI_GRAVITA[f.gravita]}.` });
      if (gr === "serious" && f.segno && ferite === p.ferite) applica(g, p, [{ trait: f.segno, origin: `da ${f.nome}` }], eventi);
      return;
    }
  }
  function muori(g, p, eventi, testo) {
    eventi.push({ tipo: "morte", testo });
    p.deviazione = g.storia.death;
  }
  function tacca(g, p, capacita, eventi, forzata = false) {
    if (g.amb.growth.kind === "fixed") return;
    if (!forzata && p.taccheScena[capacita]) return;
    p.taccheScena[capacita] = true;
    const livello = p.livelli[capacita] ?? 0;
    if (livello >= 3) return;
    p.tacche[capacita] = (p.tacche[capacita] ?? 0) + 1;
    const servono = g.amb.growth.marks[livello];
    const c = g.amb.skills.find((x) => x.id === capacita);
    if (p.tacche[capacita] >= servono) {
      if (livello === 2 && !p.fatti[`maestro:${capacita}`]) return;
      p.livelli[capacita] = livello + 1;
      p.tacche[capacita] = 0;
      eventi.push({ tipo: "crescita", testo: `${c?.name ?? capacita}: ora sei ${NOMI_LIVELLO[livello + 1]}.` });
    }
  }
  var NOMI_LIVELLO = ["Inesperto", "Pratico", "Esperto", "Maestro"];
  function reagisci(g, p, eventi) {
    for (const b of g.storia.lies ?? []) {
      if (p.bugie[b.id] !== "creduta" || !vale(g, p, b.discovery)) continue;
      p.bugie[b.id] = "scoperta";
      const femminile2 = g.storia.people.find((x) => x.id === b.person)?.feminine;
      eventi.push({ tipo: "persona", testo: `${maiuscola(nomePersonaInFrase(g, b.person))} ha scoperto che ${femminile2 ? "le" : "gli"} hai mentito.` });
      applica(g, p, b.effects ?? [{ person: b.person, change: { trust: -1, grudge: 1 } }], eventi);
    }
    for (const pers of g.storia.people) {
      for (const r of pers.reactions ?? []) {
        const chiave = `${pers.id}:${r.id}`;
        if (p.reazioniFatte[chiave] || !vale(g, p, r.if)) continue;
        p.reazioniFatte[chiave] = true;
        cambiaPersona(g, p, pers.id, r.change, eventi, r.text);
      }
    }
    for (const id of Object.keys(p.compagni)) {
      if (dim(p, id, "grudge") >= 3) {
        lasciaCoseDi(g, p, id, eventi);
        delete p.compagni[id];
        eventi.push({ tipo: "persona", testo: `${nomePersona(g, id)} ne ha abbastanza di te, e se ne va.` });
      }
    }
  }
  function ferisciCompagno(g, p, id, nome, gravita, ambito, eventi) {
    const c = p.compagni[id];
    if (!c) return;
    const chi = nomePersona(g, id);
    if (gravita === "death") {
      lasciaCoseDi(g, p, id, eventi);
      delete p.compagni[id];
      eventi.push({ tipo: "morte", testo: `${chi} muore: ${nome}.` });
      return;
    }
    c.ferite.push({ nome, gravita, ambito, ore: 0 });
    eventi.push({ tipo: "ferita", testo: `${chi} \xE8 ferit${g.storia.people.find((x) => x.id === id)?.feminine ? "a" : "o"}, ${NOMI_GRAVITA[gravita]}: ${nome} (${ambito}).` });
  }
  function nomeOre(g, n) {
    return inOre(g.amb, n);
  }
  function aggiornaScadenze(g, p, eventi) {
    for (const s of g.storia.deadlines) {
      const prima = p.scadenze[s.id];
      p.scadenze[s.id] = Math.min(s.boxes, Math.floor(p.ora / s.everyHours) + (p.spinte?.[s.id] ?? 0));
      if (p.scadenze[s.id] !== prima) eventi.push({ tipo: "scadenza", testo: `${s.name}: ${p.scadenze[s.id]} su ${s.boxes}` });
      if (p.scadenze[s.id] >= s.boxes && prima < s.boxes && !(s.unless && vale(g, p, s.unless))) {
        applica(g, p, s.effects, eventi);
        if (s.onExpiry && !p.deviazione) p.deviazione = s.onExpiry;
      }
    }
  }
  function avanza(g, p, ore, eventi) {
    let resto = ore;
    let guardia = 0;
    let passate = 0;
    while (resto > 0 && !p.deviazione && guardia++ < 200) {
      resto--;
      passate++;
      p.ora++;
      for (const [id, st] of Object.entries(p.mondo)) {
        if (st.ore === void 0) continue;
        st.ore--;
        if (st.ore > 0) continue;
        const def = statoMondo(g, id);
        cambiaStato(g, p, id, def.values.find((v) => v.id === st.valore)?.then ?? def.initial, eventi);
      }
      aggiornaScadenze(g, p, eventi);
      for (const l of g.amb.strains) {
        const s = p.logorio[l.id];
        s.ore++;
        if (l.everyHours > 0 && s.ore % l.everyHours === 0) sposta(g, p, l.id, 1, eventi);
      }
      const logorano = proprietaAttive(g, p).filter((x) => x.def.drains && !x.annullata);
      for (const k of Object.keys(p.logoraOre)) if (!logorano.some((x) => x.def.id === k)) delete p.logoraOre[k];
      for (const { def } of logorano) {
        const lg = def.drains;
        p.logoraOre[def.id] = (p.logoraOre[def.id] ?? 0) + 1;
        if (p.logoraOre[def.id] < lg.everyHours) continue;
        p.logoraOre[def.id] = 0;
        eventi.push({ tipo: "logorio", testo: lg.text });
        sposta(g, p, lg.strain, 1, eventi);
      }
      for (const s of [...p.statiAnimo]) {
        s.ore++;
        const def = g.amb.moods.find((x) => x.id === s.id);
        if (def?.fades.hours && s.ore >= def.fades.hours) passaStatoAnimo(g, p, s.id, eventi);
      }
      for (const f of [...p.ferite]) {
        f.ore++;
        if (f.gravita === "light" && f.ore >= g.amb.wounds.lightHealsIn) {
          p.ferite.splice(p.ferite.indexOf(f), 1);
          eventi.push({ tipo: "ferita", testo: `${f.nome}: guarita.` });
        } else if (f.gravita === "serious" && f.ore >= g.amb.wounds.seriousTurnsMortalIn) {
          f.gravita = "mortal";
          f.ore = 0;
          eventi.push({ tipo: "ferita", testo: `${f.nome}: senza cure, \xE8 diventata mortale.` });
        } else if (f.gravita === "mortal" && f.ore >= g.amb.wounds.mortalKillsIn) {
          muori(g, p, eventi, `${f.nome}: nessuno ti ha curato in tempo.`);
        }
      }
      for (const [id, c] of Object.entries(p.compagni)) {
        for (const f of [...c.ferite]) {
          f.ore++;
          if (f.gravita === "light" && f.ore >= g.amb.wounds.lightHealsIn) c.ferite.splice(c.ferite.indexOf(f), 1);
          else if (f.gravita === "serious" && f.ore >= g.amb.wounds.seriousTurnsMortalIn) {
            f.gravita = "mortal";
            f.ore = 0;
            eventi.push({ tipo: "ferita", testo: `${nomePersona(g, id)}: ${f.nome}, senza cure, \xE8 diventata mortale.` });
          } else if (f.gravita === "mortal" && f.ore >= g.amb.wounds.mortalKillsIn) {
            lasciaCoseDi(g, p, id, eventi);
            delete p.compagni[id];
            eventi.push({ tipo: "morte", testo: `${nomePersona(g, id)} muore: nessuno l'ha curato in tempo.` });
            break;
          }
        }
      }
      for (const zona of Object.keys(p.traccia)) {
        if (p.traccia[zona] <= 0) continue;
        p.quiete[zona] = (p.quiete[zona] ?? 0) + 1;
        if (p.quiete[zona] >= g.amb.trace.fadesEveryHours) {
          p.quiete[zona] = 0;
          aggiungiTraccia(g, p, zona, -1, eventi);
        }
      }
      if (resto === 0 && !p.deviazione) {
        eventi.push({ tipo: "tempo", testo: `Passa${passate === 1 ? "" : "no"} ${nomeOre(g, passate)} (${momentoDi(g, p).name}).` });
        resto += resistenza(g, p, eventi);
        if (resto === 0) imprevisto(g, p, eventi, (x) => resto += x);
        if (resto > 0) passate = 0;
      }
    }
  }
  function resistenza(g, p, eventi) {
    let ore = 0;
    for (const l of g.amb.strains) {
      if (p.logorio[l.id].stadio !== 3) continue;
      const livello = p.livelli[g.amb.endurance] ?? 0;
      const t = tiraDueDadi(p.rng);
      p.rng = t.stato;
      const totale = t.totale + livello - 1;
      const f = fasciaDi(totale - 8);
      eventi.push({ tipo: "tiro", testo: `${l.name} allo stremo: prova di resistenza, ${t.dadi[0]} + ${t.dadi[1]} + ${livello} \u2212 1 = ${totale} contro 8: ${NOMI_FASCIA[f]}.` });
      if (f === "quasi") {
        eventi.push({ tipo: "logorio", testo: "Tieni duro, ma devi fermarti un'ora." });
        ore += 1;
      } else if (f === "non") {
        eventi.push({ tipo: "logorio", testo: l.collapse.text });
        ore += applica(g, p, l.collapse.effects, eventi);
      }
    }
    return ore;
  }
  function imprevisto(g, p, eventi, piuTempo) {
    const zona = luogoDi(g, p).zone;
    const t = tiraDueDadi(p.rng);
    p.rng = t.stato;
    const limite = g.amb.trace.mishapUpTo[p.traccia[zona] ?? 0];
    if (t.totale > limite) return;
    const voci = g.amb.repertoire.filter((v2) => v2.zone === zona && v2.kind !== "price" && (!v2.when || vale(g, p, v2.when)));
    if (voci.length === 0) return;
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    const v = voci[i.valore];
    eventi.push({ tipo: "imprevisto", testo: v.text });
    piuTempo(applica(g, p, v.effects, eventi));
    if (v.goTo && !p.deviazione && !p.confronto) p.deviazione = v.goTo;
  }
  function complicazione(g, p, eventi) {
    const zona = luogoDi(g, p).zone;
    const voci = g.amb.repertoire.filter((v) => v.zone === zona && !v.goTo && v.kind !== "price" && (!v.when || vale(g, p, v.when)));
    if (voci.length === 0) return 0;
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    eventi.push({ tipo: "imprevisto", testo: voci[i.valore].text });
    return applica(g, p, voci[i.valore].effects, eventi);
  }
  function prezzoPredefinito(g, p, eventi) {
    const zona = luogoDi(g, p).zone;
    const voci = g.amb.repertoire.filter((v) => v.zone === zona && v.kind === "price" && (!v.when || vale(g, p, v.when)));
    if (voci.length === 0) {
      eventi.push({ tipo: "esito", testo: "Il prezzo: ci perdi un'ora." });
      return 1;
    }
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    eventi.push({ tipo: "esito", testo: `Il prezzo: ${voci[i.valore].text}` });
    return applica(g, p, voci[i.valore].effects, eventi);
  }
  function nomeGrado(g) {
    return ["al coperto", "in vista", "allo scoperto"][g];
  }

  // strumento/motore/src/quadro.ts
  var NOMI_GRADO = ["AL COPERTO", "IN VISTA", "ALLO SCOPERTO"];
  var NOMI_GRADO_MINUSCOLI = ["al coperto", "in vista", "allo scoperto"];
  function tieni(somma, fondo) {
    if (somma < fondo) return fondo;
    if (somma > 2) return 2;
    return somma;
  }
  function altreDue(n) {
    return n === 1 ? "ne servirebbe un'altra" : `ne servirebbero altre ${n}`;
  }
  function piuInBasso(fondo) {
    return fondo === 0 ? "il grado pi\xF9 basso \xE8 al coperto" : `il grado pi\xF9 basso di questa azione \xE8 ${NOMI_GRADO_MINUSCOLI[fondo]}`;
  }
  function componi(partenza, altre, fondo) {
    const righe = [{ tipo: "partenza", testo: partenza.testo, valore: partenza.valore, conta: true }];
    const fuori = /* @__PURE__ */ new Set();
    let ambiente = 0;
    for (const r of altre) {
      if (r.valore === 0) continue;
      const riga = { ...r, conta: true };
      if (r.tipo === "ambiente") {
        if (Math.abs(ambiente + r.valore) > 2) {
          riga.conta = false;
          riga.nota = "non conta: l'ambiente conta al massimo 2";
          fuori.add(riga);
        } else ambiente += r.valore;
      }
      righe.push(riga);
    }
    const dentro = righe.filter((r) => !fuori.has(r));
    const somma = dentro.reduce((s, r) => s + r.valore, 0);
    const grado = tieni(somma, fondo);
    const preparazioni = dentro.filter((r) => r.tipo === "preparazione");
    const spegni = (r, nota) => {
      r.conta = false;
      r.nota = nota;
    };
    if (fondo === 2) {
      for (const r of preparazioni) spegni(r, "non serve: questa azione costa sempre il massimo");
      return { righe, somma, fondo, grado, nota: "questa azione costa sempre il massimo" };
    }
    if (somma >= 2) {
      const mancano = somma - 1;
      for (const r of preparazioni) spegni(r, `non basta: ${altreDue(mancano)}`);
      return { righe, somma, fondo, grado, nota: somma > 2 ? "pi\xF9 su di allo scoperto non si va" : void 0 };
    }
    if (somma < fondo) {
      const sotto = fondo - somma;
      for (const r of preparazioni.slice(Math.max(0, preparazioni.length - sotto))) spegni(r, `non serve: ${fondo === 0 ? "sei gi\xE0 al coperto" : piuInBasso(fondo)}`);
      return { righe, somma, fondo, grado, nota: piuInBasso(fondo) };
    }
    return { righe, somma, fondo, grado };
  }
  function riuscita(base, giu, su, livello, spinte, penalita) {
    const segno = (v) => v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : "+0";
    const righe = [{ tipo: "soglia", testo: base.testo, valore: base.soglia, mostra: String(base.soglia), parte: "catalogo", conta: true }];
    let corrente = base.soglia;
    const scatto = (r, i, verso) => {
      if (i === 0) corrente += 2 * verso;
      righe.push({ tipo: "scatto", testo: r.testo, valore: 2 * verso, mostra: i === 0 ? `\u2192 ${corrente}` : "", parte: r.parte, conta: i === 0, nota: i === 0 ? verso > 0 ? "uno scatto pi\xF9 difficile" : "uno scatto pi\xF9 facile" : "non conta: basta uno scatto" });
    };
    giu.forEach((r, i) => scatto(r, i, -1));
    su.forEach((r, i) => scatto(r, i, 1));
    righe.push({ tipo: "livello", testo: livello.testo, valore: livello.valore, mostra: segno(livello.valore), parte: "capacit\xE0", conta: true });
    spinte.forEach((r, i) => righe.push({ tipo: "spinta", testo: r.testo, valore: 1, mostra: "+1", parte: r.parte, conta: i < 2, nota: i < 2 ? void 0 : "non conta: attrezzi e aiuti valgono al massimo +2" }));
    penalita.forEach((r, i) => righe.push({ tipo: "penalita", testo: r.testo, valore: -1, mostra: "\u22121", parte: r.parte, conta: i < 3, nota: i < 3 ? void 0 : "non conta: le penalit\xE0 arrivano al massimo a \u22123" }));
    const scatti = (giu.length ? -1 : 0) + (su.length ? 1 : 0);
    const soglia = base.soglia + 2 * scatti;
    const bonus = livello.valore + Math.min(2, spinte.length) - Math.min(3, penalita.length);
    const dadi = soglia - bonus;
    const nonSiTira = soglia < 6;
    const troppoDifficile = soglia > 12;
    const esatte = fasce(dadi);
    const f = fascePercento(dadi);
    return {
      righe,
      sogliaBase: base.soglia,
      soglia,
      bonus,
      dadi,
      esatte,
      fasce: f,
      probabilita: Math.round((esatte.pieno + esatte.riesci) / 36 * 100),
      nonSiTira,
      troppoDifficile
    };
  }

  // strumento/motore/src/condizioni.ts
  function* condizioni(c) {
    if (!c) return;
    yield c;
    if ("all" in c) for (const x of c.all) yield* condizioni(x);
    if ("any" in c) for (const x of c.any) yield* condizioni(x);
    if ("not" in c) yield* condizioni(c.not);
  }

  // strumento/motore/src/motore.ts
  var TIPO_SOGLIA = { 4: "Sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "Oltre Estrema" };
  function voceDi(g, id) {
    const s = g.amb.catalog.find((x) => x.id === id);
    if (!s) throw new Error(`Voce non in catalogo: ${id}`);
    return s;
  }
  function capDi(g, id) {
    const c = g.amb.skills.find((x) => x.id === id);
    if (!c) throw new Error(`Capacit\xE0 inesistente: ${id}`);
    return c;
  }
  function parteDi(c) {
    if ("clue" in c) return "notizia";
    if ("trait" in c) return "tratto";
    if ("item" in c || "itemProperty" in c) return "cosa";
    if ("person" in c || "know" in c) return "legame";
    if ("mood" in c) return "stato d'animo";
    if ("all" in c && c.all.length) return parteDi(c.all[0]);
    return "scena";
  }
  function applicabile(g, p, s, capacita, generi) {
    const perGenere = s.kinds?.some((x) => generi.includes(x)) ?? false;
    const perCapacita = s.skills?.includes(capacita) ?? false;
    if (!perGenere && !perCapacita) return false;
    return !s.if || vale(g, p, s.if);
  }
  function preparazioniAttive(g, p) {
    const luogo = luogoDi(g, p).id;
    const attive = /* @__PURE__ */ new Set();
    for (const x of p.preparazioni) if (!x.luogo || x.luogo === luogo) attive.add(x.id);
    for (const def of g.amb.preparations) if (def.duration === "item" && def.item && usa(g, p, def.item)) attive.add(def.id);
    return [...attive];
  }
  function attrezzi(g, p, capacita, generi) {
    return g.storia.items.filter((o) => o.tool && usa(g, p, o.id)).filter((o) => o.tool.skills?.includes(capacita) || o.tool.kinds?.some((x) => generi.includes(x))).map((o) => o.id);
  }
  function puoAiutare(p, persona) {
    return dim(p, persona, "trust") >= 2 || dim(p, persona, "debt") > 0;
  }
  function impedimento(g, p, capacitaId, attore) {
    const cap = capDi(g, capacitaId);
    const ferite = attore ? p.compagni[attore]?.ferite ?? [] : p.ferite;
    const grave = ferite.find((f) => f.gravita === "serious" && f.ambito === cap.domain);
    if (grave) return `${grave.nome} ${attore ? "glielo" : "te lo"} impedisce`;
    if (ferite.some((f) => f.gravita === "mortal") && !g.amb.wounds.mortalOnlyDomains.includes(cap.domain)) return `una ferita mortale ${attore ? "glielo" : "te lo"} impedisce`;
    return void 0;
  }
  function femminile(g, id) {
    return !!g.storia.people.find((x) => x.id === id)?.feminine;
  }
  function nomeLivello(g, livello, attore) {
    const n = NOMI_LIVELLO[livello];
    return attore && femminile(g, attore) ? n.replace(/o$/, "a") : n;
  }
  function vistaDi(g, p, attore) {
    if (!attore) return p;
    const def = g.storia.people.find((x) => x.id === attore)?.companion;
    return { ...p, tratti: Object.fromEntries((def?.traits ?? []).map((t) => [t, ""])), ferite: p.compagni[attore]?.ferite ?? [], statiAnimo: [] };
  }
  function livelloCompagno(g, id, capacita) {
    return g.storia.people.find((x) => x.id === id)?.companion?.skills[capacita] ?? 0;
  }
  function quadroProva(g, p0, spec) {
    const p = vistaDi(g, p0, spec.attore);
    const cap = capDi(g, spec.capacita);
    const voce = voceDi(g, spec.soglia);
    const generi = voce.kinds ?? [];
    const scena = scenaDi(g, p.scena);
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const props = proprietaAttive(g, p);
    const puoiRighe = [];
    let richiede;
    if (voce.needs) {
      const ok = voce.needs.any.find((c) => vale(g, p, c));
      if (ok) puoiRighe.push(`${voce.needs.text.split(":")[0]}: ce l'hai`);
      else richiede = voce.needs.text;
    }
    for (const pa of props) {
      for (const sv of pa.def.needs ?? []) {
        if (!sv.kinds.some((x) => generi.includes(x))) continue;
        if (vale(g, p, sv.if)) puoiRighe.push(`${pa.def.name}: ${sv.text.replace(/^serve /, "hai ")}`);
        else richiede ?? (richiede = sv.text);
      }
    }
    if (spec.aiuto && !puoAiutare(p, spec.aiuto)) richiede ?? (richiede = `che ${nomePersona(g, spec.aiuto)} si fidi di te, o ti debba un favore`);
    const giu = [];
    const su = [];
    const note = [];
    const metti = (scatti, r) => (scatti < 0 ? giu : su).push(r);
    for (const s of voce.shifts ?? []) if (vale(g, p, s.if)) metti(s.steps, { testo: s.text, parte: parteDi(s.if) });
    for (const id of Object.keys(p.tratti)) {
      const t = g.amb.traits.find((x) => x.id === id);
      for (const s of t?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "tratto" });
    }
    for (const pa of props) {
      for (const s of pa.def.shifts ?? []) {
        if (!applicabile(g, p, s, cap.id, generi)) continue;
        if (pa.annullata) note.push(pa.annullata);
        else metti(s.steps, { testo: s.text, parte: "proprieta" });
      }
    }
    if (spec.persona) {
      const nome = nomePersona(g, spec.persona);
      if (g.amb.socialSkills.trust.includes(cap.id)) {
        if (dim(p, spec.persona, "trust") >= 2) giu.push({ testo: `${nome} si fida di te`, parte: "legame" });
        if (dim(p, spec.persona, "grudge") >= 2) su.push({ testo: `${nome} ce l'ha con te`, parte: "legame" });
      }
      if (g.amb.socialSkills.fear.includes(cap.id) && dim(p, spec.persona, "fear") >= 2) giu.push({ testo: `${nome} ha paura di te`, parte: "legame" });
    }
    for (const st of p.statiAnimo) {
      const def = g.amb.moods.find((x) => x.id === st.id);
      for (const s of def?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "stato d'animo" });
    }
    for (const s of spec.sposta ?? []) metti(s.steps, { testo: s.text, parte: "scena" });
    const spinte = attrezzi(g, p, cap.id, generi).map((id) => ({ testo: `${nomeCosa(g, id).toLowerCase()}: ${g.storia.items.find((o) => o.id === id).tool.text}`, parte: "cosa" }));
    if (spec.aiuto && puoAiutare(p, spec.aiuto)) spinte.push({ testo: `${nomePersona(g, spec.aiuto)} ti aiuta`, parte: "aiuto" });
    if (spec.aiutoCompagno) {
      if (puoAiutare(p, spec.aiutoCompagno)) spinte.push({ testo: `${nomePersona(g, spec.aiutoCompagno)} ti aiuta`, parte: "aiuto" });
      else richiede ?? (richiede = `che ${nomePersona(g, spec.aiutoCompagno)} si fidi di te, o ti debba un favore`);
    }
    const penalita = [];
    for (const f of p.ferite) if (f.gravita === "light" && f.ambito === cap.domain) penalita.push({ testo: `${f.nome}`, parte: "ferita" });
    for (const l of g.amb.strains) if (p.logorio[l.id]?.stadio === 3) penalita.push({ testo: `${l.name.toLowerCase()}: ${l.stages[2]}`, parte: "logorio" });
    for (const st of p.statiAnimo) {
      const def = g.amb.moods.find((x) => x.id === st.id);
      const pen = def?.penalty;
      if (pen && (pen.skills?.includes(cap.id) || pen.domains?.includes(cap.domain))) penalita.push({ testo: pen.text, parte: "stato d'animo" });
    }
    const livello = spec.attore ? livelloCompagno(g, spec.attore, cap.id) : p.livelli[cap.id] ?? 0;
    const chi = spec.attore ? `${nomePersona(g, spec.attore)} \xE8` : "sei";
    const ris = riuscita({ testo: `${TIPO_SOGLIA[voce.threshold]}: ${voce.item}`, soglia: voce.threshold }, giu, su, { testo: `${chi} ${nomeLivello(g, livello, spec.attore)} in ${cap.name}`, valore: livello }, spinte, penalita);
    for (const n of note) ris.righe.push({ tipo: "nota", testo: n, valore: 0, mostra: "", conta: false });
    if (ris.troppoDifficile) richiede ?? (richiede = "troppo difficile per te adesso");
    let costo;
    if (spec.gradoFisso) costo = componi({ testo: spec.gradoFisso.testo, valore: spec.gradoFisso.grado }, [], 0);
    else {
      const ctx = { ambito: cap.domain, tag: scena.tags ?? [] };
      const ambiente = [];
      const causa = (pa) => {
        const c = pa.def.reasons[cap.domain] ?? pa.def.name;
        return pa.frase ? `${pa.frase}: ${c}` : c;
      };
      for (const pa of props.filter((x) => x.da !== "momento")) if (!pa.annullata) ambiente.push({ tipo: "ambiente", testo: causa(pa), valore: pa.def.values[cap.domain] ?? 0 });
      for (const r of luogo.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "ambiente", testo: r.text, valore: r.value });
      for (const r of righeStati(g, p)) if (r.domain === cap.domain) ambiente.push({ tipo: "ambiente", testo: r.text, valore: r.value });
      for (const pa of props.filter((x) => x.da === "momento")) if (!pa.annullata) ambiente.push({ tipo: "ambiente", testo: pa.def.reasons[cap.domain] ?? pa.def.name, valore: pa.def.values[cap.domain] ?? 0 });
      for (const r of mom.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "ambiente", testo: r.text, valore: r.value });
      costo = componi({ testo: cap.reason, valore: cap.base }, [
        ...ambiente,
        ...(spec.righe ?? []).map((r) => ({ tipo: "scena", testo: r.text, valore: r.value })),
        ...g.amb.aggravators.filter((a) => vale(g, p, a.when, ctx)).map((a) => ({ tipo: "aggravante", testo: a.text, valore: 1 })),
        ...preparazioniAttive(g, p).map((id) => ({ tipo: "preparazione", testo: g.amb.preparations.find((x) => x.id === id).text, valore: -1 }))
      ], cap.floor);
    }
    const grado = costo.grado;
    const pr = spec.prova;
    const ottieni = pr ? pr.gain ?? scenaDi(g, pr.success.goTo).title.toLowerCase() : "ci\xF2 che volevi";
    const quasi = [];
    if (grado < 2) quasi.push("tutto, e paghi il prezzo");
    else quasi.push("tutto, e il rovescio lo stesso");
    const meta = pr ? testoMeta(g, scena, pr) : void 0;
    if (meta) quasi.push(`la met\xE0: ${meta}`);
    quasi.push("lasci perdere, e scopri qualcosa sull'ostacolo");
    const persone = [];
    for (const x of [spec.aiuto, spec.aiutoCompagno]) if (x && puoAiutare(p, x)) persone.push(dim(p, x, "debt") > 0 ? `${nomePersona(g, x)} non ti dovr\xE0 pi\xF9 un favore` : `dovrai un favore a ${nomePersona(g, x)}`);
    if (spec.attore) persone.push(`se va male, ci va di mezzo ${nomePersona(g, spec.attore)}`);
    persone.push(...ricordi(g, p0, spec, grado));
    const nonRiesci = ["scopri qualcosa sull'ostacolo", grado === 1 ? "e la scena si complica" : grado === 2 ? "e arriva il rovescio" : ""].filter(Boolean).join(", ");
    return {
      azione: spec.azione,
      chi: spec.attore,
      capacita: cap.name,
      ambito: cap.domain,
      livello: nomeLivello(g, livello, spec.attore),
      puoi: { aperta: !richiede, righe: puoiRighe, richiede },
      riesci: { ...ris, sogliaNome: TIPO_SOGLIA[ris.soglia] ?? String(ris.soglia) },
      costo,
      grado,
      dopo: {
        pieno: pr?.bonus?.text ?? "qualcosa in pi\xF9",
        riesci: ottieni,
        quasi,
        nonRiesci,
        posta: spec.posta || (grado === 0 ? "Se va male: niente di peggio che non riuscire." : ""),
        mortale: spec.mortale ?? (pr ? provaUccide(pr, (id) => g.scene.get(id)) : false),
        persone
      },
      ritento: (p.tentativi[spec.chiave] ?? 0) > 0,
      unColpoSolo: !!spec.unColpoSolo
    };
  }
  function ricordi(g, p, spec, grado) {
    const zona = luogoDi(g, p).zone;
    const attese = g.storia.people.flatMap((x) => (x.reactions ?? []).filter((r) => !p.reazioniFatte[`${x.id}:${r.id}`] && !vale(g, p, r.if)).map((r) => ({ id: x.id, se: r.if, legge: lette(r.if, zona) })));
    if (!attese.length) return bugieDette(g, p, spec);
    const chi = (esito2, altri) => {
      if (!esito2) return /* @__PURE__ */ new Set();
      const effetti = [...esito2.effects ?? [], ...altri, ...scenaDi(g, esito2.goTo).onEnter ?? []];
      const tocca = toccate(effetti, zona, grado >= 1);
      const forse = attese.filter((a) => tocca.has("*") || [...a.legge].some((k) => tocca.has(k)));
      if (!forse.length) return /* @__PURE__ */ new Set();
      const q = clona(p);
      applica(g, q, effetti, []);
      if (grado >= 1) aggiungiTraccia(g, q, zona, 1, []);
      return new Set(forse.filter((a) => vale(g, q, a.se)).map((a) => a.id));
    };
    const pr = spec.prova;
    const riesci = chi(pr?.success ?? spec.esitoRiesci, grado === 2 ? pr?.price?.effects ?? [] : []);
    const non = pr ? grado === 2 ? chi(pr.reversal, []) : chi(pr.failure, []) : /* @__PURE__ */ new Set();
    const righe = [.../* @__PURE__ */ new Set([...riesci, ...non])].map((id) => {
      const quando = riesci.has(id) && non.has(id) ? "comunque vada" : riesci.has(id) ? "se riesci" : "se non riesci";
      const qui = spec.persona === id || doveSta(g, p, id) === p.scena;
      return `${quando}, ${nomePersonaInFrase(g, id)} ${qui ? "se lo ricorder\xE0" : "lo sapr\xE0"}`;
    });
    return [...righe, ...bugieDette(g, p, spec)];
  }
  function bugieDette(g, p, spec) {
    const out = [];
    for (const e of (spec.prova?.success ?? spec.esitoRiesci)?.effects ?? []) {
      if (!("lie" in e) || p.bugie[e.lie]) continue;
      const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
      if (b) out.push(`se riesci, ${nomePersonaInFrase(g, b.person)} creder\xE0 ${b.text}`);
    }
    return out;
  }
  function lette(c, zona) {
    const out = /* @__PURE__ */ new Set();
    for (const x of condizioni(c)) {
      if ("all" in x || "any" in x || "not" in x) continue;
      if ("fact" in x) out.add(`fatto:${x.fact}`);
      else if ("notFact" in x) out.add(`fatto:${x.notFact}`);
      else if ("trace" in x) out.add(`traccia:${x.trace}`);
      else if ("traceHere" in x) out.add(`traccia:${zona}`);
      else out.add(Object.keys(x)[0]);
    }
    return out;
  }
  var TOCCA = {
    misura: ["misura"],
    cosa: ["cosa", "cosaProprieta"],
    rompi: ["cosa", "cosaProprieta"],
    trova: ["cosa"],
    riconosci: ["cosa"],
    notizia: ["notizia", "nonNotizia"],
    verifica: ["notizia", "nonNotizia"],
    convinzione: ["convinzione"],
    togliConvinzione: ["convinzione"],
    tratto: ["tratto", "trattoCompagno"],
    togliTratto: ["tratto", "trattoCompagno"],
    persona: ["persona", "tradisce"],
    conosci: ["conosci"],
    compagno: ["compagno", "qui", "trattoCompagno"],
    congeda: ["compagno", "qui", "trattoCompagno"],
    statoAnimo: ["statoAnimo"],
    passaStatoAnimo: ["statoAnimo"],
    logorio: ["logorio", "logorioSuAmbito"],
    rimedio: ["logorio", "logorioSuAmbito"],
    ferita: ["ferita"],
    cura: ["ferita"],
    filo: ["filo"],
    scadenza: ["scadenza"],
    stato: ["stato", "proprieta"],
    bugia: ["bugia", "bugiaScoperta"],
    preparazione: [],
    tacca: [],
    tempo: []
  };
  function toccate(effetti, zona, traccia) {
    const out = new Set(traccia ? [`traccia:${zona}`] : []);
    for (const e of effetti) {
      if ("fact" in e) out.add(`fatto:${e.fact}`);
      else if ("removeFact" in e) out.add(`fatto:${e.removeFact}`);
      else if ("trace" in e) out.add(`traccia:${e.trace === "qui" ? zona : e.trace}`);
      else {
        const generi = TOCCA[Object.keys(e)[0]];
        if (generi) for (const k of generi) out.add(k);
        else out.add("*");
      }
    }
    return out;
  }
  function testoMeta(g, scena, pr) {
    if (!pr.half) return void 0;
    if ("fallback" in pr.half) {
      const r = (scena.choices ?? []).find((s) => s.id === pr.half.fallback);
      return r ? scenaDi(g, r.goTo ?? scena.id).title.toLowerCase() : void 0;
    }
    return pr.half.text;
  }
  function resoconto(sc) {
    const scritte = (sc.choices ?? []).filter((x) => !x.route);
    return !sc.ending && !sc.confrontation && !sc.items?.length && scritte.length <= 1 && !scritte.some((x) => x.check);
  }
  function guadagni(g, scena, s) {
    const e = [...s.effects ?? []];
    const dest = s.check ? s.check.success.goTo : s.goTo;
    if (dest && dest !== scena.id && resoconto(scenaDi(g, dest))) e.push(...scenaDi(g, dest).onEnter ?? []);
    if (s.check) e.push(...s.check.success.effects ?? []);
    return e.filter((x) => "clue" in x || "verify" in x || "fact" in x || "preparation" in x || "belief" in x || "trait" in x || "item" in x && x.amount > 0 && !g.storia.items.find((o) => o.id === x.item)?.supply);
  }
  function giaTuo(g, p, e) {
    if ("clue" in e) return !!p.notizie[e.clue];
    if ("verify" in e) return p.notizie[e.verify] === "verificata" || p.notizie[e.verify] === "smentita";
    if ("fact" in e) return !!p.fatti[e.fact];
    if ("preparation" in e) return preparazioniAttive(g, p).includes(e.preparation);
    if ("belief" in e) return !!p.convinzioni[e.belief];
    if ("trait" in e) return e.trait in p.tratti;
    if ("item" in e) return quante(p, e.item) > 0;
    return false;
  }
  function esaurita(g, p, scena, s) {
    if (s.always) return false;
    const gg = guadagni(g, scena, s);
    return gg.length > 0 && gg.every((e) => giaTuo(g, p, e));
  }
  function specDi(scena, s, modo) {
    const pr = s.check;
    const [tipo, chi] = (modo ?? "").split(":");
    return {
      azione: s.text,
      capacita: pr.skill,
      soglia: pr.threshold,
      righe: pr.lines,
      sposta: pr.shifts,
      persona: pr.person,
      aiuto: pr.helper,
      posta: pr.stake,
      unColpoSolo: pr.oneShot,
      chiave: `${scena.id}:${s.id}`,
      prova: pr,
      attore: tipo === "fa" ? chi : void 0,
      aiutoCompagno: tipo === "aiuto" ? chi : void 0
    };
  }
  function varianti(g, p, scena, s) {
    const out = [];
    const pr = s.check;
    for (const id of Object.keys(p.compagni ?? {})) {
      const liv = livelloCompagno(g, id, pr.skill);
      if (liv < 1) continue;
      const nome = nomePersona(g, id);
      for (const modo of [`aiuto:${id}`, `fa:${id}`]) {
        const spec = specDi(scena, s, modo);
        const attore = spec.attore;
        const pa = vistaDi(g, p, attore);
        const aperta = !s.requires || vale(g, pa, s.requires);
        const quadro = quadroProva(g, p, spec);
        const imp = impedimento(g, p, pr.skill, attore);
        const richiede = !aperta ? s.requiresText : imp ?? (!quadro.puoi.aperta ? quadro.puoi.richiede : void 0);
        const testo = attore ? `Lascio fare a ${nome}: \xAB${s.text}\xBB` : `${s.text}, con l'aiuto di ${nome}`;
        out.push({ id: `${s.id}@${modo}`, testo, tipo: "prova", disponibile: !richiede && !p.usate[`${scena.id}:${s.id}`], richiede, quadro, ...s.noReturn ? { snodo: true } : {} });
      }
    }
    return out;
  }
  function sceltaNormale(g, p, scena, s) {
    const chiave = `${scena.id}:${s.id}`;
    if (p.usate[chiave] && s.onceOnly) return null;
    if (esaurita(g, p, scena, s)) return null;
    const aperta = !s.requires || vale(g, p, s.requires);
    const conv = aperta ? void 0 : convinzioneCheChiude(g, p, s.requires);
    if (!aperta && s.hideIfClosed && !conv) return null;
    const chiusa = (richiede, chiusaDa) => ({ richiede, chiusaDa });
    const perRequisito = !aperta ? conv ? chiusa(`\xE8 contro ci\xF2 che credi: \xAB${conv}\xBB`, "convinzione") : chiusa(s.requiresText, "requisito") : void 0;
    if (s.check) {
      if (p.usate[chiave]) return { id: s.id, testo: s.text, tipo: "prova", disponibile: false, richiede: "l'hai gi\xE0 tentata: si poteva fare una volta sola", chiusaDa: "usata" };
      const imp = impedimento(g, p, s.check.skill);
      const quadro = quadroProva(g, p, specDi(scena, s));
      const altro = perRequisito ?? (imp ? chiusa(imp, "ferita") : !quadro.puoi.aperta ? chiusa(quadro.puoi.richiede, quadro.riesci.troppoDifficile ? "difficile" : "forza") : void 0);
      const v = varianti(g, p, scena, s);
      return { id: s.id, testo: s.text, tipo: "prova", disponibile: !altro, ...altro ?? {}, quadro, ...v.length ? { varianti: v } : {}, ...s.noReturn ? { snodo: true } : {} };
    }
    if (s.route) {
      const testo = p.visitati?.[s.route.place] ? s.route.backText : s.route.goText;
      return { id: s.id, testo, tipo: "vai", disponibile: aperta, ...perRequisito ?? {}, luogo: s.route.place };
    }
    return { id: s.id, testo: s.text, tipo: "vai", disponibile: aperta, ...perRequisito ?? {}, ripiego: s.fallback, ...s.noReturn ? { snodo: true } : {} };
  }
  function provaUccide(pr, scena) {
    return [pr.success, pr.failure, ...pr.reversal ? [pr.reversal] : []].some(
      (e) => scena(e.goTo)?.ending?.kind === "death" || (e.effects ?? []).some((x) => "wound" in x && (x.wound.severity === "mortal" || x.wound.severity === "death"))
    );
  }
  function armaUccide(g, avvId, grado) {
    const avv = g.amb.opponents.find((a) => a.id === avvId);
    const arma = avv.danger.weapon ? g.amb.weapons.find((a) => a.id === avv.danger.weapon) : void 0;
    if (!arma || grado === 0) return false;
    return (grado === 1 ? arma.inSight : arma.inTheOpen) === "death";
  }
  function postaAvversario(g, avvId, grado) {
    const avv = g.amb.opponents.find((a) => a.id === avvId);
    if (avv.danger.weapon) {
      const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon);
      if (grado === 0) return `Al coperto: ${arma.name} non ti raggiunge.`;
      const gr = grado === 1 ? arma.inSight : arma.inTheOpen;
      return `Se ti colpisce: ${gr === "death" ? "la vita" : `ferita ${NOMI_GRAVITA[gr]}`} (${arma.name}).`;
    }
    return grado === 2 ? `Se va male: ${avv.danger.social}.` : "Se va male: si chiude di pi\xF9.";
  }
  var PAROLE = {
    trust: ["non si fida di te", "ti ascolta", "si fida di te", "si fiderebbe di te a occhi chiusi"],
    fear: ["", "ha un po' paura di te", "ha paura di te", "\xE8 terrorizzato da te"],
    affection: ["", "ti \xE8 affezionato", "ti vuole bene", "rischierebbe per te"],
    grudge: ["", "ce l'ha un po' con te", "ce l'ha con te", "ti odia"]
  };
  function parolePersona(g, p, id) {
    const st = p.persone[id];
    if (!st) return "";
    const d = (x) => st.dim[x] ?? 0;
    if (st.livello === 0) {
      if (d("grudge") >= 2) return "ti guarda storto";
      if (d("fear") >= 2) return "sembra temerti";
      if (d("trust") >= 2) return "sembra fidarsi di te";
      return "non sai ancora che cosa pensi di te";
    }
    const parti = [];
    for (const k of ["trust", "affection", "fear", "grudge"]) {
      if (!(k in st.dim)) continue;
      const w = PAROLE[k][Math.max(0, Math.min(3, d(k)))];
      if (w) parti.push(w);
    }
    const deb = d("debt");
    if (deb > 0) parti.push(deb === 1 ? "ti deve un favore" : `ti deve ${deb} favori`);
    if (deb < 0) parti.push(deb === -1 ? "gli devi un favore" : `gli devi ${-deb} favori`);
    if (st.livello >= 2 && tradirebbe(g, p, id)) parti.push("ti tradirebbe, se potesse");
    const f = g.storia.people.find((x) => x.id === id)?.feminine;
    return f ? parti.join(", ").replace(/affezionato/g, "affezionata").replace(/terrorizzato/g, "terrorizzata") : parti.join(", ");
  }
  function statoVista(g, p) {
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    return {
      ora: p.ora,
      momento: mom.name,
      scadenze: g.storia.deadlines.map((s) => `${s.name}: ${p.scadenze[s.id]} su ${s.boxes}`),
      logorio: g.amb.strains.map((l) => `${l.name}: ${l.stages[p.logorio[l.id].stadio - 1]}`),
      ferite: p.ferite.map((f) => `${f.nome} (${NOMI_GRAVITA[f.gravita]})`),
      statiAnimo: p.statiAnimo.map((s) => g.amb.moods.find((x) => x.id === s.id)?.name ?? s.id),
      tracciaQui: p.traccia[luogo.zone] ?? 0,
      qui: proprietaAttive(g, p).filter((x) => !x.annullata).map((x) => x.def.name),
      mondo: (g.storia.states ?? []).filter((s) => valoreDi(g, p, s.id).id !== s.initial).map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return `${s.name.charAt(0).toUpperCase()}${s.name.slice(1)}: ${valoreDi(g, p, s.id).name}${ore ? `, ancora ${nomeOre(g, ore)}` : ""}`;
      }),
      cose: Object.entries(p.cose).filter(([, n]) => n > 0).map(([id, n]) => ({ id, nome: nomeVisto(g, p, id), quante: n, posti: postiDi(g, id), stato: p.statoCose[id] ? STATI_COSA[p.statoCose[id]] : void 0 })),
      ...g.amb.slots ? { posti: { occupati: occupati(g, p), capienza: capienza(g, p) } } : {},
      parole: Object.keys(p.fatti).map((f) => nomeFatto(g, f)),
      notizie: Object.entries(p.notizie).map(([id, stato]) => {
        const def = g.storia.clues.find((x) => x.id === id);
        const contrasto = stato === "sentita" ? (def?.conflictsWith ?? []).filter((c) => p.notizie[c] === "sentita").map((c) => testoNotizia(g, c)) : [];
        return { id, testo: testoNotizia(g, id), stato, contrasto };
      }),
      convinzioni: Object.entries(p.convinzioni).map(([id, s]) => ({ id, testo: g.storia.beliefs.find((x) => x.id === id)?.text ?? id, inDubbio: s === "in dubbio" })),
      tratti: Object.entries(p.tratti).map(([id, origine]) => {
        const t = g.amb.traits.find((x) => x.id === id);
        return { id, nome: t?.name ?? id, effetti: t?.effectsText ?? "", origine };
      }),
      persone: g.storia.people.filter((x) => (p.persone[x.id]?.livello ?? 0) >= 1).map((x) => ({ id: x.id, nome: x.name, parole: parolePersona(g, p, x.id) })),
      presenti: g.storia.people.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => ({ id: x.id, nome: x.name, parole: parolePersona(g, p, x.id) })),
      compagni: Object.entries(p.compagni ?? {}).map(([id, c]) => {
        const def = g.storia.people.find((x) => x.id === id).companion;
        return {
          id,
          nome: nomePersona(g, id),
          capacita: Object.entries(def.skills).map(([k, v]) => `${capDi(g, k).name}: ${nomeLivello(g, v, id)}`),
          tratti: def.traits.map((t) => g.amb.traits.find((x) => x.id === t)?.name ?? t),
          ferite: c.ferite.map((f) => `${f.nome} (${NOMI_GRAVITA[f.gravita]})`),
          cose: Object.entries(c.cose ?? {}).filter(([, n]) => n > 0).map(([x]) => nomeVisto(g, p, x))
        };
      }),
      bugie: (g.storia.lies ?? []).filter((b) => p.bugie[b.id]).map((b) => {
        const chi = maiuscola(nomePersonaInFrase(g, b.person));
        const femminile2 = g.storia.people.find((x) => x.id === b.person)?.feminine;
        return p.bugie[b.id] === "creduta" ? `${chi} crede ${b.text}` : `${chi} ha scoperto che ${femminile2 ? "le" : "gli"} hai mentito: non \xE8 vero ${b.text}`;
      }),
      capacita: g.amb.skills.map((c) => `${c.name}: ${NOMI_LIVELLO[p.livelli[c.id] ?? 0]}`),
      protezioni: Object.entries(p.protezioni).map(([id, s]) => `${g.amb.protections.find((x) => x.id === id)?.name ?? id}: ${STATI_COSA[s]}`)
    };
  }
  function oraNelMomento(g, p) {
    const m = g.amb.periods;
    const ciclo = m.reduce((s, x) => s + x.hours, 0);
    let i = m.findIndex((x) => x.id === g.storia.startPeriod);
    let resto = p.ora % ciclo;
    while (resto >= m[i].hours) {
      resto -= m[i].hours;
      i = (i + 1) % m.length;
    }
    return resto;
  }
  function memoriaVista(g, p) {
    const luogo = luogoDi(g, p);
    const zone = [...new Set(g.amb.places.map((l) => l.zone))];
    return {
      scena: p.scena,
      luogo: luogo.id,
      zona: luogo.zone,
      ora: p.ora,
      momento: momentoDi(g, p).id,
      oraNelMomento: oraNelMomento(g, p),
      seme: p.seme,
      fatti: { ...p.fatti },
      cose: Object.fromEntries(Object.entries(p.cose).filter(([, n]) => n > 0)),
      notizie: { ...p.notizie },
      convinzioni: { ...p.convinzioni },
      tratti: Object.keys(p.tratti),
      livelli: { ...p.livelli },
      protezioni: { ...p.protezioni },
      persone: Object.fromEntries(Object.entries(p.persone).map(([id, st]) => [id, { livello: st.livello, legame: { ...st.dim } }])),
      compagni: Object.fromEntries(Object.keys(p.compagni ?? {}).map((id) => [id, true])),
      presenti: g.storia.people.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => x.id),
      mondo: Object.fromEntries((g.storia.states ?? []).map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return [s.id, { valore: valoreDi(g, p, s.id).id, ...ore ? { ore } : {} }];
      })),
      scadenze: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, { fatte: p.scadenze[s.id] ?? 0, su: s.boxes }])),
      traccia: Object.fromEntries(zone.map((z) => [z, p.traccia[z] ?? 0])),
      logorio: Object.fromEntries(g.amb.strains.map((l) => [l.id, p.logorio[l.id]?.stadio ?? 1])),
      statiAnimo: p.statiAnimo.map((s) => s.id),
      ferite: p.ferite.map((f) => ({ nome: f.nome, gravita: f.gravita, ambito: f.ambito })),
      bugie: { ...p.bugie }
    };
  }
  function scelteQuasi(g, p) {
    const q = p.quasi;
    const su = (gr) => gr < 2 ? "+1 Traccia e il prezzo" : "+1 Traccia e il rovescio";
    const segno = (gr) => gr === 0 ? "niente" : "+1 Traccia";
    if (q.tipo === "difesa") {
      const avv = g.amb.opponents.find((a) => a.id === p.confronto?.avversario);
      return [
        { id: "quasi:ferita", testo: "Il colpo mi prende di striscio", tipo: "quasi", disponibile: true, costa: "la ferita dell'arma, un grado pi\xF9 lieve" },
        { id: "quasi:perdi", testo: avv?.loss?.text ?? "Mi scanso, e perdo terreno", tipo: "quasi", disponibile: true, costa: avv?.loss ? "nessuna ferita" : "nessuna ferita, +1 Traccia" }
      ];
    }
    const out = [];
    const tutto = q.tipo === "prova" ? "Prendo tutto, e pago quello che costa" : q.tipo === "debole" ? "Lo scopro, anche se mi espongo di pi\xF9" : "Insisto, anche se mi espongo di pi\xF9";
    const pr = q.tipo === "prova" ? (scenaDi(g, q.scena).choices ?? []).find((x) => x.id === q.scelta).check : void 0;
    const prezzo = pr?.price ? `+1 Traccia e il prezzo: ${pr.price.text}` : "+1 Traccia e il prezzo";
    out.push({ id: "quasi:tutto", testo: tutto, tipo: "quasi", disponibile: true, costa: pr ? q.grado < 2 ? prezzo : su(q.grado) : `+1 Traccia, e da qui in poi sei ${NOMI_GRADO_MINUSCOLI[Math.min(2, q.grado + 1)]}` });
    if (pr) {
      const meta = testoMeta(g, scenaDi(g, q.scena), pr);
      if (meta) out.push({ id: "quasi:meta", testo: `Mi accontento della met\xE0: ${meta}`, tipo: "quasi", disponibile: true, costa: q.grado === 2 ? prezzo : segno(q.grado) });
    }
    const impari = q.tipo === "prova" ? "scopri qualcosa sull'ostacolo \xB7 " : "";
    out.push({ id: "quasi:lascia", testo: "Lascio perdere, prima che qualcuno se ne accorga", tipo: "quasi", disponibile: true, costa: `${impari}${segno(q.grado)}` });
    return out;
  }
  function tranquillo(g, p) {
    return !!luogoDi(g, p).quiet && !p.confronto;
  }
  var POSTI = ["nessun posto", "un posto", "due posti", "tre posti", "quattro posti", "cinque posti", "sei posti"];
  function sovraccarico(g, p) {
    return occupati(g, p) > capienza(g, p) && !(scenaDi(g, p.scena).confrontation && p.confronto);
  }
  function sceltePosto(g, p) {
    const out = [];
    const nuova = p.prende?.cosa;
    const liberi = capienza(g, p) - occupati(g, p);
    for (const [id, n] of Object.entries(p.cose)) {
      const posti = postiDi(g, id);
      if (n <= 0 || posti === 0) continue;
      if (nuova && liberi + posti < postiDi(g, nuova)) continue;
      out.push({ id: `posto:lascia:${id}`, testo: `Lascio qui ${nomeInFrase2(g, p, id)}`, tipo: "posto", disponibile: true, costa: "resta qui: la ritrovi se torni" });
    }
    for (const c of Object.keys(p.compagni)) {
      const nome = nomePersona(g, c);
      if (nuova) {
        if (ciSta(g, p, nuova, c)) out.push({ id: `posto:dai:${c}`, testo: `Do ${nomeInFrase2(g, p, nuova)} a ${nome}`, tipo: "posto", disponibile: true });
        continue;
      }
      for (const [id, n] of Object.entries(p.cose)) {
        if (n > 0 && postiDi(g, id) > 0 && ciSta(g, p, id, c)) out.push({ id: `posto:dai:${c}:${id}`, testo: `Do ${nomeInFrase2(g, p, id)} a ${nome}`, tipo: "posto", disponibile: true });
      }
    }
    if (nuova) out.push({ id: "posto:no", testo: `Non prendo ${nomeInFrase2(g, p, nuova)}`, tipo: "posto", disponibile: true });
    return out;
  }
  function scelteAutomatiche(g, p, scena) {
    const out = [];
    if (p.ritento && p.ritento.verso === scena.id && p.ritento.scena !== scena.id) {
      out.push({ id: "riprova", testo: `Ci riprovo (mi costa ${nomeOre(g, 1)})`, tipo: "riprova", disponibile: true, ripete: p.ritento.scelta });
    }
    if (tranquillo(g, p)) {
      for (const d of g.storia.deductions) {
        if (p.notizie[d.clue]) continue;
        if (d.from.every((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `deduci:${d.id}`, testo: `Metto insieme quello che so (${nomeOre(g, 1)})`, tipo: "deduci", disponibile: true });
      }
      for (const c of g.storia.beliefs) {
        if (p.convinzioni[c.id] !== "salda") continue;
        if (c.doubtedBy.some((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `ripensa:${c.id}`, testo: `Ci ripenso: \xAB${c.text}\xBB (${nomeOre(g, 1)})`, tipo: "ripensa", disponibile: true });
      }
    }
    const buio = proprietaAttive(g, p).some((x) => x.def.cancelledBy && !x.annullata);
    for (const c of g.storia.combinations) {
      if (haCosa(p, c.item)) continue;
      if (g.storia.items.find((o) => o.id === c.item)?.properties?.includes("luce") && !buio) continue;
      if (c.from.every((x) => usa(g, p, x))) out.push({ id: `combina:${c.id}`, testo: c.hours > 0 ? `${c.text} (${nomeOre(g, c.hours)})` : c.text, tipo: "combina", disponibile: true });
    }
    for (const { cosa } of coseQui(g, p)) {
      const forza = forzaPer(g, p, cosa);
      const posti = postiDi(g, cosa);
      const costa = !ciSta(g, p, cosa) ? "non hai posto: dovrai lasciare qualcosa qui" : posti > 0 ? `occupa ${POSTI[posti] ?? `${posti} posti`}` : void 0;
      out.push({
        id: `prendi:${cosa}`,
        testo: `Prendo ${nomeInFrase2(g, p, cosa)}`,
        tipo: "prendi",
        disponibile: forza.ok,
        ...forza.ok ? {} : { richiede: forza.manca, chiusaDa: "forza" },
        ...costa ? { costa } : {}
      });
    }
    out.push(...domande(g, p));
    return out;
  }
  var NON_SA = "\xABNon ne so niente.\xBB";
  function aChi(g, id) {
    const n = nomePersonaInFrase(g, id);
    const art = [[/^il /, "al "], [/^lo /, "allo "], [/^la /, "alla "], [/^l'/, "all'"], [/^i /, "ai "], [/^gli /, "agli "], [/^le /, "alle "]];
    for (const [re, a] of art) if (re.test(n)) return n.replace(re, a);
    return `a ${n}`;
  }
  function argomentiTuoi(g, p) {
    return (g.storia.topics ?? []).filter((a) => g.storia.clues.some((n) => n.topic === a.id && p.notizie[n.id])).map((a) => a.id);
  }
  function rispostaDi(g, p, persona, argomento) {
    const def = g.storia.people.find((x) => x.id === persona);
    const nonSa = { chiave: "non sa", testo: def.dontKnow ?? NON_SA, effetti: [] };
    const i = (def.answers ?? []).findIndex((r2) => r2.topic === argomento && (!r2.if || vale(g, p, r2.if)));
    if (i < 0) return nonSa;
    const r = def.answers[i];
    if (dim(p, persona, "trust") >= (r.trust ?? 2)) return { chiave: String(i), testo: r.text, effetti: r.effects ?? [] };
    if (r.guarded) return { chiave: `${i}:meno`, testo: r.guarded.text, effetti: r.guarded.effects ?? [] };
    return nonSa;
  }
  function domande(g, p) {
    const argomenti = argomentiTuoi(g, p);
    if (!argomenti.length) return [];
    const out = [];
    for (const x of g.storia.people) {
      if (!x.answers?.length || doveSta(g, p, x.id) !== p.scena) continue;
      for (const a of argomenti) {
        const arg = g.storia.topics.find((y) => y.id === a);
        if (arg.person === x.id || p.chiesti[`${x.id}:${a}`] === rispostaDi(g, p, x.id, a).chiave) continue;
        out.push({ id: `chiedi:${x.id}:${a}`, testo: `Chiedo ${aChi(g, x.id)} ${arg.text}`, tipo: "chiedi", disponibile: true, persona: x.id, argomento: a });
      }
    }
    return out;
  }
  function prendiDaTerra(g, p, id, eventi) {
    const n = p.posate[p.scena]?.[id] ?? 0;
    if (n <= 0) throw new Error(`Qui non c'\xE8: ${id}`);
    delete p.posate[p.scena][id];
    p.cose[id] = (p.cose[id] ?? 0) + n;
    delete p.prende;
    eventi.push({ tipo: "cosa", testo: `Prendi: ${nomeInFrase2(g, p, id)}.` });
  }
  function risolviPosto(g, p, id, eventi) {
    const resta = { verso: p.scena, tempo: 0 };
    const v = sceltePosto(g, p).find((x) => x.id === id);
    if (!v) throw new Error(`Scelta inesistente: ${id}`);
    const nuova = p.prende?.cosa;
    const [, azione, a, b] = id.split(":");
    if (azione === "no") {
      delete p.prende;
      return resta;
    }
    if (azione === "lascia") {
      const n2 = p.cose[a];
      delete p.cose[a];
      posa(g, p, a, n2, eventi);
      if (nuova && ciSta(g, p, nuova)) prendiDaTerra(g, p, nuova, eventi);
      return resta;
    }
    const cosa = b ?? nuova;
    const c = p.compagni[a];
    c.cose ?? (c.cose = {});
    let n;
    if (b) {
      n = p.cose[b];
      delete p.cose[b];
    } else {
      n = p.posate[p.scena][cosa];
      delete p.posate[p.scena][cosa];
      delete p.prende;
    }
    c.cose[cosa] = (c.cose[cosa] ?? 0) + n;
    eventi.push({ tipo: "cosa", testo: `${nomePersona(g, a)} porta per te: ${nomeInFrase2(g, p, cosa)}.` });
    return resta;
  }
  function vista(g, p) {
    normalizza(p);
    const scena = scenaDi(g, p.scena);
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const scelte = [];
    let confronto;
    let sospeso;
    if (!p.finita && scena.confrontation && p.confronto) {
      const c = p.confronto;
      const avv = g.amb.opponents.find((a) => a.id === c.avversario);
      confronto = { avversario: avv.name, avversarioId: avv.id, natura: avv.nature === "advances" ? "chi avanza" : "chi si chiude", copertura: nomeGrado(c.esposizione), grado: c.esposizione, finestra: c.esposizione === 2 && !c.inDifesa, inDifesa: c.inDifesa };
    }
    if (p.finita) {
    } else if (p.quasi) {
      const q = p.quasi;
      const azione = g.scene.get(q.scena)?.choices?.find((x) => x.id === q.scelta)?.text ?? q.scelta;
      sospeso = { tipo: "quasi", testo: "Ti \xE8 mancato poco. Scegli tu come va a finire.", prova: { scena: q.scena, scelta: q.scelta, azione, grado: q.grado } };
      scelte.push(...scelteQuasi(g, p));
    } else if (p.ripensa) {
      const c = g.storia.beliefs.find((x) => x.id === p.ripensa);
      sospeso = { tipo: "ripensa", testo: `Ci ripensi: \xAB${c.text}\xBB` };
      scelte.push({ id: "ripensa:lascia", testo: c.letGo.text, tipo: "ripensa", disponibile: true });
      scelte.push({ id: "ripensa:tieni", testo: c.keep.text, tipo: "ripensa", disponibile: true });
    } else if (p.prende || sovraccarico(g, p)) {
      sospeso = p.prende ? { tipo: "posto", testo: `Non hai pi\xF9 posto per ${nomeInFrase2(g, p, p.prende.cosa)}. Che cosa fai?` } : { tipo: "posto", testo: `Non riesci a portare tutto: occupi ${occupati(g, p)} posti, e adesso ne hai ${capienza(g, p)}. Che cosa lasci qui?` };
      scelte.push(...sceltePosto(g, p));
    } else if (scena.confrontation && p.confronto) {
      const c = p.confronto;
      const avv = g.amb.opponents.find((a) => a.id === c.avversario);
      if (c.inDifesa) {
        for (const capId of g.amb.defense) {
          const cap = capDi(g, capId);
          const imp = impedimento(g, p, capId);
          const quadro = quadroProva(g, p, { azione: `Mi difendo (${cap.name})`, capacita: capId, soglia: avv.defenseThreshold, posta: postaAvversario(g, avv.id, c.ultimoGrado), mortale: armaUccide(g, avv.id, c.ultimoGrado), chiave: `${scena.id}:difesa`, gradoFisso: { testo: "il grado della tua ultima azione", grado: c.ultimoGrado } });
          scelte.push({ id: `difesa:${capId}`, testo: `Mi difendo: ${cap.name}`, tipo: "difesa", disponibile: !imp, richiede: imp, chiusaDa: imp ? "ferita" : void 0, quadro });
        }
        if (!scelte.some((s) => s.disponibile)) {
          scelte.push({ id: "subisci", testo: `Non posso difendermi: subisco il colpo. ${postaAvversario(g, avv.id, c.ultimoGrado)}`, tipo: "difesa", disponibile: true });
        }
      } else if (c.esposizione === 2) {
        for (const f of scena.confrontation.endings) scelte.push({ id: `fine:${f.id}`, testo: f.text, tipo: "finestra", disponibile: true, ...f.noReturn ? { snodo: true } : {} });
      } else {
        for (const pd of avv.weakPoints) {
          const aperta = !pd.requires || vale(g, p, pd.requires);
          if (!aperta && !pd.requiresText) continue;
          const imp = impedimento(g, p, pd.skill);
          const posta = `${postaAvversario(g, avv.id, 2)} Se riesci, lo scopri di ${pd.grades === 1 ? "un grado" : "due gradi"}.`;
          const quadro = quadroProva(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta, mortale: armaUccide(g, avv.id, 2), chiave: `${scena.id}:debole:${pd.id}` });
          scelte.push({ id: `debole:${pd.id}`, testo: pd.text, tipo: "prova", disponibile: aperta && !imp, richiede: aperta ? imp : pd.requiresText, chiusaDa: !aperta ? "requisito" : imp ? "ferita" : void 0, quadro });
        }
        const parl = scena.confrontation.talk;
        if (parl && !c.parlato) {
          const aperta = !parl.requires || vale(g, p, parl.requires);
          const quadro = quadroProva(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "Se non riesci, questa porta si chiude per tutto il confronto.", chiave: `${scena.id}:parlare`, unColpoSolo: true, esitoRiesci: parl.success });
          scelte.push({ id: "parlare", testo: parl.text, tipo: "parlare", disponibile: aperta, richiede: aperta ? void 0 : parl.requiresText, chiusaDa: aperta ? void 0 : "requisito", quadro });
        }
        scelte.push({ id: "andarsene", testo: scena.confrontation.leave.text, tipo: "andarsene", disponibile: true, ripiego: true });
      }
    } else {
      scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id === "riprova"));
      for (const s of scena.choices ?? []) {
        const v = sceltaNormale(g, p, scena, s);
        if (v) scelte.push(v);
      }
      scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id !== "riprova"));
    }
    return {
      scena: { id: scena.id, titolo: scena.title, testo: testoDi(g, p, scena.text), luogo: luogo.name, momento: mom.name, presentazione: scena.presentation },
      stato: statoVista(g, p),
      memoria: memoriaVista(g, p),
      confronto,
      sospeso,
      scelte,
      finale: p.finita?.tipo
    };
  }
  function tira(p, q, eventi) {
    const r = q.riesci;
    const t = tiraDueDadi(p.rng);
    p.rng = t.stato;
    const totale = t.totale + r.bonus;
    const margine = totale - r.soglia;
    const f = fasciaDi(margine);
    const b = r.bonus >= 0 ? `+ ${r.bonus}` : `\u2212 ${-r.bonus}`;
    eventi.push({
      tipo: "tiro",
      testo: `${q.azione}: ${t.dadi[0]} + ${t.dadi[1]} ${b} = ${totale} contro ${r.soglia}. ${NOMI_FASCIA[f]}, ${NOMI_GRADO[q.grado].toLowerCase()}.`,
      dati: { dadi: t.dadi, bonus: r.bonus, totale, soglia: r.soglia, margine, fascia: f, grado: q.grado }
    });
    return f;
  }
  function esito(eventi, fascia, grado, come) {
    eventi.push({ tipo: "esito", testo: `${NOMI_FASCIA[fascia]}, ${NOMI_GRADO_MINUSCOLI[grado]}: ${come}.`, dati: { fascia, grado, come } });
  }
  function consumaPreparazioni(g, p) {
    p.preparazioni = p.preparazioni.filter((x) => g.amb.preparations.find((d) => d.id === x.id)?.duration !== "check");
  }
  function mostraCrescita(g, p, capacita, tentativi, fascia, eventi) {
    const prima = p.primaVolta[capacita];
    if (prima === void 0) p.primaVolta[capacita] = { tentativi, fascia };
    else {
      const nome = capDi(g, capacita).name;
      const t = (n) => n === 1 ? "al primo tentativo" : `al tentativo numero ${n}`;
      eventi.push({ tipo: "crescita", testo: `${nome}: ${NOMI_FASCIA[fascia].toLowerCase()}, ${t(tentativi)}. La prima volta: ${NOMI_FASCIA[prima.fascia].toLowerCase()}, ${t(prima.tentativi)}.` });
    }
  }
  function costoOttenuto(g, p, grado, pr, eventi) {
    let tempo = 0;
    if (grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (grado === 2) {
      if (pr?.price) {
        eventi.push({ tipo: "esito", testo: `Il prezzo: ${pr.price.text}` });
        tempo += applica(g, p, pr.price.effects, eventi);
      } else tempo += prezzoPredefinito(g, p, eventi);
    }
    return tempo;
  }
  function rovescio(g, p, capacita, pr, usati, eventi, attore) {
    const cap = capDi(g, capacita);
    let tempo = 0;
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (!attore) {
      for (const l of g.amb.strains) if (l.risesWith.includes("reversal") && l.domains.includes(cap.domain)) tempo += applica(g, p, [{ strain: l.id, amount: 1 }], eventi);
    }
    for (const def of g.amb.preparations) if (def.duration === "item" && def.item && haCosa(p, def.item)) tempo += applica(g, p, [{ item: def.item, amount: -1 }], eventi);
    for (const id of usati) rompi(g, p, id, eventi);
    const effetti = pr.reversal?.effects ?? [];
    if (attore) {
      for (const e of effetti) if ("wound" in e) ferisciCompagno(g, p, attore, e.wound.name, e.wound.severity, e.wound.domain, eventi);
      tempo += applica(g, p, effetti.filter((e) => !("wound" in e)), eventi);
    } else tempo += applica(g, p, effetti, eventi);
    return tempo;
  }
  function dopoAiuto(g, p, pr, rovesciata, eventi, modo) {
    const [tipo, chi] = (modo ?? "").split(":");
    const aiutante = tipo === "aiuto" ? chi : pr.helper;
    if (aiutante && puoAiutare(p, aiutante)) {
      cambiaPersona(g, p, aiutante, { debt: -1 }, eventi, "ti ha aiutato");
      if (rovesciata) cambiaPersona(g, p, aiutante, { grudge: 1 }, eventi, "ci \xE8 finito dentro con te");
    }
    if (tipo === "fa" && rovesciata) cambiaPersona(g, p, chi, { grudge: 1 }, eventi, "ha pagato al posto tuo");
  }
  function risolviProva(g, p, scena, s, eventi, modo) {
    const pr = s.check;
    const chiave = `${scena.id}:${s.id}`;
    const spec = specDi(scena, s, modo);
    const attore = spec.attore;
    const q = quadroProva(g, p, spec);
    const cap = capDi(g, pr.skill);
    const usati = attrezzi(g, p, cap.id, voceDi(g, pr.threshold).kinds ?? []);
    p.tentativi[chiave] = (p.tentativi[chiave] ?? 0) + 1;
    const fascia = q.riesci.nonSiTira ? "riesci" : tira(p, q, eventi);
    if (q.riesci.nonSiTira) eventi.push({ tipo: "tiro", testo: `${s.text}: \xE8 sotto Facile, non si tira.` });
    consumaPreparazioni(g, p);
    if (pr.oneShot) p.usate[chiave] = true;
    if (g.amb.socialSkills.fear.includes(cap.id) && pr.person && (fascia === "pieno" || fascia === "riesci")) cambiaPersona(g, p, pr.person, { fear: 1, grudge: 1 }, eventi, "l'hai minacciato");
    if (fascia === "quasi") {
      p.quasi = { tipo: "prova", modo, scena: scena.id, scelta: s.id, grado: q.grado, capacita: cap.id, chiave };
      esito(eventi, fascia, q.grado, "scegli tu");
      return { verso: scena.id, tempo: 0 };
    }
    if (fascia === "pieno" || fascia === "riesci") {
      let tempo2 = 0;
      if (!attore) {
        tacca(g, p, cap.id, eventi);
        mostraCrescita(g, p, cap.id, p.tentativi[chiave], fascia, eventi);
      }
      delete p.tentativi[chiave];
      esito(eventi, fascia, q.grado, attore ? `${nomePersona(g, attore)} ci riesce` : "ottieni ci\xF2 che volevi");
      tempo2 += costoOttenuto(g, p, q.grado, pr, eventi);
      if (fascia === "pieno") tempo2 -= dono(g, p, pr, s, eventi);
      dopoAiuto(g, p, pr, false, eventi, modo);
      tempo2 += applica(g, p, pr.success.effects, eventi);
      return { verso: pr.success.goTo, tempo: tempo2 };
    }
    let tempo = 0;
    esito(eventi, fascia, q.grado, q.grado === 2 ? "il rovescio" : q.grado === 1 ? "non ottieni, e la scena si complica" : "non ottieni, ma impari qualcosa");
    tempo += applica(g, p, [{ clue: pr.failure.clue }], eventi);
    for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.onFirstFailure) passaStatoAnimo(g, p, st.id, eventi);
    for (const id of usati) if (g.storia.items.find((o) => o.id === id)?.fragile) rompi(g, p, id, eventi);
    if (q.grado === 2) {
      if (!pr.reversal) throw new Error(`La prova ${chiave} \xE8 allo scoperto e non ha un rovescio.`);
      tempo += rovescio(g, p, cap.id, pr, usati, eventi, attore);
      dopoAiuto(g, p, pr, true, eventi, modo);
      return { verso: pr.reversal.goTo, tempo };
    }
    if (q.grado === 1) {
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      tempo += complicazione(g, p, eventi);
    }
    tempo += applica(g, p, pr.failure.effects, eventi);
    dopoAiuto(g, p, pr, false, eventi, modo);
    if (!pr.oneShot) p.ritento = { scena: scena.id, scelta: s.id, verso: pr.failure.goTo };
    return { verso: pr.failure.goTo, tempo };
  }
  function dono(g, p, pr, s, eventi) {
    if (pr.bonus) {
      eventi.push({ tipo: "esito", testo: `In pi\xF9: ${pr.bonus.text}` });
      applica(g, p, pr.bonus.effects, eventi);
      return 0;
    }
    if (!p.notizie[pr.failure.clue]) {
      eventi.push({ tipo: "esito", testo: "In pi\xF9: vedi anche ci\xF2 che avresti scoperto non riuscendo." });
      applica(g, p, [{ clue: pr.failure.clue }], eventi);
      return 0;
    }
    const ore = (s.effects ?? []).reduce((n, e) => n + ("time" in e ? e.time : 0), 0);
    if (ore > 0) {
      eventi.push({ tipo: "esito", testo: "In pi\xF9: fai presto, e risparmi un'ora." });
      return 1;
    }
    return 0;
  }
  function risolviQuasi(g, p, id, eventi) {
    const q = p.quasi;
    delete p.quasi;
    const scena = scenaDi(g, q.scena);
    const resta = { verso: scena.id, tempo: 0 };
    if (q.tipo === "difesa") return risolviQuasiDifesa(g, p, id, eventi);
    if (q.tipo === "debole" || q.tipo === "parlare") {
      const c = p.confronto;
      const avv = g.amb.opponents.find((a) => a.id === c.avversario);
      if (id === "quasi:lascia") {
        esito(eventi, "quasi", q.grado, "lasci perdere");
        if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
        if (avv.nature === "advances") reazione(g, p, scena, false, eventi);
        return resta;
      }
      const su = Math.min(2, q.grado + 1);
      esito(eventi, "quasi", q.grado, `ci riesci, ma adesso sei ${NOMI_GRADO_MINUSCOLI[su]}`);
      c.ultimoGrado = su;
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      tacca(g, p, q.capacita, eventi);
      if (q.tipo === "parlare") {
        const parl = scena.confrontation.talk;
        return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
      }
      const pd = avv.weakPoints.find((x) => `${scena.id}:debole:${x.id}` === q.chiave);
      return scopri(g, p, scena, pd.grades, eventi);
    }
    const s = (scena.choices ?? []).find((x) => x.id === q.scelta);
    const pr = s.check;
    const usati = [];
    const attore = q.modo?.startsWith("fa:") ? q.modo.slice(3) : void 0;
    if (id === "quasi:tutto") {
      if (!attore) tacca(g, p, q.capacita, eventi);
      delete p.tentativi[q.chiave];
      dopoAiuto(g, p, pr, q.grado === 2, eventi, q.modo);
      if (q.grado < 2) {
        esito(eventi, "quasi", q.grado, "prendi tutto, e paghi il prezzo");
        let tempo2 = costoOttenuto(g, p, 2, pr, eventi);
        tempo2 += applica(g, p, pr.success.effects, eventi);
        return { verso: pr.success.goTo, tempo: tempo2 };
      }
      esito(eventi, "quasi", q.grado, "prendi tutto, e arriva il rovescio lo stesso");
      const dentro = (scenaDi(g, pr.success.goTo).onEnter ?? []).filter((e) => !("time" in e));
      let tempo = applica(g, p, [...pr.success.effects ?? [], ...dentro], eventi);
      tempo += rovescio(g, p, q.capacita, pr, usati, eventi, attore);
      return { verso: pr.reversal.goTo, tempo };
    }
    if (id === "quasi:meta") {
      const m = pr.half;
      if (!m) throw new Error("Questa prova non ha una met\xE0.");
      esito(eventi, "quasi", q.grado, "ti accontenti della met\xE0");
      delete p.tentativi[q.chiave];
      let tempo = costoOttenuto(g, p, q.grado, pr, eventi);
      if ("fallback" in m) {
        const r = (scena.choices ?? []).find((x) => x.id === m.fallback);
        return { verso: r.goTo ?? scena.id, tempo };
      }
      tempo += applica(g, p, m.effects, eventi);
      return { verso: m.goTo, tempo };
    }
    if (id === "quasi:lascia") {
      esito(eventi, "quasi", q.grado, "lasci perdere, e scopri qualcosa sull'ostacolo");
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      return { verso: scena.id, tempo: applica(g, p, [{ clue: pr.failure.clue }], eventi) };
    }
    throw new Error(`Scelta del Quasi inesistente: ${id}`);
  }
  function risolviQuasiDifesa(g, p, id, eventi) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario);
    const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon);
    const resta = { verso: c.scena, tempo: 0 };
    if (id === "quasi:ferita") {
      const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
      const lieve = { death: "mortal", mortal: "serious", serious: "light", light: null }[gr];
      esito(eventi, "quasi", c.ultimoGrado, "il colpo ti prende di striscio");
      if (lieve) ferisci(g, p, `un colpo di striscio (${arma.name})`, lieve, arma.hits, arma.kind, eventi, arma.scar);
      else eventi.push({ tipo: "ferita", testo: "Il colpo ti sfiora appena." });
      return resta;
    }
    if (id === "quasi:perdi") {
      esito(eventi, "quasi", c.ultimoGrado, "eviti la ferita, e perdi qualcosa");
      if (avv.loss) {
        eventi.push({ tipo: "esito", testo: avv.loss.text });
        return { verso: c.scena, tempo: applica(g, p, avv.loss.effects, eventi) };
      }
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      return resta;
    }
    throw new Error(`Scelta del Quasi inesistente: ${id}`);
  }
  function scopri(g, p, scena, gradi, eventi) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario);
    c.esposizione = Math.min(2, c.esposizione + gradi);
    eventi.push({ tipo: "confronto", testo: `${avv.name} \xE8 ${nomeGrado(c.esposizione)}.` });
    if (c.esposizione === 2) eventi.push({ tipo: "confronto", testo: "Si apre la finestra: decidi tu come finisce." });
    else reazione(g, p, scena, false, eventi);
    return { verso: scena.id, tempo: 0 };
  }
  function reazione(g, p, scena, fallita, eventi) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario);
    if (avv.nature === "withdraws") {
      if (fallita && c.esposizione > c.partenza) {
        c.esposizione = c.esposizione - 1;
        eventi.push({ tipo: "confronto", testo: `${avv.name} si ricopre: ora \xE8 ${nomeGrado(c.esposizione)}.` });
      }
      if (fallita && c.ultimoGrado === 2) {
        if (avv.danger.weapon) {
          c.inDifesa = true;
          eventi.push({ tipo: "confronto", testo: `${avv.name} ti attacca.` });
        } else if (avv.danger.social && scena.confrontation?.ifCaught) {
          eventi.push({ tipo: "confronto", testo: `${avv.name}: ${avv.danger.social}.` });
          p.deviazione = scena.confrontation.ifCaught;
        }
      }
    } else {
      if (c.esposizione < 2) c.esposizione = c.esposizione + 1;
      eventi.push({ tipo: "confronto", testo: `${avv.name} si avvicina: ora \xE8 ${nomeGrado(c.esposizione)}.` });
      if (c.esposizione >= 1 && avv.danger.weapon) {
        c.inDifesa = true;
        eventi.push({ tipo: "confronto", testo: `${avv.name} ti \xE8 addosso e colpisce.` });
      }
    }
  }
  function agisciConfronto(g, p, scena, id, eventi) {
    const c = p.confronto;
    const conf = scena.confrontation;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario);
    const resta = { verso: scena.id, tempo: 0 };
    if (id.startsWith("difesa:") || id === "subisci") {
      if (!c.inDifesa) throw new Error("Non c'\xE8 niente da cui difendersi.");
      const capId = id.slice(7);
      const v = vista(g, p).scelte.find((x) => x.id === id);
      if (!v || !v.disponibile || id !== "subisci" && !v.quadro) throw new Error(`Difesa non disponibile: ${capId}`);
      const f = id === "subisci" ? "non" : tira(p, v.quadro, eventi);
      c.inDifesa = false;
      const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon);
      if (c.ultimoGrado === 0) {
        esito(eventi, f, 0, "al coperto il colpo non ti raggiunge");
        return resta;
      }
      if (f === "pieno" || f === "riesci") {
        tacca(g, p, capId, eventi);
        esito(eventi, f, c.ultimoGrado, f === "pieno" ? "eviti il colpo, e lui resta sbilanciato" : "eviti il colpo");
        aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
        if (f === "pieno") return scopri(g, p, scena, 1, eventi);
        return resta;
      }
      if (f === "quasi") {
        p.quasi = { tipo: "difesa", scena: scena.id, scelta: id, grado: c.ultimoGrado, capacita: capId, chiave: `${scena.id}:difesa` };
        esito(eventi, f, c.ultimoGrado, "scegli tu");
        return resta;
      }
      const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
      esito(eventi, f, c.ultimoGrado, "il colpo ti prende");
      ferisci(g, p, `un colpo (${arma.name})`, gr, arma.hits, arma.kind, eventi, arma.scar);
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      return resta;
    }
    if (id.startsWith("fine:")) {
      if (c.esposizione !== 2 || c.inDifesa) throw new Error("La finestra non \xE8 aperta.");
      const f = conf.endings.find((x) => `fine:${x.id}` === id);
      if (!f) throw new Error(`Fine inesistente: ${id}`);
      return { verso: f.goTo, tempo: applica(g, p, f.effects, eventi) };
    }
    if (c.inDifesa) throw new Error("Prima devi difenderti.");
    if (c.esposizione === 2) throw new Error("La finestra \xE8 aperta: scegli come finisce.");
    if (id === "andarsene") return { verso: conf.leave.goTo, tempo: applica(g, p, conf.leave.effects, eventi) };
    if (id === "parlare") {
      const parl = conf.talk;
      if (!parl || c.parlato) throw new Error("Non puoi pi\xF9 parlare.");
      if (parl.requires && !vale(g, p, parl.requires)) throw new Error("Scelta chiusa.");
      const q = quadroProva(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "", chiave: `${scena.id}:parlare`, unColpoSolo: true });
      c.parlato = true;
      c.ultimoGrado = q.grado;
      const f = tira(p, q, eventi);
      consumaPreparazioni(g, p);
      if (f === "quasi") {
        p.quasi = { tipo: "parlare", scena: scena.id, scelta: "parlare", grado: q.grado, capacita: parl.skill, chiave: `${scena.id}:parlare` };
        esito(eventi, f, q.grado, "scegli tu");
        return resta;
      }
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (f === "pieno" || f === "riesci") {
        esito(eventi, f, q.grado, "ti ascolta");
        tacca(g, p, parl.skill, eventi);
        return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
      }
      esito(eventi, f, q.grado, "non ti ascolta, e non ti ascolter\xE0 pi\xF9");
      reazione(g, p, scena, true, eventi);
      return resta;
    }
    if (id.startsWith("debole:")) {
      const pd = avv.weakPoints.find((x) => `debole:${x.id}` === id);
      if (!pd) throw new Error(`Punto debole inesistente: ${id}`);
      if (pd.requires && !vale(g, p, pd.requires)) throw new Error("Scelta chiusa.");
      if (impedimento(g, p, pd.skill)) throw new Error("Una ferita te lo impedisce.");
      const chiave = `${scena.id}:${id}`;
      const q = quadroProva(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta: "", chiave });
      c.ultimoGrado = q.grado;
      const f = tira(p, q, eventi);
      consumaPreparazioni(g, p);
      if (f === "quasi") {
        p.quasi = { tipo: "debole", scena: scena.id, scelta: id, grado: q.grado, capacita: pd.skill, chiave };
        esito(eventi, f, q.grado, "scegli tu");
        return resta;
      }
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (f === "pieno" || f === "riesci") {
        tacca(g, p, pd.skill, eventi);
        esito(eventi, f, q.grado, f === "pieno" ? "lo scopri pi\xF9 di quanto speravi" : "lo scopri");
        return scopri(g, p, scena, pd.grades + (f === "pieno" ? 1 : 0), eventi);
      }
      esito(eventi, f, q.grado, "non lo scopri");
      reazione(g, p, scena, true, eventi);
      return resta;
    }
    return null;
  }
  function entra(g, p, verso, eventi) {
    const primaLuogo = luogoDi(g, p).id;
    p.scena = verso;
    const scena = scenaDi(g, verso);
    if (scena.place !== primaLuogo) p.preparazioni = p.preparazioni.filter((x) => !x.luogo);
    p.visitati[scena.place] = true;
    p.taccheScena = {};
    if (p.ritento && p.ritento.verso !== verso && p.ritento.scena !== verso) delete p.ritento;
    if (scena.confrontation) {
      const avv = g.amb.opponents.find((a) => a.id === scena.confrontation.opponent);
      if (!p.confronto || p.confronto.scena !== verso) {
        p.confronto = { scena: verso, avversario: avv.id, esposizione: avv.cover, partenza: avv.cover, ultimoGrado: 0, parlato: false, inDifesa: false };
      }
    } else delete p.confronto;
    if (luogoDi(g, p).quiet) {
      for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.inQuietPlace) passaStatoAnimo(g, p, st.id, eventi);
    }
    const tempo = applica(g, p, scena.onEnter, eventi);
    if (tempo) avanza(g, p, tempo, eventi);
    if (scena.ending) p.finita = { tipo: { victory: "vittoria", defeat: "sconfitta", death: "morte" }[scena.ending.kind] };
  }
  function agisciAutomatica(g, p, scena, id, eventi) {
    const v = scelteAutomatiche(g, p, scena).find((x) => x.id === id);
    if (!v) return null;
    if (id === "riprova") return { verso: p.ritento.scena, tempo: 0 };
    if (id.startsWith("deduci:")) {
      const d = g.storia.deductions.find((x) => `deduci:${x.id}` === id);
      eventi.push({ tipo: "notizia", testo: d.text });
      applica(g, p, [{ clue: d.clue }], eventi);
      return { verso: scena.id, tempo: 1 };
    }
    if (id.startsWith("ripensa:")) {
      p.ripensa = id.slice(8);
      return { verso: scena.id, tempo: 1 };
    }
    if (id.startsWith("combina:")) {
      const c = g.storia.combinations.find((x) => `combina:${x.id}` === id);
      for (const x of c.consumes ?? []) applica(g, p, [{ item: x, amount: -1 }], eventi);
      applica(g, p, [{ item: c.item, amount: 1 }], eventi);
      return { verso: scena.id, tempo: c.hours };
    }
    if (id.startsWith("chiedi:")) {
      const persona = v.persona, argomento = v.argomento;
      const r = rispostaDi(g, p, persona, argomento);
      p.chiesti[`${persona}:${argomento}`] = r.chiave;
      eventi.push({ tipo: "risposta", testo: r.testo, dati: { persona, argomento } });
      return { verso: scena.id, tempo: applica(g, p, r.effetti, eventi) };
    }
    if (id.startsWith("prendi:")) {
      if (!v.disponibile) throw new Error(`Non puoi prenderla: ${v.richiede}`);
      const cosa = id.slice(7);
      if (ciSta(g, p, cosa)) prendiDaTerra(g, p, cosa, eventi);
      else p.prende = { cosa, scena: scena.id };
      return { verso: scena.id, tempo: 0 };
    }
    return null;
  }
  function risolviRipensa(g, p, id, eventi) {
    const c = g.storia.beliefs.find((x) => x.id === p.ripensa);
    delete p.ripensa;
    if (id === "ripensa:lascia") {
      delete p.convinzioni[c.id];
      eventi.push({ tipo: "convinzione", testo: `Non ci credi pi\xF9: \xAB${c.text}\xBB` });
      return { verso: p.scena, tempo: applica(g, p, c.letGo.effects, eventi) };
    }
    if (id === "ripensa:tieni") {
      p.convinzioni[c.id] = "in dubbio";
      eventi.push({ tipo: "convinzione", testo: `Ci credi ancora: ${c.text}` });
      return { verso: p.scena, tempo: applica(g, p, c.keep.effects, eventi) };
    }
    throw new Error(`Scelta inesistente: ${id}`);
  }
  function passaOre(g, p0, ore) {
    const p = clona(p0);
    normalizza(p);
    const eventi = [];
    avanza(g, p, ore, eventi);
    return { partita: p, eventi };
  }
  function saltaA(g, p0, scena, fatti = {}) {
    scenaDi(g, scena);
    const p = clona(p0);
    p.scena = scena;
    Object.assign(p.fatti, fatti);
    return p;
  }
  function agisci(g, p0, sceltaId) {
    const p = normalizza(clona(p0));
    const eventi = [];
    if (p.finita) throw new Error("La partita \xE8 finita.");
    const scena = scenaDi(g, p.scena);
    let uscita = null;
    if (p.quasi) {
      if (!sceltaId.startsWith("quasi:")) throw new Error("Prima scegli come va a finire il Quasi.");
      uscita = risolviQuasi(g, p, sceltaId, eventi);
    } else if (p.ripensa) {
      uscita = risolviRipensa(g, p, sceltaId, eventi);
    } else if (p.prende || sovraccarico(g, p)) {
      if (!sceltaId.startsWith("posto:")) throw new Error("Prima decidi che cosa portare.");
      uscita = risolviPosto(g, p, sceltaId, eventi);
    } else if (sceltaId.startsWith("lascia:")) {
      if (scena.confrontation && p.confronto) throw new Error("Nel mezzo di un confronto non si posa niente.");
      const id = sceltaId.slice(7);
      const n = p.cose[id] ?? 0;
      if (n <= 0) throw new Error(`Non porti: ${id}`);
      delete p.cose[id];
      posa(g, p, id, n, eventi);
      uscita = { verso: scena.id, tempo: 0 };
    } else if (scena.confrontation && p.confronto) {
      uscita = agisciConfronto(g, p, scena, sceltaId, eventi);
    }
    if (!uscita) uscita = agisciAutomatica(g, p, scena, sceltaId, eventi);
    if (!uscita) {
      const [base, modo] = sceltaId.split("@");
      const s = (scena.choices ?? []).find((x) => x.id === base);
      if (!s) throw new Error(`Scelta inesistente: ${sceltaId}`);
      const v0 = sceltaNormale(g, p, scena, s);
      const v = modo ? v0?.varianti?.find((x) => x.id === sceltaId) : v0;
      if (!v || !v.disponibile) throw new Error(`Scelta non disponibile: ${sceltaId}`);
      if (s.onceOnly) p.usate[`${scena.id}:${s.id}`] = true;
      if (s.check) {
        if ((p.tentativi[`${scena.id}:${s.id}`] ?? 0) > 0) {
          avanza(g, p, 1, eventi);
          if (p.deviazione) {
            const d = p.deviazione;
            delete p.deviazione;
            entra(g, p, d, eventi);
            reagisci(g, p, eventi);
            return { partita: p, eventi };
          }
        }
        const tempoScelta = applica(g, p, s.effects, eventi);
        uscita = risolviProva(g, p, scena, s, eventi, modo);
        uscita.tempo += tempoScelta;
      } else {
        uscita = { verso: s.goTo ?? scena.id, tempo: applica(g, p, s.effects, eventi) };
      }
    }
    if (uscita.tempo > 0) avanza(g, p, uscita.tempo, eventi);
    let verso = uscita.verso;
    if (p.deviazione) {
      verso = p.deviazione;
      delete p.deviazione;
      delete p.quasi;
    }
    if (verso !== p.scena) entra(g, p, verso, eventi);
    else if (p.deviazione) {
      const d = p.deviazione;
      delete p.deviazione;
      entra(g, p, d, eventi);
    }
    reagisci(g, p, eventi);
    return { partita: p, eventi };
  }
  return __toCommonJS(ingresso_exports);
})();
