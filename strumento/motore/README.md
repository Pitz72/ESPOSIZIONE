# ESPOSIZIONE Studio — il motore 3.0

Il motore di [`ESPOSIZIONE-DESIGN-3.md`](../../ESPOSIZIONE-DESIGN-3.md). Scritto da capo il 23 settembre 2026 per il 2.0, adeguato al 3.0 il 25 settembre 2026; il 27 settembre ha imparato le cose nei luoghi, i posti e lo stato del mondo (§7.3, §11.4); il 29 ottobre le regole nuove del *Quasi* (§28.3), il quadro che scrive la soglia («→ 10») invece di un «+2» (§21.1) e le scadenze che avanzano per ciò che fai (§15.4); il 16 dicembre, primi passi della 3.1, la mappa dei luoghi (§11.5) e le routine delle persone (§11.6); il 21 dicembre gli snodi (§15.5), il ricordo nel quadro (§30.1), le domande per argomento (§31.1) e le bugie (§31.2). TypeScript puro, nessuna dipendenza, gira con Node 22.6 o successivo senza compilare niente.

È il motore narrativo di un videogioco: un'interactive fiction, un'avventura grafica o un gioco di ruolo narrativo lo usano per le regole e per la memoria della storia, e mettono in scena a modo loro. Dagli stessi dati escono quattro cose:

- **la partita**, nel terminale oppure in qualunque gioco, testuale o grafico, che usi le due funzioni `view` e `act`;
- **il librogame**, in Markdown, che la catena Typst del repository impagina in [`pdf/SANTA-RITA-librogame.pdf`](../../pdf/SANTA-RITA-librogame.pdf). Le notizie sono voci numerate in fondo al libro, in ordine mescolato, da leggere solo quando un paragrafo dice di segnarle;
- **l'app web**, [`libro/santa-rita.html`](libro/santa-rita.html): un solo file HTML con dentro motore, dati e interfaccia, da aprire in qualunque browser. Ha un panorama del porto disegnato in tempo reale, con la luce che cambia col momento del giorno. Il quadro è un foglio della capitaneria con le quattro domande e la barra delle fasce, su cui rotolano i dadi e cadono due timbri: la fascia e il grado. Il *Quasi* compare fra le scelte, ciascuna con il suo costo. Quando c'è un compagno, il foglio ha tre linguette (da solo, con il suo aiuto, lui al posto tuo) e il quadro si ricalcola per ciascuna. La scheda mostra tratti, compagni, persone, convinzioni e il taccuino con lo stato di ogni notizia. Lo schermo largo ha tre colonne: a sinistra «Qui e adesso» (la giornata, la nave, il tempo che fa, come stai, la Traccia), al centro la storia e le scelte, con quelle chiuse raccolte in fondo, a destra la scheda in quattro linguette (Tu, Cose, Taccuino, Persone), che si segnano quando vi cambia qualcosa. Sotto i 1200 pixel la colonna di sinistra diventa la linguetta «Adesso», e la nave e la fatica passano in una striscia sul panorama. Nella scheda le cose hanno i loro posti e un pulsante per lasciarle dove sei; sopra, gli stati del mondo diversi dal solito e le scadenze che li annunciano. Il pannello «Sotto il cofano» mostra i dati grezzi che il motore restituisce: l'app li disegna e basta. Da lì, o dalla schermata finale, si copia il registro della partita, che in fondo porta i dati per la prova con le persone (§54.3): i secondi di ogni quadro e ogni scelta nei *Quasi*, con la situazione in cui è stata fatta;
- **le verifiche**: i controlli del §47 (quarantuno, due dei quali si fanno rileggendo) con quelli di struttura, che trovano i rimandi rotti dovunque stiano, e i giocatori automatici del §54.2.

## Comandi

Dalla cartella `strumento/motore/`:

