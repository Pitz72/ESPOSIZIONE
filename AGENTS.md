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
2. **La partita è del motore.** La ricevi da `newGame`, `act` e `load`, la conservi, e la passi a `view`, `act` e `save`. Non leggerla e non cambiarla: la sua forma può cambiare da una versione all'altra.
3. **Quello che ti serve sta nella vista.** `view(engine, game)` dice le cose a parole, pronte da scrivere a schermo (`scene`, `status`, il `frame` di ogni prova), e in id e numeri, nella `memory`: il luogo, la zona e il momento, le ore, le cose e i fatti, le notizie, i legami, la Traccia di ogni zona, le scadenze, gli stati del mondo, chi c'è. Per sapere se una condizione scritta nei dati vale adesso, chiedi a `holds(engine, game, condition)`. I nomi sono in inglese, quelli della seconda parte di [`GLOSSARIO-CHIAVI.md`](GLOSSARIO-CHIAVI.md); i testi della storia restano nella sua lingua, e le frasi che scrive il motore si leggono in italiano o in inglese (vedi «Le parole e le lingue»).
4. **Non ricavare mai un dato dalle parole.** Niente espressioni regolari sui testi della vista e degli eventi, niente ricerca di una parola dentro una frase. Ogni evento porta in `data` gli id e i numeri di ciò che è cambiato: la notizia e il suo stato, la cosa e quante, la persona e il legame, la ferita, la Traccia, la scena da cui si parte e quella in cui si arriva. Gli effetti, i suoni e le voci si legano a quelli. Le parole possono cambiare, per una correzione o per una traduzione; gli id e i numeri restano.
5. **Non rifare le regole.** Il momento del giorno, le ore, le probabilità, i gradi e le fasce li calcola il motore. Se il gioco li ricalcola, prima o poi sbaglia.
6. **Il quadro si mostra prima di ogni prova**, con le quattro domande in quest'ordine: *Puoi farlo? Ci riesci? Quanto ti costa? Che cosa cambia dopo?* (§21). Nel `frame` sono `can`, `odds`, `cost` e `outcomes`. Sotto «Ci riesci?» scrivi quanto devono fare i dadi (`odds.diceNeeded`). Se `outcomes.deadly` è vero, la prova può uccidere: dillo bene in vista.
7. **I dadi li tira il motore**, dentro `act`. L'animazione dei dadi mostra un tiro che è già avvenuto: i numeri veri sono nell'evento `roll`, che li porta sempre. Se la prova è sotto Facile non si tira (`odds.noRoll`), e al posto del tiro arriva l'evento `noRoll`. La resistenza allo stremo la tira il tempo che passa, non chi gioca: è l'evento `endurance`, con i suoi dadi.
8. **Nessun testo generato durante il gioco** (§48.3). Tutto ciò che si legge, e tutto ciò che si ascolta, l'ha scritto l'autore prima. Niente modelli linguistici mentre si gioca.
9. **Esplorare è gratis, agire costa; nessuna abilità di mani** (§48.4). Muoversi in una stanza non fa passare il tempo del motore, e il risultato di un'azione non dipende dalla mira o dai riflessi.
10. **La messa in scena legata agli id della storia sta in un file suo**, con un test che si accorge quando la storia cambia: i punti cliccabili di ogni scelta, i ritratti, le battute recitate, le luci. L'esempio è la demo: [`demo/sr/messa-in-scena.js`](demo/sr/messa-in-scena.js) e `strumento/motore/test/allineamento.test.ts`.
11. **Le parole si cambiano con `prepare`, non dopo.** Se il gioco parla in un'altra lingua, o in prima persona, passa al motore le frasi e i testi che vuole: non sostituire parole nelle frasi già scritte.
12. **Se alla vista manca qualcosa, non aggirarla: scrivilo.** È un buco del motore, e si chiude nel motore. Annotalo in `DA-FARE.md`, o nel registro della tua prova, con che cosa ti serviva e perché.

## Le parole e le lingue

Ogni testo dell'autore ha una chiave ricavata dagli id, come `story.scenes.archivio.choices.sottrarre.text` (§48.5). La vista e gli eventi la dicono accanto al testo (`textKey`, `titleKey`, `textKeys`, `stakeKey`): a quella si lega il file della voce.

