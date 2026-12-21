# Il glossario delle chiavi

*Il 21 dicembre 2026 Simone ha deciso che le chiavi dei file di dati passano all'inglese: «Noi ci realizzeremo giochi in italiano ma anche in inglese. Maggiore è l'universalità del motore meglio è.» Questo foglio dice, per ogni chiave italiana di prima, il nome inglese che ha preso. Simone l'ha approvato lo stesso giorno, prima le quattro parole più pesanti e poi tutto il resto, e lo stesso giorno i dati, il motore e lo schema (`strumento/motore/schema/`) sono passati a questi nomi. Lo stesso giorno Simone ha deciso che passa all'inglese anche l'interfaccia, cioè quello che il motore dà al gioco e che il gioco gli chiede: i nomi sono la seconda parte di questo foglio, in fondo, approvati e messi nel motore lo stesso giorno.*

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

---
---

# Seconda parte: l'interfaccia

*Il 21 dicembre 2026, dopo aver fissato che ESPOSIZIONE è il motore narrativo di un videogioco, Simone ha deciso che passa all'inglese anche l'interfaccia: le funzioni che un gioco chiama, la vista che riceve, gli eventi, le azioni che passa ad `act`. Ha approvato questa parte lo stesso giorno, con le parole più pesanti raccolte in fondo («Approvo tutto»), e lo stesso giorno il motore, l'app, la demo, la riga di comando e i test sono passati a questi nomi. Nel passaggio le partite giocate a caso, il librogame, la partita nel terminale, i controlli e le simulazioni sono rimasti identici, e i salvataggi di prima si aprono e continuano uguali.*

## Che cosa cambia e che cosa no