```powershell
node src/cli.ts gioca            # gioca nel terminale (scrivi "scheda" per vedere la scheda, "esci" per uscire)
node src/cli.ts gioca --seme 11  # la stessa partita, con gli stessi dadi
node src/cli.ts controlla        # lo schema e i controlli del §47 sui dati
node src/cli.ts libro            # rigenera libro/santa-rita.md
node src/cli.ts testi --lingua en   # i file per tradurre l'ambientazione e la storia, in testi/, nuovi o da aggiornare
node src/cli.ts gioca --lingua en   # la stessa partita con quella traduzione, e le frasi del motore in inglese
node src/cli.ts simula           # 500 partite per ciascuna delle tredici strategie automatiche, e i bivi rigiocati (--partite 1000 per il §54.2)
node --test                      # i test
```

Per giocare, provare e simulare basta Node. Per rigenerare l'app, controllare i tipi e generare lo schema servono esbuild e TypeScript, che si installano una volta sola con `npm install`:

```powershell
npm run app                      # rigenera la versione elettronica, libro/santa-rita.html
npm run tipi                     # il controllo dei tipi
npm run schema                   # rigenera lo schema dei dati, schema/*.schema.json, dai tipi
```

Poi, dalla cartella `typst/` del repository, `.\build.ps1` impagina il documento di design e il librogame.

## Com'è fatto

| File | Che cosa fa |
|---|---|
| `src/tipi.ts` | il formato dei dati: l'ambientazione (la scheda del §43) e la storia. Le chiavi sono in inglese, con i nomi di [`GLOSSARIO-CHIAVI.md`](../../GLOSSARIO-CHIAVI.md); i testi restano nella lingua di chi scrive |
| `schema/` | lo schema dei dati, in JSON Schema 2020-12: `ambientazione.schema.json` e `storia.schema.json`, ricavati dai tipi con `costruisci.mjs` (`npm run schema`); le descrizioni sono i commenti dei tipi. `testi.json`, dallo stesso script, dice soltanto dove stanno i testi, e va dentro ogni gioco al posto dello schema intero. I file dei dati nominano lo schema con `$schema`, così un editor completa le chiavi e segna gli errori |
| `src/schema.ts` | lo schema letto per chi scrive: dice dove e che cosa non va, in italiano, e suggerisce la chiave giusta, anche a chi scrive quella di prima, in italiano |
| `src/testi.ts` | le chiavi dei testi e le traduzioni (§48.5): i testi di una storia con la loro chiave, il file di una traduzione nuovo o da aggiornare, i dati con le parole tradotte |
| `src/lingue/` | tutte le frasi che scrive il motore, un file per lingua (`it.ts`, `en.ts`), ciascuno con la sua grammatica: gli articoli, le preposizioni, gli accordi |
| `src/salvataggi.ts` | i salvataggi con una versione: `save` mette la partita in un involucro con il formato, la storia e la sua impronta, e il luogo; `load` migra i formati vecchi, rifiuta le partite di un'altra storia o di un gioco più nuovo, e ripara una partita salvata prima di una correzione della storia, con gli avvisi per chi gioca. L'app lo usa per il salvataggio nel browser |
| `src/condizioni.ts` | le condizioni, anche quelle annidate dentro «all», «any» e «not», per chi le deve leggere tutte |
| `src/dadi.ts` | due dadi a sei facce, con un generatore riproducibile, e le quattro fasce |
| `src/quadro.ts` | le sezioni del quadro: la riuscita, con uno scatto al massimo per parte, e il costo, con le righe che non contano (§18, §21) |
| `src/stato.ts` | lo stato della partita: la memoria della storia, le notizie e le loro smentite, le persone e le loro reazioni, le proprietà dei luoghi, il tempo in ore, le ferite, gli stati d'animo, la Traccia, gli imprevisti; le cose nei luoghi, i posti, la forza e il riconoscere; gli stati del mondo con la loro durata, e l'ambiente che logora |
| `src/mappa.ts` | la mappa dei luoghi (§11.5): dalle strade dell'ambientazione e dalle scene d'ingresso della storia, le scelte «Vado…» e «Torno…» che `prepare` aggiunge alle scene |
| `src/routine.ts` | le routine delle persone (§11.6): le prove fatte con una persona che chiedono che ci sia, e le presenze scritte per esteso per il librogame. Dove sta una persona adesso lo dice `doveSta`, in `stato.ts` |
| `src/completa.ts` | la storia come la gioca il motore: quella dell'autore, più le scelte della mappa e le presenze delle routine. La usano `prepare`, il librogame e i controlli |
| `src/motore.ts` | `view` (che cosa mostrare, a parole e in id e numeri nella memoria) e `act` (che cosa succede): il quadro, le fasce, il *Quasi*, il dono, il rovescio, il confronto, le scelte esaurite, «Ci ripenso», «Metto insieme quello che so», gli aiuti, i compagni con le loro varianti, «Prendo…» e che cosa lasciare quando non c'è posto |
| `src/controlli.ts` | lo schema prima di tutto, poi i controlli del §47 e quelli strutturali |
| `src/simulazione.ts` | i giocatori automatici: le strategie semplici, quelle per il *Quasi*, e il giocatore con un obiettivo, che cerca la strada più breve verso una vittoria pesando probabilità, rumore e rischio di rovescio, con tre copie che nel *Quasi* scelgono sempre la stessa cosa; e i bivi fra una prova in vista e una strada al coperto, rigiocati per il criterio 4 |
| `src/libro.ts` | il generatore del librogame |
| `src/index.ts` | l'interfaccia pubblica: l'unica porta da cui un gioco usa il motore |
| `src/cli.ts` | la riga di comando |
| `web/` | l'app web: l'interfaccia (`gioco.ts`), il panorama del porto (`panorama.ts`), il suono generato nel browser (`suono.ts`), la pagina (`pagina.html`) e lo script che impacchetta tutto con il motore in un solo file. Il panorama e i colori sono il tema di questa ambientazione: un'altra storia ne avrebbe un altro. Per impacchettare usa esbuild, uno strumento di sviluppo del motore; la pagina che ne esce non ha dipendenze |
| `dati/` | l'ambientazione del porto (appendice B del documento) e la storia di prova |

