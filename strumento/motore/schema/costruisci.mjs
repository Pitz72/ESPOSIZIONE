/**
 * Lo schema dei dati (JSON Schema 2020-12), ricavato dai tipi del motore (src/tipi.ts): così
 * non può dire cose diverse da quelle che il motore legge. Le descrizioni sono i commenti dei
 * tipi. Scrive schema/ambientazione.schema.json e schema/storia.schema.json, e la mappa dei testi,
 * schema/testi.json: dove, nei dati, ci sono parole da leggere (§48.5). La mappa va dentro ogni gioco, e per
 * questo tiene soltanto le strade che portano a un testo.
 *
 *   node schema/costruisci.mjs            scrive i file
 *   node schema/costruisci.mjs --stampa   li stampa, senza scriverli (per i test)
 *
 * Vuole TypeScript, che è fra le dipendenze di sviluppo: la prima volta, `npm install`.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const ts = createRequire(import.meta.url)("typescript");

/** Le chiavi che mette il motore, non l'autore: nello schema non ci sono. */
const DEL_MOTORE = new Set(["Scelta.route"]);
/** Le radici: il file e il tipo da cui parte. */
const RADICI = [
  { file: "ambientazione.schema.json", tipo: "Setting", titolo: "L'ambientazione di ESPOSIZIONE", descrizione: "La scheda dell'ambientazione (§43 del documento di design): capacità, tratti, luoghi, momenti, catalogo delle difficoltà, logorii, armi, avversari, repertorio." },
  { file: "storia.schema.json", tipo: "Story", titolo: "Una storia di ESPOSIZIONE", descrizione: "Una storia giocabile con il motore: il personaggio, la memoria, le persone, le notizie, le scene e le scelte." },
];

const sorgente = readFileSync(join(QUI, "..", "src", "tipi.ts"), "utf8");
const sf = ts.createSourceFile("tipi.ts", sorgente, ts.ScriptTarget.ESNext, true);
const dichiarazioni = new Map();
for (const n of sf.statements) if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) dichiarazioni.set(n.name.text, n);

/** Il commento /** … *\/ di un nodo, su una riga sola. */
function commento(n) {
  const docs = n.jsDoc ?? [];
  const t = docs.map((d) => (typeof d.comment === "string" ? d.comment : (d.comment ?? []).map((x) => x.text ?? "").join(""))).join(" ").trim();
  return t ? t.replace(/\s*\n\s*/g, " ") : undefined;
}

function letterale(n) {
  const l = n.literal;
  if (ts.isStringLiteral(l)) return l.text;
  if (ts.isNumericLiteral(l)) return Number(l.text);
  if (ts.isPrefixUnaryExpression(l) && l.operator === ts.SyntaxKind.MinusToken) return -Number(l.operand.text);
  if (l.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (l.kind === ts.SyntaxKind.FalseKeyword) return false;
  throw new Error(`Letterale che non so tradurre: ${l.getText(sf)}`);
}

function oggetto(membri, proprietario) {
  const properties = {};
  const required = [];
  for (const m of membri) {
    if (!ts.isPropertySignature(m)) throw new Error(`Membro che non so tradurre in ${proprietario}: ${m.getText(sf)}`);
    const nome = m.name.text;
    if (DEL_MOTORE.has(`${proprietario}.${nome}`)) continue;
    const s = tipo(m.type, `${proprietario}.${nome}`);
    const d = commento(m);
    properties[nome] = d ? { description: d, ...s } : s;
    if (!m.questionToken) required.push(nome);
  }
  return { type: "object", properties, ...(required.length ? { required } : {}), additionalProperties: false };
}

const usati = new Set();
function tipo(n, dove) {
  switch (n.kind) {
    case ts.SyntaxKind.StringKeyword: return { type: "string" };
    case ts.SyntaxKind.NumberKeyword: return { type: "number" };
    case ts.SyntaxKind.BooleanKeyword: return { type: "boolean" };
    case ts.SyntaxKind.ParenthesizedType: return tipo(n.type, dove);
    case ts.SyntaxKind.LiteralType: return { const: letterale(n) };
    case ts.SyntaxKind.ArrayType: return { type: "array", items: tipo(n.elementType, dove) };
    case ts.SyntaxKind.TupleType: return { type: "array", prefixItems: n.elements.map((e) => tipo(e, dove)), minItems: n.elements.length, maxItems: n.elements.length };
    case ts.SyntaxKind.TypeLiteral: return oggetto(n.members, dove);
    case ts.SyntaxKind.IntersectionType: {
      // Un oggetto fatto di due: le chiavi dell'uno e dell'altro, e quelle che servono a tutti e due.
      const parti = n.types.map((t) => {
        const s = tipo(t, dove);
        return s.$ref ? structuredClone(definizione(s.$ref.split("/").pop())) : s;
      });
      const properties = Object.assign({}, ...parti.map((s) => s.properties));
      const required = [...new Set(parti.flatMap((s) => s.required ?? []))];
      return { type: "object", properties, ...(required.length ? { required } : {}), additionalProperties: false };
    }
    case ts.SyntaxKind.UnionType: {
      const membri = n.types;
      if (membri.every((t) => ts.isLiteralTypeNode(t))) return { enum: membri.map(letterale) };
      return { anyOf: membri.map((t) => {
        const s = tipo(t, dove);
        const d = commento(t);
        return d ? { description: d, ...s } : s;
      }) };
    }
    case ts.SyntaxKind.TypeReference: {
      const nome = n.typeName.getText(sf);
      const args = n.typeArguments ?? [];
      if (dichiarazioni.has(nome)) { usati.add(nome); return { $ref: `#/$defs/${nome}` }; }
      if (nome === "Array") return { type: "array", items: tipo(args[0], dove) };
      if (nome === "Partial") { const s = tipo(args[0], dove); delete s.required; return s; }
      if (nome === "Record") {
        const chiavi = args[0];
        const valori = tipo(args[1], dove);
        if (chiavi.kind === ts.SyntaxKind.StringKeyword) return { type: "object", additionalProperties: valori };
        const k = tipo(chiavi, dove);
        const elenco = k.enum ?? (k.$ref ? definizione(k.$ref.split("/").pop()).enum : undefined);
        if (!elenco) throw new Error(`Record con chiavi che non so tradurre in ${dove}`);
        return { type: "object", properties: Object.fromEntries(elenco.map((x) => [x, valori])), required: elenco, additionalProperties: false };
      }
      throw new Error(`Tipo che non so tradurre in ${dove}: ${nome}`);
    }
    default: throw new Error(`Tipo che non so tradurre in ${dove}: ${n.getText(sf)}`);
  }
}

const definizioni = new Map();
function definizione(nome) {
  if (definizioni.has(nome)) return definizioni.get(nome);
  const n = dichiarazioni.get(nome);
  definizioni.set(nome, {}); // per i tipi che si richiamano da soli, come le condizioni
  const s = ts.isInterfaceDeclaration(n) ? oggetto(n.members, nome) : tipo(n.type, nome);
  const d = commento(n);
  const def = d ? { description: d, ...s } : s;
  definizioni.set(nome, def);
  return def;
}

function schema(radice) {
  usati.clear();
  definizioni.clear();
  const corpo = definizione(radice.tipo);
  // Le definizioni che servono, anche a quelle che servono.
  let prima;
  do {
    prima = usati.size;
    for (const u of [...usati]) definizione(u);
  } while (usati.size !== prima);
  const $defs = Object.fromEntries([...usati].filter((u) => u !== radice.tipo).sort().map((u) => [u, definizioni.get(u)]));
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: `https://github.com/Pitz72/ESPOSIZIONE/strumento/motore/schema/${radice.file}`,
    title: radice.titolo,
    description: `${radice.descrizione} Generato da src/tipi.ts con schema/costruisci.mjs: non si modifica a mano.`,
    ...corpo,
    properties: { $schema: { description: "Il percorso di questo schema, per gli editor che lo sanno leggere.", type: "string" }, ...corpo.properties },
    $defs,
  };
}

