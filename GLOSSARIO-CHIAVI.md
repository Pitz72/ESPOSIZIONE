# Il glossario delle chiavi

*Il 21 dicembre 2026 Simone ha deciso che le chiavi dei file di dati passano all'inglese: «Noi ci realizzeremo giochi in italiano ma anche in inglese. Maggiore è l'universalità del motore meglio è.» Questo foglio dice, per ogni chiave italiana di prima, il nome inglese che ha preso. Simone l'ha approvato lo stesso giorno, prima le quattro parole più pesanti e poi tutto il resto, e lo stesso giorno i dati, il motore e lo schema (`strumento/motore/schema/`) sono passati a questi nomi. Le chiavi della vista, degli eventi e della partita restano per ora in italiano: avranno il loro passaggio con la documentazione dell'interfaccia.*

## Come si legge

Ogni riga dice la chiave di prima, poi, dopo la freccia, quella di adesso, e quando serve che cosa vuol dire. Le chiavi sono in inglese di tutti i giorni, come le parole del gioco sono in italiano di tutti i giorni: niente sigle, niente gergo da programmatori.

Valgono sei regole.

1. **Una parola, sempre la stessa.** Se in italiano la chiave è la stessa in tre posti, in inglese è la stessa nei tre posti: `cosa` è sempre `item`, `ambito` sempre `domain`.
2. **Singolare per una cosa, plurale per un elenco.** L'italiano ha parole che non cambiano al plurale (capacità, proprietà); l'inglese no. Così `capacita` diventa `skill` dove ce n'è una, `skills` dove sono più d'una. Lo stesso per `proprieta`, `property` o `properties`.
3. **Le chiavi composte si scrivono attaccate**, con la maiuscola all'inizio di ogni parola dopo la prima: `onceOnly`, `startPeriod`.
4. **Togliere e negare hanno sempre la stessa forma**: `remove…` per gli effetti che tolgono (`removeFact`), `not…` per le condizioni che negano (`notFact`).
5. **Le condizioni si chiamano `if`** dovunque prima si chiamavano `se`.
6. **I testi e i nomi scelti dall'autore non cambiano.** Il motore traduce le chiavi, non le storie. Gli identificativi delle scene, dei luoghi, delle capacità, delle cose (`archivio`, `sottrarre`, `lanterna`) li sceglie chi scrive, nella sua lingua; la Santa Rita resta in italiano.

Le parole più pesanti, quelle che decidono come il gioco si chiama in inglese, sono raccolte in fondo.

---

## Le parole che tornano dappertutto

- `id` → `id`
- `nome` → `name`
- `titolo` → `title`
- `testo` → `text`
- `frase` → `phrase`: una frase pronta per il quadro o per la scheda («il porto è in allarme»). Nell'ambientazione è il suo motto, e diventa `tagline`.
- `se` → `if`: la condizione che deve valere.
- `quando` → `when`: la condizione di un'aggravante o di una voce del repertorio.
- `effetti` → `effects`. Nel tratto e nello stato d'animo, dove `effetti` è un testo («+1 a…»), diventa `effectsText`.
- `vai` → `goTo`: la scena in cui si va.
- `tipo` → `kind`
- `ore` → `hours`
- `ogniOre` → `everyHours`
- `valore` → `value`; `valori` → `values`
- `almeno` → `atLeast`; `alPiu` → `atMost`
- `piu` → `amount`: quanto si aggiunge, o si toglie se è negativo.
- `una` → `any`: basta una delle condizioni dell'elenco.
- `tutte` → `all`: devono valere tutte.
- `non` → `not`

## La storia

- `ambientazione` → `setting`: l'ambientazione della storia.
- `inizio` → `start`: la scena da cui si comincia.
- `momentoIniziale` → `startPeriod`
- `morte` → `death`: la scena in cui finisce chi muore.
- `personaggio` → `protagonist`, con dentro `livelli` → `levels`, `cose` → `items`, `protezioni` → `protections`, `tratti` → `traits`, `convinzioni` → `beliefs`.
- `fatti` → `facts`, e in ogni fatto `parola` → `keyword`: la parola chiave che chi legge il librogame scrive sulla scheda.
- `misure` → `measures`, con `max` → `max`.
- `notizie` → `clues`
- `argomenti` → `topics`
- `bugie` → `lies`
- `convinzioni` → `beliefs`
- `deduzioni` → `deductions`
- `cose` → `items`
- `combinazioni` → `combinations`
- `persone` → `people`
- `fili` → `threads`, e in ogni filo `tappe` → `milestones`.
- `scadenze` → `deadlines`
- `stati` → `states`: gli stati del mondo.
- `scene` → `scenes`

## Le scene

