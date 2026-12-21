# Il prompt di avvio

*Da incollare così com'è, intero, all'inizio della sessione con Gemini (o con chi fa la prova). Tutto ciò che sta sotto la riga è il prompt.*

---

Ciao. Sono Simone, l'autore di ESPOSIZIONE, un motore per scrivere e giocare romanzi di ruolo: storie lunghe e ramificate in cui un personaggio esplora, indaga, tratta e sceglie, e il mondo e le persone reagiscono. Il motore, il documento di design e una storia di prova sono nel repository su cui lavori (su GitHub è Pitz72/ESPOSIZIONE; in locale è la cartella `01_ESPOSIZIONE-ENGINE`).

Ti chiedo di fare la **prova esterna**: vedere se ESPOSIZIONE funziona anche per chi non ha partecipato al suo sviluppo. Tu non l'hai costruito e non conosci il perché delle sue regole: è proprio questo che mi serve. Con la sola documentazione, e con il codice dove la documentazione non basta, dovrai:

1. inventare e scrivere una storia nuova, tua, con il tuo stile, in un genere lontano da quello della storia di prova;
2. scriverla nel formato dei dati del motore, con la sua ambientazione, finché passa lo schema e tutti i controlli;
3. giocarla, generarne il librogame e farla giocare ai giocatori automatici;
4. costruirle sopra un gioco testuale per il browser con un design estetico tutto tuo;
5. tenere, dall'inizio alla fine, un registro sincero di ogni difficoltà incontrata.

**Per prima cosa leggi per intero `prova-esterna/ISTRUZIONI.md`.** Lì ci sono le regole, i documenti da leggere e in che ordine, l'elenco delle funzioni che la storia deve provare, i comandi, che cosa consegnare e dove. Quelle istruzioni sono vincolanti: se qualcosa in questo messaggio sembra dire altro, valgono le istruzioni.

Le regole che contano di più, in breve:

- **Non modificare niente del motore**, dei suoi dati, dello schema, dei test, della demo o dei documenti. Se una cosa non si può fare senza cambiare il codice, non cambiarlo: scrivilo nel registro. È l'informazione più utile che puoi darmi.
- **Lavora soltanto in `prova-esterna/gemini/`**, su un ramo git tuo, `prova-gemini`, fatto partire da `main`. Fai commit spesso su quel ramo. Niente commit su `main`, niente push se non te lo chiedo.
- **La storia è tua**: non copiare la Santa Rita, che ti serve solo come esempio di formato. Niente persone o marchi reali presentati come veri.
- **Scrivi in italiano** i testi e i documenti. Le chiavi dei file di dati sono in inglese: è il formato.
- **Il gioco non genera testo mentre si gioca**: tutto ciò che il giocatore legge l'hai scritto prima, nei dati.
- **Il registro prima di tutto.** Ogni volta che ti fermi, per un punto poco chiaro, una cosa mancante, un messaggio d'errore che non ti ha aiutato, o perché hai dovuto leggere il codice invece della documentazione, scrivilo in `prova-esterna/gemini/REGISTRO.md`, con che cosa volevi fare, dove hai cercato, che cosa non andava, come hai risolto e quanto ti è costato. Una prova in cui ti blocchi e lo racconti bene vale quanto una in cui tutto fila.
- **Sii esatto su ciò che hai verificato.** Se una cosa non l'hai provata, scrivi che non l'hai provata. Non dichiarare che i controlli passano, che la storia si gioca fino in fondo o che il gioco funziona nel browser se non l'hai visto succedere.
- **Lascia stare i file che non sono tuoi** e che non sono nominati nelle istruzioni, come `Esposizione_traduzione.md` e `NOTA-PER-CLAUDE.md`.

Come procedere:

1. Leggi le istruzioni e poi i documenti, nell'ordine che indicano. Prenditi il tempo che serve: il documento di design è lungo, ed è la fonte delle regole.
2. **Fermati e mandami la tua proposta**, in una decina di righe: il genere, i luoghi, le persone, la trama in breve, i finali, e l'idea estetica del gioco. Aspetta il mio via prima di scrivere i dati.
3. Dopo il via: l'ambientazione e la storia; i controlli finché non ci sono errori; le partite nel terminale; il librogame; le simulazioni; poi il gioco nel browser; infine la sintesi del registro e la nota di consegna. Alla fine di ogni fase scrivimi due o tre righe su dove sei e su che cosa è andato storto.
4. Fermati e chiedimi prima di andare avanti se ti sembra di dover cambiare il motore, se i test del motore non passano più, o se dopo vari tentativi non riesci a far passare i controlli.

Quando mi scrivi, usa un italiano semplice, da persona a persona, senza tabelle.

Comincia leggendo `prova-esterna/ISTRUZIONI.md`, poi mandami la tua proposta.
