/**
 * La mappa dei luoghi (§11.5). L'autore dichiara una volta, nell'ambientazione, quali
 * strade collegano i luoghi e quante ore ci vogliono; nella storia segna per ogni luogo
 * la scena d'ingresso. Il motore fa il resto: ogni scena d'ingresso, e ogni scena che
 * dichiara le uscite, offre da sola una scelta per ogni strada che parte dal suo luogo,
 * «Vado ai magazzini (un'ora)», invece che l'autore la scriva in ogni scena.
 *
 * Le scelte della mappa sono scelte come le altre: `prepare` le aggiunge alla storia, e
 * da lì le vedono il gioco, il librogame, i controlli e le simulazioni.
 */

import type { Setting, Choice, Story, Route } from "./tipi.ts";
import { it, type Phrases } from "./lingue/it.ts";

/** Una durata a parole, nell'unità dell'ambientazione: «un'ora», «tre ore». */
export function inOre(amb: Setting, n: number, frasi: Phrases = it): string {
  return frasi.hours(n, amb.time.unit, amb.time.plural);
}

/** Le strade che partono da un luogo, con il luogo a cui portano. */
export function stradeDa(amb: Setting, luogo: string): Array<{ strada: Route; verso: string }> {
  const out: Array<{ strada: Route; verso: string }> = [];
  for (const s of amb.routes ?? []) {
    if (s.between[0] === luogo) out.push({ strada: s, verso: s.between[1] });
    else if (s.between[1] === luogo) out.push({ strada: s, verso: s.between[0] });
  }
  return out;
}

/** La scena d'ingresso di ogni luogo che ne ha una. */
export function ingressi(storia: Story): Map<string, string> {
  const m = new Map<string, string>();
  for (const s of storia.scenes) if (s.entrance && !m.has(s.place)) m.set(s.place, s.id);
  return m;
}

/**
 * La storia con le scelte della mappa. Una strada diventa una scelta soltanto se il luogo
 * a cui porta ha una scena d'ingresso: un luogo senza ingresso, come la nave della Santa
 * Rita, si raggiunge solo per le vie che scrive l'autore. La scelta dice «Torno…» per il
 * luogo in cui comincia la storia, dove chi gioca è già stato, e «Vado…» per gli altri;
 * durante il gioco `view` la aggiorna con i luoghi visitati.
 */
export function conMappa(amb: Setting, storia: Story, frasi: Phrases = it): Story {
  if (!amb.routes?.length) return storia;
  const ingresso = ingressi(storia);
  const partenza = storia.scenes.find((s) => s.id === storia.start)?.place;
  const scene = storia.scenes.map((sc) => {
    if (!(sc.entrance || sc.exits) || sc.confrontation || sc.ending) return sc;
    const nuove: Choice[] = [];
    for (const { strada, verso } of stradeDa(amb, sc.place)) {
      const arrivo = ingresso.get(verso);
      const luogo = amb.places.find((l) => l.id === verso);
      if (!arrivo || !luogo || verso === sc.place) continue;
      const ore = strada.hours > 0 ? inOre(amb, strada.hours, frasi) : undefined;
      const vado = frasi.goTo(luogo, ore);
      const torno = frasi.goBack(luogo, ore);
      nuove.push({
        id: `route:${verso}`,
        text: verso === partenza ? torno : vado,
        goTo: arrivo,
        ...(strada.hours > 0 ? { effects: [{ time: strada.hours }] } : {}),
        ...(strada.if ? { requires: strada.if, ...(strada.requiresText ? { requiresText: strada.requiresText } : { hideIfClosed: true }) } : {}),
        route: { place: verso, goText: vado, backText: torno },
      });
    }
    return nuove.length ? { ...sc, choices: [...(sc.choices ?? []), ...nuove] } : sc;
  });
  return { ...storia, scenes: scene };
}
