/**
 * Lo schema dei dati, letto per chi scrive. Lo schema (schema/*.schema.json, JSON Schema
 * 2020-12) si ricava dai tipi del motore; qui lo si usa per controllare un'ambientazione o una
 * storia prima di ogni altro controllo, con messaggi in italiano che dicono dove e che cosa:
 * «nella scena «archivio», scelta «sottrarre», «check»: manca «threshold»».
 *
 * Conosce le chiavi di prima, in italiano (fino al 21 dicembre 2026): a chi scrive «soglia» dice
 * che adesso si scrive «threshold». Non usa librerie: legge soltanto la parte di JSON Schema che
 * il generatore scrive (oggetti, elenchi, testi, numeri, valori fissi, alternative, rimandi).
 */

import schemaAmbientazione from "../schema/ambientazione.schema.json" with { type: "json" };
import schemaStoria from "../schema/storia.schema.json" with { type: "json" };

export interface SchemaProblem {
  dove: string;
  testo: string;
}

export type Schema = {
  $ref?: string;
  type?: "object" | "array" | "string" | "number" | "boolean";
  description?: string;
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: boolean | Schema;
  items?: Schema;
  prefixItems?: Schema[];
  minItems?: number;
  maxItems?: number;
  enum?: unknown[];
  const?: unknown;
  anyOf?: Schema[];
  $defs?: Record<string, Schema>;
};

