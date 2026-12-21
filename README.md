<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="typst/assets/logo/esposizione-inlinea-negativo.svg">
    <img src="typst/assets/logo/esposizione-inlinea-positivo.svg" alt="ESPOSIZIONE: Narrative RPG Engine" width="540">
  </picture>
</div>

<br>

**Il motore narrativo di un videogioco: interactive fiction, avventure grafiche, giochi di ruolo narrativi. E, dagli stessi dati, il librogame.**

> Ogni azione pone quattro domande: puoi farlo, ci riesci, quanto ti costa, che cosa cambia dopo.

ESPOSIZIONE è il motore narrativo di un videogioco, con la grafica, le animazioni, gli effetti, la musica e le voci che il gioco vuole avere. Serve a scrivere e giocare storie lunghe e ramificate, in cui un personaggio esplora, indaga, tratta e sceglie, e in cui il mondo, gli oggetti e le persone reagiscono a quello che fa. Il personaggio è fatto di capacità, tratti detti a parole, cose, notizie e convinzioni, legami con le persone, e condizioni. Prima di ogni azione che conta il gioco mostra il **quadro**: se puoi farla, quanto è probabile riuscirci, quanto ti costa, che cosa può cambiare. I dadi rispondono con quattro fasce: in pieno, riesci, quasi, non riesci. Quando manca poco, chi gioca sceglie come va a finire: prendere tutto e pagarne il prezzo, accontentarsi della metà, oppure ritirarsi e scoprire qualcosa per riprovare. Il costo dipende da dove, quando e come agisci, e i dadi non lo toccano. La violenza è realistica: un colpo può uccidere, e per questo è l'ultima risorsa.

Il motore tiene le regole e la memoria della storia; il gioco le mette in scena, e non decide niente che riguardi le regole. Lo stesso motore funziona in quattro formati, con gli stessi numeri: **gioco grafico**, dall'avventura illustrata al gioco di ruolo con una mappa da esplorare, **app testuale**, **librogame** in solitaria, **gioco da tavolo** con un narratore. Chi costruisce un gioco, persona o intelligenza artificiale, comincia da [`AGENTS.md`](AGENTS.md).

## Da dove cominciare

Tutto sta in un documento: [`ESPOSIZIONE-DESIGN-3.md`](ESPOSIZIONE-DESIGN-3.md), impaginato in [`pdf/ESPOSIZIONE-DESIGN-3.pdf`](pdf/ESPOSIZIONE-DESIGN-3.pdf).

| Se vuoi | Leggi |
|---|---|
| capire tutto il progetto in una pagina | [`PANORAMICA.md`](PANORAMICA.md): che cosa fa, che cosa farà, dove ci serve un parere |
| capire l'idea in dieci minuti | la Parte I, con la scena giocata del §2 |
| sapere com'è fatto il personaggio | la Parte II |
| sapere come si gioca | le Parti IV e V: le quattro domande, le quattro fasce e il quadro |
| costruire un gioco sopra il motore | [`AGENTS.md`](AGENTS.md): le regole, in una pagina; poi [`strumento/motore/README.md`](strumento/motore/README.md), «Per chi costruisce un gioco», e il §48.4 |
| scrivere una storia | la Parte IX, gli esempi di tre generi nella Parte X, e l'appendice B, un'ambientazione compilata per intero |
| sapere dove va il progetto | [`ROADMAP.md`](ROADMAP.md): le fasi, dal motore stabile a un sistema per ogni genere |
| sapere che cosa resta da fare, voce per voce | [`DA-FARE.md`](DA-FARE.md): la prossima sessione, le decisioni aperte, le piccole cose |
| sapere che cosa è provato | «Che cosa è provato e che cosa no», in apertura, e la Parte XI |
| giocare subito | il librogame di prova [`pdf/SANTA-RITA-librogame.pdf`](pdf/SANTA-RITA-librogame.pdf), l'app web [`strumento/motore/libro/santa-rita.html`](strumento/motore/libro/santa-rita.html) da aprire nel browser, oppure `node src/cli.ts gioca` in `strumento/motore/`; la demo grafica, [`demo/`](demo/README.md), con `node demo/strumenti/serve.js` |

## Che cosa c'è

```
ESPOSIZIONE-DESIGN-3.md  il documento di design 3.0: il personaggio, il mondo, le quattro domande,
                         le gradazioni, le persone, la scrittura, tre generi, la verifica
AGENTS.md                per chi costruisce un gioco con il motore, persona o intelligenza artificiale
ROADMAP.md               le sei fasi per arrivare a un sistema compiuto, per ogni genere
DA-FARE.md               che cosa resta da fare, da dove riparte la prossima sessione
GLOSSARIO-CHIAVI.md      i nomi inglesi delle chiavi dei file di dati, per lo schema della 3.1
prova-esterna/           la prova di un autore esterno: le istruzioni e il prompt di avvio
pdf/                     il documento e il librogame di prova, impaginati
typst/                   la catena che produce i PDF, font compresi
strumento/motore/        ESPOSIZIONE Studio 3.0: il motore, i dati del porto, la storia di prova,
                         controlli, simulazione, generatore del librogame e app web
demo/                    la demo: Il registro della Santa Rita come avventura grafica, sullo stesso motore
archivio/                il documento di design 2.0, la specifica 1.3, il vecchio strumento InteractiveWriter
                         e tutto il lavoro che li ha preceduti
```