## Per chi costruisce un gioco

ESPOSIZIONE è il motore narrativo di un videogioco: un'interactive fiction, un'avventura grafica, un gioco di ruolo narrativo, con la grafica, gli effetti, la musica e le voci che il gioco vuole. Il motore non disegna e non scrive niente: tiene le regole e la memoria della storia, e il gioco le mette in scena. Le regole per chi costruisce un gioco, persona o intelligenza artificiale, sono in una pagina, [`AGENTS.md`](../../AGENTS.md); qui c'è come si usa il motore. Due giochi interi costruiti così sono l'app (`web/gioco.ts`) e la demo, in [`demo/`](../../demo/README.md): usano il motore soltanto da `src/index.ts` e non leggono la partita, e `test/interfaccia.test.ts` lo controlla.

L'interfaccia è in inglese, come le chiavi dei dati, con i nomi della seconda parte di [`GLOSSARIO-CHIAVI.md`](../../GLOSSARIO-CHIAVI.md). I testi della storia restano nella sua lingua; le frasi che aggiunge il motore sono in italiano o in inglese.

```ts
import { prepare, newGame, view, act, save, load, holds } from "./src/index.ts";

const engine = prepare(setting, story);
let game = newGame(engine, seed);          // del motore: si conserva e si passa, non si legge
const v = view(engine, game);              // a parole: scene, status, choices con il loro frame; in id e numeri: memory
const { game: next, events } = act(engine, game, v.choices[0].id);
```