/** Le chiavi di prima, in italiano, e quelle che le hanno prese (GLOSSARIO-CHIAVI.md). */
const PRIMA: Record<string, string[]> = {
  nome: ["name"], titolo: ["title"], testo: ["text"], frase: ["phrase", "tagline"], se: ["if"], quando: ["when"],
  effetti: ["effects", "effectsText"], vai: ["goTo"], tipo: ["kind"], ore: ["hours"], ogniOre: ["everyHours"], valore: ["value"],
  valori: ["values"], almeno: ["atLeast"], alPiu: ["atMost"], piu: ["amount"], una: ["any"], tutte: ["all"], non: ["not"],
  ambientazione: ["setting"], inizio: ["start"], momentoIniziale: ["startPeriod"], morte: ["death"], personaggio: ["protagonist"],
  livelli: ["levels"], cose: ["items"], protezioni: ["protections"], tratti: ["traits"], convinzioni: ["beliefs"], fatti: ["facts"],
  parola: ["keyword"], misure: ["measures"], notizie: ["clues"], argomenti: ["topics"], bugie: ["lies"], deduzioni: ["deductions"],
  combinazioni: ["combinations"], persone: ["people"], fili: ["threads"], tappe: ["milestones"], scadenze: ["deadlines"],
  stati: ["states"], scene: ["scenes"], luogo: ["place"], ingresso: ["entrance"], uscite: ["exits"], entrando: ["onEnter"],
  cosa: ["item"], quante: ["count"], nascosta: ["hidden"], scelte: ["choices"], confronto: ["confrontation"], finale: ["ending"],
  presentazione: ["presentation"], requisito: ["requires"], richiede: ["requiresText"], nascondiSeChiusa: ["hideIfClosed"],
  unaVolta: ["onceOnly"], sempre: ["always"], ripiego: ["fallback"], snodo: ["noReturn"], prova: ["check"],
  capacita: ["skill", "skills"], soglia: ["threshold"], righe: ["lines"], sposta: ["shifts"], scatti: ["steps"], generi: ["kinds"],
  persona: ["person"], aiuto: ["helper"], posta: ["stake"], unColpoSolo: ["oneShot"], ottieni: ["gain"], riesci: ["success"],
  nonRiesci: ["failure"], notizia: ["clue"], rovescio: ["reversal"], dono: ["bonus"], meta: ["half"], prezzo: ["price"],
  avversario: ["opponent"], andarsene: ["leave"], parlare: ["talk"], fini: ["endings"], seTiPrende: ["ifCaught"], fatto: ["fact"],
  nonFatto: ["notFact"], misura: ["measure"], cosaProprieta: ["itemProperty"], nonNotizia: ["notClue"], tratto: ["trait"],
  convinzione: ["belief"], statoAnimo: ["mood"], dimensione: ["dimension"], conosci: ["know"], tradisce: ["wouldBetray"],
  compagno: ["companion"], qui: ["here"], trattoCompagno: ["companionTrait"], traccia: ["trace"], momento: ["period"],
  logorio: ["strain"], ferita: ["wound"], filo: ["thread"], scadenza: ["deadline"], stato: ["state"], proprieta: ["property", "properties"],
  bugia: ["lie"], bugiaScoperta: ["lieFound"], tracciaQui: ["traceHere"], logorioSuAmbito: ["strainOnDomain"], tagScena: ["sceneTag"],
  togliFatto: ["removeFact"], rompi: ["break"], verifica: ["verify"], togliConvinzione: ["removeBelief"], origine: ["origin"],
  togliTratto: ["removeTrait"], cambia: ["change"], livello: ["level"], congeda: ["dismiss"], passaStatoAnimo: ["endMood"],
  rimedio: ["remedy"], gravita: ["severity"], ambito: ["domain"], segno: ["scar"], cura: ["heal"], tempo: ["time"],
  preparazione: ["preparation"], tacca: ["mark"], trova: ["find"], riconosci: ["recognize"], dimensioni: ["bond"],
  conosciuta: ["known"], reazioni: ["reactions"], risposte: ["answers"], argomento: ["topic"], fiducia: ["trust"], meno: ["guarded"],
  nonSa: ["dontKnow"], puoTradire: ["canBetray"], femminile: ["feminine"], posti: ["slots"], scena: ["scene"], momenti: ["periods"],
  scoperta: ["discovery"], verita: ["truth"], smentitaDa: ["disprovedBy"], contrasto: ["conflictsWith"], dubbioDa: ["doubtedBy"],
  lasciare: ["letGo"], tenere: ["keep"], da: ["from"], scorta: ["supply"], attrezzo: ["tool"], contiene: ["holds"], pesante: ["heavy"],
  consuma: ["consumes"], dove: ["where"], luoghi: ["places"], allAperto: ["outdoors"], iniziale: ["initial"], aggiungi: ["add"],
  togli: ["remove"], dura: ["lasts"], poi: ["then"], caselle: ["boxes"], alScadere: ["onExpiry"], salvoSe: ["unless"],
  criterioFondo: ["floorRule"], ambiti: ["domains"], strade: ["routes"], aggravanti: ["aggravators"], preparazioni: ["preparations"],
  catalogo: ["catalog"], unita: ["unit"], plurale: ["plural"], logorii: ["strains"], statiAnimo: ["moods"], armi: ["weapons"],
  ferite: ["wounds"], lieveGuarisceIn: ["lightHealsIn"], graveDiventaMortaleIn: ["seriousTurnsMortalIn"], mortaleUccideIn: ["mortalKillsIn"],
  conMortaleSoloAmbiti: ["mortalOnlyDomains"], siMuore: ["canDie"], calaOgniOre: ["fadesEveryHours"], imprevistoFinoA: ["mishapUpTo"],
  avversari: ["opponents"], repertorio: ["repertoire"], crescita: ["growth"], tacche: ["marks"], sociali: ["socialSkills"],
  paura: ["fear"], aManiVuote: ["emptyHanded"], difesa: ["defense"], resistenza: ["endurance"], partenza: ["base"], fondo: ["floor"],
  causa: ["reason"], delCorpo: ["bodily"], siGuadagna: ["earned"], cause: ["reasons"], serve: ["needs"], annullataDa: ["cancelledBy"],
  logora: ["drains"], zona: ["zone"], sospende: ["suspends"], tranquillo: ["quiet"], andarci: ["goingThere"], tra: ["between"],
  costo: ["cost"], durata: ["duration"], penalita: ["penalty"], passa: ["fades"], inLuogoTranquillo: ["inQuietPlace"],
  alPrimoNonRiesci: ["onFirstFailure"], stadi: ["stages"], saleCon: ["risesWith"], crollo: ["collapse"], colpisce: ["hits"],
  inVista: ["inSight"], alloScoperto: ["inTheOpen"], contro: ["against"], natura: ["nature"], copertura: ["cover"],
  puntiDeboli: ["weakPoints"], gradi: ["grades"], pericolo: ["danger"], arma: ["weapon"], sociale: ["social"],
  sogliaDifesa: ["defenseThreshold"], movente: ["motive"], vuole: ["wants"], smette: ["stopsIf"], mantieneLaParola: ["keepsWord"],
  perdi: ["loss"], debito: ["debt"], affetto: ["affection"], rancore: ["grudge"],
};
/** I valori fissi di prima, in italiano. */
const VALORI_DI_PRIMA: Record<string, string> = {
  vera: "true", incompleta: "partial", falsa: "false", lieve: "light", grave: "serious", mortale: "mortal", morte: "death",
  fiducia: "trust", debito: "debt", paura: "fear", affetto: "affection", rancore: "grudge", "si-chiude": "withdraws", avanza: "advances",
  luogo: "place", prova: "check", cosa: "item", ferita: "wound", rovescio: "reversal", arco: "arc", fissa: "fixed",
  vittoria: "victory", sconfitta: "defeat", prezzo: "price",
};
/** Come si chiama, a chi scrive, un elemento di un elenco: «la scena «archivio»». */
const ELEMENTO: Record<string, string> = {
  scenes: "scena", choices: "scelta", people: "persona", clues: "notizia", beliefs: "convinzione", deductions: "deduzione",
  items: "cosa", combinations: "combinazione", threads: "filo", deadlines: "scadenza", states: "stato del mondo", topics: "argomento",
  lies: "bugia", answers: "risposta", reactions: "reazione", routine: "voce della routine", endings: "fine", skills: "capacità",
  traits: "tratto", properties: "proprietà", places: "luogo", routes: "strada", periods: "momento", aggravators: "aggravante",
  preparations: "preparazione", catalog: "voce del catalogo", strains: "logorio", moods: "stato d'animo", weapons: "arma",
  opponents: "avversario", weakPoints: "punto debole", protections: "protezione", repertoire: "voce del repertorio", values: "valore",
  facts: "fatto", measures: "misura", domains: "ambito", effects: "effetto", lines: "riga", shifts: "spostamento",
  onEnter: "effetto", text: "pezzo di testo", all: "condizione", any: "condizione",
};
/** Che cosa è una definizione, detto a chi scrive: «una condizione». */
const CHE_COSA: Record<string, string> = { Condition: "una condizione", Effect: "un effetto", Text: "un testo" };
const TIPI: Record<string, string> = { object: "un oggetto, fra parentesi graffe", array: "un elenco, fra parentesi quadre", string: "un testo, fra virgolette", number: "un numero", boolean: "true oppure false" };