- **Per tradurre una storia**: `node src/cli.ts testi --lingua en` scrive due file in `testi/`, uno per l'ambientazione e uno per la storia, con le frasi da tradurre. Lo stesso comando li aggiorna quando la storia cambia, senza perdere il lavoro fatto, e segna le frasi da rivedere (`"review": true`).
- **Per giocarla tradotta**: `prepare(setting, story, { language: "en", texts: [traduzioneAmbientazione, traduzioneStoria] })`. Ciò che non è tradotto resta nella lingua dell'autore.
- **Per cambiare qualche frase del motore**: `prepare(setting, story, { phrases: { retry: (ore) => … } })`. I nomi sono quelli di `strumento/motore/src/lingue/it.ts`. L'esempio è la demo, che parla in prima persona: [`demo/sr/prima-persona.js`](demo/sr/prima-persona.js).
- **Per scrivere le etichette fisse** (le fasce, i gradi, la gravità delle ferite, i livelli) nella lingua in cui si gioca: `wordsOf(engine)`.
- **Una lingua nuova** è un file come `it.ts` o `en.ts`: TypeScript dice quali frasi mancano.

## Dove guardare

- [`strumento/motore/README.md`](strumento/motore/README.md), «Per chi costruisce un gioco»: le funzioni, la vista, le azioni speciali che si passano ad `act`.
- [`GLOSSARIO-CHIAVI.md`](GLOSSARIO-CHIAVI.md): nella prima parte le chiavi dei dati, nella seconda i nomi dell'interfaccia, tutti in inglese, ciascuno con la parola italiana del gioco. Lo schema dei dati è in `strumento/motore/schema/`.
- Due giochi costruiti sul motore, da cui imparare: l'app testuale, [`strumento/motore/web/gioco.ts`](strumento/motore/web/gioco.ts), e l'avventura grafica, [`demo/`](demo/README.md). Tutte e due usano soltanto l'interfaccia pubblica e non leggono la partita: un test lo controlla (`test/interfaccia.test.ts`).

## Che cosa il motore non dà ancora

Lo diciamo, perché chi costruisce un gioco non lo scopra a metà strada.

- **Il motore parla due lingue**, l'italiano e l'inglese, ma una storia intera in inglese non è ancora stata giocata: le frasi inglesi sono provate dai test, non da chi legge. Il librogame, l'app, il terminale e i messaggi dei controlli per chi scrive hanno le loro parole soltanto in italiano.
- **La documentazione completa dei tipi** della vista e degli eventi non è ancora scritta: oggi la guida è il README del motore, con i commenti dei tipi in `src/motore.ts`, `src/stato.ts` e `src/eventi.ts` (gli eventi, commentati uno per uno), e il glossario.

## In English, in short

ESPOSIZIONE is the narrative engine of a video game: text interactive fiction, graphic adventures and narrative role-playing games, with whatever graphics, animation, effects, music and voice acting the game wants. The engine owns the rules and the story's memory; the game only stages them. Use the engine only through `strumento/motore/src/index.ts`: `prepare`, `newGame`, `view`, `act`, `save`, `load`, `holds`. Treat the game state (`Game`) as opaque: store it and pass it back, never read or change it. Everything a game needs is in `view()`: ready-made text in `scene` and `status` (the story's text in its own language; the engine's own phrases in Italian or English, chosen with `prepare(setting, story, { language, texts, phrases })`), and ids and numbers in `memory`; use `holds()` to test a data condition. Every event from `act()` carries `data` with the ids and numbers of what changed (see `src/eventi.ts`): hook effects, sounds and voices to those; an event with empty `text` has nothing to print. Every text written by the author has a stable key (`textKey`): bind translations and voice files to it. To change wording, pass `phrases` and `texts` to `prepare`; never patch sentences afterwards. Never parse the engine's text, never re-implement its rules (time of day, hours, odds, grades, bands), let `act()` roll the dice, show the check `frame` (`can`, `odds`, `cost`, `outcomes`, in that order) before every roll, and never generate text at play time. All names are listed in `GLOSSARIO-CHIAVI.md`, part two. If the view lacks something you need, report it: it is a gap in the engine, and it gets fixed there.