**A parole e in numeri.** `view` dice ogni cosa in due modi. `scene` e `status` sono le parole pronte da scrivere a schermo: il testo della scena, il luogo e il momento, le scadenze («La Santa Rita salpa: 3 su 8»), gli stati del mondo, le cose, le notizie, i tratti, le persone, chi c'è. `memory` dice le stesse cose con gli id dei dati e con i numeri: `scene`, `place`, `zone`, `period` e `hourInPeriod`, `hours`, `seed`, `facts`, `items`, `clues`, `beliefs`, `traits`, `levels`, `protections`, `people` (`level` e `bond`), `companions`, `present`, `world` (ogni stato, anche quelli al valore iniziale, con `value` e le `hours` che restano), `deadlines` (`filled` e `boxes`), `trace` (ogni zona), `strains`, `moods`, `wounds`, `lies`. Un gioco scrive con le parole e mette in scena con la memoria; non ricava mai un dato da una frase. Per sapere se una condizione scritta nei dati vale adesso, per esempio per decidere che cosa disegnare, c'è `holds(engine, game, condition)`, con le stesse condizioni della storia.

**Le scelte.** `choices` porta anche quelle chiuse, con ciò che manca (`requiresText`) e il motivo (`closedBy`: `requirement`, `belief`, `strength`, `wound`, `tooHard`, `used`). Ogni prova porta il suo `frame`, il quadro, con le quattro sezioni nell'ordine in cui si mostrano: `can` («Puoi?»), `odds` («Ci riesci?»: righe, soglia, quanto devono fare i dadi in `diceNeeded`, fasce in percentuale in `bands` e in trentaseiesimi in `exact`), `cost` («Quanto ti costa?»: righe e grado), `outcomes` («Che cosa cambia dopo?»: `full`, `success`, `almost`, `failure`, la posta in `stake`, le persone che reagiranno in `people`, e `deadly`, vero se la prova può uccidere al grado di adesso, contando anche il prezzo, la metà e la scena dove si arriva). Se c'è un compagno che conosce la capacità, la prova porta le sue `variants`: `id@help:lucia` e `id@by:lucia`, ciascuna con il suo quadro; si passano ad `act` come le altre scelte. Fra le `people` di `outcomes` ci sono anche i ricordi (§30.1): «se riesci, Bressan lo saprà». Una scelta senza ritorno porta `noReturn: true` (§15.5): il gioco lo dice prima che la si prenda. «Ci riprovo», l'id `retry`, porta in `retries` la scelta che ritenta, perché un gioco grafico la metta sullo stesso punto.

Le strade della mappa sono scelte `route:magazzini`, di `kind` `go`, con il campo `place` che dice dove portano: un gioco grafico le disegna sulla sua mappa. Le domande per argomento (§31.1) sono scelte `ask:zeno:grimani`, di `kind` `ask`, con `person` e `topic`, perché un gioco grafico le metta sulla persona; la risposta arriva come evento `answer`, con gli stessi due dati, e non fa passare tempo. Le cose che vedi nella scena sono scelte `take:leva`, con il loro `cost` («occupa due posti», oppure «non hai posto: dovrai lasciare qualcosa qui»); chiuse, con `closedBy: "strength"`, se non hai la forza di sollevarle. Le combinazioni sono `combine:accendi`, le deduzioni `deduce:armi`, «Ci ripenso» `rethink:matteo_fedele`.

**Le scelte sospese.** Quando una prova finisce nel *Quasi*, la vista successiva ha `pending`, con la prova che ci è finita (`pending.check`: `scene`, `choice`, `action`, `grade`), e offre soltanto le possibilità del *Quasi*: `almost:all`, `almost:half`, `almost:giveUp`, e in difesa `almost:graze` e `almost:loseGround`, ciascuna con il suo `cost`. Mentre ripensi a una convinzione, le scelte sono `rethink:letGo` e `rethink:keep`. Se prendi senza avere posto, `pending` è di `kind` `slot` e offre `slot:drop:olio`, `slot:give:lucia` (la porta il compagno) e `slot:none`. Lasciare una cosa quando vuoi non è fra le scelte, per non allungarle: il gioco manda ad `act` l'azione `drop:olio`, fuori dai confronti e dalle scelte sospese.

