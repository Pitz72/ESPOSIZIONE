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
    avanza: () => avanza,
    clona: () => clona,
    luogoDi: () => luogoDi,
    momentoDi: () => momentoDi,
    nuovaPartita: () => nuovaPartita,
    parolePersona: () => parolePersona,
    prepara: () => prepara,
    testoDi: () => testoDi,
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
    const u = amb.tempo.unita;
    if (n === 1) return /^[aeiou]/i.test(u) ? `un'${u}` : `un ${u}`;
    return `${NUMERI[n] ?? n} ${amb.tempo.plurale}`;
  }
  function andarci(l) {
    if (l.andarci) return l.andarci;
    const art = [[/^La /, "alla "], [/^Il /, "al "], [/^I /, "ai "], [/^L'/, "all'"], [/^Lo /, "allo "], [/^Gli /, "agli "], [/^Le /, "alle "]];
    for (const [re, a] of art) if (re.test(l.nome)) return l.nome.replace(re, a);
    return `a ${l.nome}`;
  }
  function stradeDa(amb, luogo) {
    const out = [];
    for (const s of amb.strade ?? []) {
      if (s.tra[0] === luogo) out.push({ strada: s, verso: s.tra[1] });
      else if (s.tra[1] === luogo) out.push({ strada: s, verso: s.tra[0] });
    }
    return out;
  }
  function ingressi(storia) {
    const m = /* @__PURE__ */ new Map();
    for (const s of storia.scene) if (s.ingresso && !m.has(s.luogo)) m.set(s.luogo, s.id);
    return m;
  }
  function conMappa(amb, storia) {
    if (!amb.strade?.length) return storia;
    const ingresso = ingressi(storia);
    const partenza = storia.scene.find((s) => s.id === storia.inizio)?.luogo;
    const scene = storia.scene.map((sc) => {
      if (!(sc.ingresso || sc.uscite) || sc.confronto || sc.finale) return sc;
      const nuove = [];
      for (const { strada, verso } of stradeDa(amb, sc.luogo)) {
        const arrivo = ingresso.get(verso);
        const luogo = amb.luoghi.find((l) => l.id === verso);
        if (!arrivo || !luogo || verso === sc.luogo) continue;
        const ore = strada.ore > 0 ? ` (${inOre(amb, strada.ore)})` : "";
        const vado = `Vado ${andarci(luogo)}${ore}`;
        const torno = `Torno ${andarci(luogo)}${ore}`;
        nuove.push({
          id: `strada:${verso}`,
          testo: verso === partenza ? torno : vado,
          vai: arrivo,
          ...strada.ore > 0 ? { effetti: [{ tempo: strada.ore }] } : {},
          ...strada.se ? { requisito: strada.se, ...strada.richiede ? { richiede: strada.richiede } : { nascondiSeChiusa: true } } : {},
          strada: { luogo: verso, vado, torno }
        });
      }
      return nuove.length ? { ...sc, scelte: [...sc.scelte ?? [], ...nuove] } : sc;
    });
    return { ...storia, scene };
  }

  // strumento/motore/src/routine.ts
  function scenaDellaVoce(v, ingresso) {
    return v.scena ?? (v.luogo ? ingresso.get(v.luogo) : void 0);
  }
  function nomeInFrase(p) {
    const n = p.nome.split(",")[0];
    return /^(Il |Lo |La |L'|I |Gli |Le )/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n;
  }
  function momentiDi(amb, v) {
    if (!v.momenti) return void 0;
    return amb.momenti.every((m) => v.momenti.includes(m.id)) ? void 0 : v.momenti;
  }
  function condizioneVoce(amb, v) {
    const parti = [];
    const m = momentiDi(amb, v);
    if (m) parti.push({ momento: m });
    if (v.se) parti.push(v.se);
    return parti.length === 0 ? true : parti.length === 1 ? parti[0] : { tutte: parti };
  }
  function presenza(amb, storia, persona, scena) {
    const def = storia.persone.find((x) => x.id === persona);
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
          if (cw === true) return casi.length ? casi.length === 1 ? casi[0] : { una: casi } : false;
          prima.push({ non: cw });
        }
        const parti = [...prima, ...c === true ? [] : [c]];
        if (parti.length === 0) return true;
        casi.push(parti.length === 1 ? parti[0] : { tutte: parti });
      } else if (c === true) break;
    }
    return casi.length === 0 ? false : casi.length === 1 ? casi[0] : { una: casi };
  }
  function chiede(c, persona) {
    if (!c) return false;
    if ("qui" in c) return c.qui === persona;
    if ("tutte" in c) return c.tutte.some((x) => chiede(x, persona));
    if ("una" in c) return c.una.some((x) => chiede(x, persona));
    if ("non" in c) return chiede(c.non, persona);
    return false;
  }
  function quandoAParole(amb, momenti) {
    const breve = (id) => amb.momenti.find((m) => m.id === id)?.nome.split(",")[0] ?? id;
    const elenco = (ids, e) => ids.length <= 1 ? ids.map(breve).join("") : `${ids.slice(0, -1).map(breve).join(", ")} ${e} ${breve(ids[ids.length - 1])}`;
    const fuori = amb.momenti.map((m) => m.id).filter((m) => !momenti.includes(m));
    return momenti.length * 2 > amb.momenti.length ? `sempre, tranne ${elenco(fuori, "e")}` : elenco(momenti, "o");
  }
  function chiServe(amb, storia, persona, scena) {
    const def = storia.persone.find((x) => x.id === persona);
    const c = presenza(amb, storia, persona, scena);
    const quando = typeof c === "object" && "momento" in c ? ` (${quandoAParole(amb, [c.momento].flat())})` : "";
    return `che ci sia ${nomeInFrase(def)}${quando}`;
  }
  function conRoutine(amb, storia) {
    const conVoci = new Set(storia.persone.filter((x) => x.routine?.length).map((x) => x.id));
    if (!conVoci.size) return storia;
    const scene = storia.scene.map((sc) => {
      let cambiata = false;
      const scelte = (sc.scelte ?? []).map((s) => {
        const chi = [s.prova?.persona, s.prova?.aiuto].filter((x) => !!x && conVoci.has(x));
        const da = [...new Set(chi)].filter((x) => presenza(amb, storia, x, sc.id) !== true && !chiede(s.requisito, x));
        if (!da.length) return s;
        cambiata = true;
        const qui = da.map((x) => ({ qui: x }));
        const tutte = [...s.requisito ? [s.requisito] : [], ...qui];
        const requisito = tutte.length === 1 ? tutte[0] : { tutte };
        const serve = da.map((x) => chiServe(amb, storia, x, sc.id)).join(", e ");
        const richiede = s.nascondiSeChiusa ? s.richiede : s.richiede ? `${s.richiede}, e ${serve}` : serve;
        return { ...s, requisito, ...richiede ? { richiede } : {} };
      });
      return cambiata ? { ...sc, scelte } : sc;
    });
    return { ...storia, scene };
  }

  // strumento/motore/src/completa.ts
  function completa(amb, grezza) {
    return conRoutine(amb, conMappa(amb, grezza));
  }

  // strumento/motore/src/stato.ts
  function prepara(amb, grezza) {
    const storia = completa(amb, grezza);
    return { amb, storia, scene: new Map(storia.scene.map((s) => [s.id, s])), ingressi: ingressi(storia) };
  }
  function doveSta(g, p, id) {
    if (p.compagni?.[id]) return p.scena;
    const def = g.storia.persone.find((x) => x.id === id);
    const mom = momentoDi(g, p).id;
    for (const v of def?.routine ?? []) {
      if (v.momenti && !v.momenti.includes(mom)) continue;
      if (v.se && !vale(g, p, v.se)) continue;
      return v.scena ?? (v.luogo ? g.ingressi.get(v.luogo) : void 0);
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
    const id = scenaDi(g, p.scena).luogo;
    const l = g.amb.luoghi.find((x) => x.id === id);
    if (!l) throw new Error(`Luogo inesistente: ${id}`);
    return l;
  }
  function momentoDi(g, p) {
    const m = g.amb.momenti;
    const ciclo = m.reduce((s, x) => s + x.ore, 0);
    let i = m.findIndex((x) => x.id === g.storia.momentoIniziale);
    let resto = p.ora % ciclo;
    while (resto >= m[i].ore) {
      resto -= m[i].ore;
      i = (i + 1) % m.length;
    }
    return m[i];
  }
  function statoMondo(g, id) {
    const s = (g.storia.stati ?? []).find((x) => x.id === id);
    if (!s) throw new Error(`Stato del mondo inesistente: ${id}`);
    return s;
  }
  function valoreDi(g, p, id) {
    const s = statoMondo(g, id);
    const v = p.mondo?.[id]?.valore ?? s.iniziale;
    return s.valori.find((x) => x.id === v) ?? s.valori[0];
  }
  function statiQui(g, p) {
    const luogo = luogoDi(g, p);
    return (g.storia.stati ?? []).filter((s) => !s.dove || (s.dove.luoghi?.includes(luogo.id) ?? false) || !!s.dove.allAperto && !!luogo.allAperto).map((s) => ({ stato: s, valore: valoreDi(g, p, s.id) }));
  }
  function righeStati(g, p) {
    return statiQui(g, p).flatMap((x) => x.valore.righe ?? []);
  }
  function cambiaStato(g, p, id, valore, eventi) {
    const s = statoMondo(g, id);
    const v = s.valori.find((x) => x.id === valore);
    if (!v) throw new Error(`Valore inesistente per ${id}: ${valore}`);
    const prima = valoreDi(g, p, id).id;
    if (valore === s.iniziale && !v.dura) delete p.mondo[id];
    else p.mondo[id] = { valore, ...v.dura ? { ore: v.dura } : {} };
    if (prima === valore) return 0;
    const nome = s.nome.charAt(0).toUpperCase() + s.nome.slice(1);
    eventi.push({ tipo: "mondo", testo: `${nome}: ${v.nome}${v.dura ? `, per ${nomeOre(g, v.dura)}` : ""}.` });
    return applica(g, p, v.entrando, eventi);
  }
  function proprietaAttive(g, p) {
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const ids = /* @__PURE__ */ new Map();
    const frasi = /* @__PURE__ */ new Map();
    const tolte = /* @__PURE__ */ new Set();
    for (const id of luogo.proprieta) ids.set(id, "luogo");
    for (const st of luogo.stati ?? []) {
      if (!vale(g, p, st.se)) continue;
      for (const id of st.aggiungi ?? []) ids.set(id, "luogo");
      for (const id of st.togli ?? []) {
        ids.delete(id);
        tolte.add(id);
      }
    }
    for (const { valore } of statiQui(g, p)) {
      for (const id of valore.aggiungi ?? []) {
        if (ids.has(id)) continue;
        ids.set(id, "stato");
        if (valore.frase) frasi.set(id, valore.frase);
      }
      for (const id of valore.togli ?? []) {
        ids.delete(id);
        tolte.add(id);
      }
    }
    for (const id of mom.proprieta) {
      if (ids.has(id) || tolte.has(id)) continue;
      if ((luogo.sospende ?? []).some((s) => s.proprieta === id && (!s.momento || s.momento === mom.id))) continue;
      ids.set(id, "momento");
    }
    const out = [];
    for (const [id, da] of ids) {
      const def = g.amb.proprieta.find((x) => x.id === id);
      if (!def) throw new Error(`Propriet\xE0 inesistente: ${id}`);
      const annullata = def.annullataDa && vale(g, p, def.annullataDa.se) ? def.annullataDa.testo : void 0;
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
    const def = g.storia.persone.find((x) => x.id === persona);
    if (!def?.puoTradire) return false;
    const r = dim(p, persona, "rancore");
    return r >= 3 || r >= 2 && dim(p, persona, "paura") >= 2;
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
    const def = g.storia.cose.find((o) => o.id === id);
    if (!def?.riconosci || p.riconosciute?.[id]) return true;
    return def.riconosci.una.some((c) => vale(g, p, c));
  }
  function usa(g, p, id, almeno2 = 1) {
    return haCosa(p, id, almeno2) && riconosciuta(g, p, id);
  }
  function nomeVisto(g, p, id) {
    const def = g.storia.cose.find((o) => o.id === id);
    if (!def) return id;
    return def.riconosci && !riconosciuta(g, p, id) ? def.riconosci.nome : def.nome;
  }
  function nomeInFrase2(g, p, id) {
    return nomeVisto(g, p, id).replace(/^./, (x) => x.toLowerCase());
  }
  function postiDi(g, id) {
    const def = g.storia.cose.find((o) => o.id === id);
    if (!def) return 1;
    if (def.posti !== void 0) return def.posti;
    if (def.contiene || def.proprieta?.includes("piccola")) return 0;
    return def.proprieta?.includes("ingombrante") ? 2 : 1;
  }
  function feritaCheToglie(g, ferite) {
    const amb = g.amb.posti?.ferita?.ambito;
    return amb ? ferite.find((f) => f.ambito === amb && (f.gravita === "grave" || f.gravita === "mortale")) : void 0;
  }
  function capienza(g, p, chi) {
    const posti = g.amb.posti;
    if (!posti) return Infinity;
    const def = chi ? g.storia.persone.find((x) => x.id === chi)?.compagno : void 0;
    const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
    const ferite = chi ? p.compagni[chi]?.ferite ?? [] : p.ferite;
    let n = def?.posti ?? posti.aManiVuote;
    for (const [id, q] of Object.entries(cose)) {
      const c = g.storia.cose.find((o) => o.id === id);
      if (q > 0 && c?.contiene && (p.statoCose[id] ?? 0) < 2) n += c.contiene;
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
    const def = g.storia.cose.find((o) => o.id === id);
    if (!def?.pesante) return { ok: true };
    const f = feritaCheToglie(g, p.ferite);
    if (f) return { ok: false, manca: `${f.nome} ti toglie la forza` };
    return def.pesante.una.some((c) => vale(g, p, c)) ? { ok: true } : { ok: false, manca: def.pesante.testo };
  }
  function coseQui(g, p) {
    const qui = p.posate?.[p.scena] ?? {};
    const def = scenaDi(g, p.scena).cose ?? [];
    return Object.entries(qui).filter(([id, n]) => {
      if (n <= 0) return false;
      const d = def.find((x) => x.cosa === id);
      return !d?.nascosta || !!p.trovate[`${p.scena}:${id}`] || vale(g, p, d.nascosta.se);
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
    return p;
  }
  function vale(g, p, c, ctx) {
    if ("tutte" in c) return c.tutte.every((x) => vale(g, p, x, ctx));
    if ("una" in c) return c.una.some((x) => vale(g, p, x, ctx));
    if ("non" in c) return !vale(g, p, c.non, ctx);
    if ("fatto" in c) return !!p.fatti[c.fatto];
    if ("nonFatto" in c) return !p.fatti[c.nonFatto];
    if ("misura" in c) {
      const v = p.misure[c.misura] ?? 0;
      return v >= (c.almeno ?? -Infinity) && v <= (c.alPiu ?? Infinity);
    }
    if ("cosa" in c) return usa(g, p, c.cosa, c.almeno ?? 1);
    if ("cosaProprieta" in c) return g.storia.cose.some((o) => o.proprieta?.includes(c.cosaProprieta) && haCosa(p, o.id));
    if ("qui" in c) return doveSta(g, p, c.qui) === p.scena;
    if ("notizia" in c) return !!p.notizie[c.notizia] && p.notizie[c.notizia] !== "smentita";
    if ("nonNotizia" in c) return !p.notizie[c.nonNotizia];
    if ("tratto" in c) return c.tratto in p.tratti;
    if ("convinzione" in c) return !!p.convinzioni[c.convinzione];
    if ("statoAnimo" in c) return p.statiAnimo.some((s) => s.id === c.statoAnimo);
    if ("persona" in c) {
      const v = dim(p, c.persona, c.dimensione);
      return v >= (c.almeno ?? -Infinity) && v <= (c.alPiu ?? Infinity);
    }
    if ("conosci" in c) return (p.persone[c.conosci]?.livello ?? 0) >= (c.almeno ?? 1);
    if ("tradisce" in c) return tradirebbe(g, p, c.tradisce);
    if ("compagno" in c) return !!p.compagni?.[c.compagno];
    if ("trattoCompagno" in c) return Object.keys(p.compagni ?? {}).some((id) => g.storia.persone.find((x) => x.id === id)?.compagno?.tratti.includes(c.trattoCompagno));
    if ("traccia" in c) return (p.traccia[c.traccia] ?? 0) >= c.almeno;
    if ("momento" in c) {
      const m = momentoDi(g, p).id;
      return Array.isArray(c.momento) ? c.momento.includes(m) : c.momento === m;
    }
    if ("luogo" in c) {
      const l = scenaDi(g, p.scena).luogo;
      return Array.isArray(c.luogo) ? c.luogo.includes(l) : c.luogo === l;
    }
    if ("logorio" in c) return (p.logorio[c.logorio]?.stadio ?? 1) >= c.almeno;
    if ("ferita" in c) {
      const ordine = ["lieve", "grave", "mortale", "morte"];
      return p.ferite.some((f) => ordine.indexOf(f.gravita) >= ordine.indexOf(c.ferita));
    }
    if ("filo" in c) return (p.fili[c.filo] ?? 0) >= c.almeno;
    if ("scadenza" in c) return (p.scadenze[c.scadenza] ?? 0) >= c.almeno;
    if ("stato" in c) {
      const v = valoreDi(g, p, c.stato).id;
      return Array.isArray(c.valore) ? c.valore.includes(v) : c.valore === v;
    }
    if ("proprieta" in c) return haProprieta(g, p, c.proprieta);
    if ("bugia" in c) return p.bugie?.[c.bugia] === "creduta";
    if ("bugiaScoperta" in c) return p.bugie?.[c.bugiaScoperta] === "scoperta";
    if ("tracciaQui" in c) return (p.traccia[luogoDi(g, p).zona] ?? 0) >= c.tracciaQui;
    if ("logorioSuAmbito" in c) {
      if (!ctx) return false;
      return g.amb.logorii.some((l) => l.ambiti.includes(ctx.ambito) && (p.logorio[l.id]?.stadio ?? 1) >= c.logorioSuAmbito);
    }
    if ("tagScena" in c) return !!ctx && ctx.tag.includes(c.tagScena);
    return false;
  }
  function convinzioneCheChiude(g, p, c) {
    if (!c) return void 0;
    if ("tutte" in c) {
      for (const x of c.tutte) if (!vale(g, p, x)) return convinzioneCheChiude(g, p, x);
      return void 0;
    }
    if ("non" in c && "convinzione" in c.non && p.convinzioni[c.non.convinzione]) {
      return g.storia.convinzioni.find((x) => x.id === c.non.convinzione)?.testo;
    }
    return void 0;
  }
  function testoDi(g, p, t) {
    if (typeof t === "string") return t;
    return t.filter((b) => !b.se || vale(g, p, b.se)).map((b) => b.testo).join("\n\n");
  }
  function nuovaPartita(g, seme) {
    const pers = g.storia.personaggio;
    return {
      seme,
      rng: seme,
      scena: g.storia.inizio,
      ora: 0,
      visitati: { [scenaDi(g, g.storia.inizio).luogo]: true },
      fatti: {},
      misure: {},
      cose: { ...pers.cose },
      posate: Object.fromEntries(g.storia.scene.filter((s) => s.cose?.length).map((s) => [s.id, Object.fromEntries(s.cose.map((c) => [c.cosa, c.quante ?? 1]))])),
      trovate: {},
      riconosciute: {},
      mondo: {},
      logoraOre: {},
      statoCose: {},
      notizie: {},
      convinzioni: Object.fromEntries(pers.convinzioni.map((id) => [id, "salda"])),
      tratti: Object.fromEntries(pers.tratti.map((id) => [id, ""])),
      persone: Object.fromEntries(g.storia.persone.map((x) => [x.id, { dim: { ...x.dimensioni }, livello: x.conosciuta ?? 0 }])),
      compagni: {},
      reazioniFatte: {},
      chiesti: {},
      bugie: {},
      statiAnimo: [],
      traccia: {},
      quiete: {},
      logorio: Object.fromEntries(g.amb.logorii.map((l) => [l.id, { stadio: 1, ore: 0 }])),
      ferite: [],
      protezioni: Object.fromEntries(pers.protezioni.map((id) => [id, 0])),
      livelli: Object.fromEntries(g.amb.capacita.map((c) => [c.id, pers.livelli[c.id] ?? 0])),
      tacche: {},
      taccheScena: {},
      fili: {},
      scadenze: Object.fromEntries(g.storia.scadenze.map((s) => [s.id, 0])),
      spinte: {},
      preparazioni: [],
      usate: {},
      tentativi: {},
      primaVolta: {}
    };
  }
  var DECLASSA = { morte: "mortale", mortale: "grave", grave: "lieve", lieve: null };
  var STATI_COSA = ["intatta", "rovinata", "rotta"];
  var NOMI_DIMENSIONE = { fiducia: "fiducia", debito: "debito", paura: "paura", affetto: "affetto", rancore: "rancore" };
  function nomeFatto(g, id) {
    return g.storia.fatti.find((f) => f.id === id)?.parola ?? id;
  }
  function nomeCosa(g, id) {
    return g.storia.cose.find((o) => o.id === id)?.nome ?? id;
  }
  function nomePersona(g, id) {
    return g.storia.persone.find((x) => x.id === id)?.nome ?? id;
  }
  function nomePersonaInFrase(g, id) {
    const x = g.storia.persone.find((y) => y.id === id);
    return x ? nomeInFrase(x) : id;
  }
  function maiuscola(t) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function nomeTratto(g, id) {
    return g.amb.tratti.find((x) => x.id === id)?.nome ?? id;
  }
  function testoNotizia(g, id) {
    return g.storia.notizie.find((x) => x.id === id)?.testo ?? id;
  }
  function smentisci(g, p, eventi) {
    for (const n of g.storia.notizie) {
      if (!p.notizie[n.id] || p.notizie[n.id] === "smentita") continue;
      if ((n.smentitaDa ?? []).some((id) => p.notizie[id] && p.notizie[id] !== "smentita")) {
        p.notizie[n.id] = "smentita";
        eventi.push({ tipo: "notizia", testo: `Smentita: ${n.testo}` });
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
    for (const c of g.storia.convinzioni) {
      if (p.convinzioni[c.id] === "salda" && c.dubbioDa.includes(id)) eventi.push({ tipo: "convinzione", testo: `Una notizia mette in dubbio ci\xF2 che credi: ${c.testo}` });
    }
  }
  function cambiaPersona(g, p, persona, cambia, eventi, perche) {
    const st = p.persone[persona];
    if (!st) return;
    const parti = [];
    for (const [d, v] of Object.entries(cambia)) {
      if (!v) continue;
      const min = d === "debito" ? -3 : 0;
      const prima = st.dim[d] ?? 0;
      st.dim[d] = Math.max(min, Math.min(3, prima + v));
      if (st.dim[d] !== prima) parti.push(`${NOMI_DIMENSIONE[d]} ${v > 0 ? "+" : "\u2212"}${Math.abs(v)}`);
    }
    if (parti.length) eventi.push({ tipo: "persona", testo: `${nomePersona(g, persona)}: ${perche ? `${perche} ` : ""}(${parti.join(", ")})` });
  }
  function applica(g, p, effetti, eventi) {
    let tempo = 0;
    for (const e of effetti ?? []) {
      if ("fatto" in e) {
        if (!p.fatti[e.fatto]) eventi.push({ tipo: "memoria", testo: `Parola chiave: ${nomeFatto(g, e.fatto)}` });
        p.fatti[e.fatto] = true;
      } else if ("togliFatto" in e) delete p.fatti[e.togliFatto];
      else if ("misura" in e) {
        const m = g.storia.misure.find((x) => x.id === e.misura);
        p.misure[e.misura] = Math.max(0, Math.min(m?.max ?? 99, (p.misure[e.misura] ?? 0) + e.piu));
        eventi.push({ tipo: "memoria", testo: `${m?.nome ?? e.misura}: ${p.misure[e.misura]}` });
      } else if ("cosa" in e) {
        if (e.piu > 0) {
          if (quante(p, e.cosa) === 0) delete p.statoCose[e.cosa];
          if (!ciSta(g, p, e.cosa)) {
            posa(g, p, e.cosa, e.piu, eventi, "Non hai posto, e resta qui");
            continue;
          }
          p.cose[e.cosa] = (p.cose[e.cosa] ?? 0) + e.piu;
        } else {
          let resto = -e.piu;
          for (const cose of [p.cose, ...Object.values(p.compagni).map((c) => c.cose ?? {})]) {
            const tolte = Math.min(cose[e.cosa] ?? 0, resto);
            if (tolte > 0) cose[e.cosa] -= tolte;
            resto -= tolte;
          }
        }
        eventi.push({ tipo: "cosa", testo: `${nomeVisto(g, p, e.cosa)}: ${e.piu > 0 ? "+" : ""}${e.piu} (ora ${quante(p, e.cosa)})` });
      } else if ("rompi" in e) rompi(g, p, e.rompi, eventi);
      else if ("notizia" in e) aggiungiNotizia(g, p, e.notizia, false, eventi);
      else if ("verifica" in e) aggiungiNotizia(g, p, e.verifica, true, eventi);
      else if ("convinzione" in e) {
        if (!p.convinzioni[e.convinzione]) {
          p.convinzioni[e.convinzione] = "salda";
          eventi.push({ tipo: "convinzione", testo: `Adesso credi che: ${g.storia.convinzioni.find((x) => x.id === e.convinzione)?.testo ?? e.convinzione}` });
        }
      } else if ("togliConvinzione" in e) delete p.convinzioni[e.togliConvinzione];
      else if ("tratto" in e) {
        if (!(e.tratto in p.tratti)) {
          p.tratti[e.tratto] = e.origine ?? "";
          eventi.push({ tipo: "tratto", testo: `Tratto nuovo: ${nomeTratto(g, e.tratto)}${e.origine ? `, ${e.origine}` : ""}` });
        }
      } else if ("togliTratto" in e) {
        if (e.togliTratto in p.tratti) {
          delete p.tratti[e.togliTratto];
          eventi.push({ tipo: "tratto", testo: `Non pi\xF9: ${nomeTratto(g, e.togliTratto)}` });
        }
      } else if ("persona" in e) cambiaPersona(g, p, e.persona, e.cambia, eventi);
      else if ("conosci" in e) {
        const st = p.persone[e.conosci];
        if (st && st.livello < e.livello) st.livello = e.livello;
      } else if ("compagno" in e) {
        if (!p.compagni[e.compagno] && g.storia.persone.find((x) => x.id === e.compagno)?.compagno) {
          p.compagni[e.compagno] = { ferite: [] };
          const st = p.persone[e.compagno];
          if (st && st.livello < 1) st.livello = 1;
          eventi.push({ tipo: "persona", testo: `${nomePersona(g, e.compagno)} viene con te.` });
        }
      } else if ("congeda" in e) {
        if (p.compagni[e.congeda]) {
          lasciaCoseDi(g, p, e.congeda, eventi);
          delete p.compagni[e.congeda];
          eventi.push({ tipo: "persona", testo: `${nomePersona(g, e.congeda)} non \xE8 pi\xF9 con te.` });
        }
      } else if ("statoAnimo" in e) aggiungiStatoAnimo(g, p, e.statoAnimo, eventi);
      else if ("passaStatoAnimo" in e) passaStatoAnimo(g, p, e.passaStatoAnimo, eventi);
      else if ("traccia" in e) aggiungiTraccia(g, p, e.traccia === "qui" ? luogoDi(g, p).zona : e.traccia, e.piu, eventi);
      else if ("logorio" in e) sposta(g, p, e.logorio, e.piu, eventi);
      else if ("rimedio" in e) {
        p.logorio[e.rimedio] = { stadio: 1, ore: 0 };
        const l = g.amb.logorii.find((x) => x.id === e.rimedio);
        eventi.push({ tipo: "logorio", testo: `${l?.nome ?? e.rimedio}: ${l?.stadi[0] ?? "a posto"}` });
      } else if ("ferita" in e) ferisci(g, p, e.ferita.nome, e.ferita.gravita, e.ferita.ambito, e.ferita.tipo, eventi, e.ferita.segno);
      else if ("cura" in e) cura(g, p, eventi);
      else if ("tempo" in e) tempo += e.tempo;
      else if ("scadenza" in e) {
        const def = g.storia.scadenze.find((x) => x.id === e.scadenza);
        if (!def) throw new Error(`Scadenza inesistente: ${e.scadenza}`);
        p.spinte = { ...p.spinte ?? {}, [e.scadenza]: (p.spinte?.[e.scadenza] ?? 0) + e.piu };
        if (e.testo) eventi.push({ tipo: "scadenza", testo: e.testo });
        aggiornaScadenze(g, p, eventi);
      } else if ("filo" in e) {
        p.fili[e.filo] = (p.fili[e.filo] ?? 0) + e.piu;
        const f = g.storia.fili.find((x) => x.id === e.filo);
        eventi.push({ tipo: "memoria", testo: `${f?.nome ?? e.filo}: ${p.fili[e.filo]} su ${f?.tappe ?? "?"}` });
      } else if ("preparazione" in e) {
        const def = g.amb.preparazioni.find((x) => x.id === e.preparazione);
        if (def && !p.preparazioni.some((x) => x.id === def.id)) {
          p.preparazioni.push({ id: def.id, luogo: def.durata === "luogo" ? luogoDi(g, p).id : void 0 });
          eventi.push({ tipo: "memoria", testo: `Preparazione: ${def.testo}` });
        }
      } else if ("tacca" in e) tacca(g, p, e.tacca, eventi, true);
      else if ("stato" in e) tempo += cambiaStato(g, p, e.stato, e.valore, eventi);
      else if ("trova" in e) {
        if (!p.trovate[`${p.scena}:${e.trova}`]) eventi.push({ tipo: "cosa", testo: `Trovi: ${nomeInFrase2(g, p, e.trova)}.` });
        p.trovate[`${p.scena}:${e.trova}`] = true;
      } else if ("riconosci" in e) {
        if (!riconosciuta(g, p, e.riconosci)) {
          p.riconosciute[e.riconosci] = true;
          eventi.push({ tipo: "cosa", testo: `Adesso sai che cos'\xE8: ${nomeInFrase2(g, p, e.riconosci)}.` });
        }
        p.riconosciute[e.riconosci] = true;
      } else if ("bugia" in e) {
        const b = (g.storia.bugie ?? []).find((x) => x.id === e.bugia);
        if (b && !p.bugie[b.id]) {
          p.bugie[b.id] = "creduta";
          eventi.push({ tipo: "persona", testo: `${maiuscola(nomePersonaInFrase(g, b.persona))} crede ${b.testo}.` });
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
    const def = g.amb.statiAnimo.find((x) => x.id === id);
    if (!def) return;
    p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
    p.statiAnimo.push({ id, ore: 0 });
    if (p.statiAnimo.length > 2) p.statiAnimo.shift();
    eventi.push({ tipo: "statoAnimo", testo: `Adesso sei ${def.nome.toLowerCase()}.` });
  }
  function passaStatoAnimo(g, p, id, eventi) {
    if (!p.statiAnimo.some((s) => s.id === id)) return;
    p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
    const def = g.amb.statiAnimo.find((x) => x.id === id);
    eventi.push({ tipo: "statoAnimo", testo: `Non sei pi\xF9 ${def?.nome.toLowerCase() ?? id}.` });
  }
  function aggiungiTraccia(g, p, zona, piu, eventi) {
    const prima = p.traccia[zona] ?? 0;
    p.traccia[zona] = Math.max(0, Math.min(3, prima + piu));
    if (piu > 0) p.quiete[zona] = 0;
    if (p.traccia[zona] !== prima) {
      const nome = g.amb.luoghi.find((l) => l.zona === zona)?.nome ?? zona;
      eventi.push({ tipo: "traccia", testo: `Traccia (${nome}): ${p.traccia[zona]}` });
    }
  }
  function sposta(g, p, id, piu, eventi) {
    const l = g.amb.logorii.find((x) => x.id === id);
    if (!l) return;
    const s = p.logorio[id];
    const nuovo = Math.max(1, Math.min(3, s.stadio + piu));
    if (nuovo !== s.stadio) {
      s.stadio = nuovo;
      eventi.push({ tipo: "logorio", testo: `${l.nome}: ${l.stadi[nuovo - 1]}` });
    }
  }
  function ferisci(g, p, nome, gravita, ambito, tipo, eventi, segno) {
    let gr = gravita;
    if (tipo) {
      for (const [id, stato] of Object.entries(p.protezioni)) {
        const prot = g.amb.protezioni.find((x) => x.id === id);
        if (prot && stato < 2 && prot.contro.includes(tipo) && gr) {
          p.protezioni[id] = stato + 1;
          gr = DECLASSA[gr];
          eventi.push({ tipo: "protezione", testo: `${prot.nome} attutisce il colpo (ora ${STATI_COSA[p.protezioni[id]]}).` });
          break;
        }
      }
    }
    if (!gr) {
      eventi.push({ tipo: "ferita", testo: "Il colpo non lascia ferite." });
      return;
    }
    if (gr === "morte") {
      muori(g, p, eventi, `${nome}: un colpo mortale.`);
      return;
    }
    p.ferite.push({ nome, gravita: gr, ambito, ore: 0, segno });
    eventi.push({ tipo: "ferita", testo: `Ferita ${gr}: ${nome} (${ambito}).` });
    for (const l of g.amb.logorii) if (l.saleCon.includes("ferita")) sposta(g, p, l.id, 1, eventi);
  }
  function cura(g, p, eventi) {
    const elenchi = [p.ferite, ...Object.values(p.compagni).map((c) => c.ferite)];
    const ferite = elenchi.find((x) => x.length) ?? p.ferite;
    const ordine = ["mortale", "grave", "lieve"];
    for (const gr of ordine) {
      const f = ferite.find((x) => x.gravita === gr);
      if (!f) continue;
      if (gr === "lieve") ferite.splice(ferite.indexOf(f), 1);
      else {
        f.gravita = gr === "mortale" ? "grave" : "lieve";
        f.ore = 0;
      }
      eventi.push({ tipo: "ferita", testo: `Curata: ${f.nome}, ora ${gr === "lieve" ? "guarita" : f.gravita}.` });
      if (gr === "grave" && f.segno && ferite === p.ferite) applica(g, p, [{ tratto: f.segno, origine: `da ${f.nome}` }], eventi);
      return;
    }
  }
  function muori(g, p, eventi, testo) {
    eventi.push({ tipo: "morte", testo });
    p.deviazione = g.storia.morte;
  }
  function tacca(g, p, capacita, eventi, forzata = false) {
    if (g.amb.crescita.tipo === "fissa") return;
    if (!forzata && p.taccheScena[capacita]) return;
    p.taccheScena[capacita] = true;
    const livello = p.livelli[capacita] ?? 0;
    if (livello >= 3) return;
    p.tacche[capacita] = (p.tacche[capacita] ?? 0) + 1;
    const servono = g.amb.crescita.tacche[livello];
    const c = g.amb.capacita.find((x) => x.id === capacita);
    if (p.tacche[capacita] >= servono) {
      if (livello === 2 && !p.fatti[`maestro:${capacita}`]) return;
      p.livelli[capacita] = livello + 1;
      p.tacche[capacita] = 0;
      eventi.push({ tipo: "crescita", testo: `${c?.nome ?? capacita}: ora sei ${NOMI_LIVELLO[livello + 1]}.` });
    }
  }
  var NOMI_LIVELLO = ["Inesperto", "Pratico", "Esperto", "Maestro"];
  function reagisci(g, p, eventi) {
    for (const b of g.storia.bugie ?? []) {
      if (p.bugie[b.id] !== "creduta" || !vale(g, p, b.scoperta)) continue;
      p.bugie[b.id] = "scoperta";
      const femminile2 = g.storia.persone.find((x) => x.id === b.persona)?.femminile;
      eventi.push({ tipo: "persona", testo: `${maiuscola(nomePersonaInFrase(g, b.persona))} ha scoperto che ${femminile2 ? "le" : "gli"} hai mentito.` });
      applica(g, p, b.effetti ?? [{ persona: b.persona, cambia: { fiducia: -1, rancore: 1 } }], eventi);
    }
    for (const pers of g.storia.persone) {
      for (const r of pers.reazioni ?? []) {
        const chiave = `${pers.id}:${r.id}`;
        if (p.reazioniFatte[chiave] || !vale(g, p, r.se)) continue;
        p.reazioniFatte[chiave] = true;
        cambiaPersona(g, p, pers.id, r.cambia, eventi, r.testo);
      }
    }
    for (const id of Object.keys(p.compagni)) {
      if (dim(p, id, "rancore") >= 3) {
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
    if (gravita === "morte") {
      lasciaCoseDi(g, p, id, eventi);
      delete p.compagni[id];
      eventi.push({ tipo: "morte", testo: `${chi} muore: ${nome}.` });
      return;
    }
    c.ferite.push({ nome, gravita, ambito, ore: 0 });
    eventi.push({ tipo: "ferita", testo: `${chi} \xE8 ferit${g.storia.persone.find((x) => x.id === id)?.femminile ? "a" : "o"}, ${gravita}: ${nome} (${ambito}).` });
  }
  function nomeOre(g, n) {
    return inOre(g.amb, n);
  }
  function aggiornaScadenze(g, p, eventi) {
    for (const s of g.storia.scadenze) {
      const prima = p.scadenze[s.id];
      p.scadenze[s.id] = Math.min(s.caselle, Math.floor(p.ora / s.ogniOre) + (p.spinte?.[s.id] ?? 0));
      if (p.scadenze[s.id] !== prima) eventi.push({ tipo: "scadenza", testo: `${s.nome}: ${p.scadenze[s.id]} su ${s.caselle}` });
      if (p.scadenze[s.id] >= s.caselle && prima < s.caselle && !(s.salvoSe && vale(g, p, s.salvoSe))) {
        applica(g, p, s.effetti, eventi);
        if (s.alScadere && !p.deviazione) p.deviazione = s.alScadere;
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
        cambiaStato(g, p, id, def.valori.find((v) => v.id === st.valore)?.poi ?? def.iniziale, eventi);
      }
      aggiornaScadenze(g, p, eventi);
      for (const l of g.amb.logorii) {
        const s = p.logorio[l.id];
        s.ore++;
        if (l.ogniOre > 0 && s.ore % l.ogniOre === 0) sposta(g, p, l.id, 1, eventi);
      }
      const logorano = proprietaAttive(g, p).filter((x) => x.def.logora && !x.annullata);
      for (const k of Object.keys(p.logoraOre)) if (!logorano.some((x) => x.def.id === k)) delete p.logoraOre[k];
      for (const { def } of logorano) {
        const lg = def.logora;
        p.logoraOre[def.id] = (p.logoraOre[def.id] ?? 0) + 1;
        if (p.logoraOre[def.id] < lg.ogniOre) continue;
        p.logoraOre[def.id] = 0;
        eventi.push({ tipo: "logorio", testo: lg.testo });
        sposta(g, p, lg.logorio, 1, eventi);
      }
      for (const s of [...p.statiAnimo]) {
        s.ore++;
        const def = g.amb.statiAnimo.find((x) => x.id === s.id);
        if (def?.passa.ore && s.ore >= def.passa.ore) passaStatoAnimo(g, p, s.id, eventi);
      }
      for (const f of [...p.ferite]) {
        f.ore++;
        if (f.gravita === "lieve" && f.ore >= g.amb.ferite.lieveGuarisceIn) {
          p.ferite.splice(p.ferite.indexOf(f), 1);
          eventi.push({ tipo: "ferita", testo: `${f.nome}: guarita.` });
        } else if (f.gravita === "grave" && f.ore >= g.amb.ferite.graveDiventaMortaleIn) {
          f.gravita = "mortale";
          f.ore = 0;
          eventi.push({ tipo: "ferita", testo: `${f.nome}: senza cure, \xE8 diventata mortale.` });
        } else if (f.gravita === "mortale" && f.ore >= g.amb.ferite.mortaleUccideIn) {
          muori(g, p, eventi, `${f.nome}: nessuno ti ha curato in tempo.`);
        }
      }
      for (const [id, c] of Object.entries(p.compagni)) {
        for (const f of [...c.ferite]) {
          f.ore++;
          if (f.gravita === "lieve" && f.ore >= g.amb.ferite.lieveGuarisceIn) c.ferite.splice(c.ferite.indexOf(f), 1);
          else if (f.gravita === "grave" && f.ore >= g.amb.ferite.graveDiventaMortaleIn) {
            f.gravita = "mortale";
            f.ore = 0;
            eventi.push({ tipo: "ferita", testo: `${nomePersona(g, id)}: ${f.nome}, senza cure, \xE8 diventata mortale.` });
          } else if (f.gravita === "mortale" && f.ore >= g.amb.ferite.mortaleUccideIn) {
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
        if (p.quiete[zona] >= g.amb.traccia.calaOgniOre) {
          p.quiete[zona] = 0;
          aggiungiTraccia(g, p, zona, -1, eventi);
        }
      }
      if (resto === 0 && !p.deviazione) {
        eventi.push({ tipo: "tempo", testo: `Passa${passate === 1 ? "" : "no"} ${nomeOre(g, passate)} (${momentoDi(g, p).nome}).` });
        resto += resistenza(g, p, eventi);
        if (resto === 0) imprevisto(g, p, eventi, (x) => resto += x);
        if (resto > 0) passate = 0;
      }
    }
  }
  function resistenza(g, p, eventi) {
    let ore = 0;
    for (const l of g.amb.logorii) {
      if (p.logorio[l.id].stadio !== 3) continue;
      const livello = p.livelli[g.amb.resistenza] ?? 0;
      const t = tiraDueDadi(p.rng);
      p.rng = t.stato;
      const totale = t.totale + livello - 1;
      const f = fasciaDi(totale - 8);
      eventi.push({ tipo: "tiro", testo: `${l.nome} allo stremo: prova di resistenza, ${t.dadi[0]} + ${t.dadi[1]} + ${livello} \u2212 1 = ${totale} contro 8: ${NOMI_FASCIA[f]}.` });
      if (f === "quasi") {
        eventi.push({ tipo: "logorio", testo: "Tieni duro, ma devi fermarti un'ora." });
        ore += 1;
      } else if (f === "non") {
        eventi.push({ tipo: "logorio", testo: l.crollo.testo });
        ore += applica(g, p, l.crollo.effetti, eventi);
      }
    }
    return ore;
  }
  function imprevisto(g, p, eventi, piuTempo) {
    const zona = luogoDi(g, p).zona;
    const t = tiraDueDadi(p.rng);
    p.rng = t.stato;
    const limite = g.amb.traccia.imprevistoFinoA[p.traccia[zona] ?? 0];
    if (t.totale > limite) return;
    const voci = g.amb.repertorio.filter((v2) => v2.zona === zona && v2.tipo !== "prezzo" && (!v2.quando || vale(g, p, v2.quando)));
    if (voci.length === 0) return;
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    const v = voci[i.valore];
    eventi.push({ tipo: "imprevisto", testo: v.testo });
    piuTempo(applica(g, p, v.effetti, eventi));
    if (v.vai && !p.deviazione && !p.confronto) p.deviazione = v.vai;
  }
  function complicazione(g, p, eventi) {
    const zona = luogoDi(g, p).zona;
    const voci = g.amb.repertorio.filter((v) => v.zona === zona && !v.vai && v.tipo !== "prezzo" && (!v.quando || vale(g, p, v.quando)));
    if (voci.length === 0) return 0;
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    eventi.push({ tipo: "imprevisto", testo: voci[i.valore].testo });
    return applica(g, p, voci[i.valore].effetti, eventi);
  }
  function prezzoPredefinito(g, p, eventi) {
    const zona = luogoDi(g, p).zona;
    const voci = g.amb.repertorio.filter((v) => v.zona === zona && v.tipo === "prezzo" && (!v.quando || vale(g, p, v.quando)));
    if (voci.length === 0) {
      eventi.push({ tipo: "esito", testo: "Il prezzo: ci perdi un'ora." });
      return 1;
    }
    const i = intero(p.rng, 0, voci.length - 1);
    p.rng = i.stato;
    eventi.push({ tipo: "esito", testo: `Il prezzo: ${voci[i.valore].testo}` });
    return applica(g, p, voci[i.valore].effetti, eventi);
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

  // strumento/motore/src/controlli.ts
  function* condizioni(c) {
    if (!c) return;
    yield c;
    if ("tutte" in c) for (const x of c.tutte) yield* condizioni(x);
    if ("una" in c) for (const x of c.una) yield* condizioni(x);
    if ("non" in c) yield* condizioni(c.non);
  }

  // strumento/motore/src/motore.ts
  var TIPO_SOGLIA = { 4: "Sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "Oltre Estrema" };
  function voceDi(g, id) {
    const s = g.amb.catalogo.find((x) => x.id === id);
    if (!s) throw new Error(`Voce non in catalogo: ${id}`);
    return s;
  }
  function capDi(g, id) {
    const c = g.amb.capacita.find((x) => x.id === id);
    if (!c) throw new Error(`Capacit\xE0 inesistente: ${id}`);
    return c;
  }
  function parteDi(c) {
    if ("notizia" in c) return "notizia";
    if ("tratto" in c) return "tratto";
    if ("cosa" in c || "cosaProprieta" in c) return "cosa";
    if ("persona" in c || "conosci" in c) return "legame";
    if ("statoAnimo" in c) return "stato d'animo";
    if ("tutte" in c && c.tutte.length) return parteDi(c.tutte[0]);
    return "scena";
  }
  function applicabile(g, p, s, capacita, generi) {
    const perGenere = s.generi?.some((x) => generi.includes(x)) ?? false;
    const perCapacita = s.capacita?.includes(capacita) ?? false;
    if (!perGenere && !perCapacita) return false;
    return !s.se || vale(g, p, s.se);
  }
  function preparazioniAttive(g, p) {
    const luogo = luogoDi(g, p).id;
    const attive = /* @__PURE__ */ new Set();
    for (const x of p.preparazioni) if (!x.luogo || x.luogo === luogo) attive.add(x.id);
    for (const def of g.amb.preparazioni) if (def.durata === "cosa" && def.cosa && usa(g, p, def.cosa)) attive.add(def.id);
    return [...attive];
  }
  function attrezzi(g, p, capacita, generi) {
    return g.storia.cose.filter((o) => o.attrezzo && usa(g, p, o.id)).filter((o) => o.attrezzo.capacita?.includes(capacita) || o.attrezzo.generi?.some((x) => generi.includes(x))).map((o) => o.id);
  }
  function puoAiutare(p, persona) {
    return dim(p, persona, "fiducia") >= 2 || dim(p, persona, "debito") > 0;
  }
  function impedimento(g, p, capacitaId, attore) {
    const cap = capDi(g, capacitaId);
    const ferite = attore ? p.compagni[attore]?.ferite ?? [] : p.ferite;
    const grave = ferite.find((f) => f.gravita === "grave" && f.ambito === cap.ambito);
    if (grave) return `${grave.nome} ${attore ? "glielo" : "te lo"} impedisce`;
    if (ferite.some((f) => f.gravita === "mortale") && !g.amb.ferite.conMortaleSoloAmbiti.includes(cap.ambito)) return `una ferita mortale ${attore ? "glielo" : "te lo"} impedisce`;
    return void 0;
  }
  function femminile(g, id) {
    return !!g.storia.persone.find((x) => x.id === id)?.femminile;
  }
  function nomeLivello(g, livello, attore) {
    const n = NOMI_LIVELLO[livello];
    return attore && femminile(g, attore) ? n.replace(/o$/, "a") : n;
  }
  function vistaDi(g, p, attore) {
    if (!attore) return p;
    const def = g.storia.persone.find((x) => x.id === attore)?.compagno;
    return { ...p, tratti: Object.fromEntries((def?.tratti ?? []).map((t) => [t, ""])), ferite: p.compagni[attore]?.ferite ?? [], statiAnimo: [] };
  }
  function livelloCompagno(g, id, capacita) {
    return g.storia.persone.find((x) => x.id === id)?.compagno?.capacita[capacita] ?? 0;
  }
  function quadroProva(g, p0, spec) {
    const p = vistaDi(g, p0, spec.attore);
    const cap = capDi(g, spec.capacita);
    const voce = voceDi(g, spec.soglia);
    const generi = voce.generi ?? [];
    const scena = scenaDi(g, p.scena);
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    const props = proprietaAttive(g, p);
    const puoiRighe = [];
    let richiede;
    if (voce.serve) {
      const ok = voce.serve.una.find((c) => vale(g, p, c));
      if (ok) puoiRighe.push(`${voce.serve.testo.split(":")[0]}: ce l'hai`);
      else richiede = voce.serve.testo;
    }
    for (const pa of props) {
      for (const sv of pa.def.serve ?? []) {
        if (!sv.generi.some((x) => generi.includes(x))) continue;
        if (vale(g, p, sv.se)) puoiRighe.push(`${pa.def.nome}: ${sv.testo.replace(/^serve /, "hai ")}`);
        else richiede ?? (richiede = sv.testo);
      }
    }
    if (spec.aiuto && !puoAiutare(p, spec.aiuto)) richiede ?? (richiede = `che ${nomePersona(g, spec.aiuto)} si fidi di te, o ti debba un favore`);
    const giu = [];
    const su = [];
    const note = [];
    const metti = (scatti, r) => (scatti < 0 ? giu : su).push(r);
    for (const s of voce.sposta ?? []) if (vale(g, p, s.se)) metti(s.scatti, { testo: s.testo, parte: parteDi(s.se) });
    for (const id of Object.keys(p.tratti)) {
      const t = g.amb.tratti.find((x) => x.id === id);
      for (const s of t?.sposta ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.scatti, { testo: s.testo, parte: "tratto" });
    }
    for (const pa of props) {
      for (const s of pa.def.sposta ?? []) {
        if (!applicabile(g, p, s, cap.id, generi)) continue;
        if (pa.annullata) note.push(pa.annullata);
        else metti(s.scatti, { testo: s.testo, parte: "proprieta" });
      }
    }
    if (spec.persona) {
      const nome = nomePersona(g, spec.persona);
      if (g.amb.sociali.fiducia.includes(cap.id)) {
        if (dim(p, spec.persona, "fiducia") >= 2) giu.push({ testo: `${nome} si fida di te`, parte: "legame" });
        if (dim(p, spec.persona, "rancore") >= 2) su.push({ testo: `${nome} ce l'ha con te`, parte: "legame" });
      }
      if (g.amb.sociali.paura.includes(cap.id) && dim(p, spec.persona, "paura") >= 2) giu.push({ testo: `${nome} ha paura di te`, parte: "legame" });
    }
    for (const st of p.statiAnimo) {
      const def = g.amb.statiAnimo.find((x) => x.id === st.id);
      for (const s of def?.sposta ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.scatti, { testo: s.testo, parte: "stato d'animo" });
    }
    for (const s of spec.sposta ?? []) metti(s.scatti, { testo: s.testo, parte: "scena" });
    const spinte = attrezzi(g, p, cap.id, generi).map((id) => ({ testo: `${nomeCosa(g, id).toLowerCase()}: ${g.storia.cose.find((o) => o.id === id).attrezzo.testo}`, parte: "cosa" }));
    if (spec.aiuto && puoAiutare(p, spec.aiuto)) spinte.push({ testo: `${nomePersona(g, spec.aiuto)} ti aiuta`, parte: "aiuto" });
    if (spec.aiutoCompagno) {
      if (puoAiutare(p, spec.aiutoCompagno)) spinte.push({ testo: `${nomePersona(g, spec.aiutoCompagno)} ti aiuta`, parte: "aiuto" });
      else richiede ?? (richiede = `che ${nomePersona(g, spec.aiutoCompagno)} si fidi di te, o ti debba un favore`);
    }
    const penalita = [];
    for (const f of p.ferite) if (f.gravita === "lieve" && f.ambito === cap.ambito) penalita.push({ testo: `${f.nome}`, parte: "ferita" });
    for (const l of g.amb.logorii) if (p.logorio[l.id]?.stadio === 3) penalita.push({ testo: `${l.nome.toLowerCase()}: ${l.stadi[2]}`, parte: "logorio" });
    for (const st of p.statiAnimo) {
      const def = g.amb.statiAnimo.find((x) => x.id === st.id);
      const pen = def?.penalita;
      if (pen && (pen.capacita?.includes(cap.id) || pen.ambiti?.includes(cap.ambito))) penalita.push({ testo: pen.testo, parte: "stato d'animo" });
    }
    const livello = spec.attore ? livelloCompagno(g, spec.attore, cap.id) : p.livelli[cap.id] ?? 0;
    const chi = spec.attore ? `${nomePersona(g, spec.attore)} \xE8` : "sei";
    const ris = riuscita({ testo: `${TIPO_SOGLIA[voce.soglia]}: ${voce.cosa}`, soglia: voce.soglia }, giu, su, { testo: `${chi} ${nomeLivello(g, livello, spec.attore)} in ${cap.nome}`, valore: livello }, spinte, penalita);
    for (const n of note) ris.righe.push({ tipo: "nota", testo: n, valore: 0, mostra: "", conta: false });
    if (ris.troppoDifficile) richiede ?? (richiede = "troppo difficile per te adesso");
    let costo;
    if (spec.gradoFisso) costo = componi({ testo: spec.gradoFisso.testo, valore: spec.gradoFisso.grado }, [], 0);
    else {
      const ctx = { ambito: cap.ambito, tag: scena.tag ?? [] };
      const ambiente = [];
      const causa = (pa) => {
        const c = pa.def.cause[cap.ambito] ?? pa.def.nome;
        return pa.frase ? `${pa.frase}: ${c}` : c;
      };
      for (const pa of props.filter((x) => x.da !== "momento")) if (!pa.annullata) ambiente.push({ tipo: "ambiente", testo: causa(pa), valore: pa.def.valori[cap.ambito] ?? 0 });
      for (const r of luogo.righe ?? []) if (r.ambito === cap.ambito) ambiente.push({ tipo: "ambiente", testo: r.testo, valore: r.valore });
      for (const r of righeStati(g, p)) if (r.ambito === cap.ambito) ambiente.push({ tipo: "ambiente", testo: r.testo, valore: r.valore });
      for (const pa of props.filter((x) => x.da === "momento")) if (!pa.annullata) ambiente.push({ tipo: "ambiente", testo: pa.def.cause[cap.ambito] ?? pa.def.nome, valore: pa.def.valori[cap.ambito] ?? 0 });
      for (const r of mom.righe ?? []) if (r.ambito === cap.ambito) ambiente.push({ tipo: "ambiente", testo: r.testo, valore: r.valore });
      costo = componi({ testo: cap.causa, valore: cap.partenza }, [
        ...ambiente,
        ...(spec.righe ?? []).map((r) => ({ tipo: "scena", testo: r.testo, valore: r.valore })),
        ...g.amb.aggravanti.filter((a) => vale(g, p, a.quando, ctx)).map((a) => ({ tipo: "aggravante", testo: a.testo, valore: 1 })),
        ...preparazioniAttive(g, p).map((id) => ({ tipo: "preparazione", testo: g.amb.preparazioni.find((x) => x.id === id).testo, valore: -1 }))
      ], cap.fondo);
    }
    const grado = costo.grado;
    const pr = spec.prova;
    const ottieni = pr ? pr.ottieni ?? scenaDi(g, pr.riesci.vai).titolo.toLowerCase() : "ci\xF2 che volevi";
    const quasi = [];
    if (grado < 2) quasi.push("tutto, e paghi il prezzo");
    else quasi.push("tutto, e il rovescio lo stesso");
    const meta = pr ? testoMeta(g, scena, pr) : void 0;
    if (meta) quasi.push(`la met\xE0: ${meta}`);
    quasi.push("lasci perdere, e scopri qualcosa sull'ostacolo");
    const persone = [];
    for (const x of [spec.aiuto, spec.aiutoCompagno]) if (x && puoAiutare(p, x)) persone.push(dim(p, x, "debito") > 0 ? `${nomePersona(g, x)} non ti dovr\xE0 pi\xF9 un favore` : `dovrai un favore a ${nomePersona(g, x)}`);
    if (spec.attore) persone.push(`se va male, ci va di mezzo ${nomePersona(g, spec.attore)}`);
    persone.push(...ricordi(g, p0, spec, grado));
    const nonRiesci = ["scopri qualcosa sull'ostacolo", grado === 1 ? "e la scena si complica" : grado === 2 ? "e arriva il rovescio" : ""].filter(Boolean).join(", ");
    return {
      azione: spec.azione,
      chi: spec.attore,
      capacita: cap.nome,
      ambito: cap.ambito,
      livello: nomeLivello(g, livello, spec.attore),
      puoi: { aperta: !richiede, righe: puoiRighe, richiede },
      riesci: { ...ris, sogliaNome: TIPO_SOGLIA[ris.soglia] ?? String(ris.soglia) },
      costo,
      grado,
      dopo: {
        pieno: pr?.dono?.testo ?? "qualcosa in pi\xF9",
        riesci: ottieni,
        quasi,
        nonRiesci,
        posta: spec.posta || (grado === 0 ? "Se va male: niente di peggio che non riuscire." : ""),
        persone
      },
      ritento: (p.tentativi[spec.chiave] ?? 0) > 0,
      unColpoSolo: !!spec.unColpoSolo
    };
  }
  function ricordi(g, p, spec, grado) {
    const zona = luogoDi(g, p).zona;
    const attese = g.storia.persone.flatMap((x) => (x.reazioni ?? []).filter((r) => !p.reazioniFatte[`${x.id}:${r.id}`] && !vale(g, p, r.se)).map((r) => ({ id: x.id, se: r.se, legge: lette(r.se, zona) })));
    if (!attese.length) return bugieDette(g, p, spec);
    const chi = (esito2, altri) => {
      if (!esito2) return /* @__PURE__ */ new Set();
      const effetti = [...esito2.effetti ?? [], ...altri, ...scenaDi(g, esito2.vai).entrando ?? []];
      const tocca = toccate(effetti, zona, grado >= 1);
      const forse = attese.filter((a) => tocca.has("*") || [...a.legge].some((k) => tocca.has(k)));
      if (!forse.length) return /* @__PURE__ */ new Set();
      const q = clona(p);
      applica(g, q, effetti, []);
      if (grado >= 1) aggiungiTraccia(g, q, zona, 1, []);
      return new Set(forse.filter((a) => vale(g, q, a.se)).map((a) => a.id));
    };
    const pr = spec.prova;
    const riesci = chi(pr?.riesci ?? spec.esitoRiesci, grado === 2 ? pr?.prezzo?.effetti ?? [] : []);
    const non = pr ? grado === 2 ? chi(pr.rovescio, []) : chi(pr.nonRiesci, []) : /* @__PURE__ */ new Set();
    const righe = [.../* @__PURE__ */ new Set([...riesci, ...non])].map((id) => {
      const quando = riesci.has(id) && non.has(id) ? "comunque vada" : riesci.has(id) ? "se riesci" : "se non riesci";
      const qui = spec.persona === id || doveSta(g, p, id) === p.scena;
      return `${quando}, ${nomePersonaInFrase(g, id)} ${qui ? "se lo ricorder\xE0" : "lo sapr\xE0"}`;
    });
    return [...righe, ...bugieDette(g, p, spec)];
  }
  function bugieDette(g, p, spec) {
    const out = [];
    for (const e of (spec.prova?.riesci ?? spec.esitoRiesci)?.effetti ?? []) {
      if (!("bugia" in e) || p.bugie[e.bugia]) continue;
      const b = (g.storia.bugie ?? []).find((x) => x.id === e.bugia);
      if (b) out.push(`se riesci, ${nomePersonaInFrase(g, b.persona)} creder\xE0 ${b.testo}`);
    }
    return out;
  }
  function lette(c, zona) {
    const out = /* @__PURE__ */ new Set();
    for (const x of condizioni(c)) {
      if ("tutte" in x || "una" in x || "non" in x) continue;
      if ("fatto" in x) out.add(`fatto:${x.fatto}`);
      else if ("nonFatto" in x) out.add(`fatto:${x.nonFatto}`);
      else if ("traccia" in x) out.add(`traccia:${x.traccia}`);
      else if ("tracciaQui" in x) out.add(`traccia:${zona}`);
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
      if ("fatto" in e) out.add(`fatto:${e.fatto}`);
      else if ("togliFatto" in e) out.add(`fatto:${e.togliFatto}`);
      else if ("traccia" in e) out.add(`traccia:${e.traccia === "qui" ? zona : e.traccia}`);
      else {
        const generi = TOCCA[Object.keys(e)[0]];
        if (generi) for (const k of generi) out.add(k);
        else out.add("*");
      }
    }
    return out;
  }
  function testoMeta(g, scena, pr) {
    if (!pr.meta) return void 0;
    if ("ripiego" in pr.meta) {
      const r = (scena.scelte ?? []).find((s) => s.id === pr.meta.ripiego);
      return r ? scenaDi(g, r.vai ?? scena.id).titolo.toLowerCase() : void 0;
    }
    return pr.meta.testo;
  }
  function resoconto(sc) {
    const scritte = (sc.scelte ?? []).filter((x) => !x.strada);
    return !sc.finale && !sc.confronto && !sc.cose?.length && scritte.length <= 1 && !scritte.some((x) => x.prova);
  }
  function guadagni(g, scena, s) {
    const e = [...s.effetti ?? []];
    const dest = s.prova ? s.prova.riesci.vai : s.vai;
    if (dest && dest !== scena.id && resoconto(scenaDi(g, dest))) e.push(...scenaDi(g, dest).entrando ?? []);
    if (s.prova) e.push(...s.prova.riesci.effetti ?? []);
    return e.filter((x) => "notizia" in x || "verifica" in x || "fatto" in x || "preparazione" in x || "convinzione" in x || "tratto" in x || "cosa" in x && x.piu > 0 && !g.storia.cose.find((o) => o.id === x.cosa)?.scorta);
  }
  function giaTuo(g, p, e) {
    if ("notizia" in e) return !!p.notizie[e.notizia];
    if ("verifica" in e) return p.notizie[e.verifica] === "verificata" || p.notizie[e.verifica] === "smentita";
    if ("fatto" in e) return !!p.fatti[e.fatto];
    if ("preparazione" in e) return preparazioniAttive(g, p).includes(e.preparazione);
    if ("convinzione" in e) return !!p.convinzioni[e.convinzione];
    if ("tratto" in e) return e.tratto in p.tratti;
    if ("cosa" in e) return quante(p, e.cosa) > 0;
    return false;
  }
  function esaurita(g, p, scena, s) {
    if (s.sempre) return false;
    const gg = guadagni(g, scena, s);
    return gg.length > 0 && gg.every((e) => giaTuo(g, p, e));
  }
  function specDi(scena, s, modo) {
    const pr = s.prova;
    const [tipo, chi] = (modo ?? "").split(":");
    return {
      azione: s.testo,
      capacita: pr.capacita,
      soglia: pr.soglia,
      righe: pr.righe,
      sposta: pr.sposta,
      persona: pr.persona,
      aiuto: pr.aiuto,
      posta: pr.posta,
      unColpoSolo: pr.unColpoSolo,
      chiave: `${scena.id}:${s.id}`,
      prova: pr,
      attore: tipo === "fa" ? chi : void 0,
      aiutoCompagno: tipo === "aiuto" ? chi : void 0
    };
  }
  function varianti(g, p, scena, s) {
    const out = [];
    const pr = s.prova;
    for (const id of Object.keys(p.compagni ?? {})) {
      const liv = livelloCompagno(g, id, pr.capacita);
      if (liv < 1) continue;
      const nome = nomePersona(g, id);
      for (const modo of [`aiuto:${id}`, `fa:${id}`]) {
        const spec = specDi(scena, s, modo);
        const attore = spec.attore;
        const pa = vistaDi(g, p, attore);
        const aperta = !s.requisito || vale(g, pa, s.requisito);
        const quadro = quadroProva(g, p, spec);
        const imp = impedimento(g, p, pr.capacita, attore);
        const richiede = !aperta ? s.richiede : imp ?? (!quadro.puoi.aperta ? quadro.puoi.richiede : void 0);
        const testo = attore ? `Lascio fare a ${nome}: \xAB${s.testo}\xBB` : `${s.testo}, con l'aiuto di ${nome}`;
        out.push({ id: `${s.id}@${modo}`, testo, tipo: "prova", disponibile: !richiede && !p.usate[`${scena.id}:${s.id}`], richiede, quadro, ...s.snodo ? { snodo: true } : {} });
      }
    }
    return out;
  }
  function sceltaNormale(g, p, scena, s) {
    const chiave = `${scena.id}:${s.id}`;
    if (p.usate[chiave] && s.unaVolta) return null;
    if (esaurita(g, p, scena, s)) return null;
    const aperta = !s.requisito || vale(g, p, s.requisito);
    const conv = aperta ? void 0 : convinzioneCheChiude(g, p, s.requisito);
    if (!aperta && s.nascondiSeChiusa && !conv) return null;
    const chiusa = (richiede, chiusaDa) => ({ richiede, chiusaDa });
    const perRequisito = !aperta ? conv ? chiusa(`\xE8 contro ci\xF2 che credi: \xAB${conv}\xBB`, "convinzione") : chiusa(s.richiede, "requisito") : void 0;
    if (s.prova) {
      if (p.usate[chiave]) return { id: s.id, testo: s.testo, tipo: "prova", disponibile: false, richiede: "l'hai gi\xE0 tentata: si poteva fare una volta sola", chiusaDa: "usata" };
      const imp = impedimento(g, p, s.prova.capacita);
      const quadro = quadroProva(g, p, specDi(scena, s));
      const altro = perRequisito ?? (imp ? chiusa(imp, "ferita") : !quadro.puoi.aperta ? chiusa(quadro.puoi.richiede, quadro.riesci.troppoDifficile ? "difficile" : "forza") : void 0);
      const v = varianti(g, p, scena, s);
      return { id: s.id, testo: s.testo, tipo: "prova", disponibile: !altro, ...altro ?? {}, quadro, ...v.length ? { varianti: v } : {}, ...s.snodo ? { snodo: true } : {} };
    }
    if (s.strada) {
      const testo = p.visitati?.[s.strada.luogo] ? s.strada.torno : s.strada.vado;
      return { id: s.id, testo, tipo: "vai", disponibile: aperta, ...perRequisito ?? {}, luogo: s.strada.luogo };
    }
    return { id: s.id, testo: s.testo, tipo: "vai", disponibile: aperta, ...perRequisito ?? {}, ripiego: s.ripiego, ...s.snodo ? { snodo: true } : {} };
  }
  function postaAvversario(g, avvId, grado) {
    const avv = g.amb.avversari.find((a) => a.id === avvId);
    if (avv.pericolo.arma) {
      const arma = g.amb.armi.find((a) => a.id === avv.pericolo.arma);
      if (grado === 0) return `Al coperto: ${arma.nome} non ti raggiunge.`;
      const gr = grado === 1 ? arma.inVista : arma.alloScoperto;
      return `Se ti colpisce: ${gr === "morte" ? "la vita" : `ferita ${gr}`} (${arma.nome}).`;
    }
    return grado === 2 ? `Se va male: ${avv.pericolo.sociale}.` : "Se va male: si chiude di pi\xF9.";
  }
  var PAROLE = {
    fiducia: ["non si fida di te", "ti ascolta", "si fida di te", "si fiderebbe di te a occhi chiusi"],
    paura: ["", "ha un po' paura di te", "ha paura di te", "\xE8 terrorizzato da te"],
    affetto: ["", "ti \xE8 affezionato", "ti vuole bene", "rischierebbe per te"],
    rancore: ["", "ce l'ha un po' con te", "ce l'ha con te", "ti odia"]
  };
  function parolePersona(g, p, id) {
    const st = p.persone[id];
    if (!st) return "";
    const d = (x) => st.dim[x] ?? 0;
    if (st.livello === 0) {
      if (d("rancore") >= 2) return "ti guarda storto";
      if (d("paura") >= 2) return "sembra temerti";
      if (d("fiducia") >= 2) return "sembra fidarsi di te";
      return "non sai ancora che cosa pensi di te";
    }
    const parti = [];
    for (const k of ["fiducia", "affetto", "paura", "rancore"]) {
      if (!(k in st.dim)) continue;
      const w = PAROLE[k][Math.max(0, Math.min(3, d(k)))];
      if (w) parti.push(w);
    }
    const deb = d("debito");
    if (deb > 0) parti.push(deb === 1 ? "ti deve un favore" : `ti deve ${deb} favori`);
    if (deb < 0) parti.push(deb === -1 ? "gli devi un favore" : `gli devi ${-deb} favori`);
    if (st.livello >= 2 && tradirebbe(g, p, id)) parti.push("ti tradirebbe, se potesse");
    const f = g.storia.persone.find((x) => x.id === id)?.femminile;
    return f ? parti.join(", ").replace(/affezionato/g, "affezionata").replace(/terrorizzato/g, "terrorizzata") : parti.join(", ");
  }
  function statoVista(g, p) {
    const luogo = luogoDi(g, p);
    const mom = momentoDi(g, p);
    return {
      ora: p.ora,
      momento: mom.nome,
      scadenze: g.storia.scadenze.map((s) => `${s.nome}: ${p.scadenze[s.id]} su ${s.caselle}`),
      logorio: g.amb.logorii.map((l) => `${l.nome}: ${l.stadi[p.logorio[l.id].stadio - 1]}`),
      ferite: p.ferite.map((f) => `${f.nome} (${f.gravita})`),
      statiAnimo: p.statiAnimo.map((s) => g.amb.statiAnimo.find((x) => x.id === s.id)?.nome ?? s.id),
      tracciaQui: p.traccia[luogo.zona] ?? 0,
      qui: proprietaAttive(g, p).filter((x) => !x.annullata).map((x) => x.def.nome),
      mondo: (g.storia.stati ?? []).filter((s) => valoreDi(g, p, s.id).id !== s.iniziale).map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return `${s.nome.charAt(0).toUpperCase()}${s.nome.slice(1)}: ${valoreDi(g, p, s.id).nome}${ore ? `, ancora ${nomeOre(g, ore)}` : ""}`;
      }),
      cose: Object.entries(p.cose).filter(([, n]) => n > 0).map(([id, n]) => ({ id, nome: nomeVisto(g, p, id), quante: n, posti: postiDi(g, id), stato: p.statoCose[id] ? STATI_COSA[p.statoCose[id]] : void 0 })),
      ...g.amb.posti ? { posti: { occupati: occupati(g, p), capienza: capienza(g, p) } } : {},
      parole: Object.keys(p.fatti).map((f) => nomeFatto(g, f)),
      notizie: Object.entries(p.notizie).map(([id, stato]) => {
        const def = g.storia.notizie.find((x) => x.id === id);
        const contrasto = stato === "sentita" ? (def?.contrasto ?? []).filter((c) => p.notizie[c] === "sentita").map((c) => testoNotizia(g, c)) : [];
        return { id, testo: testoNotizia(g, id), stato, contrasto };
      }),
      convinzioni: Object.entries(p.convinzioni).map(([id, s]) => ({ id, testo: g.storia.convinzioni.find((x) => x.id === id)?.testo ?? id, inDubbio: s === "in dubbio" })),
      tratti: Object.entries(p.tratti).map(([id, origine]) => {
        const t = g.amb.tratti.find((x) => x.id === id);
        return { id, nome: t?.nome ?? id, effetti: t?.effetti ?? "", origine };
      }),
      persone: g.storia.persone.filter((x) => (p.persone[x.id]?.livello ?? 0) >= 1).map((x) => ({ id: x.id, nome: x.nome, parole: parolePersona(g, p, x.id) })),
      presenti: g.storia.persone.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => ({ id: x.id, nome: x.nome, parole: parolePersona(g, p, x.id) })),
      compagni: Object.entries(p.compagni ?? {}).map(([id, c]) => {
        const def = g.storia.persone.find((x) => x.id === id).compagno;
        return {
          id,
          nome: nomePersona(g, id),
          capacita: Object.entries(def.capacita).map(([k, v]) => `${capDi(g, k).nome}: ${nomeLivello(g, v, id)}`),
          tratti: def.tratti.map((t) => g.amb.tratti.find((x) => x.id === t)?.nome ?? t),
          ferite: c.ferite.map((f) => `${f.nome} (${f.gravita})`),
          cose: Object.entries(c.cose ?? {}).filter(([, n]) => n > 0).map(([x]) => nomeVisto(g, p, x))
        };
      }),
      bugie: (g.storia.bugie ?? []).filter((b) => p.bugie[b.id]).map((b) => {
        const chi = maiuscola(nomePersonaInFrase(g, b.persona));
        const femminile2 = g.storia.persone.find((x) => x.id === b.persona)?.femminile;
        return p.bugie[b.id] === "creduta" ? `${chi} crede ${b.testo}` : `${chi} ha scoperto che ${femminile2 ? "le" : "gli"} hai mentito: non \xE8 vero ${b.testo}`;
      }),
      capacita: g.amb.capacita.map((c) => `${c.nome}: ${NOMI_LIVELLO[p.livelli[c.id] ?? 0]}`),
      protezioni: Object.entries(p.protezioni).map(([id, s]) => `${g.amb.protezioni.find((x) => x.id === id)?.nome ?? id}: ${STATI_COSA[s]}`)
    };
  }
  function scelteQuasi(g, p) {
    const q = p.quasi;
    const su = (gr) => gr < 2 ? "+1 Traccia e il prezzo" : "+1 Traccia e il rovescio";
    const segno = (gr) => gr === 0 ? "niente" : "+1 Traccia";
    if (q.tipo === "difesa") {
      const avv = g.amb.avversari.find((a) => a.id === p.confronto?.avversario);
      return [
        { id: "quasi:ferita", testo: "Il colpo mi prende di striscio", tipo: "quasi", disponibile: true, costa: "la ferita dell'arma, un grado pi\xF9 lieve" },
        { id: "quasi:perdi", testo: avv?.perdi?.testo ?? "Mi scanso, e perdo terreno", tipo: "quasi", disponibile: true, costa: avv?.perdi ? "nessuna ferita" : "nessuna ferita, +1 Traccia" }
      ];
    }
    const out = [];
    const tutto = q.tipo === "prova" ? "Prendo tutto, e pago quello che costa" : q.tipo === "debole" ? "Lo scopro, anche se mi espongo di pi\xF9" : "Insisto, anche se mi espongo di pi\xF9";
    const pr = q.tipo === "prova" ? (scenaDi(g, q.scena).scelte ?? []).find((x) => x.id === q.scelta).prova : void 0;
    const prezzo = pr?.prezzo ? `+1 Traccia e il prezzo: ${pr.prezzo.testo}` : "+1 Traccia e il prezzo";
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
    return !!luogoDi(g, p).tranquillo && !p.confronto;
  }
  var POSTI = ["nessun posto", "un posto", "due posti", "tre posti", "quattro posti", "cinque posti", "sei posti"];
  function sovraccarico(g, p) {
    return occupati(g, p) > capienza(g, p) && !(scenaDi(g, p.scena).confronto && p.confronto);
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
      out.push({ id: "riprova", testo: `Ci riprovo (mi costa ${nomeOre(g, 1)})`, tipo: "riprova", disponibile: true });
    }
    if (tranquillo(g, p)) {
      for (const d of g.storia.deduzioni) {
        if (p.notizie[d.notizia]) continue;
        if (d.da.every((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `deduci:${d.id}`, testo: `Metto insieme quello che so (${nomeOre(g, 1)})`, tipo: "deduci", disponibile: true });
      }
      for (const c of g.storia.convinzioni) {
        if (p.convinzioni[c.id] !== "salda") continue;
        if (c.dubbioDa.some((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `ripensa:${c.id}`, testo: `Ci ripenso: \xAB${c.testo}\xBB (${nomeOre(g, 1)})`, tipo: "ripensa", disponibile: true });
      }
    }
    const buio = proprietaAttive(g, p).some((x) => x.def.annullataDa && !x.annullata);
    for (const c of g.storia.combinazioni) {
      if (haCosa(p, c.cosa)) continue;
      if (g.storia.cose.find((o) => o.id === c.cosa)?.proprieta?.includes("luce") && !buio) continue;
      if (c.da.every((x) => usa(g, p, x))) out.push({ id: `combina:${c.id}`, testo: c.ore > 0 ? `${c.testo} (${nomeOre(g, c.ore)})` : c.testo, tipo: "combina", disponibile: true });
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
    return (g.storia.argomenti ?? []).filter((a) => g.storia.notizie.some((n) => n.argomento === a.id && p.notizie[n.id])).map((a) => a.id);
  }
  function rispostaDi(g, p, persona, argomento) {
    const def = g.storia.persone.find((x) => x.id === persona);
    const nonSa = { chiave: "non sa", testo: def.nonSa ?? NON_SA, effetti: [] };
    const i = (def.risposte ?? []).findIndex((r2) => r2.argomento === argomento && (!r2.se || vale(g, p, r2.se)));
    if (i < 0) return nonSa;
    const r = def.risposte[i];
    if (dim(p, persona, "fiducia") >= (r.fiducia ?? 2)) return { chiave: String(i), testo: r.testo, effetti: r.effetti ?? [] };
    if (r.meno) return { chiave: `${i}:meno`, testo: r.meno.testo, effetti: r.meno.effetti ?? [] };
    return nonSa;
  }
  function domande(g, p) {
    const argomenti = argomentiTuoi(g, p);
    if (!argomenti.length) return [];
    const out = [];
    for (const x of g.storia.persone) {
      if (!x.risposte?.length || doveSta(g, p, x.id) !== p.scena) continue;
      for (const a of argomenti) {
        const arg = g.storia.argomenti.find((y) => y.id === a);
        if (arg.persona === x.id || p.chiesti[`${x.id}:${a}`] === rispostaDi(g, p, x.id, a).chiave) continue;
        out.push({ id: `chiedi:${x.id}:${a}`, testo: `Chiedo ${aChi(g, x.id)} ${arg.testo}`, tipo: "chiedi", disponibile: true, persona: x.id, argomento: a });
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
    if (!p.finita && scena.confronto && p.confronto) {
      const c = p.confronto;
      const avv = g.amb.avversari.find((a) => a.id === c.avversario);
      confronto = { avversario: avv.nome, natura: avv.natura === "avanza" ? "chi avanza" : "chi si chiude", copertura: nomeGrado(c.esposizione), finestra: c.esposizione === 2 && !c.inDifesa, inDifesa: c.inDifesa };
    }
    if (p.finita) {
    } else if (p.quasi) {
      sospeso = { tipo: "quasi", testo: "Ti \xE8 mancato poco. Scegli tu come va a finire." };
      scelte.push(...scelteQuasi(g, p));
    } else if (p.ripensa) {
      const c = g.storia.convinzioni.find((x) => x.id === p.ripensa);
      sospeso = { tipo: "ripensa", testo: `Ci ripensi: \xAB${c.testo}\xBB` };
      scelte.push({ id: "ripensa:lascia", testo: c.lasciare.testo, tipo: "ripensa", disponibile: true });
      scelte.push({ id: "ripensa:tieni", testo: c.tenere.testo, tipo: "ripensa", disponibile: true });
    } else if (p.prende || sovraccarico(g, p)) {
      sospeso = p.prende ? { tipo: "posto", testo: `Non hai pi\xF9 posto per ${nomeInFrase2(g, p, p.prende.cosa)}. Che cosa fai?` } : { tipo: "posto", testo: `Non riesci a portare tutto: occupi ${occupati(g, p)} posti, e adesso ne hai ${capienza(g, p)}. Che cosa lasci qui?` };
      scelte.push(...sceltePosto(g, p));
    } else if (scena.confronto && p.confronto) {
      const c = p.confronto;
      const avv = g.amb.avversari.find((a) => a.id === c.avversario);
      if (c.inDifesa) {
        for (const capId of g.amb.difesa) {
          const cap = capDi(g, capId);
          const imp = impedimento(g, p, capId);
          const quadro = quadroProva(g, p, { azione: `Mi difendo (${cap.nome})`, capacita: capId, soglia: avv.sogliaDifesa, posta: postaAvversario(g, avv.id, c.ultimoGrado), chiave: `${scena.id}:difesa`, gradoFisso: { testo: "il grado della tua ultima azione", grado: c.ultimoGrado } });
          scelte.push({ id: `difesa:${capId}`, testo: `Mi difendo: ${cap.nome}`, tipo: "difesa", disponibile: !imp, richiede: imp, chiusaDa: imp ? "ferita" : void 0, quadro });
        }
        if (!scelte.some((s) => s.disponibile)) {
          scelte.push({ id: "subisci", testo: `Non posso difendermi: subisco il colpo. ${postaAvversario(g, avv.id, c.ultimoGrado)}`, tipo: "difesa", disponibile: true });
        }
      } else if (c.esposizione === 2) {
        for (const f of scena.confronto.fini) scelte.push({ id: `fine:${f.id}`, testo: f.testo, tipo: "finestra", disponibile: true, ...f.snodo ? { snodo: true } : {} });
      } else {
        for (const pd of avv.puntiDeboli) {
          const aperta = !pd.requisito || vale(g, p, pd.requisito);
          if (!aperta && !pd.richiede) continue;
          const imp = impedimento(g, p, pd.capacita);
          const posta = `${postaAvversario(g, avv.id, 2)} Se riesci, lo scopri di ${pd.gradi === 1 ? "un grado" : "due gradi"}.`;
          const quadro = quadroProva(g, p, { azione: pd.testo, capacita: pd.capacita, soglia: pd.soglia, persona: avv.persona, posta, chiave: `${scena.id}:debole:${pd.id}` });
          scelte.push({ id: `debole:${pd.id}`, testo: pd.testo, tipo: "prova", disponibile: aperta && !imp, richiede: aperta ? imp : pd.richiede, chiusaDa: !aperta ? "requisito" : imp ? "ferita" : void 0, quadro });
        }
        const parl = scena.confronto.parlare;
        if (parl && !c.parlato) {
          const aperta = !parl.requisito || vale(g, p, parl.requisito);
          const quadro = quadroProva(g, p, { azione: parl.testo, capacita: parl.capacita, soglia: parl.soglia, persona: avv.persona, posta: "Se non riesci, questa porta si chiude per tutto il confronto.", chiave: `${scena.id}:parlare`, unColpoSolo: true, esitoRiesci: parl.riesci });
          scelte.push({ id: "parlare", testo: parl.testo, tipo: "parlare", disponibile: aperta, richiede: aperta ? void 0 : parl.richiede, chiusaDa: aperta ? void 0 : "requisito", quadro });
        }
        scelte.push({ id: "andarsene", testo: scena.confronto.andarsene.testo, tipo: "andarsene", disponibile: true, ripiego: true });
      }
    } else {
      scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id === "riprova"));
      for (const s of scena.scelte ?? []) {
        const v = sceltaNormale(g, p, scena, s);
        if (v) scelte.push(v);
      }
      scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id !== "riprova"));
    }
    return {
      scena: { id: scena.id, titolo: scena.titolo, testo: testoDi(g, p, scena.testo), luogo: luogo.nome, momento: mom.nome, presentazione: scena.presentazione },
      stato: statoVista(g, p),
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
    p.preparazioni = p.preparazioni.filter((x) => g.amb.preparazioni.find((d) => d.id === x.id)?.durata !== "prova");
  }
  function mostraCrescita(g, p, capacita, tentativi, fascia, eventi) {
    const prima = p.primaVolta[capacita];
    if (prima === void 0) p.primaVolta[capacita] = { tentativi, fascia };
    else {
      const nome = capDi(g, capacita).nome;
      const t = (n) => n === 1 ? "al primo tentativo" : `al tentativo numero ${n}`;
      eventi.push({ tipo: "crescita", testo: `${nome}: ${NOMI_FASCIA[fascia].toLowerCase()}, ${t(tentativi)}. La prima volta: ${NOMI_FASCIA[prima.fascia].toLowerCase()}, ${t(prima.tentativi)}.` });
    }
  }
  function costoOttenuto(g, p, grado, pr, eventi) {
    let tempo = 0;
    if (grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
    if (grado === 2) {
      if (pr?.prezzo) {
        eventi.push({ tipo: "esito", testo: `Il prezzo: ${pr.prezzo.testo}` });
        tempo += applica(g, p, pr.prezzo.effetti, eventi);
      } else tempo += prezzoPredefinito(g, p, eventi);
    }
    return tempo;
  }
  function rovescio(g, p, capacita, pr, usati, eventi, attore) {
    const cap = capDi(g, capacita);
    let tempo = 0;
    aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
    if (!attore) {
      for (const l of g.amb.logorii) if (l.saleCon.includes("rovescio") && l.ambiti.includes(cap.ambito)) tempo += applica(g, p, [{ logorio: l.id, piu: 1 }], eventi);
    }
    for (const def of g.amb.preparazioni) if (def.durata === "cosa" && def.cosa && haCosa(p, def.cosa)) tempo += applica(g, p, [{ cosa: def.cosa, piu: -1 }], eventi);
    for (const id of usati) rompi(g, p, id, eventi);
    const effetti = pr.rovescio?.effetti ?? [];
    if (attore) {
      for (const e of effetti) if ("ferita" in e) ferisciCompagno(g, p, attore, e.ferita.nome, e.ferita.gravita, e.ferita.ambito, eventi);
      tempo += applica(g, p, effetti.filter((e) => !("ferita" in e)), eventi);
    } else tempo += applica(g, p, effetti, eventi);
    return tempo;
  }
  function dopoAiuto(g, p, pr, rovesciata, eventi, modo) {
    const [tipo, chi] = (modo ?? "").split(":");
    const aiutante = tipo === "aiuto" ? chi : pr.aiuto;
    if (aiutante && puoAiutare(p, aiutante)) {
      cambiaPersona(g, p, aiutante, { debito: -1 }, eventi, "ti ha aiutato");
      if (rovesciata) cambiaPersona(g, p, aiutante, { rancore: 1 }, eventi, "ci \xE8 finito dentro con te");
    }
    if (tipo === "fa" && rovesciata) cambiaPersona(g, p, chi, { rancore: 1 }, eventi, "ha pagato al posto tuo");
  }
  function risolviProva(g, p, scena, s, eventi, modo) {
    const pr = s.prova;
    const chiave = `${scena.id}:${s.id}`;
    const spec = specDi(scena, s, modo);
    const attore = spec.attore;
    const q = quadroProva(g, p, spec);
    const cap = capDi(g, pr.capacita);
    const usati = attrezzi(g, p, cap.id, voceDi(g, pr.soglia).generi ?? []);
    p.tentativi[chiave] = (p.tentativi[chiave] ?? 0) + 1;
    const fascia = q.riesci.nonSiTira ? "riesci" : tira(p, q, eventi);
    if (q.riesci.nonSiTira) eventi.push({ tipo: "tiro", testo: `${s.testo}: \xE8 sotto Facile, non si tira.` });
    consumaPreparazioni(g, p);
    if (pr.unColpoSolo) p.usate[chiave] = true;
    if (g.amb.sociali.paura.includes(cap.id) && pr.persona && (fascia === "pieno" || fascia === "riesci")) cambiaPersona(g, p, pr.persona, { paura: 1, rancore: 1 }, eventi, "l'hai minacciato");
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
      tempo2 += applica(g, p, pr.riesci.effetti, eventi);
      return { verso: pr.riesci.vai, tempo: tempo2 };
    }
    let tempo = 0;
    esito(eventi, fascia, q.grado, q.grado === 2 ? "il rovescio" : q.grado === 1 ? "non ottieni, e la scena si complica" : "non ottieni, ma impari qualcosa");
    tempo += applica(g, p, [{ notizia: pr.nonRiesci.notizia }], eventi);
    for (const st of [...p.statiAnimo]) if (g.amb.statiAnimo.find((x) => x.id === st.id)?.passa.alPrimoNonRiesci) passaStatoAnimo(g, p, st.id, eventi);
    for (const id of usati) if (g.storia.cose.find((o) => o.id === id)?.fragile) rompi(g, p, id, eventi);
    if (q.grado === 2) {
      if (!pr.rovescio) throw new Error(`La prova ${chiave} \xE8 allo scoperto e non ha un rovescio.`);
      tempo += rovescio(g, p, cap.id, pr, usati, eventi, attore);
      dopoAiuto(g, p, pr, true, eventi, modo);
      return { verso: pr.rovescio.vai, tempo };
    }
    if (q.grado === 1) {
      aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      tempo += complicazione(g, p, eventi);
    }
    tempo += applica(g, p, pr.nonRiesci.effetti, eventi);
    dopoAiuto(g, p, pr, false, eventi, modo);
    if (!pr.unColpoSolo) p.ritento = { scena: scena.id, scelta: s.id, verso: pr.nonRiesci.vai };
    return { verso: pr.nonRiesci.vai, tempo };
  }
  function dono(g, p, pr, s, eventi) {
    if (pr.dono) {
      eventi.push({ tipo: "esito", testo: `In pi\xF9: ${pr.dono.testo}` });
      applica(g, p, pr.dono.effetti, eventi);
      return 0;
    }
    if (!p.notizie[pr.nonRiesci.notizia]) {
      eventi.push({ tipo: "esito", testo: "In pi\xF9: vedi anche ci\xF2 che avresti scoperto non riuscendo." });
      applica(g, p, [{ notizia: pr.nonRiesci.notizia }], eventi);
      return 0;
    }
    const ore = (s.effetti ?? []).reduce((n, e) => n + ("tempo" in e ? e.tempo : 0), 0);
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
      const avv = g.amb.avversari.find((a) => a.id === c.avversario);
      if (id === "quasi:lascia") {
        esito(eventi, "quasi", q.grado, "lasci perdere");
        if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
        if (avv.natura === "avanza") reazione(g, p, scena, false, eventi);
        return resta;
      }
      const su = Math.min(2, q.grado + 1);
      esito(eventi, "quasi", q.grado, `ci riesci, ma adesso sei ${NOMI_GRADO_MINUSCOLI[su]}`);
      c.ultimoGrado = su;
      aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      tacca(g, p, q.capacita, eventi);
      if (q.tipo === "parlare") {
        const parl = scena.confronto.parlare;
        return { verso: parl.riesci.vai, tempo: applica(g, p, parl.riesci.effetti, eventi) };
      }
      const pd = avv.puntiDeboli.find((x) => `${scena.id}:debole:${x.id}` === q.chiave);
      return scopri(g, p, scena, pd.gradi, eventi);
    }
    const s = (scena.scelte ?? []).find((x) => x.id === q.scelta);
    const pr = s.prova;
    const usati = [];
    const attore = q.modo?.startsWith("fa:") ? q.modo.slice(3) : void 0;
    if (id === "quasi:tutto") {
      if (!attore) tacca(g, p, q.capacita, eventi);
      delete p.tentativi[q.chiave];
      dopoAiuto(g, p, pr, q.grado === 2, eventi, q.modo);
      if (q.grado < 2) {
        esito(eventi, "quasi", q.grado, "prendi tutto, e paghi il prezzo");
        let tempo2 = costoOttenuto(g, p, 2, pr, eventi);
        tempo2 += applica(g, p, pr.riesci.effetti, eventi);
        return { verso: pr.riesci.vai, tempo: tempo2 };
      }
      esito(eventi, "quasi", q.grado, "prendi tutto, e arriva il rovescio lo stesso");
      const dentro = (scenaDi(g, pr.riesci.vai).entrando ?? []).filter((e) => !("tempo" in e));
      let tempo = applica(g, p, [...pr.riesci.effetti ?? [], ...dentro], eventi);
      tempo += rovescio(g, p, q.capacita, pr, usati, eventi, attore);
      return { verso: pr.rovescio.vai, tempo };
    }
    if (id === "quasi:meta") {
      const m = pr.meta;
      if (!m) throw new Error("Questa prova non ha una met\xE0.");
      esito(eventi, "quasi", q.grado, "ti accontenti della met\xE0");
      delete p.tentativi[q.chiave];
      let tempo = costoOttenuto(g, p, q.grado, pr, eventi);
      if ("ripiego" in m) {
        const r = (scena.scelte ?? []).find((x) => x.id === m.ripiego);
        return { verso: r.vai ?? scena.id, tempo };
      }
      tempo += applica(g, p, m.effetti, eventi);
      return { verso: m.vai, tempo };
    }
    if (id === "quasi:lascia") {
      esito(eventi, "quasi", q.grado, "lasci perdere, e scopri qualcosa sull'ostacolo");
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      return { verso: scena.id, tempo: applica(g, p, [{ notizia: pr.nonRiesci.notizia }], eventi) };
    }
    throw new Error(`Scelta del Quasi inesistente: ${id}`);
  }
  function risolviQuasiDifesa(g, p, id, eventi) {
    const c = p.confronto;
    const avv = g.amb.avversari.find((a) => a.id === c.avversario);
    const arma = g.amb.armi.find((a) => a.id === avv.pericolo.arma);
    const resta = { verso: c.scena, tempo: 0 };
    if (id === "quasi:ferita") {
      const gr = c.ultimoGrado === 1 ? arma.inVista : arma.alloScoperto;
      const lieve = { morte: "mortale", mortale: "grave", grave: "lieve", lieve: null }[gr];
      esito(eventi, "quasi", c.ultimoGrado, "il colpo ti prende di striscio");
      if (lieve) ferisci(g, p, `un colpo di striscio (${arma.nome})`, lieve, arma.colpisce, arma.tipo, eventi, arma.segno);
      else eventi.push({ tipo: "ferita", testo: "Il colpo ti sfiora appena." });
      return resta;
    }
    if (id === "quasi:perdi") {
      esito(eventi, "quasi", c.ultimoGrado, "eviti la ferita, e perdi qualcosa");
      if (avv.perdi) {
        eventi.push({ tipo: "esito", testo: avv.perdi.testo });
        return { verso: c.scena, tempo: applica(g, p, avv.perdi.effetti, eventi) };
      }
      aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      return resta;
    }
    throw new Error(`Scelta del Quasi inesistente: ${id}`);
  }
  function scopri(g, p, scena, gradi, eventi) {
    const c = p.confronto;
    const avv = g.amb.avversari.find((a) => a.id === c.avversario);
    c.esposizione = Math.min(2, c.esposizione + gradi);
    eventi.push({ tipo: "confronto", testo: `${avv.nome} \xE8 ${nomeGrado(c.esposizione)}.` });
    if (c.esposizione === 2) eventi.push({ tipo: "confronto", testo: "Si apre la finestra: decidi tu come finisce." });
    else reazione(g, p, scena, false, eventi);
    return { verso: scena.id, tempo: 0 };
  }
  function reazione(g, p, scena, fallita, eventi) {
    const c = p.confronto;
    const avv = g.amb.avversari.find((a) => a.id === c.avversario);
    if (avv.natura === "si-chiude") {
      if (fallita && c.esposizione > c.partenza) {
        c.esposizione = c.esposizione - 1;
        eventi.push({ tipo: "confronto", testo: `${avv.nome} si ricopre: ora \xE8 ${nomeGrado(c.esposizione)}.` });
      }
      if (fallita && c.ultimoGrado === 2) {
        if (avv.pericolo.arma) {
          c.inDifesa = true;
          eventi.push({ tipo: "confronto", testo: `${avv.nome} ti attacca.` });
        } else if (avv.pericolo.sociale && scena.confronto?.seTiPrende) {
          eventi.push({ tipo: "confronto", testo: `${avv.nome}: ${avv.pericolo.sociale}.` });
          p.deviazione = scena.confronto.seTiPrende;
        }
      }
    } else {
      if (c.esposizione < 2) c.esposizione = c.esposizione + 1;
      eventi.push({ tipo: "confronto", testo: `${avv.nome} si avvicina: ora \xE8 ${nomeGrado(c.esposizione)}.` });
      if (c.esposizione >= 1 && avv.pericolo.arma) {
        c.inDifesa = true;
        eventi.push({ tipo: "confronto", testo: `${avv.nome} ti \xE8 addosso e colpisce.` });
      }
    }
  }
  function agisciConfronto(g, p, scena, id, eventi) {
    const c = p.confronto;
    const conf = scena.confronto;
    const avv = g.amb.avversari.find((a) => a.id === c.avversario);
    const resta = { verso: scena.id, tempo: 0 };
    if (id.startsWith("difesa:") || id === "subisci") {
      if (!c.inDifesa) throw new Error("Non c'\xE8 niente da cui difendersi.");
      const capId = id.slice(7);
      const v = vista(g, p).scelte.find((x) => x.id === id);
      if (!v || !v.disponibile || id !== "subisci" && !v.quadro) throw new Error(`Difesa non disponibile: ${capId}`);
      const f = id === "subisci" ? "non" : tira(p, v.quadro, eventi);
      c.inDifesa = false;
      const arma = g.amb.armi.find((a) => a.id === avv.pericolo.arma);
      if (c.ultimoGrado === 0) {
        esito(eventi, f, 0, "al coperto il colpo non ti raggiunge");
        return resta;
      }
      if (f === "pieno" || f === "riesci") {
        tacca(g, p, capId, eventi);
        esito(eventi, f, c.ultimoGrado, f === "pieno" ? "eviti il colpo, e lui resta sbilanciato" : "eviti il colpo");
        aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
        if (f === "pieno") return scopri(g, p, scena, 1, eventi);
        return resta;
      }
      if (f === "quasi") {
        p.quasi = { tipo: "difesa", scena: scena.id, scelta: id, grado: c.ultimoGrado, capacita: capId, chiave: `${scena.id}:difesa` };
        esito(eventi, f, c.ultimoGrado, "scegli tu");
        return resta;
      }
      const gr = c.ultimoGrado === 1 ? arma.inVista : arma.alloScoperto;
      esito(eventi, f, c.ultimoGrado, "il colpo ti prende");
      ferisci(g, p, `un colpo (${arma.nome})`, gr, arma.colpisce, arma.tipo, eventi, arma.segno);
      aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      return resta;
    }
    if (id.startsWith("fine:")) {
      if (c.esposizione !== 2 || c.inDifesa) throw new Error("La finestra non \xE8 aperta.");
      const f = conf.fini.find((x) => `fine:${x.id}` === id);
      if (!f) throw new Error(`Fine inesistente: ${id}`);
      return { verso: f.vai, tempo: applica(g, p, f.effetti, eventi) };
    }
    if (c.inDifesa) throw new Error("Prima devi difenderti.");
    if (c.esposizione === 2) throw new Error("La finestra \xE8 aperta: scegli come finisce.");
    if (id === "andarsene") return { verso: conf.andarsene.vai, tempo: applica(g, p, conf.andarsene.effetti, eventi) };
    if (id === "parlare") {
      const parl = conf.parlare;
      if (!parl || c.parlato) throw new Error("Non puoi pi\xF9 parlare.");
      if (parl.requisito && !vale(g, p, parl.requisito)) throw new Error("Scelta chiusa.");
      const q = quadroProva(g, p, { azione: parl.testo, capacita: parl.capacita, soglia: parl.soglia, persona: avv.persona, posta: "", chiave: `${scena.id}:parlare`, unColpoSolo: true });
      c.parlato = true;
      c.ultimoGrado = q.grado;
      const f = tira(p, q, eventi);
      consumaPreparazioni(g, p);
      if (f === "quasi") {
        p.quasi = { tipo: "parlare", scena: scena.id, scelta: "parlare", grado: q.grado, capacita: parl.capacita, chiave: `${scena.id}:parlare` };
        esito(eventi, f, q.grado, "scegli tu");
        return resta;
      }
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      if (f === "pieno" || f === "riesci") {
        esito(eventi, f, q.grado, "ti ascolta");
        tacca(g, p, parl.capacita, eventi);
        return { verso: parl.riesci.vai, tempo: applica(g, p, parl.riesci.effetti, eventi) };
      }
      esito(eventi, f, q.grado, "non ti ascolta, e non ti ascolter\xE0 pi\xF9");
      reazione(g, p, scena, true, eventi);
      return resta;
    }
    if (id.startsWith("debole:")) {
      const pd = avv.puntiDeboli.find((x) => `debole:${x.id}` === id);
      if (!pd) throw new Error(`Punto debole inesistente: ${id}`);
      if (pd.requisito && !vale(g, p, pd.requisito)) throw new Error("Scelta chiusa.");
      if (impedimento(g, p, pd.capacita)) throw new Error("Una ferita te lo impedisce.");
      const chiave = `${scena.id}:${id}`;
      const q = quadroProva(g, p, { azione: pd.testo, capacita: pd.capacita, soglia: pd.soglia, persona: avv.persona, posta: "", chiave });
      c.ultimoGrado = q.grado;
      const f = tira(p, q, eventi);
      consumaPreparazioni(g, p);
      if (f === "quasi") {
        p.quasi = { tipo: "debole", scena: scena.id, scelta: id, grado: q.grado, capacita: pd.capacita, chiave };
        esito(eventi, f, q.grado, "scegli tu");
        return resta;
      }
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zona, 1, eventi);
      if (f === "pieno" || f === "riesci") {
        tacca(g, p, pd.capacita, eventi);
        esito(eventi, f, q.grado, f === "pieno" ? "lo scopri pi\xF9 di quanto speravi" : "lo scopri");
        return scopri(g, p, scena, pd.gradi + (f === "pieno" ? 1 : 0), eventi);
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
    if (scena.luogo !== primaLuogo) p.preparazioni = p.preparazioni.filter((x) => !x.luogo);
    p.visitati[scena.luogo] = true;
    p.taccheScena = {};
    if (p.ritento && p.ritento.verso !== verso && p.ritento.scena !== verso) delete p.ritento;
    if (scena.confronto) {
      const avv = g.amb.avversari.find((a) => a.id === scena.confronto.avversario);
      if (!p.confronto || p.confronto.scena !== verso) {
        p.confronto = { scena: verso, avversario: avv.id, esposizione: avv.copertura, partenza: avv.copertura, ultimoGrado: 0, parlato: false, inDifesa: false };
      }
    } else delete p.confronto;
    if (luogoDi(g, p).tranquillo) {
      for (const st of [...p.statiAnimo]) if (g.amb.statiAnimo.find((x) => x.id === st.id)?.passa.inLuogoTranquillo) passaStatoAnimo(g, p, st.id, eventi);
    }
    const tempo = applica(g, p, scena.entrando, eventi);
    if (tempo) avanza(g, p, tempo, eventi);
    if (scena.finale) p.finita = { tipo: scena.finale.tipo };
  }
  function agisciAutomatica(g, p, scena, id, eventi) {
    const v = scelteAutomatiche(g, p, scena).find((x) => x.id === id);
    if (!v) return null;
    if (id === "riprova") return { verso: p.ritento.scena, tempo: 0 };
    if (id.startsWith("deduci:")) {
      const d = g.storia.deduzioni.find((x) => `deduci:${x.id}` === id);
      eventi.push({ tipo: "notizia", testo: d.testo });
      applica(g, p, [{ notizia: d.notizia }], eventi);
      return { verso: scena.id, tempo: 1 };
    }
    if (id.startsWith("ripensa:")) {
      p.ripensa = id.slice(8);
      return { verso: scena.id, tempo: 1 };
    }
    if (id.startsWith("combina:")) {
      const c = g.storia.combinazioni.find((x) => `combina:${x.id}` === id);
      for (const x of c.consuma ?? []) applica(g, p, [{ cosa: x, piu: -1 }], eventi);
      applica(g, p, [{ cosa: c.cosa, piu: 1 }], eventi);
      return { verso: scena.id, tempo: c.ore };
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
    const c = g.storia.convinzioni.find((x) => x.id === p.ripensa);
    delete p.ripensa;
    if (id === "ripensa:lascia") {
      delete p.convinzioni[c.id];
      eventi.push({ tipo: "convinzione", testo: `Non ci credi pi\xF9: \xAB${c.testo}\xBB` });
      return { verso: p.scena, tempo: applica(g, p, c.lasciare.effetti, eventi) };
    }
    if (id === "ripensa:tieni") {
      p.convinzioni[c.id] = "in dubbio";
      eventi.push({ tipo: "convinzione", testo: `Ci credi ancora: ${c.testo}` });
      return { verso: p.scena, tempo: applica(g, p, c.tenere.effetti, eventi) };
    }
    throw new Error(`Scelta inesistente: ${id}`);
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
      if (scena.confronto && p.confronto) throw new Error("Nel mezzo di un confronto non si posa niente.");
      const id = sceltaId.slice(7);
      const n = p.cose[id] ?? 0;
      if (n <= 0) throw new Error(`Non porti: ${id}`);
      delete p.cose[id];
      posa(g, p, id, n, eventi);
      uscita = { verso: scena.id, tempo: 0 };
    } else if (scena.confronto && p.confronto) {
      uscita = agisciConfronto(g, p, scena, sceltaId, eventi);
    }
    if (!uscita) uscita = agisciAutomatica(g, p, scena, sceltaId, eventi);
    if (!uscita) {
      const [base, modo] = sceltaId.split("@");
      const s = (scena.scelte ?? []).find((x) => x.id === base);
      if (!s) throw new Error(`Scelta inesistente: ${sceltaId}`);
      const v0 = sceltaNormale(g, p, scena, s);
      const v = modo ? v0?.varianti?.find((x) => x.id === sceltaId) : v0;
      if (!v || !v.disponibile) throw new Error(`Scelta non disponibile: ${sceltaId}`);
      if (s.unaVolta) p.usate[`${scena.id}:${s.id}`] = true;
      if (s.prova) {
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
        const tempoScelta = applica(g, p, s.effetti, eventi);
        uscita = risolviProva(g, p, scena, s, eventi, modo);
        uscita.tempo += tempoScelta;
      } else {
        uscita = { verso: s.vai ?? scena.id, tempo: applica(g, p, s.effetti, eventi) };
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