- `luogo` → `place`
- `tag` → `tags`
- `ingresso` → `entrance`: la scena in cui arrivi quando vieni in questo luogo per la mappa.
- `uscite` → `exits`: anche da qui partono le strade della mappa.
- `entrando` → `onEnter`: che cosa succede quando entri. Negli stati del mondo, che cosa succede quando lo stato prende quel valore.
- `cose` → `items`, e in ogni cosa della scena `cosa` → `item`, `quante` → `count`, `nascosta` → `hidden`.
- `scelte` → `choices`
- `confronto` → `confrontation`
- `finale` → `ending`
- `presentazione` → `presentation`: le indicazioni per un gioco grafico, che il motore non legge.

## Le scelte

- `requisito` → `requires`: la condizione che apre la scelta.
- `richiede` → `requiresText`: lo stesso requisito detto a parole, accanto alla scelta chiusa.
- `nascondiSeChiusa` → `hideIfClosed`
- `unaVolta` → `onceOnly`
- `sempre` → `always`: non si esaurisce mai.
- `ripiego` → `fallback`
- `snodo` → `noReturn`
- `prova` → `check`

Tre chiavi le mette il motore, non l'autore: `strada` → `route`, con `vado` → `goText` e `torno` → `backText`.

## Le prove

- `capacita` → `skill`
- `soglia` → `threshold`: la voce del catalogo delle difficoltà.
- `righe` → `lines`: le righe di costo scritte dall'autore.
- `sposta` → `shifts`, e in ogni spostamento `scatti` → `steps`, `generi` → `kinds`, `capacita` → `skills`.
- `persona` → `person`: la persona con cui si fa la prova.
- `aiuto` → `helper`: la persona che fa la cosa con te.
- `posta` → `stake`: ciò che si rischia, detto prima di tirare.
- `unColpoSolo` → `oneShot`: non si ritenta.
- `ottieni` → `gain`: che cosa ottieni, detto in breve per il quadro.
- `riesci` → `success`
- `nonRiesci` → `failure`, con la sua `notizia` → `clue`.
- `rovescio` → `reversal`
- `dono` → `bonus`: ciò che dà in più *In pieno*.
- `meta` → `half`: la metà del *Quasi*; dentro, `ripiego` → `fallback`.
- `prezzo` → `price`

## Il confronto

- `avversario` → `opponent`
- `andarsene` → `leave`
- `parlare` → `talk`
- `fini` → `endings`: le fini che la finestra rende possibili.
- `seTiPrende` → `ifCaught`: dove si va se il pericolo sociale scatta.

## Le condizioni

- `fatto` → `fact`; `nonFatto` → `notFact`
- `misura` → `measure`
- `cosa` → `item`
- `cosaProprieta` → `itemProperty`: porti una cosa con questa proprietà.
- `notizia` → `clue`; `nonNotizia` → `notClue`
- `tratto` → `trait`
- `convinzione` → `belief`
- `statoAnimo` → `mood`
- `persona` → `person`, con `dimensione` → `dimension`.
- `conosci` → `know`
- `tradisce` → `wouldBetray`
- `compagno` → `companion`
- `qui` → `here`
- `trattoCompagno` → `companionTrait`
- `traccia` → `trace`
- `momento` → `period`
- `luogo` → `place`
- `logorio` → `strain`
- `ferita` → `wound`
- `filo` → `thread`
- `scadenza` → `deadline`
- `stato` → `state`
- `proprieta` → `property`
- `bugia` → `lie`; `bugiaScoperta` → `lieFound`

Tre valgono soltanto per le aggravanti, dentro una prova: `tracciaQui` → `traceHere`, `logorioSuAmbito` → `strainOnDomain`, `tagScena` → `sceneTag`.

## Gli effetti

- `fatto` → `fact`; `togliFatto` → `removeFact`
- `misura` → `measure`
- `cosa` → `item`
- `rompi` → `break`
- `notizia` → `clue`; `verifica` → `verify`
- `convinzione` → `belief`; `togliConvinzione` → `removeBelief`
- `tratto` → `trait`, con `origine` → `origin`; `togliTratto` → `removeTrait`
- `persona` → `person`, con `cambia` → `change`
- `conosci` → `know`, con `livello` → `level`
- `compagno` → `companion`; `congeda` → `dismiss`
- `statoAnimo` → `mood`; `passaStatoAnimo` → `endMood`
- `traccia` → `trace`
- `logorio` → `strain`; `rimedio` → `remedy`
- `ferita` → `wound`, con dentro `nome` → `name`, `gravita` → `severity`, `ambito` → `domain`, `tipo` → `kind`, `segno` → `scar`.
- `cura` → `heal`
- `tempo` → `time`: le ore che passano.
- `filo` → `thread`
- `scadenza` → `deadline`
- `preparazione` → `preparation`
- `tacca` → `mark`: una tacca a una capacità.
- `stato` → `state`
- `trova` → `find`
- `riconosci` → `recognize`
- `bugia` → `lie`

