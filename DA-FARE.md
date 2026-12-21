# Che cosa resta da fare

*Scritto il 29 ottobre 2026, alla fine della revisione, e aggiornato il 31 ottobre, il 16 e il 21 dicembre. La prossima sessione parte da qui. Quando una voce si chiude, la si toglie da questo foglio, e il commit dice com'è stata chiusa.*

## Dove siamo

- **Il motore 3.0** (`strumento/motore/`, versione 3.0.0-alpha.2) passa tutti i 95 test. I quarantuno controlli non trovano errori né avvisi nelle 59 scene della Santa Rita, e i tipi sono a posto.
- **La 3.1 è cominciata** il 16 dicembre con la mappa dei luoghi (§11.5 del documento). L'ambientazione dichiara le strade fra i luoghi e le loro ore; la storia segna per ogni luogo la scena d'ingresso, e il motore offre da solo «Vado ai magazzini (un'ora)», o «Torno…» dove sei già stato. Nella Santa Rita quattro strade hanno preso il posto di dodici scelte scritte a mano. Le simulazioni rifatte danno gli stessi risultati: con le strade in cima alla lista, il giocatore con un obiettivo ripete esattamente i numeri del 31 ottobre.
- **Le routine delle persone** sono arrivate lo stesso giorno (§11.6). Ogni persona può dire dove sta, in quali momenti e a quali condizioni; la condizione `{ "qui": "bressan" }` vale quando la persona è nella scena; le prove fatte con una persona, o con il suo aiuto, si chiudono da sole quando lei non c'è; la vista dice chi c'è, e l'app lo mostra in «Qui e adesso». Nella Santa Rita quattro routine hanno preso il posto di nove condizioni ripetute, e le simulazioni e il librogame escono identici, cifra per cifra.
- **Gli snodi e il ricordo nel quadro** sono arrivati il 21 dicembre (§15.5 e §30.1). Una scelta senza ritorno porta `"snodo": true`, e l'app, il terminale, la demo e il librogame lo dicono; nella Santa Rita sono quattro. Il quadro dice chi reagirà a un esito, «se riesci, Bressan lo saprà»: il motore lo calcola provando l'esito su una copia della partita, Traccia compresa, quindi la riga c'è di giorno, in vista, e non c'è all'alba, al coperto. Lo stesso giorno il librogame ha imparato le reazioni delle persone, che sulla carta mancavano; «con calma» è uscito dal documento, insieme al campo `tempo.conCalma` che il motore non leggeva. Le simulazioni escono identiche, cifra per cifra.
- **Le domande per argomento e le bugie** sono arrivate lo stesso giorno (§31.1 e §31.2). Ogni notizia può nominare un argomento; a chi c'è nella scena e ha delle risposte il gioco offre «Chiedo a Zeno di Grimani», senza tiro e senza tempo, e la persona risponde secondo la fiducia, oppure dice che non sa. Nella Santa Rita sei argomenti e le risposte di Zeno, Bressan, Lucia e Serra, scritte senza scorciatoie: quasi tutte danno colore, le poche notizie si trovano anche altrove. Il nostromo è diventato una persona: se gli dici che ti manda Grimani e ci riesci, ci crede finché la nave non viene avvertita, e quando suona l'allarme ti riconosce. Nella demo le domande stanno sulla persona e le risposte arrivano come battute; nel librogame ci sono le regole, le voci con il loro argomento e le risposte in fondo al libro. Le simulazioni danno le stesse vittorie e le stesse ore; crescono soltanto le azioni (§54.2).
- **Lo schema dei dati e le chiavi inglesi** ci sono dal 21 dicembre. I tipi, il codice e i dati della Santa Rita sono passati ai nomi del glossario con il servizio di rinomina di TypeScript e uno script che conosce i contesti; nel passaggio il librogame, i controlli, le simulazioni e trecento partite giocate a caso (scene, scelte, quadri, eventi) sono rimasti identici. Lo schema, in `strumento/motore/schema/`, si ricava dai tipi con `npm run schema`; i dati lo nominano con `$schema`, così un editor completa le chiavi; `controlla` lo legge per primo e parla a chi scrive, in italiano, con il punto esatto e la chiave giusta, anche a chi scrive quella di prima. Ha subito trovato un valore rimasto in italiano nella Santa Rita. Le chiavi della vista, degli eventi e della partita sono ancora in italiano. Nel montaggio dell'app è venuto fuori un difetto vecchio: un «$&» del codice minificato veniva preso per un comando di sostituzione e rovinava lo script; adesso il montaggio non interpreta niente.
- **I salvataggi con una versione** ci sono dal 21 dicembre (`src/salvataggi.ts`). Il salvataggio porta il numero del formato (adesso 2), la storia con la sua impronta e il luogo in cui eri. All'apertura un formato vecchio si migra, una partita di un'altra storia o di un gioco più nuovo non si apre e si dice perché, e se la storia è stata corretta la partita si ripara: ciò che non c'è più esce dalla scheda, le persone nuove entrano con il loro legame di partenza, e se la scena non c'è più si riparte dall'ingresso del luogo. Chi gioca lo legge negli avvisi. L'app lo usa: le partite già salvate nel browser, del formato 1, si aprono, e la chiave del salvataggio non deve più cambiare numero a ogni cambio di formato. Provato nel browser con una partita vera.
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
npm run schema                           lo schema dei dati, ricavato dai tipi, in schema/
node ../../demo/strumenti/costruisci-motore.mjs   il motore e i dati della demo, in demo/sr/
```

Gli ultimi quattro chiedono esbuild (`npm run tipi` e `npm run schema` anche TypeScript): la prima volta, nella stessa cartella, `npm install`.

**Di pari passo.** Ogni cambiamento del motore o dei dati porta con sé, nello stesso commit, il librogame (e il suo PDF, se il testo cambia), l'app e la demo. I test lo controllano per il librogame, l'app e la demo (`test/allineamento.test.ts`); il PDF no. Se cambia una scena, il test delle impronte la elenca: si rivede la sua messa in scena in `demo/sr/messa-in-scena.js`, poi `node ../../demo/strumenti/costruisci-motore.mjs --impronte`. Come si fa sta in [`demo/README.md`](demo/README.md).

I PDF si rifanno da PowerShell, nella cartella `typst/`, con `.\build.ps1`. Servono Python e Typst 0.14 o successivo; i font sono già nel repository.

---

## 1. Subito: la prossima sessione

Il 16 dicembre Simone ha scelto la 3.1, e sono fatte la mappa dei luoghi e le routine delle persone. Il 21 dicembre ha chiuso le questioni che restavano aperte (§2 e §4), e lo stesso giorno sono entrati nel motore gli snodi, il ricordo nel quadro, le domande per argomento e le bugie. Sempre il 21 dicembre Simone ha approvato il glossario delle chiavi inglesi, e i dati, il motore e lo schema sono passati a quei nomi. Lo stesso giorno sono arrivati i salvataggi con una versione. Poi Simone ha voluto fare **la prova esterna**: Gemini di Google, che non ha partecipato allo sviluppo, scrive con la sola documentazione una storia sua, la gioca, le costruisce sopra un gioco con un aspetto suo e tiene un registro delle difficoltà. Le istruzioni e il prompt di avvio sono in [`prova-esterna/`](prova-esterna/ISTRUZIONI.md); il lavoro di Gemini starà sul ramo `prova-gemini`, in `prova-esterna/gemini/`. Alla ripresa si comincia da lì: leggere il registro e la nota, e trasformare ogni difficoltà in una correzione della documentazione, dei messaggi o del motore. La voce 5 del registro, il librogame che non si generava, è corretta; restano le altre. Poi si continua con **i testi separati dalle regole** (§4, punto 1). Resta a lui l'approvazione delle parole nuove dei dialoghi e delle bugie (§2).

Le parole della mappa e delle routine Simone le ha approvate il 16 dicembre: strada, scena d'ingresso, uscite, «routine», «qui», «chi c'è». La lettura frase per frase del documento (§3) conviene farla quando la 3.1 è finita, prima del manuale: la 3.1 ne cambierà ancora dei pezzi.

---

## 2. Decisioni che spettano a Simone

- **Le parole dei dialoghi e delle bugie.** Sono quelle che il gioco usa dal 21 dicembre: «Chiedo a Zeno di Grimani», l'argomento, le risposte, la frase di chi non sa («Di questo non so niente»), «Puoi chiedere di Grimani» sulle voci del taccuino; la bugia, «il nostromo crede che ti manda Grimani», «ha scoperto che gli hai mentito». Vanno provate nell'italiano di tutti i giorni e approvate, come quelle della mappa e delle routine.

---

## 3. Piccole cose da sistemare

- **Il conto della demo esce dal riquadro.** Nella demo, aprendo «Il conto» di una prova, le ultime righe (il «se va male», le persone) finiscono sotto il bordo della scena e non si leggono. Succedeva già prima; dal 21 dicembre le righe delle persone sono di più.
- **La lingua del documento di design.** Il 29 ottobre sono stati riscritti i passaggi confusi, non tutte le 32.000 parole. Manca una lettura frase per frase, con `archivio/LINGUA-DEL-MANUALE.md` accanto. Conviene farla prima del manuale.

---

## 4. Il motore stabile, 3.1

È la Fase 2 della roadmap: tutto ciò che serve perché il motore si possa dare ad altri. L'ordine consigliato mette prima ciò che toglie lavoro a chi scrive, perché oggi la Santa Rita sono quasi novecento righe di dati scritte a mano. La mappa dei luoghi e le routine delle persone, i primi due punti, sono fatte dal 16 dicembre; gli snodi, il ricordo nel quadro, le domande per argomento, le bugie, lo schema dei dati e i salvataggi con una versione dal 21.

1. **I testi separati dalle regole**, per tradurre una storia senza toccarne la logica. Servono per fare i giochi anche in inglese (§2).
2. **La documentazione dell'interfaccia** del motore (`vista`, `agisci`, gli eventi con i loro dati), per chi costruisce giochi grafici. Le loro chiavi sono ancora in italiano, come quelle della partita e i nomi delle fasce: con la documentazione si decide se passano all'inglese anche loro, come i dati.
3. **La modalità racconto**: niente morte e scadenze lunghe il doppio, per chi vuole la storia senza la tensione. Si dichiara all'inizio della partita.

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