function distanza(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1));
  return d[a.length][b.length];
}
/** La chiave giusta, per chi ha scritto quella di prima in italiano o ha sbagliato una lettera. */
function suggerimento(scritta: string, possibili: string[]): string | undefined {
  const prima = (PRIMA[scritta] ?? []).find((x) => possibili.includes(x));
  if (prima) return `«${scritta}» è il nome di prima, in italiano: adesso si scrive «${prima}».`;
  const vicine = possibili.map((x) => ({ x, d: distanza(scritta, x) })).filter((v) => v.d <= Math.max(1, Math.floor(v.x.length / 4))).sort((a, b) => a.d - b.d);
  if (vicine.length) return `Forse volevi «${vicine[0].x}»?`;
  return undefined;
}
function elenco(xs: unknown[]): string {
  const v = xs.map((x) => `«${x}»`);
  return v.length <= 1 ? v.join("") : `${v.slice(0, -1).join(", ")} o ${v[v.length - 1]}`;
}
function tipoDi(v: unknown): string {
  return Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
}
function primaFrase(t: string | undefined): string {
  if (!t) return "";
  const i = t.search(/[.:;](\s|$)/);
  return `: ${(i > 0 ? t.slice(0, i) : t).replace(/^./, (x) => x.toLowerCase())}`;
}