**Il confronto.** Durante un confronto la vista ha `confrontation`: `opponent` e `cover` a parole, `opponentId` e `grade` (0, 1, 2) come dati, più `window` e `defending`. Le scelte sono `weak:data` (un punto debole), `defend:muoversi` e `takeHit` in difesa, `end:parla` quando la finestra è aperta, `talk` e `leave`.

**Gli eventi.** `act` restituisce una partita nuova (quella vecchia non cambia) e la lista degli `events`, in ordine: che cosa è successo, una cosa alla volta. Ogni evento ha `kind`, `text`, le parole per chi gioca, e `data`, gli id e i numeri di ciò che è cambiato. Un gioco scrive `text` e lega gli effetti, i suoni, le animazioni e le voci a `data`: non cerca mai niente dentro le parole. Se `text` è vuoto non c'è niente da scrivere, e l'evento serve soltanto a chi mette in scena. Soltanto `text`, un pezzo di racconto, non ha dati.

```ts
for (const e of events) {
  if (e.text) registro.scrivi(e.text);
  switch (e.kind) {
    case "scene": cambiaSfondo(e.data.toPlace); break;                                   // da una scena a un'altra
    case "roll":  tiraDadi(e.data.dice, e.data.band); break;                             // un tiro già fatto
    case "wound": if (e.data.change === "wounded" && !e.data.companion) schermoRosso(e.data.severity); break;
    case "clue":  suona(e.data.status === "disproved" ? "strappo" : "penna"); break;
    case "answer": recita(e.data.person, e.data.topic, e.data.answer); break;            // la battuta doppiata
  }
}
```

I tipi stanno in [`src/eventi.ts`](src/eventi.ts), commentati uno per uno; TypeScript sa, per ogni `kind`, quali dati ci sono. In breve:

- **le prove**: `roll` (i dadi, il margine, la fascia, il grado, la capacità, e il compagno se la fa lui), `noRoll` (sotto Facile non si tira), `outcome` (`result` dice che cosa ne segue: `pending`, `success`, `failure`, `reversal`, e nel *Quasi* `all`, `allReversal`, `half`, `giveUp`), `price` e `bonus` (da dove vengono), `endurance` (la resistenza allo stremo);
- **il mondo**: `scene`, `time`, `deadline`, `world`, `trace`, `mishap`;
- **il personaggio**: `strain`, `mood`, `wound`, `protection`, `death`, `growth`, `trait`;
- **la memoria e gli altri**: `memory` (un fatto, una misura, una tappa di un filo, una preparazione), `clue`, `belief`, `item`, `person`, `answer`, `confrontation`.

Presi in ordine raccontano tutto ciò che cambia nella `memory` della vista: `test/eventi.test.ts` parte dalla memoria di prima, applica i dati degli eventi, e arriva a quella di dopo. I dadi li tira il motore: l'animazione di un gioco mostra un tiro già fatto. Ogni scena può portare un campo `presentation` con indicazioni libere per la grafica, che il motore ignora.

**Le lingue e le voci.** Ogni testo dell'autore ha una chiave ricavata dagli id (§48.5). `prepare` prende un terzo valore, tutto facoltativo: `language`, la lingua delle frasi del motore (se manca, quella delle traduzioni o quella della storia); `texts`, le traduzioni dell'ambientazione e della storia; `phrases`, le frasi del motore che il gioco vuole dire a modo suo.

```ts
const engine = prepare(setting, story, { language: "en", texts: [portoEn, santaRitaEn] });
const v = view(engine, game);
suonaVoce(v.scene.textKeys);                       // i pezzi di testo della scena, nell'ordine in cui si leggono
for (const e of events) if (e.textKey) suonaVoce([e.textKey]);
```

