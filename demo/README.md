# La demo: *Il registro della Santa Rita*, avventura grafica

La storia di prova di ESPOSIZIONE messa in scena come avventura grafica vettoriale: un porto del Seicento visto di lato, nove luoghi disegnati, un protagonista che cammina, parla e prova, e i dadi che rotolano sopra la scena. È la demo di ESPOSIZIONE: fa vedere che il motore regge un gioco grafico senza cambiare niente delle sue regole. L'app testuale, [`strumento/motore/libro/santa-rita.html`](../strumento/motore/libro/santa-rita.html), resta il banco di prova del motore, quella che si dà a chi prova il gioco.

## Giocare

Dalla radice del repository:

```powershell
node demo/strumenti/serve.js
```

poi apri `http://localhost:8768`. Con `?seme=11` in fondo all'indirizzo i dadi sono sempre gli stessi. Sotto la scena ci sono due strumenti di prova: far passare tre ore e ricominciare.

Si clicca dove si vuole andare, e su persone e cose per vedere che cosa ci si può fare. Una prova apre il quadro: il pensiero del protagonista in alto, che cosa gioca contro e a favore, il numero che serve ai dadi e l'occhio che dice quanto sei in vista. Il diario (tasto D) tiene le notizie, le persone e come stai.

La partita si salva da sola nel browser a ogni scelta, e quando riapri la pagina puoi riprenderla. Con `?seme=` nell'indirizzo si sta provando: non si legge e non si salva niente.

## Com'è fatta

- `santa-rita.html` è la pagina.
- `sr/motore.js` e `sr/dati.js` sono il motore e i dati di `strumento/motore`, impacchettati in due file. Si rigenerano, non si toccano a mano.
- `sr/regia.js` tiene insieme motore e scena: chiede a `view` la scena e le scelte, manda ad `act` quella del giocatore, fa camminare il personaggio, apre il quadro, cambia luogo.
- `sr/messa-in-scena.js` dice, per ogni scena del motore, su quale palco si recita, quali punti portano a quali scelte, con quali parole e con che gesto. Il testo è riscritto per il gioco: il libro parla in seconda persona, qui il protagonista pensa in prima e le persone parlano con la loro voce. Una scena senza messa in scena si recita sul sipario, col testo del libro.
- `sr/prima-persona.js` fa parlare il motore in prima persona. Contiene le frasi del motore che cambiano (dal «Riesci» del quadro a «Bressan si fida di te») e, per ogni testo dell'autore che dà del tu a chi gioca, com'è nel libro e come si dice qui. La regia li passa a `prepare`, con lo stesso meccanismo di una traduzione (§48.5): così il quadro, il diario e gli avvisi arrivano già in prima persona, e la demo non tocca le parole. Se l'autore corregge un testo, un test chiede di rivedere la versione della demo.
- `sr/interfaccia.js` è il quadro coi dadi, i gesti che si aprono sopra un punto, il diario.
- `sr/palco.js` è ciò che hanno in comune i luoghi; ogni luogo ha il suo file (`banchina.js`, `archivio.js`, `gallo.js`, `chiesa.js`, `magazzini.js`, `nave.js`, `torre.js`, e `luoghi.js` per cortile, cella e sipario). Le figure sono in `costumi.js`, `teste.js`, `pose.js`, sopra lo scheletro di `js/rig.js` e `js/poses.js`.
- `teste.html` mette una accanto all'altra le teste dei personaggi.
- `img/` ha le immagini dipinte: in `img/ritratti/` i diciotto ritratti a olio che compaiono nel dialogo, uno per ogni personaggio che parla, e accanto quattro quadri di scena (la carta portolanica dell'archivio, l'insegna del Gallo, San Nicola e la Madonna dei marinai in chiesa). Sono PNG perché il server di prova non sa servire i JPG.
- `strumenti/` ha lo script che costruisce il motore, il server e gli aiuti per provare dalla console (`aiuti-prova.js`).

## Di pari passo col motore

La demo usa il motore e i dati di questo repository, così come sono adesso. Quando cambiano, cambia anche lei, nello stesso commit, insieme al librogame e all'app. I test del motore (`node --test` in `strumento/motore`) se ne accorgono se ci si dimentica, con tre controlli in `test/allineamento.test.ts`:

- il motore e i dati impacchettati nella demo sono quelli che escono dai sorgenti di adesso;
- ogni punto della scena porta a una scelta che il motore offre davvero (un id sbagliato non dà errori nel gioco: il punto non fa niente);
- ogni scena della storia ha la stessa impronta di quando la sua messa in scena è stata rivista, in `impronte.json`. Se una scena cambia nel motore, il test la elenca.

Poi c'è `test/demo.test.ts`, che la demo la gioca, senza browser: `strumenti/pagina-finta.mjs` è un documento finto, quanto basta perché la pagina giri in Node. Controlla che partite intere arrivino in fondo senza errori, che ogni scelta offerta dal motore si raggiunga dalla scena, che le condizioni chieste al motore esistano, che il motore parli sempre in prima persona, che la partita si salvi e si riprenda. L'aspetto no: quello si guarda.

Quando cambi il motore o la storia, dalla radice del repository:

```powershell
node demo/strumenti/costruisci-motore.mjs              # il motore e i dati della demo
node demo/strumenti/costruisci-motore.mjs --impronte   # dopo aver rivisto la messa in scena delle scene elencate
```

Lo script vuole esbuild: la prima volta, `npm install` in `strumento/motore`.

## Da dove viene

È nata il 10 novembre 2026 nella cartella *Avventura Vettoriale*, come collaudo di ESPOSIZIONE in un gioco grafico. Dall'11 novembre si gioca dall'inizio a uno degli otto finali. Il 16 dicembre è passata alla 3.1 (le strade della mappa al posto delle uscite scritte a mano) ed è entrata qui, con la sua storia git. Il 17 e il 18 dicembre ha cambiato luce: chiaroscuro e lame di luce in tutti i luoghi, più oggetti nelle scene, i ritratti a olio nel dialogo e i quadri dipinti.

## Che cosa non è fatto

- Nessuno l'ha ancora giocata fino in fondo. Le partite intere le hanno fatte i giocatori automatici, nel browser.
- Per la strada vera non sono mai stati visti l'agguato di Teodoro sulla banchina, i finali di vittoria e le prove fatte con Lucia o lasciate a lei.
- Le rifiniture: le corporature, lo sfogliare del diario, teste proprie per le comparse, una nave all'orizzonte per dire il tempo, l'audio.
- Le novità della 3.1 non si vedono ancora sulla scena: la mappa dei luoghi e chi c'è (`present`). Mancano anche le bugie dette, le proprietà del luogo («Buio», «Freddo»), i posti occupati, e il modo di lasciare una cosa quando si vuole.
- Le uscite partono con un clic e non dicono quante ore costa la strada.
