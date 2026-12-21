# Che cosa resta da fare

*Scritto il 29 ottobre 2026, alla fine della revisione, e aggiornato il 31 ottobre, il 16, il 21 e il 22 dicembre. La prossima sessione parte da qui. Quando una voce si chiude, la si toglie da questo foglio, e il commit dice com'è stata chiusa.*

## Dove siamo

- **Il motore 3.0** (`strumento/motore/`, versione 3.0.0-alpha.2) passa tutti i 136 test. I quarantuno controlli non trovano errori né avvisi nelle 59 scene della Santa Rita, e i tipi sono a posto.
- **ESPOSIZIONE è il motore narrativo di un videogioco.** Lo ha fissato Simone il 21 dicembre, dopo la prova esterna: con lo stesso motore si fanno interactive fiction, avventure grafiche e giochi di ruolo narrativi, con grafica, effetti, musica e voci. Il motore tiene le regole e la memoria della storia, il gioco mette in scena e non decide niente. Lo dicono il README, la panoramica, il documento di design (in apertura e al §48.4) e [`AGENTS.md`](AGENTS.md), le regole in una pagina per chi costruisce un gioco, persona o intelligenza artificiale; `CLAUDE.md` e `GEMINI.md` rimandano lì, perché Claude e Gemini le leggano da soli.
- **La vista ha la memoria** dal 21 dicembre. Accanto alle parole pronte da scrivere, la vista dà la stessa partita in id e numeri: il luogo, la zona, il momento e l'ora dentro il momento, le cose, i fatti, le notizie, i legami, la Traccia di ogni zona, le scadenze, gli stati del mondo, chi c'è, i livelli, le ferite. Il quadro dice se una prova può uccidere (oggi `outcomes.deadly`, con la stessa regola del controllo 4), il confronto dà la copertura come grado, il *Quasi* sospeso dice quale prova ci è finita, «Ci riprovo» dice che cosa ritenta. Sono pubbliche anche `holds`, per chiedere se una condizione dei dati vale, e due strumenti di prova, `passHours` e `jumpTo`. Così l'app e la demo non leggono più la partita e usano il motore soltanto da `src/index.ts`: prima l'app rifaceva da sé il conto del momento, e la demo prendeva di nascosto sei funzioni da `stato.ts`, le stesse scorciatoie che Gemini ha dovuto prendere nel suo gioco isometrico. Un test nuovo (`test/interfaccia.test.ts`) controlla che la memoria dica le stesse cose delle parole e che app e demo non passino da altre porte. Le simulazioni, il librogame e lo schema sono rimasti identici; l'app e la demo sono state provate nel browser, senza errori.
- **L'interfaccia è in inglese** dal 21 dicembre, come le chiavi dei dati: le funzioni (`prepare`, `newGame`, `view`, `act`, `save`, `load`, `holds`), i tipi, la vista, la memoria, il quadro (`frame`, con `can`, `odds`, `cost`, `outcomes`), gli eventi, i valori fissi e le sigle delle azioni (`route:`, `take:`, `almost:all`, `@by:`…). I nomi sono quelli della seconda parte di [`GLOSSARIO-CHIAVI.md`](GLOSSARIO-CHIAVI.md), approvata da Simone; la partita dentro resta in italiano, perché nessun gioco la legge. La rinomina è passata dal servizio di TypeScript, poi a mano nella demo, e la prova d'identità ha tenuto: trecento partite a caso con vista ed eventi identici passo per passo, librogame, partita nel terminale, controlli e simulazioni identici, e un controllo che tutte le chiavi che escono dalla vista siano quelle del glossario. Il salvataggio è al formato 3: sessanta partite salvate col motore di prima si aprono senza avvisi e continuano uguali, anche quelle salvate nel mezzo di un *Quasi*. Strada facendo si sono corretti tre difetti: la riparazione di un salvataggio buttava via un *Quasi* in corso dentro un confronto; il diario della demo ricavava le caselle della scadenza e i livelli delle capacità dalle frasi, e adesso li legge nella memoria; l'app non leggeva più il suo diario salvato nel browser, e adesso ne traduce gli eventi. Nella riga di comando le strategie del simulatore restano scritte in italiano.
- **La prova esterna è fatta**, sul ramo `prova-gemini`, non fuso in `main`. Gemini ha scritto con la sola documentazione *Turno di eclissi* (29 scene, fantascienza) con un gioco testuale suo, poi *L'ultimo treno per Valnera* (17 scene, una stazione di montagna nel 1958) con un gioco isometrico. Non ha toccato il motore, e le storie passano i controlli senza errori né avvisi. Il gioco isometrico però legge la partita e ricava dalle frasi le scadenze, gli stati del mondo e la copertura del confronto, e il registro non ne parla: è da lì che è nata la memoria.
- **La 3.1 è cominciata** il 16 dicembre con la mappa dei luoghi (§11.5 del documento). L'ambientazione dichiara le strade fra i luoghi e le loro ore; la storia segna per ogni luogo la scena d'ingresso, e il motore offre da solo «Vado ai magazzini (un'ora)», o «Torno…» dove sei già stato. Nella Santa Rita quattro strade hanno preso il posto di dodici scelte scritte a mano. Le simulazioni rifatte danno gli stessi risultati: con le strade in cima alla lista, il giocatore con un obiettivo ripete esattamente i numeri del 31 ottobre.
- **Le routine delle persone** sono arrivate lo stesso giorno (§11.6). Ogni persona può dire dove sta, in quali momenti e a quali condizioni; la condizione `{ "qui": "bressan" }` vale quando la persona è nella scena; le prove fatte con una persona, o con il suo aiuto, si chiudono da sole quando lei non c'è; la vista dice chi c'è, e l'app lo mostra in «Qui e adesso». Nella Santa Rita quattro routine hanno preso il posto di nove condizioni ripetute, e le simulazioni e il librogame escono identici, cifra per cifra.
- **Gli snodi e il ricordo nel quadro** sono arrivati il 21 dicembre (§15.5 e §30.1). Una scelta senza ritorno porta `"snodo": true`, e l'app, il terminale, la demo e il librogame lo dicono; nella Santa Rita sono quattro. Il quadro dice chi reagirà a un esito, «se riesci, Bressan lo saprà»: il motore lo calcola provando l'esito su una copia della partita, Traccia compresa, quindi la riga c'è di giorno, in vista, e non c'è all'alba, al coperto. Lo stesso giorno il librogame ha imparato le reazioni delle persone, che sulla carta mancavano; «con calma» è uscito dal documento, insieme al campo `tempo.conCalma` che il motore non leggeva. Le simulazioni escono identiche, cifra per cifra.
- **Le domande per argomento e le bugie** sono arrivate lo stesso giorno (§31.1 e §31.2). Ogni notizia può nominare un argomento; a chi c'è nella scena e ha delle risposte il gioco offre «Chiedo a Zeno di Grimani», senza tiro e senza tempo, e la persona risponde secondo la fiducia, oppure dice che non sa. Nella Santa Rita sei argomenti e le risposte di Zeno, Bressan, Lucia e Serra, scritte senza scorciatoie: quasi tutte danno colore, le poche notizie si trovano anche altrove. Il nostromo è diventato una persona: se gli dici che ti manda Grimani e ci riesci, ci crede finché la nave non viene avvertita, e quando suona l'allarme ti riconosce. Nella demo le domande stanno sulla persona e le risposte arrivano come battute; nel librogame ci sono le regole, le voci con il loro argomento e le risposte in fondo al libro. Le simulazioni danno le stesse vittorie e le stesse ore; crescono soltanto le azioni (§54.2).
- **Lo schema dei dati e le chiavi inglesi** ci sono dal 21 dicembre. I tipi, il codice e i dati della Santa Rita sono passati ai nomi del glossario con il servizio di rinomina di TypeScript e uno script che conosce i contesti; nel passaggio il librogame, i controlli, le simulazioni e trecento partite giocate a caso (scene, scelte, quadri, eventi) sono rimasti identici. Lo schema, in `strumento/motore/schema/`, si ricava dai tipi con `npm run schema`; i dati lo nominano con `$schema`, così un editor completa le chiavi; `controlla` lo legge per primo e parla a chi scrive, in italiano, con il punto esatto e la chiave giusta, anche a chi scrive quella di prima. Ha subito trovato un valore rimasto in italiano nella Santa Rita. Le chiavi della vista, degli eventi e della partita sono ancora in italiano. Nel montaggio dell'app è venuto fuori un difetto vecchio: un «$&» del codice minificato veniva preso per un comando di sostituzione e rovinava lo script; adesso il montaggio non interpreta niente.
- **I salvataggi con una versione** ci sono dal 21 dicembre (`src/salvataggi.ts`). Il salvataggio porta il numero del formato (adesso 3), la storia con la sua impronta e il luogo in cui eri. All'apertura un formato vecchio si migra, una partita di un'altra storia o di un gioco più nuovo non si apre e si dice perché, e se la storia è stata corretta la partita si ripara: ciò che non c'è più esce dalla scheda, le persone nuove entrano con il loro legame di partenza, e se la scena non c'è più si riparte dall'ingresso del luogo. Chi gioca lo legge negli avvisi. L'app lo usa: le partite già salvate nel browser, del formato 1, si aprono, e la chiave del salvataggio non deve più cambiare numero a ogni cambio di formato. Provato nel browser con una partita vera.
- **La revisione del 21 dicembre** ha guardato motore, documenti, app, demo e librogame, e i tre difetti più gravi sono corretti. **Il ritento**: l'ora passava prima del tiro, e in nove ritenti su cento si tirava con un quadro diverso da quello letto; adesso si tira sempre con il quadro che chi gioca ha davanti, e l'ora passa dopo, anche sul librogame. **La fine in sospeso**: se la nave salpava, o una ferita uccideva, mentre si entrava in una scena, il gioco offriva ancora una scelta; adesso la storia va subito dove deve, e un salvataggio preso in quel punto riparte dalla fine. **I salvataggi dell'app**: uno che non si apriva veniva sostituito in silenzio da una partita nuova; adesso l'app dice perché non si apre, non lo tocca, e se si comincia da capo lo mette da parte nel browser (`web/custodia.ts`). Lo stesso giorno sono state corrette le criticità gravi:
  - **App e demo** avevano cinque punti rimasti ai nomi italiani dell'interfaccia: «undefined» accanto a ogni notizia, due pulsanti uguali per Lucia, la lanterna che illuminava anche spenta, Teodoro steso a terra dopo averlo pagato. I nomi dell'app stanno in `web/nomi.ts`, in tabelle complete per tipo; una condizione che il motore non conosce adesso è un errore, non un «no».
  - **Il *Quasi* allo scoperto** non lascia più prendere tutto se tutto è la fine della storia: prima si poteva risultare liberi e ripresi insieme (§28.3). **Le scelte che servono a muoversi** non si esauriscono, e una scena non resta mai senza scelte (§15.6). **Le prove che possono uccidere** si riconoscono anche dal prezzo, dalla metà e dalla scena dove si arriva, e l'app e la demo lo dicono in vista (§38).
  - **I salvataggi** si riparano anche quando la storia ha qualcosa in più (una scadenza nuova comincia da adesso), e uno a cui manca un pezzo non si apre, invece di rompersi giocando.
  - **I tiri e gli esiti** portano sempre i loro dati; la resistenza, il prezzo, il dono e la prova che non si tira hanno un evento loro (`endurance`, `price`, `bonus`, `noRoll`).
  - **I controlli per chi scrive** trovano i rimandi rotti dovunque stiano, gli id doppi, le scene in cui tutto può chiudersi, le scelte che uccidono senza un tiro (`src/rimandi.ts`). Prima, di ventidue errori comuni seminati apposta, uno solo dava un avviso; adesso li vedono tutti.
  - **Il librogame** si genera anche quando una zona ha più luoghi, e dice «al massimo» dove la condizione è un massimo.
  - **La demo** salva la partita e la riprende, il diario aperto ferma la scena, e i test la giocano senza browser (`test/demo.test.ts`).
- **Gli eventi portano i loro dati** dal 21 dicembre: era il primo punto del programma. Ogni evento dice in id e numeri che cosa è cambiato, compreso il cambio di scena, e ciò che prima cambiava senza che nessun evento lo dicesse (quanto conosci una persona, un fatto tolto) adesso ha il suo, col testo vuoto. I tipi sono in `src/eventi.ts`. La prova che dicono tutto è in `test/eventi.test.ts`: dalla memoria di prima, con i soli dati degli eventi, si arriva a quella di dopo. I testi sono rimasti identici, su trecento partite, e le simulazioni anche. L'app e la demo non cercano più parole dentro gli eventi, e un test lo controlla. La demo compone le sue frasi in prima persona dai dati, con i testi dell'autore riscritti per id: sono finite le frasi storpiate dalle sostituzioni («Mi addormenti in piedi») e gli imprevisti rimasti in seconda persona. Restano da girare alla meglio le parole della vista (ciò che manca, i costi, le persone): se ne vanno con i testi con un id.
- **I testi hanno una chiave, e il motore parla due lingue** dal 22 dicembre: era il secondo punto del programma (§48.5 del documento). L'autore continua a scrivere le parole accanto alle regole; ogni testo ha una chiave ricavata dagli id, la vista e gli eventi la dicono, e a quella si legano la traduzione e il file della voce. La traduzione è un file a parte, che si fa e si aggiorna con `node src/cli.ts testi --lingua en` e si accorge quando l'autore corregge una frase. Le frasi del motore sono uscite dal codice e stanno in `src/lingue/`, in italiano e in inglese, ciascuna con la sua grammatica. In italiano non è cambiata una parola (trecento partite confrontate con il motore di prima), tranne un errore corretto: quando un legame era già al massimo, l'avviso diceva «rancore +2» anche se era salito di uno. Un test gioca in una lingua inventata e si accorge se nel codice resta una frase.
  - **La demo parla in prima persona senza più sostituire parole**: passa al motore le sue frasi, in `demo/sr/prima-persona.js`. Sono cambiate in prima persona anche le righe del quadro («sono Pratico in Sottrarre») e il timbro, che adesso dice «Riesco» e «Non riesco». I gesti delle scelte sono legati agli id, e non al verbo con cui comincia la frase. Una scelta chiusa non dice più «Mi serve: serve saper nuotare».
  - **La Santa Rita ha un refuso in meno**: «Bressan ha paura: quando sente il nome di Grimani», e non «quando senti».
- **Il librogame si genera con qualunque ambientazione** dal 21 dicembre. La prova esterna l'ha trovato bloccato: il generatore cercava due momenti chiamati proprio «giorno» e «notte», e la storia di Gemini ha quattro turni suoi. Adesso i momenti, il buio e le aggravanti della scena vengono dai dati, e il testo fisso non dice più «al porto» né «Grimani». Due test lo tengono fermo: un clone della Santa Rita con gli id rinominati dà un libro identico, e una storia senza le parole del porto non le ritrova nel libro. Nel librogame della Santa Rita sono cambiate due righe: il taccuino dice «Non tutto quello che si sente dire è vero», e l'esempio di argomento è «Puoi chiedere di Matteo», il primo argomento della storia.
- **Il glossario delle chiavi inglesi** è approvato dal 21 dicembre: [`GLOSSARIO-CHIAVI.md`](GLOSSARIO-CHIAVI.md), con `clue` per la notizia, `check` per la prova, *covered*, *in sight* e *in the open* per i tre gradi, `strain` per il logorio, `protagonist` per il personaggio. È la vecchia decisione D-S4 dello strumento; le altre di quel piano riguardavano il vecchio motore e non valgono più.
- **Le simulazioni sono chiuse**: dal 31 ottobre tutti e sei i criteri del §54.2 sono misurati e superati. A volte conviene essere in vista: davanti alla guardia del porto, quando la nave sta per salpare, chi convince l'ufficiale vince 91 partite su 100, chi gli lascia la bolla e aspetta 54. E la temeraria si fa male in 67 partite su 100.
- **Il documento di design** è stato rivisto il 29 ottobre: davanti le regole come sono oggi, in appendice la storia delle scelte. Gli ultimi due commit sono `4a5da65` (la revisione) e `e33b47d` (i nomi nuovi: il grado di mezzo si chiama «in vista», lo spostamento della soglia «scatto»).
- **Tre formati dalla stessa fonte**: il librogame in PDF, la partita nel terminale, l'app web.
- **La demo grafica** (`demo/`) è entrata nel repository il 16 dicembre, con la sua storia git: *Il registro della Santa Rita* come avventura grafica vettoriale, nata a novembre nella cartella *Avventura Vettoriale*. È la demo ufficiale di ESPOSIZIONE; l'app testuale resta il banco di prova. Usa il motore della 3.1, ma la mappa e «chi c'è» non si vedono ancora sulla scena; gli snodi sì, con la scritta «senza ritorno» accanto alla scelta. Il 17 e il 18 dicembre ha cambiato luce, in una revisione fatta con Google Gemini: chiaroscuro nei luoghi, ritratti a olio nel dialogo, quadri dipinti nelle scene. Nessuno l'ha giocata fino in fondo.
- **Il *Quasi* è una scelta vera** dal 31 ottobre: le prove decisive della Santa Rita hanno un prezzo che pesa, e chi sceglie con giudizio vince 79 partite su 100 contro le 64 di chi prende sempre tutto (§54.2).
- **InteractiveWriter è uscito** dal ramo principale il 31 ottobre: il motore ha i suoi strumenti di costruzione, e la storia del vecchio strumento è in [`archivio/interactivewriter/`](archivio/interactivewriter/LEGGIMI.md), con il codice nel segnalibro `interactivewriter`.
- **Il logotipo è scelto**: la parola in minuscolo con due dadi al posto dei puntini delle i, il 29 ottobre. Le forme, i colori e le regole sono in [`typst/assets/logo/USO.md`](typst/assets/logo/USO.md).
- **Nessuna persona ha ancora giocato il 3.0.** Non è un blocco: si progetta con il ragionamento e con le simulazioni, e le prove con le persone correggono quando arrivano.

### Come si rimette in moto

Dalla cartella `strumento/motore/`:

```
node --test                              i test
node src/cli.ts controlla                i controlli della storia
node src/cli.ts simula --partite 1000    le simulazioni del §54.2 (poco più di un minuto)
node src/cli.ts libro                    il librogame, in libro/santa-rita.md
npm run app                              l'app, in libro/santa-rita.html
npm run tipi                             il controllo dei tipi
npm run schema                           lo schema dei dati e la mappa dei testi, ricavati dai tipi, in schema/
node src/cli.ts testi --lingua en        i file per tradurre l'ambientazione e la storia, in testi/
node ../../demo/strumenti/costruisci-motore.mjs   il motore e i dati della demo, in demo/sr/
```

`npm run app`, `tipi` e `schema`, e l'ultimo, chiedono esbuild (`npm run tipi` e `npm run schema` anche TypeScript): la prima volta, nella stessa cartella, `npm install`.

**Di pari passo.** Ogni cambiamento del motore o dei dati porta con sé, nello stesso commit, il librogame (e il suo PDF, se il testo cambia), l'app e la demo. I test lo controllano per il librogame, l'app e la demo (`test/allineamento.test.ts`); il PDF no. Se cambia una scena, il test delle impronte la elenca: si rivede la sua messa in scena in `demo/sr/messa-in-scena.js`, poi `node ../../demo/strumenti/costruisci-motore.mjs --impronte`. Come si fa sta in [`demo/README.md`](demo/README.md).

I PDF si rifanno da PowerShell, nella cartella `typst/`, con `.\build.ps1`. Servono Python e Typst 0.14 o successivo; i font sono già nel repository.

---

## 1. Subito: il motore di un videogioco

Il 21 dicembre Simone ha fissato che cosa deve essere ESPOSIZIONE: il motore narrativo di un videogioco, con cui si fanno interactive fiction, avventure grafiche e giochi di ruolo narrativi, con la grafica, gli effetti, la musica e le voci; e un'intelligenza artificiale che legge il motore per farci un gioco lo deve capire da sola. Lo stesso giorno sono arrivati `AGENTS.md`, la memoria nella vista e l'interfaccia in inglese. Il 21 e il 22 dicembre sono stati fatti i primi due punti del programma, gli eventi con i loro dati e i testi con una chiave; poi ci si è fermati qui. **Si riparte dal punto 1.** Il resto si fa a pezzi, un gruppo di correzioni alla volta, in quest'ordine:

1. **La documentazione dell'interfaccia** (era il secondo punto della 3.1): i tipi della vista, della memoria, del quadro e degli eventi, commentati, e tutte le azioni da passare ad `act`, con i nomi inglesi del glossario.
2. **Le correzioni del registro di Gemini** (`prova-esterna/gemini/REGISTRO.md`, sul ramo `prova-gemini`). Le descrizioni dello schema rimaste ai valori italiani, e il tipo `Grado` senza la sua spiegazione (voce 1). Le parole riservate che il motore legge dentro i campi liberi: «qui», «piccola», «ingombrante», «luce», «buio», «agguato», «sorvegliato», «maestro:» (voce 2); vanno dichiarate nei dati, o almeno nel glossario. Una guida pratica ai due file JSON, con una scena commentata (voce 3). Gli effetti d'ingresso della scena iniziale, che `newGame` non esegue (voce 6). Nel librogame, «lo scopri» anche per un'avversaria e le condizioni ripetute due volte (voce 11). La scheda di partenza per il confronto finale (§42), che oggi un gioco si procura con una seconda `newGame` (voce 9).
3. ***Il registro della Santa Rita* in inglese.** Il motore è pronto, le parole no: sono 725 testi, circa settemila parole, più quelle che la demo recita per conto suo in `demo/sr/messa-in-scena.js`, che non hanno ancora una chiave. Serve anche a provare le frasi inglesi del motore, che finora ha letto soltanto un test. Chi traduce, e quando, lo decide Simone (§2).
4. **Una seconda prova esterna, su un gioco grafico**, quando il punto 1 è fatto: con le regole di `AGENTS.md` e la documentazione dell'interfaccia, chi arriva da fuori non deve più aver bisogno di leggere la partita né le frasi.

Resta a Simone l'approvazione delle parole nuove dei dialoghi e delle bugie (§2). Le parole della mappa e delle routine le ha approvate il 16 dicembre: strada, scena d'ingresso, uscite, «routine», «qui», «chi c'è». Le criticità medie del §3 conviene chiuderle prima della seconda prova esterna: chi arriva da fuori le incontrerebbe tutte. La lettura frase per frase del documento (§3) si fa quando la 3.1 è finita, prima del manuale: la 3.1 ne cambierà ancora dei pezzi.

---

## 2. Decisioni che spettano a Simone

- **Il ramo `prova-gemini`**: tenerlo a parte, come testimonianza della prova, oppure fonderlo in `main`. Per ora esiste soltanto sul computer di Simone: su GitHub non c'è.
- **La licenza del codice.** Tutto il repository è CC BY-SA 4.0, una licenza pensata per i testi: Creative Commons stessa la sconsiglia per il software, e la clausola «stessa licenza» può frenare chi vuole costruire un gioco sul motore. Si può tenere per i documenti e la storia, e sceglierne un'altra per il codice.
- **Teodoro pagato.** Nella stiva, pagarlo segna la stessa parola chiave che si segna battendolo (PESCE), e lui reagisce come se l'avessi battuto: paura +2, rancore +2. Serve un fatto suo, oppure va bene così?
- **Le parole inglesi del motore** (`strumento/motore/src/lingue/en.ts`). Le fasce: *Full success, Success, Almost, Failure*. I livelli: *Untrained, Practised, Expert, Master*. Le soglie: *Easy, Demanding, Hard, Extreme*. E poi *favour*, *keyword*, *reversal*, *surroundings* per l'ambiente, *the window opens* per la finestra del confronto. I gradi, il logorio e la Traccia sono quelli del glossario. Insieme vanno approvati i nomi nuovi dell'interfaccia, nel glossario, «I testi e le lingue».
- **La Santa Rita in inglese**: farla adesso, o dopo la documentazione dell'interfaccia; e con quale inglese (il motore scrive in inglese britannico).
- **Le parole dei dialoghi e delle bugie.** Sono quelle che il gioco usa dal 21 dicembre: «Chiedo a Zeno di Grimani», l'argomento, le risposte, la frase di chi non sa («Di questo non so niente»), «Puoi chiedere di Grimani» sulle voci del taccuino; la bugia, «il nostromo crede che ti manda Grimani», «ha scoperto che gli hai mentito». Vanno provate nell'italiano di tutti i giorni e approvate, come quelle della mappa e delle routine.

---

## 3. Le criticità rimaste

La revisione del 21 dicembre ha diviso i difetti in quattro gruppi. Le gravissime e le gravi sono corrette. Restano le medie e le lievi, più quelle notate il 22 dicembre lavorando ai testi. Nessuna ferma il programma del §1.

### Medie: chi gioca, o chi costruisce un gioco, se ne può accorgere

- **Legami scritti e non realizzati** (§29–33). Chi ha rancore 2 o più ti aiuta lo stesso, se ti deve un favore; l'affetto non perdona; chi ha paura di te non parte più scoperto; una minaccia riuscita in un confronto non lascia rancore; la fatica del protagonista pesa anche sulla prova fatta dal compagno. O si realizzano, o escono dal documento.
- **`canDie: false` non fa niente**: si muore lo stesso, e il racconto per ragazzi (§51) ci conta. Va insieme alla modalità racconto (§4).
- **Scelte che danno solo un legame o una tappa di un filo** si ripetono all'infinito: un complimento da +1 fiducia, e il filo di Matteo che arriva a «5 su 4».
- **Nei confronti** una via può essere chiusa nel quadro (`can.open` falso) e restare disponibile: di notte, senza luce, il registro si mostra a Bressan lo stesso.
- **La resistenza allo stremo non è annunciata** (§34), e nemmeno il rischio di un imprevisto (§37.2).
- **La Traccia può salire di due tacche in una prova** quando la complicazione ne aggiunge una, contro il §28.6.
- **Alla vista mancano** i fili, le misure, le preparazioni attive, e le cose che porta un compagno.
- **Il motore non si installa come pacchetto**: Node non legge TypeScript dentro `node_modules`, e chi vuole usarlo deve impacchettarlo da sé. Serve una versione già compilata.
- **L'app e il terminale hanno le loro parole soltanto in italiano.** Con `--lingua en` il terminale scrive «La Santa Rita salpa: 0 of 8» accanto a «Traccia qui». Va sistemato insieme alla Santa Rita in inglese (§1, punto 3).

### Lievi

- **`closedBy: "strength"`** esce anche quando manca una luce, o qualcuno che si fidi di te.
- **Una prova con un compagno, quando è chiusa, non dice perché**: nelle varianti (`@help:`, `@by:`) c'è `requiresText` ma manca `closedBy`.
- **Il criterio 3 delle simulazioni** (§54.2) è scritto in un modo e misurato in un altro, più giusto: va riscritto.
- **Il pulsante per riaprire un salvataggio messo da parte** non c'è, né nell'app né nella demo.
- **I ricordi nel quadro provano sempre l'esito su una copia.** In `src/motore.ts` la tabella `TOCCA`, che dice quali condizioni ogni effetto può cambiare, ha ancora le chiavi italiane dei dati di prima del 21 dicembre («notizia», «convinzione»…), e quindi non riconosce più gli effetti che non siano fatti o Traccia: per quelli il motore, per prudenza, prova l'esito su una copia della partita. Il risultato è giusto, ma il quadro costa più del necessario. Va riscritta con le chiavi inglesi (`clue`, `belief`…), con la prova d'identità.
- **Cambiare i nomi delle fasce in `phrases` non basta**: le frasi intere che li contengono (`rolled`, `outcome`, `compared`, `enduranceRolled`) usano i nomi del loro file, e un gioco deve riscriverle una per una, come fa la demo.
- **Il nome di una ferita e l'origine di un tratto** restano nella lingua in cui sono nati, se si cambia lingua a metà partita (§48.5).
- **Il controllo dei tipi non guarda `src/cli.ts` né i test**: un nome tolto dal motore lì si scopre soltanto lanciandoli.
- **L'app prende tre caratteri da Google Fonts**: senza rete si legge con altri caratteri. La si dà a chi prova come un solo file, e i caratteri dovrebbero starci dentro.

### Da guardare e da rileggere

- **Un confronto nella demo**, dopo il passaggio alla prima persona: a schermo non è ancora stato guardato. Con lui le altre cose mai viste elencate nel [README della demo](demo/README.md).
- **I due PDF** rifatti il 22 dicembre, il §48.5 in particolare.
- **Le frasi inglesi del motore** dentro una storia inglese vera.
- **La lingua del documento di design.** Il 29 ottobre sono stati riscritti i passaggi confusi, non tutte le 32.000 parole. Manca una lettura frase per frase, con `archivio/LINGUA-DEL-MANUALE.md` accanto. Conviene farla prima del manuale.

---

## 4. Il motore stabile, 3.1

È la Fase 2 della roadmap: tutto ciò che serve perché il motore si possa dare ad altri. L'ordine consigliato mette prima ciò che toglie lavoro a chi scrive, perché oggi la Santa Rita sono quasi novecento righe di dati scritte a mano. La mappa dei luoghi e le routine delle persone, i primi due punti, sono fatte dal 16 dicembre; gli snodi, il ricordo nel quadro, le domande per argomento, le bugie, lo schema dei dati e i salvataggi con una versione dal 21.

I testi separati dalle regole e gli eventi con i loro dati sono fatti; la documentazione dell'interfaccia è nel programma del §1.

1. **La modalità racconto**: niente morte e scadenze lunghe il doppio, per chi vuole la storia senza la tensione. Si dichiara all'inizio della partita.

**Uscita:** la 3.1 con i test verdi, lo schema pubblicato, e una storia scritta da una persona che non ha partecipato allo sviluppo, con la sola documentazione. La prima prova di questo genere è preparata in [`prova-esterna/`](prova-esterna/ISTRUZIONI.md), con Gemini come autore esterno.

---

## 5. Più avanti

- **La prova dei generi** (Fase 3): sei storie brevi, ognuna con la sua tabella degli attriti: giallo, horror, fantasy con magia, dramma sociale, fantascienza, racconto per ragazzi. Si parte dalle tre ambientazioni abbozzate nella Parte X del documento.
- **ESPOSIZIONE Studio** (Fase 4): l'editor per chi scrive, ricostruito sul motore 3.x.
- **I formati** (Fase 5): l'app con un tema per ogni ambientazione, il librogame, l'EPUB, il kit per il tavolo, l'esportazione per i motori grafici (Phaser, PixiJS, Godot, Ren'Py).
- **Il manuale e la pubblicazione** (Fase 6). Qui nasce il **libro delle regole**, con la copertina in cuoio. Il file per l'oro a caldo è già pronto: la forma centrata a un colore, da non stampare sotto i 100 mm di larghezza.
- **Il logo animato** per i videogiochi. Il riferimento c'è già, `typst/assets/logo/esposizione-animato.svg`: i dadi cadono, rimbalzano e diventano i puntini. La versione per i giochi parte da lì; i tempi e i nomi delle parti sono in `USO.md`. Dal 18 dicembre c'è anche una sigla di nove secondi fatta in Blender, in [`intro-blender/`](intro-blender/README.md): i dadi cadono nel fascio di luce e diventano i puntini delle i. Nel repository ci sono gli script, il progetto, l'audio e il fotogramma finale; i due video si rifanno con `renderizza.ps1`.
- **Le persone**, quando arrivano: `PER-CHI-PROVA.txt` e il §54.3 dicono che cosa guardare, e l'app registra da sola i tempi di lettura dei quadri e le scelte nei *Quasi*.

---

## Come si lavora

- A fine modifica: commit, push, e controllo che il repository locale e quello su GitHub coincidano. I messaggi dei commit raccontano che cosa è cambiato, in italiano.
- Le parole del gioco si provano nell'italiano di tutti i giorni, e le decide Simone.
- Il documento di design si aggiorna insieme al codice e dice le regole come sono oggi. La storia delle scelte va nelle appendici.
- Si progetta senza aspettare le prove con le persone: le risposte, quando arrivano, correggono quello che si è deciso.