## Stato

**Documento di design 3.0, settembre 2026, rivisto il 29 ottobre.** Il personaggio in sei parti, i luoghi descritti con proprietà che rispondono a tutte e quattro le domande, le persone con legami a più dimensioni, le notizie che si verificano e si smentiscono, le convinzioni, le quattro fasce, lo stato del mondo. La revisione di ottobre ha messo davanti le regole come sono oggi e ha spostato in appendice la storia delle scelte; l'appendice D dice che cosa è cambiato rispetto al 2.0, che sta in `archivio/`. Il 16 dicembre è cominciata la 3.1 con la mappa dei luoghi (§11.5), in cui l'autore dichiara le strade fra i luoghi e il motore compone da solo le scelte per spostarsi, e con le routine delle persone (§11.6), che dicono una volta sola dove sta ciascuno, e quando.

**Che cosa è provato e che cosa no.** Il motore 3.0 esiste, passa i suoi 126 test (che controllano anche che i numeri del documento siano quelli che il motore produce, e che librogame, app e demo escano dai sorgenti di adesso) e i quarantuno controlli sui dati. Mille partite simulate per ciascuna delle tredici strategie automatiche finiscono tutte, senza blocchi né errori, e superano i sei criteri del §54.2. Il librogame di prova, *Il registro della Santa Rita*, esce dagli stessi dati della partita digitale. L'autore ha giocato per intero la versione 2.0 dell'app; nessuno ha ancora giocato il 3.0. Il progetto va avanti lo stesso: le decisioni si prendono con il ragionamento e con le simulazioni, e le prove con le persone, quando arrivano, le correggono con i criteri del §54.

Chi prova il gioco riceve l'app, [`strumento/motore/libro/santa-rita.html`](strumento/motore/libro/santa-rita.html), e il foglio [`PER-CHI-PROVA.txt`](PER-CHI-PROVA.txt): che cosa guardare, che cosa annotare, e che cosa mandarci alla fine.

Il repository contiene un'ambientazione soltanto, il porto dell'appendice B, e serve da esempio. Le ambientazioni dei progetti veri vivono nei loro repository.

## Rigenerare i PDF

Il librogame si rigenera prima dai dati, dalla cartella `strumento/motore/`, con `node src/cli.ts libro`. Poi si impagina insieme al documento di design 3.0. Il PDF del 2.0 sta in `archivio/pdf/` e non si ricostruisce più.

Servono [Typst](https://typst.app) 0.14 o successivo e Python 3. I font stanno in `typst/fonts/` e non vanno installati: la catena li passa a Typst con `--font-path`, così il PDF è identico su qualunque macchina. Dalla cartella `typst/`:

```powershell
.\build.ps1
```

I font usati sono TeX Gyre Pagella, TeX Gyre Heros e DejaVu Sans Mono, tutti liberi. I TeX Gyre vengono da [GUST](https://www.gust.org.pl/projects/e-foundry/tex-gyre) e stanno sotto GUST Font License; DejaVu sotto la licenza Bitstream Vera. Sono nel repository perché senza di essi Typst compila lo stesso, ripiega su un altro carattere e produce un documento diverso senza segnalare niente.

## Diritti

I testi e il codice di questo repository — il documento di design, l'archivio, lo strumento in `strumento/` e la demo in `demo/` — sono © 2026 Simone Pizzi — Runtime Multimedia, rilasciati sotto licenza [Creative Commons Attribuzione – Condividi allo stesso modo 4.0 Internazionale](LICENSE) (CC BY-SA 4.0). Per il codice la CC BY-SA è una scelta non convenzionale e deliberata: una licenza sola per l'intero progetto. Chiunque può usarli, adattarli e costruirci sopra, anche commercialmente, a due condizioni: l'attribuzione a **Simone Pizzi — Runtime Multimedia** accompagna sempre ciò che deriva da qui, e ciò che ne deriva resta aperto, sotto questa stessa licenza. Le meccaniche in sé non sono di nessuno; il testo che le espone ha un autore.

Restano fuori dalla licenza:

- il marchio e il logotipo **Runtime Multimedia** in `typst/assets/` — tutti i diritti riservati, nessuna licenza d'uso;
- il logotipo **ESPOSIZIONE** in `typst/assets/logo/` — identifica questo motore e questa sede, non le derivazioni; il nome si può citare, il segno no;
- i font in `typst/fonts/`, che appartengono ai rispettivi autori e sono ridistribuiti sotto le loro licenze (GUST Font License, Bitstream Vera).
