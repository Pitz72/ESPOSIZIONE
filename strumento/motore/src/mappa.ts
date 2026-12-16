/**
 * La mappa dei luoghi (§11.5). L'autore dichiara una volta, nell'ambientazione, quali
 * strade collegano i luoghi e quante ore ci vogliono; nella storia segna per ogni luogo
 * la scena d'ingresso. Il motore fa il resto: ogni scena d'ingresso, e ogni scena che
 * dichiara le uscite, offre da sola una scelta per ogni strada che parte dal suo luogo,
 * «Vado ai magazzini (un'ora)», invece che l'autore la scriva in ogni scena.
 *
 * Le scelte della mappa sono scelte come le altre: `prepara` le aggiunge alla storia, e
 * da lì le vedono il gioco, il librogame, i controlli e le simulazioni.
 */

import type { Ambientazione, Luogo, Scelta, Storia, Strada } from "./tipi.ts";

const NUMERI = ["", "", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici"];

/** Una durata a parole, nell'unità dell'ambientazione: «un'ora», «tre ore». */
export function inOre(amb: Ambientazione, n: number): string {
  const u = amb.tempo.unita;
  if (n === 1) return /^[aeiou]/i.test(u) ? `un'${u}` : `un ${u}`;
  return `${NUMERI[n] ?? n} ${amb.tempo.plurale}`;
}

/** Come si dice andare in un luogo: quello che scrive l'autore, oppure «a» con l'articolo del nome. */
export function andarci(l: Luogo): string {
  if (l.andarci) return l.andarci;
  const art: Array<[RegExp, string]> = [[/^La /, "alla "], [/^Il /, "al "], [/^I /, "ai "], [/^L'/, "all'"], [/^Lo /, "allo "], [/^Gli /, "agli "], [/^Le /, "alle "]];
  for (const [re, a] of art) if (re.test(l.nome)) return l.nome.replace(re, a);
  return `a ${l.nome}`;
}

/** Le strade che partono da un luogo, con il luogo a cui portano. */
export function stradeDa(amb: Ambientazione, luogo: string): Array<{ strada: Strada; verso: string }> {
  const out: Array<{ strada: Strada; verso: string }> = [];
  for (const s of amb.strade ?? []) {
    if (s.tra[0] === luogo) out.push({ strada: s, verso: s.tra[1] });
    else if (s.tra[1] === luogo) out.push({ strada: s, verso: s.tra[0] });
  }
  return out;
}

/** La scena d'ingresso di ogni luogo che ne ha una. */
export function ingressi(storia: Storia): Map<string, string> {
  const m = new Map<string, string>();
  for (const s of storia.scene) if (s.ingresso && !m.has(s.luogo)) m.set(s.luogo, s.id);
  return m;
}

/**
 * La storia con le scelte della mappa. Una strada diventa una scelta soltanto se il luogo
 * a cui porta ha una scena d'ingresso: un luogo senza ingresso, come la nave della Santa
 * Rita, si raggiunge solo per le vie che scrive l'autore. La scelta dice «Torno…» per il
 * luogo in cui comincia la storia, dove chi gioca è già stato, e «Vado…» per gli altri;
 * durante il gioco `vista` la aggiorna con i luoghi visitati.
 */
export function conMappa(amb: Ambientazione, storia: Storia): Storia {
  if (!amb.strade?.length) return storia;
  const ingresso = ingressi(storia);
  const partenza = storia.scene.find((s) => s.id === storia.inizio)?.luogo;
  const scene = storia.scene.map((sc) => {
    if (!(sc.ingresso || sc.uscite) || sc.confronto || sc.finale) return sc;
    const nuove: Scelta[] = [];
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
        ...(strada.ore > 0 ? { effetti: [{ tempo: strada.ore }] } : {}),
        ...(strada.se ? { requisito: strada.se, ...(strada.richiede ? { richiede: strada.richiede } : { nascondiSeChiusa: true }) } : {}),
        strada: { luogo: verso, vado, torno },
      });
    }
    return nuove.length ? { ...sc, scelte: [...(sc.scelte ?? []), ...nuove] } : sc;
  });
  return { ...storia, scene };
}