La vista dice `titleKey` e `textKeys` nella scena, `textKey` in ogni scelta scritta dall'autore, `stakeKey` per la posta di una prova; un evento ha `textKey` quando le sue parole, o una loro parte, sono dell'autore. Le frasi composte dal motore non hanno chiave, e nemmeno le parole dell'autore che la vista mette dentro un elenco (le righe del quadro, ciò che manca a una scelta): arrivano già tradotte, ma non sono battute da recitare. `wordsOf(engine)` dà le etichette fisse nella lingua in cui si gioca: `bands`, `grades`, `severities`, `levels`, `itemStates`, `dimensions`.

Il file di una traduzione si fa e si aggiorna con `node src/cli.ts testi --lingua en`, oppure con `translationFor`; `translationReport` dice che cosa manca e che cosa è da rivedere, e `controlla` lo ricorda. `textsOf` dà tutti i testi con la loro chiave: è l'elenco delle battute per chi registra le voci. Una frase non tradotta, o da rivedere, si legge nella lingua dell'autore.

Una storia in una lingua diversa dall'italiano lo dice con `"language": "en"`, nell'ambientazione e nella storia. In inglese i nomi si scrivono come all'inizio di una frase, «The quay», «An iron bar», e il motore mette la minuscola quando serve; un argomento è «about Grimani», una bugia «that Grimani sent you», ciò che serve a una proprietà comincia con «you need».

**Il resto dell'interfaccia.** `save` e `load` per i salvataggi con la loro versione (formato 3; `load` apre anche quelli di prima, e dice in `notices` che cosa è cambiato; se un salvataggio non si può aprire lancia un errore con il perché: il gioco lo dice a chi gioca e non ci scrive sopra una partita nuova, come fa l'app in `web/custodia.ts`); `paragraphNumbers` per i numeri dei paragrafi del librogame; `LANGUAGES`, le frasi del motore in ogni lingua che c'è. Per le prove di chi costruisce un gioco, e solo per quelle: `passHours` fa passare delle ore come se il personaggio aspettasse, `jumpTo` porta la partita in una scena senza passare dalle regole. Gli strumenti per chi scrive: `audit` (i controlli), `simulate` (i giocatori automatici, `STRATEGIES`), `gamebook` (il librogame), `validateSchema`.

La partita (`Game`) dentro ha ancora le chiavi italiane: è del motore, e nessun gioco la legge.

## La storia di prova

*Il registro della Santa Rita*: cinquantanove scene nel porto dell'appendice B. Il fratello di chi gioca è sparito, e la nave su cui lo tengono prigioniero salpa prima dell'alba. Il personaggio ha quattro tratti (*Vista acuta*, *Sa leggere*, *Minuto*, *Soffre il mare*), due convinzioni, e conosce già l'oste Zeno. Nella storia ci sono vie che si aprono solo per chi è fatto in un certo modo, notizie false che si smentiscono, una convinzione che si può lasciare andare e che apre la strada al capitano Serra, una deduzione, una lanterna da accendere, persone che ricordano, Lucia che può venire con te come compagna, un confronto a parole con un archivista (*chi si chiude*) e uno col coltello con un sicario (*chi avanza*). Si può morire, ma solo dopo averlo letto nella posta.

Dal 27 settembre il personaggio porta quattro cose a mani vuote, e la borsa da facchino ne aggiunge tre. Nel magazzino sette ci sono la bolla di carico, un moschetto che aiuta a convincere la guardia, e una leva di ferro che si vede solo con la lanterna accesa. Se ti prendono, il porto va in allarme per sei ore; il portone dell'archivio, forzato, resta forzato; la sera sale la nebbia, e la notte, fuori, fa freddo.