## Le persone, le domande e le bugie

- `dimensioni` → `bond`: le cinque dimensioni del legame, con il loro valore iniziale.
- `conosciuta` → `known`: quanto la conosci all'inizio.
- `reazioni` → `reactions`, e in ogni reazione `cambia` → `change`.
- `risposte` → `answers`, e in ogni risposta `argomento` → `topic`, `fiducia` → `trust`, `meno` → `guarded`: che cosa dice a chi non si fida abbastanza.
- `nonSa` → `dontKnow`: che cosa dice quando non sa.
- `puoTradire` → `canBetray`
- `femminile` → `feminine`: per accordare le parole del gioco.
- `compagno` → `companion`, con `capacita` → `skills`, `tratti` → `traits`, `posti` → `slots`.
- `routine` → `routine`, e in ogni voce `luogo` → `place`, `scena` → `scene`, `momenti` → `periods`.
- In un argomento, `persona` → `person`: la persona di cui parla, a cui non lo si chiede.
- In una bugia, `persona` → `person`, `scoperta` → `discovery`: quando la scopre.

## Le notizie, le convinzioni, le deduzioni

- `verita` → `truth`
- `smentitaDa` → `disprovedBy`
- `contrasto` → `conflictsWith`
- `argomento` → `topic`
- Nelle convinzioni: `dubbioDa` → `doubtedBy`, `lasciare` → `letGo`, `tenere` → `keep`.
- Nelle deduzioni: `da` → `from`, `notizia` → `clue`.

## Le cose

- `proprieta` → `properties`
- `fragile` → `fragile`
- `scorta` → `supply`: una cosa che si consuma usandola.
- `attrezzo` → `tool`, con `generi` → `kinds` e `capacita` → `skills`.
- `posti` → `slots`: quanti posti occupa.
- `contiene` → `holds`: i posti che aggiunge, come una borsa.
- `pesante` → `heavy`: ci vuole forza per prenderla.
- `riconosci` → `recognize`: finché non la riconosci ha un altro nome.
- Nelle combinazioni: `da` → `from`, `cosa` → `item`, `consuma` → `consumes`.

## Il mondo: stati e scadenze

- Negli stati del mondo: `dove` → `where`, con `luoghi` → `places` e `allAperto` → `outdoors`; `iniziale` → `initial`.
- Nei valori di uno stato: `aggiungi` → `add`, `togli` → `remove`, `righe` → `lines`, `dura` → `lasts`, `poi` → `then`.
- Nelle scadenze: `caselle` → `boxes`, `alScadere` → `onExpiry`, `salvoSe` → `unless`.

## L'ambientazione

In alto:

- `frase` → `tagline`
- `criterioFondo` → `floorRule`: come si decide il Fondo di una capacità.
- `ambiti` → `domains`
- `capacita` → `skills`
- `tratti` → `traits`
- `proprieta` → `properties`
- `luoghi` → `places`
- `strade` → `routes`
- `momenti` → `periods`
- `aggravanti` → `aggravators`
- `preparazioni` → `preparations`
- `catalogo` → `catalog`
- `tempo` → `time`, con `unita` → `unit` e `plurale` → `plural`.
- `logorii` → `strains`
- `statiAnimo` → `moods`
- `armi` → `weapons`
- `ferite` → `wounds`, con `lieveGuarisceIn` → `lightHealsIn`, `graveDiventaMortaleIn` → `seriousTurnsMortalIn`, `mortaleUccideIn` → `mortalKillsIn`, `conMortaleSoloAmbiti` → `mortalOnlyDomains`, `siMuore` → `canDie`.
- `traccia` → `trace`, con `calaOgniOre` → `fadesEveryHours` e `imprevistoFinoA` → `mishapUpTo`.
- `avversari` → `opponents`
- `protezioni` → `protections`
- `repertorio` → `repertoire`
- `crescita` → `growth`, con `tacche` → `marks`.
- `sociali` → `socialSkills`: le capacità che la fiducia e la paura rendono più facili, con `fiducia` → `trust` e `paura` → `fear`.
- `posti` → `slots`, con `aManiVuote` → `emptyHanded` e `ferita` → `wound`.
- `difesa` → `defense`: le capacità con cui ci si difende.
- `resistenza` → `endurance`: la capacità con cui si resiste allo stremo.

Dentro le sue parti:

