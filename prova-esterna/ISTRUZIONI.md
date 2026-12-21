# La prova esterna

*Scritto il 21 dicembre 2026. Queste istruzioni valgono per chiunque faccia la prova: un'altra intelligenza artificiale, come Gemini di Google, o una persona. Qui si parla a chi la fa, con il «tu».*

## Che cos'è

ESPOSIZIONE è un motore per scrivere e giocare romanzi di ruolo. Finora l'hanno usato soltanto le persone e i programmi che l'hanno costruito, che sanno perché ogni regola è fatta così. Questa prova serve a capire se funziona anche per chi arriva da fuori: se con la sola documentazione e il codice si può scrivere una storia nuova, che passi i controlli e si giochi, e costruirle sopra un gioco con un aspetto proprio.

È una delle condizioni per chiudere la versione 3.1 del motore: «una storia scritta da una persona che non ha partecipato allo sviluppo, con la sola documentazione» (DA-FARE.md, §4).

Non è una gara. Una prova in cui ti blocchi e lo scrivi bene vale quanto una in cui tutto fila, e forse di più: ci dice che cosa manca. Per questo la cosa più preziosa che consegni non è la storia, è il registro delle difficoltà.

## Le regole

1. **Non modificare il motore.** Non toccare niente in `strumento/motore/` (codice, dati, schema, test), in `demo/`, nei documenti, nella Santa Rita. Se una cosa che vuoi fare non si può fare, non cambiare il codice: scrivilo nel registro, con che cosa avresti voluto e perché.
2. **Lavora solo nella tua cartella**, `prova-esterna/gemini/` (o con il tuo nome, se non sei Gemini), su un ramo git tuo, `prova-gemini`, fatto partire da `main`. Fai commit spesso sul tuo ramo, con messaggi in italiano che dicono che cosa hai fatto. Non fare commit su `main` e non fare push, se Simone non te lo chiede.
3. **Leggi tutto quello che vuoi**, compreso il codice. Ma ogni volta che per capire una cosa hai dovuto leggere il codice invece della documentazione, annotalo nel registro: è un buco della documentazione.
4. **La storia è tua.** Inventala tu, con il tuo stile. Non copiare la Santa Rita, né nella trama né nei testi: usala soltanto per vedere com'è fatto un file di dati. Niente persone, marchi o luoghi reali presentati come veri.
5. **Scrivi in italiano**, i testi della storia e i documenti che consegni. Le chiavi dei file di dati sono in inglese: è il formato.
6. **Il gioco non genera testo mentre si gioca.** Tutto ciò che il giocatore legge lo hai scritto tu prima, nei dati; niente modelli linguistici durante la partita (§48.3 del documento di design).
7. **Lascia stare i file degli altri** che trovi nel repository fuori dal tuo ramo, come `Esposizione_traduzione.md` o `NOTA-PER-CLAUDE.md`: non li leggere per la prova e non toccarli.

## Che cosa leggere, in quest'ordine

1. `README.md` e `PANORAMICA.md`: che cos'è il progetto, in due pagine.
2. `ESPOSIZIONE-DESIGN-3.md`: il documento di design, le regole come sono oggi. È lungo; leggilo tutto almeno una volta. Le parti che userai di più sono la IV e la V (come si agisce: le quattro domande, le fasce, il quadro), la VI (le persone), la VII (il pericolo), la IX (come si scrive una storia, con i controlli del §47) e l'appendice B (un'ambientazione compilata per intero). Le appendici A e C sono le tabelle e il glossario delle parole del gioco.
3. `GLOSSARIO-CHIAVI.md`: le chiavi dei file di dati, in inglese, con il nome italiano di prima e che cosa vogliono dire.
4. `strumento/motore/README.md`: com'è fatto il motore, i comandi, e come si costruisce un'interfaccia.
5. `strumento/motore/schema/ambientazione.schema.json` e `storia.schema.json`: la forma esatta dei dati. Le descrizioni sono in italiano. Se il tuo editor legge JSON Schema, i file di dati che lo nominano con `$schema` si controllano mentre li scrivi.
6. `strumento/motore/dati/`: l'ambientazione del porto e la storia della Santa Rita, come esempio di file completi. `strumento/motore/libro/santa-rita.md` è la stessa storia stampata come librogame: si legge bene per capire come gioca.

## Che cosa fare

### 1. Proporre, prima di scrivere