Il personaggio non sa nuotare: da solo non può entrare in acqua. Lucia sì, e con lei le vie dell'acqua si aprono. In ogni prova in cui conosce la capacità, il gioco offre di farsi aiutare da lei (+1) o di lasciarla fare al posto tuo, con il suo livello e i suoi tratti.

## Le simulazioni, il 31 ottobre 2026

Mille partite per ciascuna delle tredici strategie, con `node src/cli.ts simula --partite 1000`. Nessun blocco, nessun errore, tutte le scene raggiunte, le fasce con le frequenze delle tabelle. Il giocatore con un obiettivo vince il 79%, la scrupolosa il 32%, l'opportunista il 31%, la temeraria il 23%, la casuale il 13%, la prudente il 4%. Nel *Quasi*, il giocatore con un obiettivo vince più di ciascuna delle sue tre copie: 79% contro il 64% di chi prende sempre tutto, il 59% di chi prende sempre la metà e il 58% di chi lascia sempre perdere. Il §54.2 del documento racconta come ci si è arrivati (i prezzi della Santa Rita, la nave avvertita, il prezzo che si legge prima di scegliere) e perché la scadenza resta di ventiquattro ore.

La stessa stampa misura i criteri 4 e 6. Per il 4, le partite dei cinque giocatori semplici si fermano a ogni bivio fra una prova in vista e una strada al coperto. Da lì si giocano due volte, dallo stesso punto e con gli stessi dadi, e le finisce il giocatore con un obiettivo. Davanti alla guardia del porto, quando alla nave restano nove ore o meno, la strada in vista vince 91 partite su 100 e quella al coperto 54. Al magazzino sette, quando c'è tempo, conviene invece il tetto, al coperto: 78 contro 53. Per il 6 si contano le partite con almeno un rovescio, una ferita o la morte: la temeraria arriva al 67%.

Fino al 29 ottobre la strategia casuale sceglieva nel *Quasi* con la regola di «situazione», e le due erano lo stesso giocatore: i confronti sul *Quasi* fatti prima di quella data non valgono.

Il 16 dicembre, con la mappa dei luoghi, le simulazioni sono state rifatte. Con le strade in cima alla lista delle scelte il giocatore con un obiettivo ripete esattamente i numeri del 31 ottobre; con le strade in fondo, come stanno nel gioco, vince le stesse 79 partite ma spende un'ora in più, perché a parità di conti prende la prima scelta della lista. Gli altri cambiano entro il caso, e i criteri restano superati (§54.2). Con le routine delle persone, lo stesso giorno, la stampa della simulazione esce identica, cifra per cifra, e il librogame anche. Il 21 dicembre, con gli snodi e il ricordo nel quadro, la stampa esce ancora identica; le simulazioni durano qualche secondo in più, perché per scrivere i ricordi il motore prova gli esiti su una copia della partita. Con le domande per argomento, lo stesso giorno, i giocatori automatici (tranne il casuale) fanno le domande appena le trovano: vittorie e ore restano quelle, crescono le azioni, e la simulazione dura poco più di un minuto. Sempre il 21 dicembre, corretti i due difetti trovati dalla revisione (l'ora del ritento passava prima del tiro, e la fine che arrivava entrando in una scena restava in sospeso), i numeri si spostano entro il caso: il giocatore con un obiettivo vince il 78%, le sue copie il 63, il 57 e il 56, la temeraria il 22, e i criteri restano superati.

## Che cosa manca

- Le storie con più protagonisti non sono ancora nel motore.
- Il librogame esce soltanto in italiano, e la Santa Rita non è ancora tradotta: il motore è pronto, le parole no.
- L'editor per chi scrive non c'è: è la Fase 4. Il vecchio editor di InteractiveWriter è uscito dal repository il 31 ottobre 2026, e la sua scheda è in `archivio/interactivewriter/`.
- Nessuna persona ha ancora giocato il librogame, né l'app del 3.0.