- Capacità: `ambito` → `domain`, `partenza` → `base`, `fondo` → `floor`, `causa` → `reason`.
- Tratti: `sposta` → `shifts`, `delCorpo` → `bodily`, `siGuadagna` → `earned`.
- Proprietà: `valori` → `values`, `cause` → `reasons`, `serve` → `needs`, `annullataDa` → `cancelledBy`, `logora` → `drains`: l'ambiente che logora, con dentro `logorio` → `strain`.
- Righe di costo: `ambito` → `domain`, `valore` → `value`.
- Luoghi: `zona` → `zone`, `righe` → `lines`, `sospende` → `suspends`, `stati` → `states`, `tranquillo` → `quiet`, `allAperto` → `outdoors`, `andarci` → `goingThere`: come si dice andarci, «sulla banchina».
- Strade: `tra` → `between`, `richiede` → `requiresText`.
- Momenti: `proprieta` → `properties`, `righe` → `lines`.
- Preparazioni: `costo` → `cost`, `durata` → `duration`.
- Catalogo: `cosa` → `item`, `soglia` → `threshold`, `generi` → `kinds`, `serve` → `needs`.
- Stati d'animo: `penalita` → `penalty`, `passa` → `fades`, con `inLuogoTranquillo` → `inQuietPlace` e `alPrimoNonRiesci` → `onFirstFailure`.
- Logorio: `stadi` → `stages`, `saleCon` → `risesWith`, `rimedio` → `remedy`, `crollo` → `collapse`.
- Armi: `colpisce` → `hits`, `inVista` → `inSight`, `alloScoperto` → `inTheOpen`, `segno` → `scar`.
- Protezioni: `contro` → `against`.
- Avversari: `natura` → `nature`, `copertura` → `cover`, `puntiDeboli` → `weakPoints` (e in ognuno `gradi` → `grades`), `pericolo` → `danger` (con `arma` → `weapon` e `sociale` → `social`), `sogliaDifesa` → `defenseThreshold`, `movente` → `motive` (con `vuole` → `wants`, `smette` → `stopsIf`, `mantieneLaParola` → `keepsWord`), `perdi` → `loss`.
- Repertorio: `zona` → `zone`.

## I valori fissi

Alcune chiavi prendono soltanto certi valori, scritti dal motore. Passano all'inglese anche loro.

- La verità di una notizia: `vera`, `incompleta`, `falsa` → `true`, `partial`, `false`.
- Le dimensioni di un legame: `fiducia`, `debito`, `paura`, `affetto`, `rancore` → `trust`, `debt`, `fear`, `affection`, `grudge`.
- La gravità di una ferita: `lieve`, `grave`, `mortale`, `morte` → `light`, `serious`, `mortal`, `death`.
- Le fasce del tiro: `pieno`, `riesci`, `quasi`, `non` → `full`, `success`, `almost`, `failure`.
- Il finale di una scena: `vittoria`, `sconfitta`, `morte` → `victory`, `defeat`, `death`.
- La natura di un avversario: `si-chiude`, `avanza` → `withdraws`, `advances`.
- Quanto dura una preparazione: `luogo`, `prova`, `cosa` → `place`, `check`, `item`.
- Con che cosa sale un logorio: `ferita`, `rovescio` → `wound`, `reversal`.
- La crescita: `arco`, `fissa` → `arc`, `fixed`.
- Una voce del repertorio che si usa solo come prezzo: `prezzo` → `price`.

## Le parole più pesanti

Le altre righe sono traduzioni piane. Queste no: scelgono come il gioco si chiamerà in inglese, e tornano in molte chiavi.

Decise da Simone il 21 dicembre, una per una:

- **La notizia: `clue`.** È la parola dei gialli e dei giochi d'indagine, e regge le notizie false: un indizio può essere sbagliato. Le alternative sono `news`, che in inglese non ha il singolare, e `rumor`, che fa pensare sempre a una voce non vera.
- **La prova: `check`.** È la parola dei giochi di ruolo in inglese («a Persuade check»). Il vecchio concept inglese diceva `test`.
- **I tre gradi: covered, in sight, in the open.** Il primo e l'ultimo vengono dal vecchio concept inglese (*Covered*, *In the Open*); il grado di mezzo era *Exposed*, che oggi si chiama «in vista». Nelle chiavi tornano in `inSight` e `inTheOpen`, nelle armi.
- **Il logorio: `strain`.** La fatica, i nervi, il freddo che salgono con le ore. Il vecchio concept inglese diceva `wear`, che però non ha il plurale, e l'ambientazione ha un elenco di logorii: `strains` regge.
Approvate con il resto del foglio, lo stesso giorno:

- **Il personaggio: `protagonist`.** `character` direbbe anche le persone della storia; `hero` non va bene per tutti i generi.
- **Le fasce: full, success, almost, failure.** *In pieno*, *Riesci*, *Quasi*, *Non riesci*: il *Quasi* come `almost`, che dice la stessa cosa.

Dalle parole fissate nel vecchio concept inglese restano, perché il concetto è lo stesso: *Exposure* per l'esposizione, `floor` per il Fondo, `trace` per la Traccia, `reversal` per il rovescio, `confrontation`, `window` per la finestra, `aggravators` per le aggravanti, `growth` per la crescita.
