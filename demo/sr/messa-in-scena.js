/* La messa in scena del «Registro della Santa Rita»: per ogni scena del motore dice su quale palco si recita,
 * quali punti cliccabili portano a quali scelte, e con quali parole. Le regole restano tutte nel motore:
 * qui non si decide mai che cosa succede, solo come si vede e come si dice.
 *
 * Il testo è riscritto per il gioco grafico: il libro parla in seconda persona, qui il protagonista pensa in prima,
 * e le persone parlano con la loro voce. Una riga è:
 *   { io: '…' }  un pensiero       { did: '…' }  una didascalia       { nota: '…' }  un biglietto, una scritta
 *   { chi: 'bressan', t: '…' }  una battuta       { tu: '…' }  una battuta del protagonista
 *   { fai: function (R) {…} }  un gesto, fra una riga e l'altra
 *
 * Una scena che qui non c'è si recita sul sipario, con il testo del libro: il gioco resta giocabile dall'inizio alla fine. */
window.MessaInScena = (function () {
  'use strict';

  var PERSONE = {
    io: { costume: 'io', sfondo: '#3F5F7A' },
    bressan: { nome: function (c) { return c.conosce('bressan') ? 'Bressan' : 'L\'archivista'; }, costume: 'bressan', sfondo: '#6B5238' },
    facchino: { nome: 'Il facchino', costume: 'facchino', sfondo: '#4E5A48' },
    carceriere: { nome: 'Il carceriere', costume: 'carceriere', sfondo: '#3E3A44' },
    guardia: { nome: 'La ronda' }
  };

  /* dove si recita la scena «archivio»: di notte l'archivio è chiuso, e si sta nel cortile */
  function archivioDove(c) { return c.momento === 'notte' ? 'cortile' : 'archivio'; }
  function esceDallArchivio(c) { return c.momento === 'notte' ? { finestra: ['esci'] } : { porta: ['esci'] }; }

  var S = {};

  /* ---------------- l'inizio ---------------- */
  S.inizio = {
    palco: 'banchina', arrivo: 'inizio', sempre: true, auto: 'via',
    apre: { titolo: 'Il porto', testo: 'L\'alba.' },
    testo: [
      { io: 'Matteo non torna a casa da tre giorni.' },
      { io: 'Fa il copista per la capitaneria. Non è tipo da sparire: è tipo da restare alzato a ricopiare conti che non tornano.' },
      { io: 'Stamattina, sotto la porta, c\'era un biglietto con la sua calligrafia.' },
      { nota: '«Se non torno, cerca Lucia alla chiesa dei marinai. Non fidarti di nessuno che lavori per Grimani.»' },
      { io: 'In fondo al molo una nave a tre alberi carica barili. Sulla poppa c\'è scritto *Santa Rita*.' }
    ]
  };

  /* ---------------- la banchina ---------------- */
  S.banchina = {
    palco: 'banchina',
    arrivo: function (c) { return { archivio: 'capitaneria', registro: 'capitaneria', archivio_notte: 'capitaneria', cella: 'capitaneria', cella_lunga: 'capitaneria', bressan_parla: 'capitaneria', bressan_mezzo: 'capitaneria', bressan_nega: 'capitaneria', bressan_rovinato: 'capitaneria', gallo: 'gallo', magazzini: 'vicolo', chiesa: 'scalinata', guardia: 'torre', passerella: 'passerella', respinto: 'passerella' }[c.da] || 'capitaneria'; },
    testo: function (c) {
      var r = [];
      if (c.stato('porto') === 'allarme') r.push({ io: 'Le guardie della capitaneria girano a due a due. Fermano chiunque abbia fretta.' });
      else if (c.stato('tempo') === 'nebbia') r.push({ io: 'La nebbia è salita dal mare. Le gru spariscono a dieci passi, e le voci arrivano senza nessuno attorno.' });
      else if (c.momento === 'notte') r.push({ io: 'Di notte la banchina è deserta. Le lanterne delle navi ondeggiano sull\'acqua nera.' });
      if (c.traccia('banchina') >= 2) r.push({ io: 'Qualche scaricatore smette di lavorare quando passo. Mi hanno notato.' });
      return r;
    },
    punti: { capitaneria: ['archivio'], vicolo: ['magazzini'], gallo: ['gallo'], scalinata: ['chiesa'], facchini: ['facchini'], torre: ['guardia'], passerella: ['nave'] },
    guarda: {
      reti: 'Reti stese ad asciugare. Sanno di sale e di alghe.',
      gru: 'La gru del molo. Oggi lavora solo per una nave.',
      santarita: function (c) { return c.sa('salpa_alba') ? 'La *Santa Rita*. Carica le ultime casse: salpa con la marea, prima dell\'alba.' : 'Tre alberi, la poppa alta, il nome in lettere d\'oro. Carica barili da stamattina.'; },
      torre: 'La torre della guardia. Senza una prova in mano, là dentro non mi ascolta nessuno.',
      facchini: 'Ho già chiesto. Quello che sapevano me l\'hanno detto.'
    },
    chiusa: {
      nave: 'Non salgo su una nave senza sapere che cosa ci cerco.',
      facchini: 'Senza una moneta in mano non aprono bocca.'
    },
    prima: {
      facchini: function (R) {
        var P = R.palco;
        return R.gesto(function (t) { return Poses.press(t, [27, 110], 82); }, 1.3, { a: 0.47, fai: function () { P.scena.facchino = function (tempo) { var q = SRPose.fermo(tempo, { fase: 0.1, testa: -4 }); Rig.armIK(q, 'N', [q.root[0] + 20, q.root[1] + 14], 70); return q; }; } });
      },
      archivio: function (R, c) { return c.momento === 'notte' ? null : R.gesto(function (t) { return Poses.press(t, [20, 104], 74); }, 1.0); }
    }
  };
  S.facchini = {
    palco: 'banchina', sempre: true, auto: 'torna',
    testo: [
      { chi: 'facchino', t: 'La *Santa Rita*? Salpa con la marea, prima dell\'alba.' },
      { chi: 'facchino', t: 'Porta roba di Grimani, dal magazzino sette. Tessuti, dicono.' },
      { did: 'Ride, come se la parola fosse uno scherzo.' },
      { tu: 'E il copista? Uno magro, con le dita sporche d\'inchiostro.' },
      { chi: 'facchino', t: 'L\'hanno visto al Gallo con una donna, qualche sera fa. Sarà scappato con lei.' },
      { io: 'Matteo non scapperebbe mai di casa.' },
      { fai: function (R) { R.palco.scena.facchino = null; } }
    ]
  };

  /* ---------------- l'archivio: di giorno il salone, di notte il cortile ---------------- */
  S.archivio = {
    palco: archivioDove,
    arrivo: function (c) { return c.momento === 'notte' ? 'arco' : 'porta'; },
    testo: function (c) {
      var r = [];
      if (c.momento === 'notte') {
        r.push({ io: 'Di notte l\'archivio è chiuso. Le finestre del cortile sono buie, e il portone ha una serratura pesante.' });
        if (c.sa('cortile_finestra')) r.push({ io: 'So che una delle finestre ha il chiavistello rotto.' });
        if (c.stato('portone') === 'forzato') r.push({ io: 'Il portone è rimasto come l\'ho lasciato: scardinato.' });
        else if (c.sa('portone_catenaccio')) r.push({ io: 'Dietro il portone c\'è un catenaccio: forzarlo non basterebbe.' });
        if (c.sa('bressan_armadio')) r.push({ io: 'E di notte Bressan chiude il registro nell\'armadio.' });
        return r;
      }
      if (c.momento === 'alba') r.push({ io: 'All\'alba il salone è pieno. I capitani protestano per le nuove tariffe, e l\'archivista non sa più chi ascoltare.' }, { io: 'Il registro degli imbarchi è aperto sul banco.' });
      else if (c.momento === 'giorno') r.push({ io: 'Di giorno il salone è tranquillo. L\'archivista scrive, e ogni tanto alza gli occhi sul registro aperto davanti a lui.' });
      else r.push({ io: 'Restano pochi ritardatari. L\'archivista ha fretta di chiudere.' });
      if (c.fatto('registro_preso')) r.push({ io: 'Da quando è sparito il registro, alla porta c\'è una guardia.' });
      else if (c.stato('portone') === 'forzato') r.push({ io: 'Il portone porta ancora i segni della notte. Davanti c\'è una guardia.' });
      return r;
    },
    punti: function (c) {
      return c.momento === 'notte'
        ? { portone: ['portone', 'rientra'], grondaia: ['grondaia'], gradini: ['aspetta'], arco: ['esci'] }
        : { porta: ['esci'], panca: ['osserva'], registro: ['leggi', 'sottrarre', 'facchino'], bressan: ['chiedere'] };
    },
    dove: { leggi: 738, facchino: 738, sottrarre: 884, chiedere: 884 },
    /* chi sta nel salone reagisce al costo, non all'esito: se sei in vista, l'archivista alza gli occhi */
    reagisce: function (R, fascia, grado) { if (grado >= 1 || fascia === 'non') { R.bressan({ alza: 1 }); R.attendi(2.4).then(function () { R.bressan({}); }); } },
    guarda: {
      lavagna: 'La lavagna delle partenze. Nomi di navi, e accanto l\'ora della marea.',
      scaffali: 'Anni di imbarchi, in fila. Matteo ne ha ricopiati la metà.',
      capitani: function (c) { return c.momento === 'alba' ? 'Gridano tutti insieme. Nessuno guarda me.' : null; },
      finestra: 'Dà sul cortile.',
      finestraCortile: function (c) { return c.sa('cortile_finestra') ? 'Il chiavistello è rotto. Ma è alta: ci si arriva solo dalla grondaia.' : 'Imposte chiuse.'; },
      pozzo: 'Acqua ferma. Non mi serve.',
      registro: 'Il registro non c\'è più.',
      portone: 'Chiuso.'
    },
    prima: {
      osserva: function (R) { return R.siedi(1.0).then(function () { return R.passaTempo('Un\'ora dopo.'); }).then(function () { return R.alzati(0.85); }); },
      aspetta: function (R) { return R.siedi(1.0).then(function () { return R.passaTempo('Tre ore dopo.'); }).then(function () { return R.alzati(0.85); }); },
      esci: function (R, c) { return c.momento === 'notte' ? null : R.gesto(function (t) { return Poses.press(t, [20, 104], 74); }, 1.0); },
      facchino: function (R) { return R.gesto(function (t) { return Poses.press(t, [27, 110], 82); }, 1.3); }
    },
    /* che cosa pensa il protagonista prima di una prova: sta in alto, mentre decide se tirare */
    pensa: {
      chiedere: function (c) { return c.momento === 'alba' ? 'Bressan ha dieci capitani che gli urlano addosso. Forse mi risponde solo per togliermi di torno.' : 'Il salone è vuoto: Bressan avrà tutto il tempo di chiedersi perché lo voglio sapere.'; },
      leggi: 'Da qui le righe sono capovolte e minute. Devo leggere senza che si veda dove guardo.',
      sottrarre: 'Il registro è aperto a un braccio da me. Basta che Bressan si volti una volta.',
      grondaia: 'La grondaia arriva sotto la finestra. Il ferro è vecchio, e di notte la pietra suda.',
      portone: 'Il portone è di rovere, la serratura grossa come un pugno. Ci vuole forza, e nessun rumore.'
    },
    /* che cosa fa il personaggio mentre i dadi rotolano */
    tenta: {
      leggi: function () { return function (tempo, k) { return SRPose.china(tempo, k, [32, 84]); }; },
      sottrarre: function () { return function (tempo, k) { var q = SRPose.china(tempo, 0.35 * k, [14, 84]); Rig.armIK(q, 'N', Rig.lerp2(Rig.armWrist(q, 'N', -4, 13), [34, 94], Rig.ease(k)), Rig.lerp(17, 84, k)); return q; }; },
      chiedere: function () { return function (tempo, k) { var q = SRPose.china(tempo, 0.3 * k, [14, 84]); return q; }; },
      portone: function () { return function (tempo, k) { return SRPose.forza(0.5 * k, tempo, [30, 92]); }; }
    }
  };

  S.registro_letto = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { io: 'Le lettere sono piccole e rovesciate. Ma ci arrivo.' },
      { nota: '«Santa Rita. Capitano Nicolò Serra. Per conto di Ottavio Grimani.»' },
      { io: 'In fondo all\'equipaggio, con un inchiostro più chiaro degli altri: *Matteo Ferro, mozzo.* Al posto della firma, una croce.' },
      { io: 'Matteo sa scrivere meglio di chiunque in questo porto. Quella croce non l\'ha fatta lui.' },
      { io: 'Nessuno mi ha visto leggere. Il registro è ancora lì, sotto il naso dell\'archivista.' }
    ]
  };
  S.registro_meta = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { io: 'Faccio in tempo a leggere una riga sola.' },
      { nota: '«Santa Rita. Carico di Grimani, magazzino sette. Salpa con la marea.»' },
      { fai: function (R) { R.bressan({ gomito: 1 }); } },
      { did: 'Poi l\'archivista gira la pagina, e l\'equipaggio sparisce sotto il suo gomito.' },
      { fai: function (R) { R.bressan({}); } }
    ]
  };
  S.registro_fallito = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { fai: function (R) { R.bressan({ gomito: 1 }); } },
      { did: 'L\'archivista posa il gomito sul registro proprio in quell\'istante. Non mi guarda nemmeno.' },
      { io: 'Mi allontano. Fingo di cercare qualcosa sugli scaffali.' },
      { fai: function (R) { R.bressan({}); } }
    ]
  };
  S.registro_mezzo = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { did: 'Il facchino si fa largo fino al banco con la scusa di una consegna. Torna dopo un po\', grattandosi la testa.' },
      { chi: 'facchino', t: '*Santa Rita*, roba di Grimani, magazzino sette. Salpa con la marea.' },
      { chi: 'facchino', t: 'I nomi dell\'equipaggio no. Erano scritti fitti.' }
    ]
  };
  S.registro = {
    palco: 'archivio', arrivo: 'banco', sempre: true,
    testo: [
      { io: 'Ce l\'ho. Sfoglio fino alla data di tre giorni fa.' },
      { nota: '«Santa Rita, capitano Nicolò Serra. Carico di tessuti per conto di Ottavio Grimani, dal magazzino sette.»' },
      { io: 'In fondo all\'equipaggio c\'è una riga aggiunta dopo, con un inchiostro più chiaro: *Matteo Ferro, mozzo.* Al posto della firma, una croce.' },
      { io: 'Matteo sa scrivere meglio di chiunque in questo porto. Quella croce non l\'ha fatta lui.' }
    ],
    punti: esceDallArchivio
  };

  S.bressan_parla = {
    palco: 'resta', sempre: true,
    testo: [
      { fai: function (R) { R.bressan({ alza: 1 }); } },
      { did: 'L\'archivista si guarda intorno, poi abbassa la voce.' },
      { chi: 'bressan', t: 'Tuo fratello è venuto qui quattro giorni fa. Voleva vedere le bolle di Grimani: diceva che i pesi non tornavano.' },
      { chi: 'bressan', t: 'Il giorno dopo sono arrivati due uomini del capitano Serra. Hanno scritto il suo nome sul registro della *Santa Rita*.' },
      { chi: 'bressan', t: 'Io non ho visto niente, hai capito? Niente.' },
      { did: 'Gira il registro verso di me, quanto basta per leggere.' },
      { nota: '«Matteo Ferro, mozzo.» Al posto della firma, una croce.' },
      { fai: function (R) { R.bressan({}); } }
    ],
    punti: { porta: ['esci'] }
  };
  S.bressan_mezzo = {
    palco: 'resta', sempre: true,
    testo: [
      { fai: function (R) { R.bressan({ alza: 1 }); } },
      { did: 'L\'archivista mi guarda a lungo, con la penna ferma sul foglio.' },
      { chi: 'bressan', t: '*Santa Rita*.' },
      { chi: 'bressan', t: 'E adesso vattene, prima che qualcuno ci senta.' },
      { fai: function (R) { R.bressan({}); } }
    ],
    punti: { porta: ['esci'] }
  };
  S.bressan_nega = {
    palco: 'resta',
    testo: function (c) {
      return c.cambioScena ? [
        { did: 'L\'archivista non alza gli occhi dal foglio.' },
        { chi: 'bressan', t: 'Non so di chi parli. Qui passano cento persone al giorno.' },
        { io: 'Ma la penna gli si è fermata a metà di una parola.' }
      ] : [];
    },
    sempre: true,
    punti: { bressan: '*' }, apriScelte: true
  };
  S.bressan_rovinato = {
    palco: 'resta', sempre: true,
    testo: [
      { fai: function (R) { R.bressan({ alza: 1 }); } },
      { did: 'I capitani si voltano. L\'archivista diventa bianco, poi rosso.' },
      { chi: 'bressan', t: 'Il ragazzo è sulla *Santa Rita*. Adesso lo sai. Vattene, prima che chiami qualcuno.' },
      { io: 'Me ne vado con quello che volevo sapere, e con cento occhi addosso.' },
      { fai: function (R) { R.bressan({}); } }
    ],
    punti: { porta: ['esci'] }
  };

  /* ---------------- presi ---------------- */
  S.sorpreso = {
    palco: 'resta', sempre: true, auto: 'cella',
    testo: function (c) {
      return c.momento === 'notte' ? [
        { fai: function (R) { R.ronda(1); } },
        { did: 'Una lanterna mi acceca.' },
        { chi: 'guardia', t: 'Fermo lì!' },
        { did: 'La ronda della capitaneria mi butta a terra e mi lega le mani dietro la schiena.' },
        { fai: function (R) { R.ronda(0); } }
      ] : [
        { fai: function (R) { R.bressan({ chiama: 1 }); } },
        { chi: 'bressan', t: 'Guardie!' },
        { did: 'La sua voce copre tutte le altre. Due uomini della capitaneria mi prendono per le braccia prima che arrivi alla porta.' },
        { fai: function (R) { R.bressan({}); } }
      ];
    }
  };
  S.cella = {
    palco: 'cella', arrivo: 'dentro',
    testo: function (c) {
      var r = [{ io: 'Una cella della capitaneria. Sa di muffa e di pesce.' }, { io: 'Nel corridoio il carceriere, un vecchio con un solo dente, gioca a dadi da solo.' }];
      if (c.sa('carceriere_monete')) r.push({ io: 'Ogni tanto guarda verso di me, e si gratta il palmo della mano.' });
      return r;
    },
    punti: { sbarre: ['paga', 'convinci'], pancaCella: ['aspetta'] },
    guarda: { grata: 'Troppo alta, e troppo stretta.' },
    pensa: { convinci: 'Questo vecchio ha sentito giurare innocenza da tutti i ladri del porto. Devo dirgli qualcosa che non ha mai sentito.' },
    prima: {
      aspetta: function (R) { return R.siedi(1.0).then(function () { return R.passaTempo('Nove ore dopo.'); }); },
      paga: function (R) { return R.gesto(function (t) { return Poses.press(t, [27, 110], 82); }, 1.3); }
    }
  };
  S.cella_attesa = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [{ did: 'Il carceriere ride senza denti.' }, { chi: 'carceriere', t: 'Errore? Qui dentro sono tutti errori.' }, { did: 'Poi torna ai suoi dadi.' }]
  };
  S.cella_lunga = {
    palco: 'resta', sempre: true, auto: 'esci',
    testo: [{ did: 'Il carceriere sputa per terra e se ne va.' }, { fai: function (R) { return R.passaTempo('Ore dopo.'); } }, { did: 'Torna quando si ricorda di me. Mi butta fuori a calci.' }]
  };

  /* ---------------- l'archivio di notte, da dentro ---------------- */
  S.entrata_fallita = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [{ io: 'Non riesco a entrare. Resto nel cortile buio, a guardare le finestre chiuse.' }]
  };
  S.archivio_notte = {
    palco: 'archivio', arrivo: 'finestra',
    testo: function (c) {
      var r = [{ io: 'Dentro è buio e freddo. Trovo il banco a tentoni: il registro non c\'è.' }, { io: 'L\'archivista lo chiude nell\'armadio, e l\'armadio ha un lucchetto.' }, { io: 'Sul muro, alla luce della luna, si legge la lavagna delle partenze.' }];
      if (c.sa('lucchetto_ruggine')) r.push({ io: 'Il lucchetto è arrugginito: basterebbe far leva nel punto giusto.' });
      return r;
    },
    punti: { armadio: ['armadio'], lavagna: ['lavagna'], finestra: ['esci'] },
    guarda: { scaffali: 'Al buio sono tutti uguali.', porta: 'Chiusa da fuori.', panca: null, banco: 'Vuoto.' },
    prima: { lavagna: function (R) { return R.passaTempo('Un\'ora dopo.'); } },
    pensa: { armadio: 'Un lucchetto, e io al buio. Se salta di colpo, il rumore arriva fino alla banchina.' },
    tenta: { armadio: function () { return function (tempo, k) { return SRPose.forza(0.5 * k, tempo, [39, 120]); }; } }
  };

  return { scene: S, persone: PERSONE };
})();
