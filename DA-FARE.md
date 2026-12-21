# Che cosa resta da fare

*Scritto il 29 ottobre 2026, alla fine della revisione, e aggiornato il 31 ottobre, il 16 e il 21 dicembre. La prossima sessione parte da qui. Quando una voce si chiude, la si toglie da questo foglio, e il commit dice com'è stata chiusa.*

## Dove siamo

- **Il motore 3.0** (`strumento/motore/`, versione 3.0.0-alpha.2) passa tutti i 77 test. I quarantuno controlli non trovano errori né avvisi nelle 59 scene della Santa Rita, e i tipi sono a posto.
- **La 3.1 è cominciata** il 16 dicembre con la mappa dei luoghi (§11.5 del documento). L'ambientazione dichiara le strade fra i luoghi e le loro ore; la storia segna per ogni luogo la scena d'ingresso, e il motore offre da solo «Vado ai magazzini (un'ora)», o «Torno…» dove sei già stato. Nella Santa Rita quattro strade hanno preso il posto di dodici scelte scritte a mano. Le simulazioni rifatte danno gli stessi risultati: con le strade in cima alla lista, il giocatore con un obiettivo ripete esattamente i numeri del 31 ottobre.
- **Le routine delle persone** sono arrivate lo stesso giorno (§11.6). Ogni persona può dire dove sta, in quali momenti e a quali condizioni; la condizione `{ "qui": "bressan" }` vale quando la persona è nella scena; le prove fatte con una persona, o con il suo aiuto, si chiudono da sole quando lei non c'è; la vista dice chi c'è, e l'app lo mostra in «Qui e adesso». Nella Santa Rita quattro routine hanno preso il posto di nove condizioni ripetute, e le simulazioni e il librogame escono identici, cifra per cifra.
- **Le simulazioni sono chiuse**: dal 31 ottobre tutti e sei i criteri del §54.2 sono misurati e superati. A volte conviene essere in vista: davanti alla guardia del porto, quando la nave sta per salpare, chi convince l'ufficiale vince 91 partite su 100, chi gli lascia la bolla e aspetta 54. E la temeraria si fa male in 67 partite su 100.
- **Il documento di design** è stato rivisto il 29 ottobre: davanti le regole come sono oggi, in appendice la storia delle scelte. Gli ultimi due commit sono `4a5da65` (la revisione) e `e33b47d` (i nomi nuovi: il grado di mezzo si chiama «in vista», lo spostamento della soglia «scatto»).
- **Tre formati dalla stessa fonte**: il librogame in PDF, la partita nel terminale, l'app web.
- **La demo grafica** (`demo/`) è entrata nel repository il 16 dicembre, con la sua storia git: *Il registro della Santa Rita* come avventura grafica vettoriale, nata a novembre nella cartella *Avventura Vettoriale*. È la demo ufficiale di ESPOSIZIONE; l'app testuale resta il banco di prova. Usa il motore della 3.1, ma la mappa e «chi c'è» non si vedono ancora sulla scena. Il 17 e il 18 dicembre ha cambiato luce, in una revisione fatta con Google Gemini: chiaroscuro nei luoghi, ritratti a olio nel dialogo, quadri dipinti nelle scene. Nessuno l'ha giocata fino in fondo.
- **Il *Quasi* è una scelta vera** dal 31 ottobre: le prove decisive della Santa Rita hanno un prezzo che pesa, e chi sceglie con giudizio vince 79 partite su 100 contro le 64 di chi prende sempre tutto (§54.2).
- **InteractiveWriter è uscito** dal ramo principale il 31 ottobre: il motore ha i suoi strumenti di costruzione, e la storia del vecchio strumento è in [`archivio/interactivewriter/`](archivio/interactivewriter/LEGGIMI.md), con il codice nel segnalibro `interactivewriter`.
- **Il logotipo è scelto**: la parola in minuscolo con due dadi al posto dei puntini delle i, il 29 ottobre. Le forme, i colori e le regole sono in [`typst/assets/logo/USO.md`](typst/assets/logo/USO.md).
- **Nessuna persona ha ancora giocato il 3.0.** Non è un blocco: si progetta con il ragionamento e con le simulazioni, e le prove con le persone correggono quando arrivano.

### Come si rimette in moto

Dalla cartella `strumento/motore/`:

```
node --test                              i test
node src/cli.ts controlla                i controlli della storia
node src/cli.ts simula --partite 1000    le simulazioni del §54.2 (una quarantina di secondi)
node src/cli.ts libro                    il librogame, in libro/santa-rita.md
npm run app                              l'app, in libro/santa-rita.html
npm run tipi                             il controllo dei tipi
node ../../demo/strumenti/costruisci-motore.mjs   il motore e i dati della demo, in demo/sr/
```

Gli ultimi tre chiedono esbuild (`npm run tipi` anche TypeScript): la prima volta, nella stessa cartella, `npm install`.

**Di pari passo.** Ogni cambiamento del motore o dei dati porta con sé, nello stesso commit, il librogame (e il suo PDF, se il testo cambia), l'app e la demo. I test lo controllano per il librogame, l'app e la demo (`test/allineamento.test.ts`); il PDF no. Se cambia una scena, il test delle impronte la elenca: si rivede la sua messa in scena in `demo/sr/messa-in-scena.js`, poi `node ../../demo/strumenti/costruisci-motore.mjs --impronte`. Come si fa sta in [`demo/README.md`](demo/README.md).

I PDF si rifanno da PowerShell, nella cartella `typst/`, con `.\build.ps1`. Servono Python e Typst 0.14 o successivo; i font sono già nel repository.

---

## 1. Subito: la prossima sessione

Il 16 dicembre Simone ha scelto la 3.1, e sono fatte la mappa dei luoghi e le routine delle persone. Il 21 dicembre ha chiuso le questioni che restavano aperte (§2, §3 e §4). Ci sono due lavori pronti, e si può partire da uno qualsiasi dei due:

- **le tre regole** del documento che il motore non applica: gli snodi e il ricordo nel quadro entrano nel motore (§4, punto 2), «con calma» esce dal documento (§3). Sono lavori piccoli, e conviene farli prima dello schema, che deve conoscere tutti i campi;
- **i dialoghi per argomenti** (§4, punto 1): gli argomenti sono le notizie che hai, e si chiede a chi c'è nella scena.

Le parole della mappa e delle routine Simone le ha approvate il 16 dicembre: strada, scena d'ingresso, uscite, «routine», «qui», «chi c'è». La lettura frase per frase del documento (§3) conviene farla quando la 3.1 è finita, prima del manuale: la 3.1 ne cambierà ancora dei pezzi.

---

## 2. Decisioni che spettano a Simone

- **I nomi inglesi delle chiavi.** Il 21 dicembre Simone ha deciso la lingua delle chiavi dei file di dati con queste parole: «Noi ci realizzeremo giochi in italiano ma anche in inglese. Maggiore è l'universalità del motore meglio è.» Le chiavi passano quindi all'inglese (oggi sono `sposta`, `scatti`, `nonRiesci`…), e le due lingue dei giochi le portano i testi, separati dalle regole (§4, punto 5). Prima dello schema serve il glossario: ogni chiave di oggi con il suo nome inglese, da far approvare a Simone come le parole del gioco. Era la decisione D-S4 del vecchio piano dello strumento; le altre di quel piano (D-S3, D-S5, D-S6, in `archivio/ROADMAP-STRUMENTO.md`) riguardavano il vecchio motore e non valgono più.

---

## 3. Piccole cose da sistemare

- **La lingua del documento di design.** Il 29 ottobre sono stati riscritti i passaggi confusi, non tutte le 32.000 parole. Manca una lettura frase per frase, con `archivio/LINGUA-DEL-MANUALE.md` accanto. Conviene farla prima del manuale.
- **«Con calma» esce dal documento.** Deciso da Simone il 21 dicembre: la regola del §12.3 (senza pressione riesci, e paghi un prezzo fisso in ore, tre nel porto) non entra nel motore, e quindi esce dal documento. Resta il principio del §16: senza pressione non si tira, e dove serve il tempo lo fa pagare il ripiego (§15.2). Da toccare: il §12.3; il punto 1 del §16, che lo cita; la voce 13 della scheda dell'ambientazione (§43) e la stessa voce nell'appendice B; il campo `tempo.conCalma` in `tipi.ts` e in `porto.ambientazione.json`, che il motore non ha mai letto. Cambiano i dati, quindi l'app e la demo si rifanno nello stesso commit.

---

## 4. Il motore stabile, 3.1

È la Fase 2 della roadmap: tutto ciò che serve perché il motore si possa dare ad altri. L'ordine consigliato mette prima ciò che toglie lavoro a chi scrive, perché oggi la Santa Rita sono quasi novecento righe di dati scritte a mano. La mappa dei luoghi e le routine delle persone, i primi due punti, sono fatte dal 16 dicembre.

1. **I dialoghi per argomenti.** Il gioco offre da solo «Chiedo a Bressan di Grimani», e la risposta dipende dal legame. Le routine dicono già chi c'è nella scena: è a loro che si chiede. Deciso il 21 dicembre: gli argomenti sono le notizie che hai. Per ogni persona l'autore scrive soltanto le risposte che contano; per il resto vale una risposta predefinita, «non ne so niente». La risposta vera arriva solo se la persona si fida di te almeno 2 (§31). Qui rientra anche la bugia che resta (§31), che oggi l'autore costruisce a mano con fatti e notizie.
2. **Gli snodi e il ricordo nel quadro.** Due regole del documento che il motore non applica ancora, e che Simone il 21 dicembre ha deciso di tenere. Gli snodi (§15.5): una scelta senza ritorno si segna come tale, e l'app e il librogame lo dicono prima che la si prenda. Il ricordo nel quadro (§30.1): quando un esito può lasciare un ricordo in una persona, il quadro lo dice fra i «dopo», «se qualcuno ti vede: Bressan lo saprà». Sono lavori piccoli.
3. **Lo schema dei dati**, in JSON Schema, con messaggi d'errore scritti per chi scrive e non per chi programma. Le chiavi saranno in inglese (§2): prima il glossario approvato, poi il passaggio dei dati della Santa Rita, con il librogame, l'app e la demo che devono uscire identici.
4. **I salvataggi con una versione**, perché una partita salvata sopravviva a una storia corretta. Dal 16 dicembre la partita ricorda anche i luoghi visitati: un salvataggio vecchio, senza quel campo, si apre lo stesso, e dice «Vado» anche dove eri già stato, finché non ci ripassi.
5. **I testi separati dalle regole**, per tradurre una storia senza toccarne la logica. Servono per fare i giochi anche in inglese (§2).
6. **La documentazione dell'interfaccia** del motore (`vista`, `agisci`, gli eventi con i loro dati), per chi costruisce giochi grafici.
7. **La modalità racconto**: niente morte e scadenze lunghe il doppio, per chi vuole la storia senza la tensione. Si dichiara all'inizio della partita.

**Uscita:** la 3.1 con i test verdi, lo schema pubblicato, e una storia scritta da una persona che non ha partecipato allo sviluppo, con la sola documentazione.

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