/** Controlla dei dati contro uno schema e dice, per chi scrive, che cosa non va. */
class Lettore {
  problemi: SchemaProblem[] = [];
  /** Le condizioni e gli effetti incontrati leggendo, con il punto in cui stanno. */
  trovati: Array<{ che: string; dove: string; valore: unknown }> = [];
  private radice: Schema;
  private nomeRadice: string;
  constructor(radice: Schema, nomeRadice: string) {
    this.radice = radice;
    this.nomeRadice = nomeRadice;
  }
  private definizione(s: Schema): { s: Schema; nome?: string } {
    if (!s.$ref) return { s };
    const nome = s.$ref.split("/").pop()!;
    return { s: this.radice.$defs![nome], nome };
  }
  /** Quanti problemi darebbe, senza registrarli. */
  private prova(v: unknown, s: Schema, dove: string[]): SchemaProblem[] {
    const l = new Lettore(this.radice, this.nomeRadice);
    l.leggi(v, s, dove);
    return l.problemi;
  }
  private segna(dove: string[], testo: string) {
    this.problemi.push({ dove: [this.nomeRadice, ...dove].join(", "), testo });
  }
  leggi(v: unknown, s0: Schema, dove: string[]): void {
    const { s, nome } = this.definizione(s0);
    if (nome === "Condition" || nome === "Effect") this.trovati.push({ che: nome, dove: [this.nomeRadice, ...dove].join(", "), valore: v });
    if (s.anyOf) return this.alternative(v, s, nome, dove);
    if (s.enum) {
      if (!s.enum.includes(v)) {
        const prima = typeof v === "string" ? VALORI_DI_PRIMA[v] : undefined;
        this.segna(dove, prima && s.enum.includes(prima) ? `«${v}» è il valore di prima, in italiano: adesso si scrive «${prima}».` : `Può essere soltanto ${elenco(s.enum)}: c'è scritto ${JSON.stringify(v)}.`);
      }
      return;
    }
    if (s.const !== undefined) {
      if (v !== s.const) this.segna(dove, `Deve essere ${JSON.stringify(s.const)}: c'è scritto ${JSON.stringify(v)}.`);
      return;
    }
    if (s.type) {
      const t = tipoDi(v);
      const giusto = s.type === "number" ? t === "number" && Number.isFinite(v) : s.type === "object" ? t === "object" : t === s.type;
      if (!giusto) {
        this.segna(dove, `Deve essere ${TIPI[s.type]}: c'è scritto ${JSON.stringify(v)?.slice(0, 60)}.`);
        return;
      }
    }
    if (s.type === "object") return this.oggetto(v as Record<string, unknown>, s, dove);
    if (s.type === "array") return this.elenco(v as unknown[], s, dove);
  }
  private oggetto(v: Record<string, unknown>, s: Schema, dove: string[]) {
    const props = s.properties ?? {};
    const possibili = Object.keys(props).filter((k) => k !== "$schema");
    for (const [k, x] of Object.entries(v)) {
      if (props[k]) this.leggi(x, props[k], [...dove, `«${k}»`]);
      else if (s.additionalProperties && typeof s.additionalProperties === "object") this.leggi(x, s.additionalProperties, [...dove, `«${k}»`]);
      else if (s.additionalProperties === false) {
        const aiuto = suggerimento(k, possibili);
        this.segna(dove, `«${k}» non è una chiave che il motore conosca qui. ${aiuto ?? `Quelle possibili sono: ${possibili.join(", ")}.`}`);
      }
    }
    for (const k of s.required ?? []) if (!(k in v)) this.segna(dove, `Manca «${k}»${primaFrase(props[k]?.description)}.`);
  }
  private elenco(v: unknown[], s: Schema, dove: string[]) {
    if (s.minItems !== undefined && s.minItems === s.maxItems && v.length !== s.minItems) this.segna(dove, `Deve avere ${s.minItems} elementi: ne ha ${v.length}.`);
    const ultimo = dove[dove.length - 1]?.replace(/[«»]/g, "");
    const nome = ELEMENTO[ultimo ?? ""];
    v.forEach((x, i) => {
      const id = x && typeof x === "object" && !Array.isArray(x) && typeof (x as { id?: unknown }).id === "string" ? (x as { id: string }).id : undefined;
      const qui = [...dove.slice(0, -1), nome ? (id ? `${nome} «${id}»` : `${nome} n. ${i + 1}`) : `${dove[dove.length - 1]} n. ${i + 1}`];
      const sx = s.prefixItems?.[i] ?? s.items;
      if (sx) this.leggi(x, sx, qui);
    });
  }
  private alternative(v: unknown, s: Schema, nome: string | undefined, dove: string[]) {
    const varianti = s.anyOf!.map((a) => this.definizione(a).s);
    const oggetti = varianti.every((a) => a.type === "object" && a.additionalProperties === false);
    if (oggetti && v && typeof v === "object" && !Array.isArray(v)) {
      // Una condizione o un effetto: lo riconosce la sua chiave.
      const chiavi = Object.keys(v);
      const buone = varianti.filter((a) => chiavi.every((k) => k in (a.properties ?? {})));
      if (buone.length) {
        const prima = buone.find((a) => (a.required ?? []).every((k) => k in v)) ?? buone[0];
        return this.leggi(v, prima, dove);
      }
      const principali = varianti.map((a) => (a.required ?? Object.keys(a.properties ?? {}))[0]).filter(Boolean);
      const aiuto = chiavi.map((k) => suggerimento(k, principali)).find(Boolean);
      this.segna(dove, `${JSON.stringify(v).slice(0, 60)} non è ${CHE_COSA[nome ?? ""] ?? "un oggetto"} che il motore conosca. ${aiuto ?? `Si scrive con una di queste chiavi: ${principali.join(", ")}.`}`);
      return;
    }
    // Le altre alternative (un testo o un elenco di pezzi, per esempio): basta che una vada bene.
    const esiti = varianti.map((a) => this.prova(v, a, dove));
    const buona = esiti.findIndex((e) => e.length === 0);
    if (buona >= 0) return this.leggi(v, varianti[buona], dove);
    const tipi = varianti.map((a) => a.type).filter(Boolean) as string[];
    if (!varianti.some((a) => !a.type || a.type === tipoDi(v))) {
      this.segna(dove, `Deve essere ${tipi.map((t) => TIPI[t]).join(", oppure ")}.`);
      return;
    }
    this.problemi.push(...esiti.sort((a, b) => a.length - b.length)[0]);
  }
}