/** Dello schema, soltanto ciò che porta a un testo. Le alternative si riconoscono dalle chiavi: di quelle restano tutti i nomi. */
function mappaDeiTesti(s) {
  const nomeDi = (x) => x.$ref?.split("/").pop();
  const porta = new Set(["Words"]);
  const arriva = (x) => (x.$ref ? porta.has(nomeDi(x)) : [...Object.values(x.properties ?? {}), ...(x.prefixItems ?? []), ...(x.anyOf ?? []), x.items, typeof x.additionalProperties === "object" ? x.additionalProperties : undefined].some((y) => y && arriva(y)));
  for (let n = -1; n !== porta.size; ) { n = porta.size; for (const [nome, d] of Object.entries(s.$defs)) if (arriva(d)) porta.add(nome); }
  const variante = new Set();
  const segna = (x) => { for (const y of x.anyOf ?? []) if (y.$ref) variante.add(nomeDi(y)); for (const y of [...Object.values(x.properties ?? {}), ...(x.prefixItems ?? []), ...(x.anyOf ?? []), x.items, x.additionalProperties]) if (y && typeof y === "object") segna(y); };
  for (const x of [s, ...Object.values(s.$defs)]) segna(x);
  const sfronda = (x, intero) => {
    if (x.$ref) return { $ref: nomeDi(x) };
    if (x.anyOf) return { anyOf: x.anyOf.filter(arriva).map((y) => sfronda(y, true)) };
    const o = intero ? { type: x.type } : {};
    if (x.properties) o.properties = Object.fromEntries(Object.entries(x.properties).filter(([, y]) => intero || arriva(y)).map(([k, y]) => [k, arriva(y) ? sfronda(y) : {}]));
    if (intero && x.required) o.required = x.required;
    if (x.items && arriva(x.items)) o.items = sfronda(x.items);
    if (x.prefixItems?.some(arriva)) o.prefixItems = x.prefixItems.map((y) => (arriva(y) ? sfronda(y) : {}));
    if (typeof x.additionalProperties === "object" && arriva(x.additionalProperties)) o.additionalProperties = sfronda(x.additionalProperties);
    return o;
  };
  const $defs = Object.fromEntries(Object.entries(s.$defs).filter(([k]) => porta.has(k)).map(([k, d]) => [k, k === "Words" ? { type: "string" } : sfronda(d, variante.has(k))]));
  return { ...sfronda(s), $defs };
}

const stampa = process.argv.includes("--stampa");
const uscite = {}, testi = {};
for (const r of RADICI) {
  const s = schema(r);
  testi[r.tipo === "Setting" ? "setting" : "story"] = mappaDeiTesti(s);
  const testo = JSON.stringify(s, null, 2) + "\n";
  uscite[r.file] = testo;
  if (!stampa) writeFileSync(join(QUI, r.file), testo);
}
uscite["testi.json"] = JSON.stringify(testi) + "\n";
if (!stampa) writeFileSync(join(QUI, "testi.json"), uscite["testi.json"]);
if (stampa) process.stdout.write(JSON.stringify(uscite));
else console.log(`Schema scritti: ${Object.keys(uscite).join(", ")}`);