Prima di scrivere i dati, presenta a Simone la tua idea in una decina di righe: il genere, i luoghi, le persone, la trama in breve, i finali, e l'idea estetica del gioco. Il genere è libero, purché lontano dal porto del Seicento della Santa Rita: un giallo, un horror, un fantastico, una fantascienza, un racconto per ragazzi. La Parte X del documento ne abbozza tre (la villa sul lago, il faro di Punta Nera, il campo sul lago): puoi partire da lì o inventarne uno tuo. Aspetta il suo via.

### 2. L'ambientazione e la storia

Scrivi due file, in `prova-esterna/gemini/dati/`:

- un'**ambientazione**, `<nome>.ambientazione.json`: la scheda del §43, con le capacità, i tratti, le proprietà dei luoghi, i momenti, il catalogo delle difficoltà, i logorii, le armi, gli avversari, il repertorio di ogni zona. Il porto è un esempio di quanto può essere ricca; la tua può essere più piccola, ma deve essere completa per lo schema;
- una **storia**, `<nome>.storia.json`, che usa quell'ambientazione (la chiave `setting` della storia è l'`id` dell'ambientazione). Fra le 15 e le 30 scene.

In cima a ciascun file metti `"$schema"` con il percorso dello schema, per esempio `"../../../strumento/motore/schema/storia.schema.json"`.

La storia deve provare il motore, ma restare una storia. Qui sotto c'è l'elenco delle funzioni: usa ciascuna almeno una volta **dove ha senso nella tua trama**. Se una non ci sta, non forzarla: scrivi nel registro perché non c'entrava. Una storia che usa tutto a forza è un banco di prova travestito, e non ci dice se il motore regge una storia vera.

