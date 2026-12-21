# Per chi costruisce un gioco con ESPOSIZIONE

*Scritto il 21 dicembre 2026. Vale per chiunque usi il motore per fare un gioco: una persona, oppure un'intelligenza artificiale come Claude o Gemini. Chi lavora sul motore stesso parte da [`DA-FARE.md`](DA-FARE.md).*

## Che cos'è ESPOSIZIONE

ESPOSIZIONE è il motore narrativo di un videogioco. Con lo stesso motore si fa un'interactive fiction da leggere, un'avventura grafica, un gioco di ruolo narrativo, con la grafica, le animazioni, gli effetti, la musica e le voci che il gioco vuole avere. Dagli stessi dati escono anche il librogame da stampare e la partita al tavolo.

Il lavoro è diviso in due, e la divisione non si sposta mai.

- **Il motore** tiene le regole e la memoria della storia. Sa che cosa si può fare adesso, con quale quadro, e risolve le prove: tira i dadi, sceglie la fascia, applica gli effetti, fa passare il tempo.
- **Il gioco** mette in scena. Disegna, anima, suona, fa parlare le persone. Non decide niente che riguardi le regole.

Il motore sta in [`strumento/motore/`](strumento/motore/README.md). Le regole sono nel documento di design, [`ESPOSIZIONE-DESIGN-3.md`](ESPOSIZIONE-DESIGN-3.md); per costruire un gioco conta soprattutto il §48, «Quattro formati», e in particolare il §48.4, «Il gioco grafico».

## Le regole per chi costruisce un gioco

1. **Usa il motore soltanto da `strumento/motore/src/index.ts`.** Non importare gli altri file di `src/`: sono il motore dentro, e cambiano.
2. **La partita è del motore.** La ricevi da `nuovaPartita`, `agisci` e `apri`, la conservi, e la passi a `vista`, `agisci` e `salva`. Non leggerla e non cambiarla: la sua forma può cambiare da una versione all'altra.
3. **Quello che ti serve sta nella vista.** `vista(gioco, partita)` dice le cose a parole, pronte da scrivere a schermo (`scena`, `stato`, il `quadro` di ogni prova), e in id e numeri, nella `memoria`: il luogo, la zona e il momento, le ore, le cose e i fatti, le notizie, i legami, la Traccia di ogni zona, le scadenze, gli stati del mondo, chi c'è. Per sapere se una condizione scritta nei dati è vera adesso, chiedi a `vale(gioco, partita, condizione)`.
4. **Non ricavare mai un dato dalle parole.** Niente espressioni regolari sui testi della vista, niente ricerca di una parola dentro una frase. Le parole possono cambiare, per una correzione o per una traduzione; gli id e i numeri restano.
5. **Non rifare le regole.** Il momento del giorno, le ore, le probabilità, i gradi e le fasce li calcola il motore. Se il gioco li ricalcola, prima o poi sbaglia.
6. **Il quadro si mostra prima di ogni prova**, con le quattro domande in quest'ordine: *Puoi farlo? Ci riesci? Quanto ti costa? Che cosa cambia dopo?* (§21). Sotto «Ci riesci?» scrivi quanto devono fare i dadi (`riesci.dadi`). Se `dopo.mortale` è vero, la prova può uccidere: dillo bene in vista.
7. **I dadi li tira il motore**, dentro `agisci`. L'animazione dei dadi mostra un tiro che è già avvenuto: i numeri veri sono nell'evento `tiro`.
8. **Nessun testo generato durante il gioco** (§48.3). Tutto ciò che si legge, e tutto ciò che si ascolta, l'ha scritto l'autore prima. Niente modelli linguistici mentre si gioca.
9. **Esplorare è gratis, agire costa; nessuna abilità di mani** (§48.4). Muoversi in una stanza non fa passare il tempo del motore, e il risultato di un'azione non dipende dalla mira o dai riflessi.
10. **La messa in scena legata agli id della storia sta in un file suo**, con un test che si accorge quando la storia cambia: i punti cliccabili di ogni scelta, i ritratti, le battute recitate, le luci. L'esempio è la demo: [`demo/sr/messa-in-scena.js`](demo/sr/messa-in-scena.js) e `strumento/motore/test/allineamento.test.ts`.
11. **Se alla vista manca qualcosa, non aggirarla: scrivilo.** È un buco del motore, e si chiude nel motore. Annotalo in `DA-FARE.md`, o nel registro della tua prova, con che cosa ti serviva e perché.

## Dove guardare

- [`strumento/motore/README.md`](strumento/motore/README.md), «Per chi costruisce un gioco»: le funzioni, la vista, le azioni speciali che si passano ad `agisci`.
- [`GLOSSARIO-CHIAVI.md`](GLOSSARIO-CHIAVI.md) e lo schema in `strumento/motore/schema/`: la forma dei dati, in inglese.
- Due giochi costruiti sul motore, da cui imparare: l'app testuale, [`strumento/motore/web/gioco.ts`](strumento/motore/web/gioco.ts), e l'avventura grafica, [`demo/`](demo/README.md). Tutte e due usano soltanto l'interfaccia pubblica e non leggono la partita: un test lo controlla (`test/interfaccia.test.ts`).

## Che cosa il motore non dà ancora

Lo diciamo, perché chi costruisce un gioco non lo scopra a metà strada.

- **I testi non hanno ancora un id stabile.** Per tradurre una storia e per doppiarla, ogni testo che il giocatore legge o ascolta deve avere una chiave a cui legare la traduzione e il file della voce. È il prossimo lavoro grosso (DA-FARE).
- **Gli eventi hanno i loro dati soltanto in parte.** Il tiro, l'esito e la risposta di una persona portano i dati; gli altri eventi (una notizia, una cosa presa, la Traccia che sale, una ferita) per ora portano solo il testo. Per gli effetti e i suoni, intanto, si confronta la memoria di prima con quella di dopo.
- **La documentazione completa dei tipi** della vista e degli eventi non è ancora scritta: oggi la guida è il README del motore, con i commenti dei tipi in `src/motore.ts` e `src/stato.ts`.
- **Le chiavi della vista e degli eventi sono ancora in italiano**, mentre quelle dei dati sono in inglese. Passeranno all'inglese anche loro, con le funzioni e i tipi: Simone l'ha deciso il 21 dicembre, e i nomi sono nella seconda parte di [`GLOSSARIO-CHIAVI.md`](GLOSSARIO-CHIAVI.md), in attesa di approvazione.

## In English, in short

ESPOSIZIONE is the narrative engine of a video game: text interactive fiction, graphic adventures and narrative role-playing games, with whatever graphics, animation, effects, music and voice acting the game wants. The engine owns the rules and the story's memory; the game only stages them. Use the engine only through `strumento/motore/src/index.ts`. Treat the game state (`Partita`) as opaque: store it and pass it back, never read or change it. Everything a game needs is in `vista()`: ready-made Italian text in `scena` and `stato`, and ids and numbers in `memoria`; use `vale()` to test a data condition. Never parse the engine's text, never re-implement its rules (time of day, hours, odds, grades, bands), let `agisci()` roll the dice, show the check frame (`quadro`) before every roll, and never generate text at play time. If the view lacks something you need, report it: it is a gap in the engine, and it gets fixed there.