- **Cambiano i nomi che un gioco usa**: le funzioni e le costanti di `src/index.ts`, i nomi dei tipi, le chiavi della vista, della memoria, del quadro e degli eventi, i loro valori fissi, e le sigle delle azioni.
- **Non cambia la partita dentro.** È del motore, nessun gioco la legge, e i suoi nomi restano quelli di prima, come le chiavi interne dei tentativi. Cambia soltanto l'involucro del salvataggio, che passa al formato 3; `load` apre anche i salvataggi di prima, e porta al formato nuovo le fasce e le sigle che la partita conservava.
- **Non cambiano i testi.** Quello che la vista dice a parole («Ci riprovo (mi costa un'ora)», «La Santa Rita salpa: 3 su 8») resta nella lingua in cui si gioca. Dal 22 dicembre 2026 le frasi del motore ci sono in italiano e in inglese, e i testi hanno una chiave (§48.5): i nomi sono più sotto, in «I testi e le lingue».
- **Non cambiano gli id scelti dall'autore**: `archivio`, `lanterna`, `bressan`.
- Valgono le sei regole della prima parte, e una in più: **la stessa cosa ha lo stesso nome nei dati e nell'interfaccia.** La notizia è `clue` nella storia e nella vista, la prova `check`, il logorio `strain`, la Traccia `trace`, il momento `period`, il luogo `place`.

## Le funzioni

- `prepara` → `prepare`: prepara il motore per un'ambientazione e una storia.
- `nuovaPartita` → `newGame`
- `vista` → `view`
- `agisci` → `act`
- `salva` → `save`; `apri` → `load`
- `vale` → `holds`: se una condizione dei dati vale adesso.
- `passaOre` → `passHours`; `saltaA` → `jumpTo`: gli strumenti di prova.
- `agisci` e `passaOre` restituiscono `{ partita, eventi }` → `{ game, events }`.
- `numerazione` → `paragraphNumbers`: i numeri dei paragrafi del librogame.
- `parolePersona` → `describePerson`: come chi gioca vede una persona, a parole.
- `quadroProva` → `checkFrame`; `provaUccide` → `checkCanKill`

La costante `FORMATO` → `SAVE_FORMAT`. I nomi delle fasce, dei gradi e della gravità erano costanti (`BAND_NAMES`, `GRADE_NAMES`, `SEVERITY_NAMES`); dal 22 dicembre 2026 dipendono dalla lingua, e li dà `wordsOf`.

Gli strumenti per chi scrive, che un gioco di solito non chiama: `controlla` → `audit`; `simula` → `simulate`, con `POLITICHE` → `STRATEGIES`; `libro` → `gamebook`; `validaSchema` → `validateSchema`. I conti del quadro e dei dadi: `componi` → `composeCost`, `riuscita` → `computeOdds`, `tieni` → `gradeOf`, `almeno` → `chanceAtLeast`, `probabilita` → `chance`, `fasce` → `bands`, `fascePercento` → `bandsPercent`, `fasciaDi` → `bandOf`, `tiraDueDadi` → `rollTwoDice`.

## I nomi dei tipi

Quelli che un gioco usa:

- `Gioco` → `Engine`; `Partita` → `Game` (vedi in fondo)
- `Vista` → `View`; `Memoria` → `Memory`; `VistaScelta` → `ChoiceView`
- `Quadro` → `Frame`; `Riuscita` → `Odds`, `RigaRiuscita` → `OddsLine`; `Composizione` → `Cost`, `Riga` → `CostLine`
- `Fascia` → `Band`, `Fasce` → `Bands`; `Grado` → `Grade`
- `Evento` → `Event`; `DatiTiro` → `RollData`, `DatiEsito` → `OutcomeData`, `DatiRisposta` → `AnswerData`; aggiunti dopo, con parole che il glossario aveva già: `EnduranceData` (la resistenza allo stremo) ed `EventData` (i dati di ogni evento che ne ha)
- `Salvataggio` → `Save`; `Apertura` → `Loaded`
- per gli strumenti: `Rilievo` → `Finding`, `Resoconto` → `Report`, `Politica` → `Strategy`, `ProblemaDiSchema` → `SchemaProblem`
- tre tipi nuovi, per i valori che la vista dice in inglese mentre la partita li tiene in italiano: `ClueStatus` (lo stato di una notizia), `BeliefStatus` (una convinzione), `LieStatus` (una bugia)

I tipi dei dati prendono il nome delle loro chiavi: `Ambientazione` → `Setting`, `Storia` → `Story`, `Scena` → `Scene`, `Scelta` → `Choice`, `Prova` → `Check`, `Esito` → `Outcome`, `Condizione` → `Condition`, `Effetto` → `Effect`, `Testo` → `Text`, `Luogo` → `Place`, `Strada` → `Route`, `Momento` → `Period`, `Capacita` → `Skill`, `Tratto` → `Trait`, `Proprieta` → `Property`, `RigaPropria` → `DomainLine`, `Valore` → `Value`, `Spostamento` → `Shift`, `Aggravante` → `Aggravator`, `Preparazione` → `Preparation`, `VoceCatalogo` → `CatalogEntry`, `StatoAnimo` → `Mood`, `Logorio` → `Strain`, `Arma` → `Weapon`, `Protezione` → `Protection`, `Gravita` → `Severity`, `Dimensione` → `Dimension`, `PuntoDebole` → `WeakPoint`, `Avversario` → `Opponent`, `VoceRepertorio` → `RepertoireEntry`, `Confronto` → `Confrontation`, `CosaDelLuogo` → `PlacedItem`, `Notizia` → `Clue`, `Argomento` → `Topic`, `Risposta` → `Answer`, `Bugia` → `Lie`, `Convinzione` → `Belief`, `Deduzione` → `Deduction`, `Cosa` → `Item`, `Combinazione` → `Combination`, `Persona` → `Person`, `VoceRoutine` → `RoutineEntry`, `ValoreStato` → `StateValue`, `StatoMondo` → `WorldState`, `Scadenza` → `Deadline`.

## La vista

`view(engine, game)` restituisce:

- `scena` → `scene`, con `id`, `titolo` → `title`, `testo` → `text`, `luogo` → `place` e `momento` → `period` (i nomi, a parole), `presentazione` → `presentation`.
- `stato` → `status`: la situazione e la scheda, a parole.
- `memoria` → `memory`: la stessa partita in id e numeri.
- `confronto` → `confrontation`
- `sospeso` → `pending`
- `scelte` → `choices`
- `finale` → `ending`, con i valori dei dati: `victory`, `defeat`, `death`.

## Lo stato, a parole

- `ora` → `hours`; `momento` → `period`
- `scadenze` → `deadlines`; `mondo` → `world`; `qui` → `here`; `tracciaQui` → `traceHere`
- `logorio` → `strains`; `ferite` → `wounds`; `statiAnimo` → `moods`; `protezioni` → `protections`
- `cose` → `items`, e in ogni cosa `nome` → `name`, `quante` → `count`, `posti` → `slots`, `stato` → `state` (intatta, rovinata, rotta)
- `posti` → `slots`, con `occupati` → `used` e `capienza` → `capacity`
- `parole` → `keywords`: le parole chiave dei fatti.
- `notizie` → `clues`, e in ognuna `testo` → `text`, `stato` → `status`, `contrasto` → `conflictsWith`
- `convinzioni` → `beliefs`, con `inDubbio` → `inDoubt`
- `tratti` → `traits`, con `effetti` → `effectsText` e `origine` → `origin`
- `capacita` → `skills`
- `persone` → `people` e `presenti` → `present`, con `parole` → `words`: come chi gioca vede la persona.
- `compagni` → `companions`, con `capacita` → `skills`, `tratti` → `traits`, `ferite` → `wounds`, `cose` → `items`
- `bugie` → `lies`

## La memoria

- `scena` → `scene`; `luogo` → `place`; `zona` → `zone`
- `ora` → `hours`; `momento` → `period`; `oraNelMomento` → `hourInPeriod`; `seme` → `seed`
- `fatti` → `facts`; `cose` → `items`; `notizie` → `clues`; `convinzioni` → `beliefs`; `tratti` → `traits`; `livelli` → `levels`; `protezioni` → `protections`
- `persone` → `people`, con `livello` → `level` e `legame` → `bond`
- `compagni` → `companions`; `presenti` → `present`
- `mondo` → `world`, con `valore` → `value` e `ore` → `hours`
- `scadenze` → `deadlines`, con `fatte` → `filled` e `su` → `boxes`
- `traccia` → `trace`; `logorio` → `strains`; `statiAnimo` → `moods`
- `ferite` → `wounds`, con `nome` → `name`, `gravita` → `severity`, `ambito` → `domain`
- `bugie` → `lies`

## Le scelte

- `id`; `testo` → `text`; `tipo` → `kind`
- `disponibile` → `available`; `richiede` → `requiresText`; `chiusaDa` → `closedBy`
- `ripiego` → `fallback`; `snodo` → `noReturn`
- `quadro` → `frame`; `costa` → `cost`; `varianti` → `variants`
- `luogo` → `place`: dove porta una strada.
- `persona` → `person`, `argomento` → `topic`: per le domande.
- `ripete` → `retries`: la scelta che «Ci riprovo» ritenta.

## Il quadro

- `azione` → `action`; `chi` → `actor`; `capacita` → `skill`; `ambito` → `domain`; `livello` → `level`
- Le quattro sezioni, nell'ordine in cui si mostrano: `puoi` → `can`, con `aperta` → `open`, `righe` → `lines`, `richiede` → `requiresText`; `riesci` → `odds`; `costo` → `cost`; `dopo` → `outcomes`.
- `grado` → `grade`; `ritento` → `isRetry`; `unColpoSolo` → `oneShot`
- In `odds`, «Ci riesci?»: `righe` → `lines`, `sogliaBase` → `baseThreshold`, `soglia` → `threshold`, `sogliaNome` → `thresholdName`, `bonus` → `bonus`, `dadi` → `diceNeeded`, `esatte` → `exact` (le fasce in trentaseiesimi), `fasce` → `bands`, `probabilita` → `chance`, `nonSiTira` → `noRoll`, `troppoDifficile` → `tooHard`. In ogni riga: `tipo` → `kind`, `testo` → `text`, `valore` → `value`, `mostra` → `shown`, `parte` → `source` (la parte della scheda da cui viene), `conta` → `counts`, `nota` → `note`.
- In `cost`, «Quanto ti costa?»: `righe` → `lines`, `somma` → `total`, `fondo` → `floor`, `grado` → `grade`, `nota` → `note`; ogni riga come sopra.
- In `outcomes`, «Che cosa cambia dopo?»: `pieno` → `full`, `riesci` → `success`, `quasi` → `almost`, `nonRiesci` → `failure`, `posta` → `stake`, `mortale` → `deadly`, `persone` → `people`.

## Il confronto e le scelte sospese

- Nel confronto: `avversario` → `opponent` (il nome), `avversarioId` → `opponentId`, `natura` → `nature`, `copertura` → `cover` (a parole), `grado` → `grade`, `finestra` → `window`, `inDifesa` → `defending`.
- In `pending`: `tipo` → `kind`, `testo` → `text`, `prova` → `check`, con `scena` → `scene`, `scelta` → `choice`, `azione` → `action`, `grado` → `grade`.

## Gli eventi

- `tipo` → `kind`; `testo` → `text`; `dati` → `data`
- Nel tiro: `dadi` → `dice`, `bonus`, `totale` → `total`, `soglia` → `threshold`, `margine` → `margin`, `fascia` → `band`, `grado` → `grade`.
- Nell'esito: `fascia` → `band`, `grado` → `grade`, `come` → `how`.
- Nella risposta: `persona` → `person`, `argomento` → `topic`; `answer` dice se risponde a tutto (`full`), solo in parte (`guarded`), o che non sa (`dontKnow`).

Dal 21 dicembre 2026, dopo la revisione, ogni evento porta i suoi dati (`src/eventi.ts`). Le chiavi sono parole che il glossario aveva già. Di nuovi ci sono i valori che dicono che cosa è successo:

- `change`, che cosa è cambiato: una cosa è arrivata, persa, presa, lasciata, rimasta per mancanza di posto, portata da un compagno, lasciata da un compagno, trovata, riconosciuta, danneggiata → `gained`, `lost`, `taken`, `dropped`, `noRoom`, `carried`, `left`, `found`, `recognized`, `damaged`; una ferita ricevuta, curata, peggiorata, guarita, evitata → `wounded`, `treated`, `worsened`, `healed`, `unhurt`; una convinzione nuova, messa in dubbio, tenuta, lasciata → `gained`, `shaken`, `kept`, `letGo`; una persona di cui cambia il legame, che conosci, che viene con te, che se ne va, che crede a una bugia, che la scopre → `bond`, `known`, `joined`, `left`, `lieBelieved`, `lieFound`; un avversario che si scopre, si ricopre, avanza, apre la finestra, attacca, chiama aiuto → `exposed`, `covered`, `advances`, `window`, `attacks`, `danger`.
- `result`, l'esito: in sospeso, riuscito, non riuscito, il rovescio, tutto, tutto con il rovescio, la metà, lasciato perdere, evitato, colpito, di striscio, terreno perso → `pending`, `success`, `failure`, `reversal`, `all`, `allReversal`, `half`, `giveUp`, `avoided`, `hit`, `graze`, `loseGround`.
- `because`, perché: l'ambiente, la sosta, il crollo → `environment`, `rest`, `collapse`; ti ha aiutato, ci è finito dentro con te, ha pagato al posto tuo, l'hai minacciato → `helped`, `dragged`, `paid`, `threatened`.
- Il cambio di scena è un evento, `scene`, con `from`, `to`, `fromPlace`, `toPlace`.

## I testi e le lingue

Aggiunti il 22 dicembre 2026, con i testi che hanno una chiave (§48.5). Da approvare.

- Nei dati: `language`, la lingua in cui sono scritte l'ambientazione e la storia; `id`, facoltativo, in un pezzo di testo di una scena.
- In `prepare`: `language`, la lingua delle frasi del motore; `texts`, le traduzioni; `phrases`, le frasi che il gioco cambia. I tipi sono `PrepareOptions`, `Translation` (`of`, `part`, `language`, `texts`), `TranslatedText` (`source`, `text`, `review`) e `Phrases`.
- Nella vista e negli eventi, le chiavi dei testi: `textKey`, `titleKey`, `textKeys`, `stakeKey`. Nel quadro, `skillId`: l'id della capacità, accanto al nome.
- Le funzioni: `wordsOf` (le etichette fisse nella lingua in cui si gioca), `textsOf` (tutti i testi con la loro chiave), `translationFor` (il file di una traduzione, nuovo o aggiornato), `translationReport` (`total`, `missing`, `review`, `unused`). La costante `LANGUAGES`: le frasi del motore in ogni lingua.

## Il salvataggio

- `formato` → `format`; `storia` → `story`, con `id` e `impronta` → `fingerprint`; `luogo` → `place`; `partita` → `game`.
- All'apertura: `partita` → `game`, `avvisi` → `notices`.

## Gli strumenti per chi scrive

- Nei rilievi dei controlli: `controllo` → `rule` (il numero del §47), `grave` → `isError`, `dove` → `where`, `testo` → `text`.
- Nel resoconto delle simulazioni: `politica` → `strategy`, `partite` → `games`, `esiti` → `outcomes`, `finali` → `endings`, `bloccate` → `stuck`, `errori` → `errors`, `oreMedie` → `averageHours`, `azioniMedie` → `averageActions`, `rovesciMedi` → `averageReversals`, `fasce` → `bands`, `quasi` → `almost` (con `tutto` → `all`, `meta` → `half`, `lascia` → `giveUp`), `margineMedio` → `averageMargin`, `colpite` → `hurt`, `bivi` → `forks` (con `vista` → `inSight`, `coperto` → `covered`), `sceneViste` → `scenesSeen`.
- Come finiscono le partite simulate, in `outcomes`: `vittoria`, `sconfitta`, `morte`, `troppo lunga`, `bloccata` → `victory`, `defeat`, `death`, `tooLong`, `stuck`.
- Le strategie: `casuale` → `random`, `prudente` → `careful`, `temeraria` → `reckless`, `scrupolosa` → `thorough`, `opportunista` → `opportunist`, `situazione` → `situational`, `obiettivo` → `goal`; e le copie: `sempre-tutto` → `always-all`, `sempre-meta` → `always-half`, `sempre-lascio` → `always-giveUp`, `obiettivo-tutto` → `goal-all`, `obiettivo-meta` → `goal-half`, `obiettivo-lascio` → `goal-giveUp`. Nella stampa della riga di comando le strategie restano con i nomi italiani del §54.2.

## I valori fissi

- Le fasce: `pieno`, `riesci`, `quasi`, `non` → `full`, `success`, `almost`, `failure`, come già deciso per i dati.
- I gradi restano numeri: 0 al coperto, 1 in vista, 2 allo scoperto.
- Il tipo di una scelta: `vai`, `prova`, `riprova`, `difesa`, `finestra`, `parlare`, `andarsene`, `quasi`, `ripensa`, `deduci`, `combina`, `prendi`, `posto`, `chiedi` → `go`, `check`, `retry`, `defend`, `window`, `talk`, `leave`, `almost`, `rethink`, `deduce`, `combine`, `take`, `slot`, `ask`.
- Perché una scelta è chiusa: `requisito`, `convinzione`, `forza`, `ferita`, `difficile`, `usata` → `requirement`, `belief`, `strength`, `wound`, `tooHard`, `used`.
- Il tipo di una scelta sospesa: `quasi`, `ripensa`, `posto` → `almost`, `rethink`, `slot`.
- Lo stato di una notizia: `sentita`, `verificata`, `smentita` → `heard`, `verified`, `disproved`.
- Una convinzione: `salda`, `in dubbio` → `firm`, `doubted`.
- Una bugia: `creduta`, `scoperta` → `believed`, `found`.
- Il tipo di un evento: `testo`, `tiro`, `esito`, `traccia`, `imprevisto`, `ferita`, `tempo`, `logorio`, `crescita`, `protezione`, `scadenza`, `morte`, `confronto`, `memoria`, `notizia`, `convinzione`, `tratto`, `persona`, `statoAnimo`, `cosa`, `mondo`, `risposta` → `text`, `roll`, `outcome`, `trace`, `mishap`, `wound`, `time`, `strain`, `growth`, `protection`, `deadline`, `death`, `confrontation`, `memory`, `clue`, `belief`, `trait`, `person`, `mood`, `item`, `world`, `answer`. L'evento `memory` dice che qualcosa è entrato nella memoria della storia: un fatto, una misura, una tappa di un filo, una preparazione.
- Dal 21 dicembre, dopo la revisione, quattro eventi hanno un nome loro, preso dalle parole che c'erano già: la resistenza → `endurance`, una prova che non si tira → `noRoll`, il prezzo pagato → `price`, il dono di «In pieno» → `bonus`. Prima passavano per `roll` e `outcome`, senza dati.
- Le righe di «Ci riesci?»: `soglia`, `scatto`, `livello`, `spinta`, `penalita`, `nota` → `threshold`, `step`, `level`, `boost`, `penalty`, `note`.
- Le righe di «Quanto ti costa?»: `partenza`, `ambiente`, `scena`, `aggravante`, `preparazione` → `base`, `environment`, `scene`, `aggravator`, `preparation`.
- La parte della scheda da cui viene una riga: `catalogo`, `tratto`, `notizia`, `proprieta`, `legame`, `stato d'animo`, `scena`, `capacità`, `cosa`, `aiuto`, `ferita`, `logorio` → `catalog`, `trait`, `clue`, `property`, `bond`, `mood`, `scene`, `skill`, `item`, `help`, `wound`, `strain`.

## Le azioni

Sono gli id che il motore dà alle scelte che compone da solo, e che il gioco gli ripassa. Gli id delle scelte scritte dall'autore restano i suoi.

- `strada:magazzini` → `route:magazzini`
- `prendi:leva` → `take:leva`; `lascia:olio` → `drop:olio`; `combina:accendi` → `combine:accendi`
- `chiedi:zeno:grimani` → `ask:zeno:grimani`
- `deduci:armi` → `deduce:armi`; `ripensa:matteo_fedele` → `rethink:matteo_fedele`, e poi `ripensa:lascia`, `ripensa:tieni` → `rethink:letGo`, `rethink:keep`
- `riprova` → `retry`
- Nel *Quasi*: `quasi:tutto`, `quasi:meta`, `quasi:lascia` → `almost:all`, `almost:half`, `almost:giveUp`; in difesa `quasi:ferita`, `quasi:perdi` → `almost:graze`, `almost:loseGround`.
- Senza posto: `posto:lascia:olio` → `slot:drop:olio`, `posto:dai:lucia:olio` → `slot:give:lucia:olio`, `posto:no` → `slot:none`.
- Nel confronto: `debole:data` → `weak:data`, `difesa:muoversi` → `defend:muoversi`, `fine:parla` → `end:parla`, `parlare` → `talk`, `andarsene` → `leave`, `subisci` → `takeHit`.
- Con un compagno: `@aiuto:lucia` → `@help:lucia` (ti aiuta), `@fa:lucia` → `@by:lucia` (lo fa lei).

## Le parole più pesanti

Le altre righe sono traduzioni piane. Queste no: scelgono come un programmatore, o un'intelligenza artificiale, legge il motore in inglese.

- **Il motore pronto e la partita: `Engine` e `Game`.** In italiano sono `Gioco` (quello che `prepara` restituisce, la storia pronta da giocare) e `Partita`. Ma nei nostri documenti «il gioco» è ormai il videogioco costruito sopra, e `Game` per la partita è l'inglese di tutti i giorni («a new game», «save the game»). Così si legge `view(engine, game)`, `act(engine, game, choice)`. L'alternativa è `Game` e `Playthrough`, più lunga e meno comune.
- **Le due funzioni: `view` e `act`.** Corte e piane: «guarda» e «agisci».
- **Il quadro: `frame`.** La cornice in cui stanno le quattro domande. Le alternative sono `panel`, che dice dove sta e non che cos'è, e `preview`, che fa pensare a un'anteprima facoltativa. Le quattro sezioni: `can` («Puoi?»), `odds` («Ci riesci?»: le probabilità), `cost` («Quanto ti costa?»), `outcomes` («Che cosa cambia dopo?»). Per «Ci riesci?» non va `success`, che nei dati è già l'esito della prova riuscita.
- **Lo stato, la memoria, il sospeso: `status`, `memory`, `pending`.** `state` è già lo stato del mondo, nei dati; `status` è la situazione del personaggio, detta a parole.
- **«Lascia perdere» nel *Quasi*: `giveUp`.** `letGo` è già la convinzione che lasci andare.
- **I controlli: `audit`.** `check` è la prova; `audit` è il controllo di tutti i dati prima di giocare.