- **Agire**: prove con il loro costo (gli ambiti, le proprietà dei luoghi, i momenti, il Fondo, le righe scritte dall'autore), gli scatti di soglia del catalogo, le aggravanti, le preparazioni; il *Quasi* con la sua metà e il suo prezzo; il dono di *In pieno*; il rovescio allo scoperto; il ripiego che non si tira; una prova da un colpo solo (§16–§28).
- **Il personaggio**: capacità e livelli, tratti (anche uno del corpo che chiude una via e ne apre un'altra, e uno che si guadagna con la storia), cose (un attrezzo, una luce, una cosa ingombrante, un contenitore, una cosa nascosta, una da riconoscere, una pesante, una fragile, una che si consuma, una combinazione), convinzioni con una notizia che le mette in dubbio, notizie vere, false con la loro smentita, in contrasto fra loro, e una deduzione (§4–§10).
- **Il mondo**: la mappa (strade, scene d'ingresso, uscite), le routine delle persone, gli stati del mondo, una scadenza, un filo, un logorio, uno stato d'animo, le ferite con un'arma e una protezione, la Traccia con gli imprevisti e il repertorio, un luogo tranquillo (§11–§15, §34–§38).
- **Le persone**: legami con le loro reazioni, un aiuto, un tradimento possibile, un compagno, un confronto (con punti deboli, la finestra, parlare, andarsene), le domande per argomento con risposte di chi si fida e di chi no, una bugia che si può scoprire (§29–§33, §31.1, §31.2).
- **La struttura**: almeno uno snodo, finali di vittoria, di sconfitta e di morte, la crescita (§15.5, §39–§42).

### 3. I controlli, il librogame, le simulazioni

Dalla cartella `strumento/motore/` (la prima volta: `npm install`; serve Node 22.6 o successivo). Al posto di `D` metti la tua cartella dei dati, `../../prova-esterna/gemini/dati`:

```
node src/cli.ts controlla --ambientazione D/<nome>.ambientazione.json --storia D/<nome>.storia.json
node src/cli.ts gioca     --ambientazione D/<nome>.ambientazione.json --storia D/<nome>.storia.json
node src/cli.ts libro     --ambientazione D/<nome>.ambientazione.json --storia D/<nome>.storia.json --uscita ../../prova-esterna/gemini/libro.md
node src/cli.ts simula    --ambientazione D/<nome>.ambientazione.json --storia D/<nome>.storia.json --partite 1000
node --test
```

- I **controlli** leggono prima lo schema, poi i quarantuno controlli del §47. La storia è pronta quando non ci sono errori; gli avvisi si possono lasciare, se nel registro spieghi perché.
- **Gioca** la tua storia nel terminale fino a un finale, almeno una volta per ogni tipo di finale. Se non puoi scrivere le scelte a mano, `--scelte 1,3,2,…` gioca una sequenza di scelte; `--seme N` fissa i dadi.
- Il **librogame** si genera da solo: leggilo, è un buon modo per vedere la storia da fuori.
- Le **simulazioni** fanno giocare la storia a tredici giocatori automatici. Confronta i risultati con i sei criteri del §54.2 e scrivi nella nota quali passano e quali no.
- **I test del motore** (`node --test`) devono restare tutti verdi: se non lo sono, hai toccato qualcosa che non dovevi.

### 4. Il gioco, con un aspetto tuo

Costruisci in `prova-esterna/gemini/gioco/` un gioco testuale per il browser sopra la tua storia, con un design estetico tuo: la tua idea di colori, caratteri, impaginazione, movimento, suono se vuoi. L'app della Santa Rita (`strumento/motore/web/`) e la demo grafica (`demo/`) sono due esempi di interfacce costruite sul motore; non copiarne l'aspetto.

- Usa il motore **soltanto dalla sua interfaccia pubblica**, `strumento/motore/src/index.ts`: `prepare` e `newGame` per cominciare, `view` per sapere che cosa mostrare, `act` per risolvere una scelta, `save` e `load` per i salvataggi, `holds` per chiedere se una condizione dei dati vale. La partita è del motore: si conserva e si passa, non si legge. Le regole sono in [`AGENTS.md`](../AGENTS.md), e valgono tutte. Il quadro di ogni prova (le quattro domande del §21) arriva nella vista, nel `frame` di ogni scelta: mostralo prima che chi gioca tiri.
- La guida dell'interfaccia è nel [`README.md` del motore](../strumento/motore/README.md), «Per chi costruisce un gioco»; i nomi, tutti in inglese, sono nella seconda parte di [`GLOSSARIO-CHIAVI.md`](../GLOSSARIO-CHIAVI.md). I tipi completi della vista e degli eventi sono commentati in `src/motore.ts` e `src/stato.ts`. Annota nel registro tutto quello che ti è mancato.
- Per il browser il motore va impacchettato: `strumento/motore/web/costruisci.mjs` mostra come, con esbuild. Il risultato migliore è un solo file HTML che si apre senza server e senza rete, con i caratteri tipografici dentro o di sistema.
- Il testo deve essere comodo da leggere: corpo generoso e contrasto alto. Deve funzionare anche con la tastiera.
- Il gioco deve ricordare la partita fra una visita e l'altra, con `save` e `load`. Se un salvataggio non si apre, `load` lancia un errore con il perché: dillo a chi gioca, e non scriverci sopra.

### 5. Il registro delle difficoltà

In `prova-esterna/gemini/REGISTRO.md`. È la parte più importante della prova. Una voce ogni volta che qualcosa ti ha fatto fermare:

- **che cosa volevi fare**;
- **dove hai cercato**: il paragrafo del documento, il file di codice;
- **che cosa non era chiaro**, o mancava, o era sbagliato;
- **come hai risolto**, o perché non hai potuto;
- **quanto ti è costato**: poco, abbastanza, molto;
- **che cosa proporresti**, se ti viene in mente.

Copia nel registro anche i messaggi dei controlli e dello schema che hai ricevuto, e scrivi accanto se ti hanno detto subito che cosa fare o se hai dovuto indovinare. Alla fine, una pagina di sintesi: che cosa del motore e della documentazione funziona bene per chi arriva da fuori, che cosa no, e le tre cose da sistemare per prime.

### 6. La nota di consegna

In `prova-esterna/gemini/NOTA.md`: che cosa hai fatto, come si gioca il tuo gioco, i risultati dei controlli e delle simulazioni, l'idea estetica in poche righe, e che cosa non hai verificato. Sii esatto: se una cosa non l'hai provata, scrivi che non l'hai provata.

## Quando fermarti e chiedere

Fermati e chiedi a Simone prima di andare avanti se: ti sembra di dover modificare il motore per fare qualcosa che il documento promette; i test del motore non passano; non riesci a far passare i controlli dopo vari tentativi; vuoi cambiare il genere o l'impianto dopo che Simone ha dato il via.

## Come leggeremo la prova

Guarderemo: se la storia passa lo schema e i controlli senza che il motore sia stato toccato; se si gioca dall'inizio a ciascun finale; che cosa dicono le simulazioni rispetto al §54.2; se il gioco usa soltanto l'interfaccia pubblica; e, soprattutto, il registro: ogni difficoltà annotata diventa una correzione alla documentazione, ai messaggi o al motore.