/** Lo schema dell'ambientazione, o della storia. */
export function schemaDi(quale: "ambientazione" | "storia"): Schema {
  return (quale === "ambientazione" ? schemaAmbientazione : schemaStoria) as unknown as Schema;
}

/** Ogni condizione, o ogni effetto, di un'ambientazione o di una storia, anche annidati, con il punto in cui sta. I dati devono essere in regola con lo schema. */
export function trovaNeiDati<T>(dati: unknown, quale: "ambientazione" | "storia", che: "Condition" | "Effect"): Array<{ dove: string; valore: T }> {
  const schema = (quale === "ambientazione" ? schemaAmbientazione : schemaStoria) as unknown as Schema;
  const l = new Lettore(schema, quale);
  l.leggi(dati, schema, []);
  return l.trovati.filter((x) => x.che === che).map((x) => ({ dove: x.dove, valore: x.valore as T }));
}

/** I problemi di un'ambientazione o di una storia, rispetto al loro schema. Nessun problema: un elenco vuoto. */
export function validateSchema(dati: unknown, quale: "ambientazione" | "storia"): SchemaProblem[] {
  const schema = (quale === "ambientazione" ? schemaAmbientazione : schemaStoria) as unknown as Schema;
  const l = new Lettore(schema, quale);
  l.leggi(dati, schema, []);
  return l.problemi;
}
