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
    zeno: { nome: 'Zeno', costume: 'zeno', sfondo: '#5A4632' },
    marinaio: { nome: 'Un marinaio della Santa Rita', costume: 'marinaio1', sfondo: '#3F4A5E' },
    compare: { nome: 'Il compare', costume: 'marinaio2', sfondo: '#4E5A48' },
    lucia: { nome: 'Lucia', costume: 'lucia', sfondo: '#6A4E5A' },
    guardiano: { nome: 'Il guardiano', costume: 'guardiano', sfondo: '#4A4A3E' },
    serra: { nome: 'Il capitano Serra', costume: 'serra', sfondo: '#3A4458' },
    nostromo: { nome: 'Il nostromo', costume: 'nostromo', sfondo: '#3F4A5E' },
    teodoro: { nome: 'Teodoro', costume: 'teodoro', sfondo: '#4E3A2E' },
    matteo: { nome: 'Matteo', costume: 'matteo', sfondo: '#4A5A6A' },
    ufficiale: { nome: 'L\'ufficiale', costume: 'ufficiale', sfondo: '#3E4650' },
    guardia: { nome: 'La ronda' }
  };

  /* le strade fra i luoghi le scrive il motore (la mappa di ESPOSIZIONE 3.1): la scelta si chiama
   * «strada:» più il luogo dove porta, e dice da sé «Vado…» o «Torno…» */
  var AL_PORTO = 'route:banchina';

  /* dove si recita la scena «archivio»: di notte l'archivio è chiuso, e si sta nel cortile */
  function archivioDove(c) { return c.momento === 'notte' ? 'cortile' : 'archivio'; }
  function esceDallArchivio(c) { return c.momento === 'notte' ? { finestra: [AL_PORTO] } : { porta: [AL_PORTO] }; }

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
    arrivo: function (c) { return { archivio: 'capitaneria', registro: 'capitaneria', archivio_notte: 'capitaneria', cella: 'capitaneria', cella_lunga: 'capitaneria', bressan_parla: 'capitaneria', bressan_mezzo: 'capitaneria', bressan_nega: 'capitaneria', bressan_rovinato: 'capitaneria', gallo: 'gallo', magazzini: 'vicolo', dentro: 'vicolo', chiesa: 'scalinata', guardia: 'torre', passerella: 'passerella', respinto: 'passerella' }[c.da] || 'capitaneria'; },
    testo: function (c) {
      var r = [];
      if (c.stato('porto') === 'allarme') r.push({ io: 'Le guardie della capitaneria girano a due a due. Fermano chiunque abbia fretta.' });
      else if (c.stato('tempo') === 'nebbia') r.push({ io: 'La nebbia è salita dal mare. Le gru spariscono a dieci passi, e le voci arrivano senza nessuno attorno.' });
      else if (c.momento === 'notte') r.push({ io: 'Di notte la banchina è deserta. Le lanterne delle navi ondeggiano sull\'acqua nera.' });
      if (c.traccia('banchina') >= 2) r.push({ io: 'Qualche scaricatore smette di lavorare quando passo. Mi hanno notato.' });
      return r;
    },
    punti: { capitaneria: ['route:archivio'], vicolo: ['route:magazzini'], gallo: ['route:gallo'], scalinata: ['route:chiesa'], facchini: ['facchini'], torre: ['guardia'], passerella: ['nave'] },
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
      'route:archivio': function (R, c) { return c.momento === 'notte' ? null : R.gesto(function (t) { return Poses.press(t, [20, 104], 74); }, 1.0); }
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

  /* ---------------- la taverna del Gallo ---------------- */
  var galloVisto = false;
  function teodoroQui(c) { return c.fatto('teodoro_cerca') && !c.fatto('teodoro_fuori'); }
  function origlia() { return function (tempo, k) { return SRPose.fermo(tempo, { braccia: 'conserte', testa: -6 * k, curvo: 0.3 * k }); }; }
  S.gallo = {
    palco: 'gallo', arrivo: 'porta',
    testo: function (c) {
      var r = [];
      if (!galloVisto) {
        galloVisto = true;
        r.push({ io: 'Il Gallo. Una stanza bassa, il fumo del camino che non trova la cappa, l\'odore del vino girato.' }, { io: 'Dietro il banco Zeno asciuga i boccali. Mi conosce da quando ero un ragazzino.' });
      }
      r.push({ io: {
        alba: 'All\'alba è quasi vuoto. C\'è solo uno che dorme con la testa sul tavolo, e Zeno che guarda chi entra.',
        giorno: 'Di giorno ci sono gli scaricatori in pausa e qualche marinaio senza nave.',
        sera: 'Di sera è pieno da scoppiare. Parlano tutti, non ascolta nessuno.',
        notte: 'Di notte restano gli ubriachi, e chi di giorno non vuole farsi vedere.'
      }[c.momento] });
      if (c.sa('marinai_santa_rita') && c.momento !== 'alba') r.push({ io: 'Al tavolo in fondo bevono i marinai della *Santa Rita*.' });
      if (teodoroQui(c)) r.push({ io: 'Accanto al camino, l\'uomo con la cicatrice sul mento non mi toglie gli occhi di dosso. Teodoro, il Pesce.' });
      return r;
    },
    punti: function (c) {
      var m = { porta: [AL_PORTO], zeno: ['oste', 'compra', 'ascolta_zeno'], angolo: ['ascolta'], tavolo: ['lavandaia'] };
      if (c.momento !== 'alba') m.marinai = ['ascolta'];
      return m;
    },
    dove: { oste: 640, compra: 640, ascolta_zeno: 640, ascolta: 1164, lavandaia: 960 },
    guarda: {
      camino: 'Il fuoco tira male. Metà del fumo resta qua dentro, sotto le travi.',
      botti: 'Zeno giura che è vino di Pantelleria. Sa di aceto.',
      tavolo: function (c) {
        return { alba: 'Dorme con la faccia fra i boccali. Non lo sveglierebbe una cannonata.', giorno: 'Scaricatori. Parlano di paghe e di schiene rotte.', sera: 'Giocano a carte e litigano sui punti.', notte: 'Uno dorme. L\'altro guarda la porta.' }[c.momento];
      },
      marinai: function (c) { return c.sa('marinai_santa_rita') ? 'I marinai della *Santa Rita*. Parlano solo fra loro, a voce bassa.' : 'Marinai. Bevono e parlano fitto, chini sul tavolo.'; },
      teodoro: function (c) { return teodoroQui(c) ? 'Non beve. Guarda la porta, e ogni tanto guarda me.' : null; }
    },
    prima: {
      compra: function (R) { return R.gesto(function (t) { return Poses.press(t, [30, 108], 70); }, 1.1); }
    },
    pensa: {
      ascolta: 'Dall\'angolo il tavolo in fondo è a due passi. Basta che nessuno si chieda perché non bevo.',
      ascolta_zeno: 'Zeno può tenerli occupati. Ma se va storto, ci va di mezzo lui.',
      oste: 'Zeno mi vuole bene. Ma campa anche di quello che non dice.'
    },
    tenta: {
      ascolta: origlia, ascolta_zeno: origlia,
      oste: function () { return function (tempo, k) { return SRPose.china(tempo, 0.25 * k, [22, 108]); }; }
    }
  };
  S.voci_vere = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { did: 'Al tavolo in fondo, un marinaio della *Santa Rita* si vanta col compare.' },
      { chi: 'marinaio', t: '…e il nostromo dice che il ragazzino sa leggere. Figurati.' },
      { chi: 'marinaio', t: 'L\'abbiamo legato in stiva come un vitello. A Tunisi ci pensa Grimani.' },
      { chi: 'marinaio', t: 'Il capitano non vuole grane. Morti a bordo non ne vuole: e allora che se lo tenga vivo.' },
      { did: 'Il compare ride.' },
      { io: 'Stringo il bordo della botticella finché non mi fanno male le dita.' }
    ]
  };
  S.voci_false = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { io: 'Sento soltanto chiacchiere. Una rissa al molo nuovo, il prezzo del sale.' },
      { chi: 'compare', t: 'E il copista? Quello è scappato con una lavandaia, altro che.' },
      { did: 'Ridono tutti.' },
      { io: 'Nessuno sa niente di preciso.' }
    ]
  };
  S.notato = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { io: 'Mi accorgo troppo tardi che un uomo con una cicatrice sul mento mi sta guardando.' },
      { fai: function (R) { R.gallo({ teodoro: 'esce' }); return R.attendi(1.2); } },
      { did: 'Quando alzo gli occhi, sorride, ed esce.' },
      { fai: function (R) { R.gallo({ zeno: { sporge: 1 } }); } },
      { did: 'Zeno mi versa da bere senza che glielo chieda.' },
      { chi: 'zeno', t: 'Quello era Teodoro, il Pesce.' },
      { chi: 'zeno', t: 'Cerca chi fa domande sul copista. C\'è una taglia.' },
      { fai: function (R) { R.gallo({ zeno: {} }); } }
    ]
  };
  S.oste = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { fai: function (R) { R.gallo({ zeno: { sporge: 0.4 } }); } },
      { did: 'Zeno asciuga un boccale con uno straccio più sporco del boccale.' },
      { chi: 'zeno', t: 'Il copista? Veniva qui a scrivere le lettere dei marinai che non sanno scrivere.' },
      { chi: 'zeno', t: 'L\'ultima sera è uscito con due uomini della *Santa Rita*. Non mi sembrava contento.' },
      { fai: function (R) { R.gallo({ zeno: { sporge: 1 } }); } },
      { did: 'Abbassa la voce.' },
      { chi: 'zeno', t: 'E stai attento a Teodoro il Pesce. Qualcuno ha messo una taglia su chi fa troppe domande sul ragazzo.' },
      { fai: function (R) { R.gallo({ zeno: {} }); } }
    ],
    prima: { torna: function (R) { return R.gesto(function (t) { return Poses.press(t, [30, 108], 70); }, 1.1); } }
  };
  S.oste_muto = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { did: 'Zeno fa finta di non sentire. Asciuga lo stesso boccale da un minuto.' },
      { io: 'Ma ogni volta che la porta si apre ed entra qualcuno della *Santa Rita*, lo vedo irrigidirsi.' }
    ]
  };

  /* ---------------- la chiesa dei marinai ---------------- */
  var chiesaVista = false;
  function luciaCon(c) { return !!(c.p.companions && c.p.companions.lucia); }
  function sullaPanca(testo) { return function (R) { return R.siedi(1.0).then(function () { return R.passaTempo(testo); }).then(function () { return R.alzati(0.85); }); }; }
  S.chiesa = {
    palco: 'chiesa', arrivo: 'portale',
    testo: function (c) {
      var r = [], notte = c.momento === 'notte';
      if (!chiesaVista) {
        chiesaVista = true;
        r.push({ io: 'La chiesa dei marinai è piccola. Accanto all\'altare, il muro è coperto di ex voto: le tavolette di chi è tornato dal mare.' }, { io: 'Sa di cera e di sale. Qui dentro il porto sembra lontano.' });
      }
      if (notte) r.push({ io: 'Di notte è vuota e silenziosa. Qualcuno dorme sulla prima panca.' });
      else if (c.ha('lettera') && !c.sa('casse_pesanti') && !luciaCon(c)) r.push({ io: 'Vicino all\'acquasantiera una ragazza con le mani arrossate dalla lisciva sta pregando. Dev\'essere Lucia.' });
      if (c.sa('matteo_donna') && !c.sa('casse_pesanti')) r.push({ io: 'Mi torna in mente la storia del copista scappato con una lavandaia.' });
      return r;
    },
    punti: function (c) {
      var m = { portale: [AL_PORTO], panche: ['dormi', 'calma'], sagrestia: ['medico'] };
      if (c.momento !== 'notte' && !luciaCon(c)) m.lucia = ['lucia'];
      return m;
    },
    dove: { lucia: 236, dormi: 556, calma: 556, medico: 1366 },
    gesti: { medico: 'paga' },
    guarda: {
      fonte: 'L\'acqua santa è torbida. Ci bagnano le dita anche i marinai che non credono a niente.',
      lucia: 'Prega a mezza voce, con gli occhi chiusi.',
      exvoto: 'Tavolette dipinte da chi è scampato al mare: la tempesta, gli scogli, l\'uomo in acqua, e in un angolo la Madonna che li salva. Sotto, tre lettere: P.G.R., per grazia ricevuta.',
      nave: 'Una nave in miniatura appesa alle catene. L\'ha portata un equipaggio tornato vivo, per voto.',
      quadro: 'San Nicola, il protettore dei marinai. Con una mano benedice il mare, con l\'altra tiene il pastorale.',
      candele: 'Una candela costa un soldo. Le monete mi servono per altro.',
      altare: 'La Madonna dei marinai, col manto azzurro annerito dal fumo delle candele.',
      sagrestia: 'La porta della sagrestia. Dietro, dicono, c\'è il medico degli annegati.'
    },
    prima: {
      dormi: sullaPanca('Sei ore dopo.'),
      calma: sullaPanca('Un\'ora dopo.'),
      medico: function (R) { return R.passaTempo('Un\'ora dopo. Il medico degli annegati ha le mani grandi e fredde.'); }
    }
  };
  S.lucia = {
    palco: 'resta', sempre: true,
    testo: function (c) {
      var r = [
        { fai: function (R) { R.chiesa({ lucia: 'parla' }); } },
        { did: 'Le do il biglietto di Matteo. Lo legge due volte, poi se lo stringe al petto.' },
        { chi: 'lucia', t: 'Matteo ricopiava le bolle di Grimani per la capitaneria. Diceva che i pesi non tornavano: troppo pesanti, per essere tessuti.' },
        { chi: 'lucia', t: 'Gliel\'avevo detto, di lasciar perdere.' },
        { did: 'Si asciuga gli occhi col dorso della mano.' },
        { chi: 'lucia', t: 'Bressan, l\'archivista, sa tutto. Ha paura: suo figlio deve dei soldi all\'usuraio di Grimani.' },
        { did: 'Poi mi mette in mano una casacca da facchino, grigia di polvere.' },
        { chi: 'lucia', t: 'Era di mio padre. Con questa addosso, sulla banchina nessuno ti guarda due volte.' }
      ];
      if (c.sa('matteo_donna')) r.push({ tu: 'Al porto dicono che Matteo è scappato con una lavandaia.' }, { did: 'Sorride appena.' }, { chi: 'lucia', t: 'La lavandaia sono io. E Matteo non è scappato da nessuna parte.' });
      return r;
    },
    punti: { lucia: '*' }, apriScelte: true
  };
  S.lucia_viene = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { chi: 'lucia', t: 'Conosco il nostromo della *Santa Rita* da quando ero bambina. E so nuotare meglio di tuo fratello.' },
      { chi: 'lucia', t: 'Ma se mi fai finire in cella, torno a lavare i panni e non mi vedi più.' },
      { fai: function (R) { R.chiesa({ lucia: null }); } }
    ]
  };

  /* ---------------- i magazzini: fuori e dentro il sette ---------------- */
  var magazziniVisti = false, dentroVisto = false;
  function trascorre(testo) { return function (R) { return R.passaTempo(testo); }; }
  S.magazzini = {
    palco: 'magazzini', arrivo: 'vicolo',
    testo: function (c) {
      var r = [];
      if (!magazziniVisti) { magazziniVisti = true; r.push({ io: 'I magazzini: capannoni di pietra dietro il porto, coi numeri dipinti sopra le porte e vicoli stretti e bui fra l\'uno e l\'altro.' }); }
      r.push({ io: c.momento === 'notte' ? 'Di notte è buio pesto. Solo la lanterna del guardiano si muove, laggiù in fondo al vicolo.' : 'I carri vanno e vengono. Il guardiano siede davanti al sette e fuma la pipa.' });
      if (c.stato('tempo') === 'nebbia') r.push({ io: 'Nella nebbia i numeri sulle porte si leggono solo da vicino.' });
      if (!c.sa('carico_grimani')) r.push({ io: 'I magazzini sono venti, e non so quale sia quello di Grimani.' });
      if (c.sa('serratura_nuova')) r.push({ io: 'La serratura del sette è nuova, di Genova. Adesso so come si apre.' });
      if (c.sa('lucernario_inchiodato')) r.push({ io: 'Il lucernario del sette è inchiodato dall\'interno.' });
      return r;
    },
    punti: { vicolo: [AL_PORTO], porte: ['cerca'], guardiano: ['osserva'], sette: ['forza'], grondaia: ['tetto'], servizio: ['aspetta'] },
    dove: { forza: 1110, tetto: 1300, aspetta: 1370, osserva: 860, cerca: 680 },
    gesti: { cerca: 'guarda', osserva: 'guarda', tetto: 'vai' },
    guarda: {
      porte: 'Il sei: corde e catrame. Non è quello che cerco.',
      carro: 'Un carro a mano, con due barili. Lo spinge chi non ha un mulo.',
      guardiano: function (c) { return c.momento === 'notte' ? 'La sedia è vuota. Il guardiano fa il giro con la lanterna.' : 'Vecchio, con la pipa fra i denti. Guarda chi passa, ma non si alza per nessuno.'; },
      sette: 'Il sette. La porta è chiusa con una serratura nuova, lucida.',
      casse: function (c) { return c.sa('carico_grimani') ? 'Il marchio di Grimani: una G dentro un cerchio. Le stesse casse che caricano sulla *Santa Rita*.' : 'Casse con un marchio dipinto: una G dentro un cerchio.'; },
      grondaia: 'Sale fino al tetto. Di lassù si vede il lucernario del sette.',
      servizio: 'In fondo al vicolo c\'è una porta più piccola. Quella che usa il guardiano.'
    },
    prima: {
      cerca: trascorre('Tre ore dopo.'),
      osserva: trascorre('Un\'ora dopo.'),
      aspetta: trascorre('Quattro ore dopo. Il guardiano russa, con la pipa spenta in mano.')
    },
    pensa: {
      forza: 'È una serratura nuova, di quelle che vengono da Genova. E il guardiano è a dieci passi.',
      tetto: 'La grondaia regge, forse. Le tegole, di sicuro, scivolano.'
    },
    tenta: { forza: function () { return function (tempo, k) { return SRPose.forza(0.5 * k, tempo, [30, 104]); }; } }
  };
  S.porta_resiste = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { io: 'La serratura non cede. È nuova, pesante, e i perni si muovono in un modo che non conosco.' },
      { io: 'Ma adesso che l\'ho sentita scattare a metà, so com\'è fatta.' }
    ]
  };
  S.lucernario_fallito = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { fai: function (R) { return R.passaTempo('Le tegole sono viscide, e il lucernario è inchiodato dall\'interno.'); } },
      { io: 'Torno giù prima che qualcuno mi veda.' }
    ]
  };
  S.guardiano = {
    palco: 'resta', sempre: true, auto: 'cella',
    testo: [
      { fai: function (R) { R.magazzini({ allarme: true, allarmeX: R.io.x + 70 }); } },
      { did: 'Una lanterna mi acceca.' },
      { chi: 'guardiano', t: 'Al ladro!' },
      { did: 'Ha una voce che sveglia mezzo porto. In un momento sono circondato da scaricatori che non aspettavano altro.' },
      { fai: function (R) { R.magazzini({ allarme: false }); } }
    ]
  };
  S.dentro = {
    palco: 'magazzino', arrivo: 'porta',
    testo: function (c) {
      var r = [];
      if (!dentroVisto) {
        dentroVisto = true;
        r.push({ io: 'Dentro, il sette sa di catrame.' },
          { io: 'Sulle casse c\'è scritto *tessuti*. Ma una è schiodata: sotto uno strato di lana grezza ci sono moschetti, lucidi di grasso.' },
          { io: 'Sul tavolo, fra le carte, c\'è la bolla di carico della *Santa Rita*, firmata da Grimani e dal capitano Serra. Accanto, un biglietto.' },
          { nota: '«Il mozzo resta in stiva fino a Tunisi.»' });
      }
      r.push({ io: c.vale({ property: 'buio' }) ? 'Oltre il tavolo il magazzino è buio pesto. Chissà che cosa c\'è, fra i barili.' : 'Alla luce della lanterna vedo anche il resto: barili, cime arrotolate, attrezzi appesi al muro.' });
      return r;
    },
    punti: { porta: [AL_PORTO], casse: ['take:moschetto'], tavolo: ['take:bolla'], barili: ['take:leva'] },
    dove: { 'take:moschetto': 640, 'take:bolla': 860, 'take:leva': 1200 },
    guarda: {
      casse: 'Lana grezza sopra, moschetti sotto. *Tessuti*, dice la scritta.',
      tavolo: 'Carte di carico, conti, una penna secca.',
      attrezzi: function (c) { return c.vale({ property: 'buio' }) ? 'Al buio non vedo che sagome appese.' : 'Seghe, uncini, un martello. Attrezzi da scaricatore.'; },
      cime: function (c) { return c.vale({ property: 'buio' }) ? 'Qualcosa di arrotolato, per terra.' : 'Cime arrotolate. Sanno di sale.'; },
      barili: function (c) { return c.vale({ property: 'buio' }) ? 'Al buio non vedo che sagome. Ci vorrebbe una luce.' : 'Barili di pece. Puzzano di catrame.'; }
    },
    prima: {
      'take:bolla': function (R) { return R.gesto(function (t) { return Poses.press(t, [32, 82], 60); }, 1.0); },
      'take:moschetto': function (R) { return R.gesto(function (t) { return Poses.press(t, [34, 70], 50); }, 1.1); },
      'take:leva': function (R) { return R.gesto(function (t) { return Poses.press(t, [32, 100], 70); }, 1.0); }
    }
  };

  /* ---------------- la Santa Rita: il ponte e la stiva ---------------- */
  function avvertita(c) { return c.stato('santa_rita') === 'avvertita'; }
  function forzaSu(punto) { return function () { return function (tempo, k) { return SRPose.forza(0.5 * k, tempo, punto); }; }; }
  S.serra = {
    palco: 'ponte', arrivo: 'poppa', sempre: true,
    testo: function (c) {
      return c.cambioScena ? [
        { fai: function (R) { R.ponte({ serraParla: true }); } },
        { did: 'Il capitano Serra mi riceve a poppa, sotto la tenda, con le mani dietro la schiena.' },
        { io: 'È un uomo stanco, con la barba bianca e gli occhi di chi ha fatto troppi viaggi per conto d\'altri.' },
        { chi: 'serra', t: 'Chi sei, e che cosa vuoi dalla mia nave?' }
      ] : [];
    },
    punti: { serra: '*' }, apriScelte: true,
    pensa: { convinci: 'È stanco, e non è cattivo. Ma ha più paura di Grimani che di me.' }
  };
  S.scoperto_a_bordo = {
    palco: 'resta', sempre: true, auto: 'giu',
    testo: [
      { fai: function (R) { R.ponte({ prende: R.io.x + 58 }); } },
      { did: 'A metà del ponte il nostromo mi afferra per il colletto.' },
      { chi: 'nostromo', t: 'Guarda chi c\'è. La famiglia del copista.' },
      { fai: function (R) { return R.passaTempo('Mi spingono giù per il boccaporto.'); } },
      { fai: function (R) { R.ponte({ prende: null }); } }
    ]
  };
  S.stiva = {
    palco: 'stiva', arrivo: 'scala', sempre: true,
    testo: function (c) {
      if (!c.cambioScena) return [];
      var r = [
        { io: 'Scendo la scala del boccaporto. La stiva è buia, e puzza di catrame e d\'acqua ferma.' },
        { io: 'In fondo, fra le casse, qualcuno si muove.' },
        { fai: function (R) { R.stiva({ matteo: 'guarda' }); } },
        { io: 'È Matteo. Ha i polsi legati a una catena e la faccia gonfia di lividi. Quando mi vede apre la bocca, e non dice niente.' }
      ];
      if (c.vale({ trait: 'soffre_mare' })) r.push({ io: 'Anche ferma all\'ormeggio, la nave ondeggia. Mi si rivolta lo stomaco.' });
      if (c.fatto('serra_complice')) r.push({ io: 'Sopra di me, il capitano Serra ha mandato il nostromo a controllare le cime di prua.' });
      if (c.fatto('teodoro_fuori')) r.push({ io: 'Nessuno fa la guardia.' });
      else r.push({ io: 'Seduto su una cassa, con un coltello da pesce sulle ginocchia, c\'è Teodoro il Pesce.' });
      if (c.fatto('teodoro_comprato')) r.push({ io: 'Ha preso i miei soldi e quelli di Grimani. Sorride.' });
      if (avvertita(c)) r.push({ io: 'Dal ponte arrivano passi e voci: la guardia è raddoppiata, e quaggiù ogni rumore sale fino a loro.' });
      return r;
    },
    punti: { teodoro: ['affronta'], matteo: ['libera'], casse: ['aspetta'] },
    dove: { affronta: 600, libera: 1075, aspetta: 520 },
    gesti: { affronta: 'colpisci', libera: 'vai' },
    guarda: {
      scala: 'La scala del boccaporto. Di sopra, il ponte.',
      ascia: 'L\'ascia del carpentiere, appesa a un chiodo.',
      casse: 'Le casse di Grimani, col marchio e la scritta *tessuti*. Le stesse del magazzino sette.',
      barili: 'Acqua dolce e gallette, per il viaggio fino a Tunisi.',
      teodoro: 'Teodoro non si muove. Guarda la scala, e il coltello.',
      matteo: 'Matteo. Mi guarda, e non dice niente.'
    },
    prima: {
      aspetta: function (R) { return R.passaTempo('Tre ore dopo.').then(function () { R.stiva({ teodoro: 'dorme' }); }); }
    }
  };
  S.stiva_teodoro = {
    palco: 'stiva', arrivo: 'scala', sempre: true,
    testo: function (c) {
      if (!c.cambioScena) return [];
      var r = [];
      if (c.da === 'scoperto_a_bordo') r.push({ io: 'In fondo alla scala, seduto su una cassa, mi aspetta Teodoro il Pesce.' });
      r.push({ fai: function (R) { R.stiva({ teodoro: 'in piedi' }); } },
        { did: 'Teodoro si alza, senza fretta.' },
        { chi: 'teodoro', t: 'Lo sapevo che saresti venuto.' },
        { did: 'Il coltello gli pende dalla mano, basso. Fra noi ci sono tre casse e il respiro corto di Matteo.' });
      return r;
    },
    punti: { teodoro: '*' }, apriScelte: true,
    /* se lo pago, si fa da parte; se lo metto a terra, resta a terra */
    reagisce: function (R, fascia, grado, scelta) { if (scelta === 'talk' && (fascia === 'success' || fascia === 'full')) R.stiva({ teodoro: 'pagato' }); }
  };
  S.liberare = {
    palco: 'stiva', arrivo: 'scala', sempre: true,
    testo: function (c) {
      if (!c.cambioScena || c.da === 'liberare_fallito') return [];
      var r = [
        { fai: function (R) { R.stiva({ matteo: 'guarda' }); } },
        { io: 'Matteo mi guarda come se non fosse sicuro che io sia vero.' },
        { io: 'La catena gli stringe i polsi. È chiusa da un lucchetto vecchio e arrugginito, e inchiodata alla trave.' }
      ];
      if (c.sa('catena_trave')) r.push({ io: 'La trave è marcia: con la forza giusta, verrebbe via.' });
      if (avvertita(c)) r.push({ io: 'Sopra di me passano passi pesanti: a bordo sono stati avvertiti. Se qualcuno mi nota quaggiù, la passerella non la scendo più senza che se ne accorgano.' });
      return r;
    },
    punti: { matteo: ['forza', 'strappa'], teodoro: ['chiave'], ascia: ['ascia'] },
    dove: { forza: 1075, strappa: 1075, chiave: 660, ascia: 330 },
    gesti: { strappa: 'prendi', ascia: 'prendi' },
    guarda: { scala: 'Prima Matteo. Poi la scala.', casse: 'Le casse di Grimani.', barili: 'Acqua e gallette.', teodoro: 'Teodoro.' },
    pensa: {
      forza: 'Un lucchetto vecchio, mangiato dalla ruggine. Se faccio troppo rumore, mi sentono di sopra.',
      strappa: 'La trave è vecchia. Ma se cede, cede con uno schianto.',
      chiave: 'Respira ancora. Se si sveglia mentre gli frugo nella giacca…'
    },
    tenta: { forza: forzaSu([46, 64]), strappa: forzaSu([46, 72]), chiave: forzaSu([30, 26]) },
    prima: {
      ascia: function (R) {
        return R.gesto(function (t) { return Poses.press(t, [20, 128], 80); }, 1.0)
          .then(function () { return R.cammina(1075, 1); })
          .then(function () { return R.gesto(function (t, tm) { return SRPose.forza(t, tm, [48, 70]); }, 1.4); });
      }
    }
  };
  S.liberare_fallito = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [{ did: 'La catena tiene.' }, { did: 'Matteo mi sussurra di fare piano.' }]
  };
  S.fuga = {
    palco: 'ponte', arrivo: 'boccaporto', segue: ['matteo'], sempre: true,
    testo: function (c) {
      var r = [{ io: 'Matteo si alza a fatica. Risaliamo la scala uno dietro l\'altro, e attraversiamo il ponte nell\'ombra delle vele serrate.' }];
      if (c.traccia('nave') >= 2) r.push({ did: 'A poppa, qualcuno grida.' });
      else if (avvertita(c) && c.traccia('nave') >= 1) r.push({ fai: function (R) { R.ponte({ guardiaVoltata: true }); } }, { io: 'La guardia della passerella si è voltata verso la stiva: ha sentito qualcosa, e non torna a guardare il molo.' });
      return r;
    },
    punti: { passerella: ['scendi', 'corri'] },
    guarda: { serra: 'Serra non guarda da questa parte.', nostromo: 'Il nostromo è all\'argano. Ancora non ci ha visti.', lancia: 'La lancia, appesa a poppa.', boccaporto: 'Di là siamo venuti.' }
  };
  S.allarme = {
    palco: 'ponte', arrivo: 'boccaporto', segue: ['matteo'], sempre: true,
    testo: function (c) {
      var r = [
        { fai: function (R) { R.ponte({ allarme: true }); } },
        { chi: 'nostromo', t: 'All\'erta! A poppa!' },
        { did: 'Le lanterne si accendono una dopo l\'altra. Il nostromo blocca la passerella con due uomini.' },
        /* la bugia scoperta (§31): il nostromo si ricorda di chi gli ha detto che veniva da Grimani */
        c.p.lies && c.p.lies.mandato_da_grimani === 'found' ? { chi: 'nostromo', t: 'È quello che diceva di venire da Grimani!' } : null,
        { io: 'Resta il parapetto, e sotto c\'è l\'acqua nera del porto. A poppa, appesa a due cime, oscilla la lancia.' }
      ];
      if (c.p.companions && c.p.companions.lucia) r.push({ did: 'Lucia è già sul parapetto.' }, { chi: 'lucia', t: 'Buttatevi! Vi tengo io!' });
      return r.filter(Boolean);
    },
    punti: { lancia: '*' }, apriScelte: true,
    pensa: {
      tuffo: 'L\'acqua del porto è nera e fredda, e Matteo non ha più forze.',
      salta: 'La lancia oscilla a due passi dalla poppa. Un salto, e siamo dentro.'
    }
  };
  S.lancia = {
    palco: 'resta', segue: ['matteo'], sempre: true,
    testo: [
      { did: 'Matteo scivola sul ponte bagnato. Lo trattengo per il braccio.' },
      { io: 'Il parapetto è ancora lì, e il nostromo non ci ha ancora raggiunti. La lancia è a due passi, appesa alle sue cime.' }
    ],
    punti: { lancia: '*' }, apriScelte: true
  };

  /* ---------------- la banchina: Teodoro, la passerella, la guardia ---------------- */
  S.agguato = {
    palco: 'resta', sempre: true,
    testo: function (c) {
      if (!c.cambioScena) return [];
      var r = [
        { fai: function (R) { R.banchina({ teodoro: 'agguato', teodoroX: Math.min(R.io.x + 95, R.palco.limiti[1] + 60), teodoroDir: -1, teodoroVia: false }); } },
        { did: 'Teodoro il Pesce mi sbarra la strada. Ha in mano un coltello da pesce, e lo tiene basso, come chi sa usarlo.' },
        { chi: 'teodoro', t: 'Niente di personale. Mi pagano.' },
        { io: 'Tre passi ci separano.' }
      ];
      if (c.sa('taglia')) r.push({ io: 'È la taglia di cui parlava Zeno.' });
      return r;
    },
    punti: {}, apriScelte: true
  };
  S.teodoro_a_terra = {
    palco: 'resta', sempre: true, auto: 'via',
    testo: [
      { fai: function (R) { R.banchina({ teodoro: 'a terra' }); } },
      { did: 'Teodoro scivola sui ciottoli bagnati e batte la testa contro una bitta. Non si rialza.' },
      { io: 'Resto a guardarlo un istante di troppo, col fiato corto. Poi me ne vado, prima che arrivi qualcuno.' }
    ]
  };
  S.teodoro_confessa = {
    palco: 'resta', sempre: true, auto: 'via',
    testo: [
      { fai: function (R) { R.banchina({ teodoro: 'a terra' }); } },
      { did: 'Lo tengo giù, a terra.' },
      { chi: 'teodoro', t: 'Grimani. Paga Grimani. Il ragazzo ha visto le casse.' },
      { chi: 'teodoro', t: 'Stanotte lo portano a Tunisi, e io dovevo badare che nessuno venisse a cercarlo.' },
      { chi: 'teodoro', t: 'Il capitano non vuole morti sulla sua nave. Per questo è ancora vivo.' },
      { fai: function (R) { R.banchina({ teodoro: 'scappa' }); return R.attendi(0.8); } },
      { did: 'Poi si divincola e scappa, lasciando il coltello per terra.' }
    ]
  };
  S.teodoro_comprato = {
    palco: 'resta', sempre: true, auto: 'via',
    testo: [
      { fai: function (R) { R.banchina({ teodoro: 'conta' }); } },
      { did: 'Teodoro conta le monete due volte, poi le fa sparire.' },
      { chi: 'teodoro', t: 'Non ti ho visto.' },
      { fai: function (R) { R.banchina({ teodoro: 'via' }); } },
      { did: 'Se ne va fischiettando.' }
    ]
  };
  var passerellaVista = false;
  S.passerella = {
    palco: 'banchina', arrivo: 'passerella', sempre: true,
    testo: function (c) {
      if (!c.cambioScena || c.da === 'respinto' || c.da === 'acqua_gelida') return [];
      var r = [], notte = c.momento === 'notte';
      if (!passerellaVista) {
        passerellaVista = true;
        r.push({ io: 'La *Santa Rita* è ormeggiata in fondo al molo. Una passerella di tavole sale fino al ponte.' });
        r.push({ io: notte ? 'Di notte, ai piedi della passerella, c\'è solo la guardia.' : 'Ai piedi della passerella un nostromo con la barba grigia conta le casse che salgono a bordo.' });
        r.push({ io: 'Sul fianco della nave c\'è un portello aperto, per far prendere aria al legno.' });
      }
      if (notte) r.push({ io: 'La cima dell\'ancora scende nell\'acqua nera, a poche braccia da me.' });
      if (c.stato('tempo') === 'nebbia') r.push({ io: 'Nella nebbia la *Santa Rita* è un\'ombra, e il nostromo non vede più in là della passerella.' });
      if (c.sa('grimani_armi')) r.push({ io: 'So che cosa c\'è davvero in quelle casse.' });
      if (c.sa('nostromo_conta')) r.push({ io: 'Il nostromo guarda le casse, non le facce.' });
      if (c.sa('nome_capitano')) r.push({ io: 'Da qualche parte a poppa, sotto una tenda, c\'è il capitano Nicolò Serra.' });
      if (c.p.companions && c.p.companions.lucia) r.push({ did: 'Lucia mi tocca il braccio.' }, { chi: 'lucia', t: 'Il nostromo lo conosco io. Se c\'è da raccontargli una storia, lascia parlare me.' });
      return r;
    },
    punti: { passerella: ['serra', 'attendi'], nostromo: ['mentire'], fila: ['facchini', 'lavora'], portello: ['portello'], cima: ['nuota'], torre: ['guardia'], indietro: ['via'] },
    dove: { serra: 3822, attendi: 3822, mentire: 3822, facchini: 3700, lavora: 3700, portello: 4160, nuota: 4170, guardia: 2040, via: 2190 },
    gesti: { facchini: 'prendi', lavora: 'prendi', mentire: 'parla', attendi: 'aspetta', portello: 'vai', nuota: 'vai' },
    guarda: {
      passerella: 'Tavole e due cime per corrimano. Sale fino al ponte.',
      nostromo: function (c) { return c.momento === 'notte' ? 'La guardia. Sta piantata ai piedi della passerella e guarda il molo.' : 'Il nostromo conta le casse una per una, e non alza mai la testa.'; },
      fila: 'Facchini con le casse in spalla. Salgono, scaricano, scendono.',
      portello: 'Il portello è aperto. È stretto, ma un uomo ci passa.',
      cima: 'La cima dell\'ancora. Sale dall\'acqua fino al ponte.'
    },
    prima: {
      lavora: trascorre('Quattro ore dopo. Ho le spalle a pezzi, ma nessuno mi guarda più.'),
      attendi: trascorre('Tre ore dopo. La guardia dorme in piedi, appoggiata al parapetto.')
    },
    pensa: {
      facchini: 'Una cassa in spalla e la testa bassa. Fra tanti facchini, uno in più non lo conta nessuno.',
      mentire: 'Grimani non sale mai a bordo. Il nostromo non sa che faccia abbia il suo uomo.',
      portello: 'Il portello è stretto, e sotto c\'è l\'acqua.',
      nuota: 'L\'acqua del porto è nera e fredda. La cima dell\'ancora sale fino al ponte.'
    }
  };
  S.respinto = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { chi: 'nostromo', t: 'Tu non sei dei nostri.' },
      { did: 'Mi spinge giù dalla passerella con una mano sola. Mezza banchina ride.' },
      { io: 'Lui mi guarda finché non mi allontano.' }
    ]
  };
  S.acqua_gelida = {
    palco: 'resta', sempre: true, auto: 'torna',
    testo: [
      { fai: function (R) { return R.passaTempo('L\'acqua è così fredda che mi toglie il fiato.'); } },
      { io: 'Al buio non trovo la cima dell\'ancora. Torno a riva aggrappandomi agli scogli, tremando.' }
    ]
  };
  S.guardia = {
    palco: 'torre', arrivo: 'porta', sempre: true,
    testo: function (c) {
      if (!c.cambioScena) return [];
      var r = [
        { io: 'Il corpo di guardia sta nella torre in fondo alla banchina.' },
        { io: 'L\'ufficiale di turno, un uomo stanco con gli stivali lucidi, ascolta mentre gli metto davanti la bolla.' }
      ];
      if (c.sa('grimani_armi')) r.push({ io: 'Quando gli parlo dei moschetti, smette di sembrare stanco.' });
      if (c.sa('grimani_taglia')) r.push({ fai: function (R) { R.torre({ alzato: true }); } }, { io: 'Quando aggiungo che Grimani paga uomini col coltello per tenere nascosta la cosa, si alza in piedi.' });
      if (c.sa('ufficiale_testimone')) r.push({ io: 'Mi ha detto che gli serve un testimone della capitaneria.' });
      return r;
    },
    punti: { ufficiale: '*' }, apriScelte: true,
    prima: { testimone: trascorre('Tre ore dopo.'), consegna: trascorre('Sei ore dopo.') },
    pensa: { convinci: 'È stanco, e una carta da sola non basta. Ma se crede ai moschetti, stanotte si muove.' }
  };
  S.guardia_dubbia = {
    palco: 'resta', sempre: true, auto: 'via',
    testo: [
      { did: 'L\'ufficiale gira e rigira la bolla.' },
      { chi: 'ufficiale', t: 'Una carta si trova, una carta si scrive.' },
      { chi: 'ufficiale', t: 'Portami qualcuno della capitaneria che giuri che è vera, e ne riparliamo.' }
    ]
  };

  /* ---------------- i finali: il testo riscritto in prima persona; dove si vede, un movimento prima del cartello ---------------- */
  S.finale_libero = {
    palco: 'banchina', arrivo: 'passerella', segue: ['matteo'],
    testo: [{ fai: function (R) { return R.cammina(R.io.x - 520, -1); } }],
    finale: function (c) {
      return { titolo: 'Liberi', testo: 'Tocchiamo la banchina e corriamo. Nessuno ci segue. Matteo si ferma solo quando le lanterne della *Santa Rita* sono lontane, e si piega in due a tossire, a ridere, a piangere, tutto insieme.\n\nPrima dell\'alba la *Santa Rita* salpa per Tunisi, con i moschetti di Grimani e senza il suo mozzo.' +
        (c.ha('bolla') ? '\n\nSotto la giacca ho ancora la bolla di carico. Grimani non lo sa, ma questa storia non è finita.' : '') };
    }
  };
  S.finale_acqua = {
    palco: 'banchina', arrivo: 'passerella', segue: ['matteo'],
    testo: [{ fai: function (R) { return R.cammina(R.io.x - 260, -1); } }],
    finale: { titolo: 'A nuoto', testo: 'L\'acqua gelata ci strappa il fiato. Nuotiamo nel buio, e chi non sa nuotare si aggrappa a chi sa, finché non sbattiamo contro i pali del molo, coperti d\'alghe. Sopra di noi le lanterne corrono avanti e indietro sul ponte della *Santa Rita*, e nessuno pensa a guardare sotto.\n\nMatteo trema e batte i denti. Ma è vivo, ed è libero.' }
  };
  S.finale_lancia = {
    palco: 'resta',
    finale: { titolo: 'La lancia', testo: 'La lancia tocca l\'acqua con uno schianto che ci sbatte l\'uno contro l\'altro. Trovo un remo a tentoni, Matteo l\'altro, e remiamo verso il buio mentre sul ponte della *Santa Rita* le lanterne cercano nel posto sbagliato.\n\nQuando la chiglia gratta sui ciottoli di una spiaggia lontana dal molo, Matteo scoppia a ridere. È vivo, ed è libero.' }
  };
  S.finale_legge = {
    palco: 'banchina', arrivo: 'passerella', segue: ['matteo'],
    testo: [{ fai: function (R) { return R.attendi(2.2); } }],
    finale: { titolo: 'La legge', testo: 'Le guardie salgono sulla *Santa Rita* con le lanterne e i fucili, prima che giri la marea. Dal molo sento gridare, poi un lungo silenzio. Quando Matteo scende dalla passerella, fra due soldati, ha i polsi segnati dalla catena e cerca la mia faccia fra la gente.\n\nQuella notte Ottavio Grimani non dorme a casa sua.' }
  };
  S.salpata = {
    palco: 'banchina', arrivo: 'passerella',
    testo: [{ fai: function (R) { R.banchina({ salpa: true }); return R.attendi(7); } }],
    finale: function (c) {
      return { titolo: 'Salpata', testo: 'La marea gira. Dal molo guardo la *Santa Rita* sciogliere gli ormeggi e scivolare fuori dal porto, con le vele grigie nella prima luce. Matteo è lì sotto, da qualche parte.' +
        (c.sa('matteo_a_bordo') ? '\n\nAdesso almeno so dove lo portano: Tunisi. È poco, ma è qualcosa.' : '') };
    }
  };
  S.annegato = {
    palco: 'resta',
    finale: { titolo: 'Sotto la chiglia', testo: 'La corrente mi tira sotto la chiglia. Per un attimo vedo le lanterne della *Santa Rita*, sfocate, sopra di me. Poi più niente.\n\nLa *Santa Rita* salpa prima dell\'alba, con Matteo nella stiva.' }
  };
  S.morte_ferite = {
    palco: 'resta',
    finale: { titolo: 'Le forze', testo: 'Le forze mi lasciano. Il porto continua a lavorare intorno a me, con le sue gru, le sue grida e le sue navi, come se niente fosse.\n\nLa *Santa Rita* salpa prima dell\'alba, con Matteo nella stiva.' }
  };
  S.ripresi = {
    palco: 'resta',
    finale: { titolo: 'Legati', testo: 'Ci legano insieme, schiena contro schiena, in fondo alla stiva. Prima dell\'alba la *Santa Rita* scioglie gli ormeggi. Matteo mi stringe la mano, al buio.\n\nTunisi è lontana, e il viaggio è lungo. Forse, da qualche parte, ci sarà un\'altra occasione.' }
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
        ? { portone: ['portone', 'rientra'], grondaia: ['grondaia'], gradini: ['aspetta'], arco: [AL_PORTO] }
        : { porta: [AL_PORTO], panca: ['osserva'], registro: ['leggi', 'sottrarre', 'facchino'], bressan: ['chiedere'] };
    },
    dove: { leggi: 738, facchino: 738, sottrarre: 884, chiedere: 884 },
    /* chi sta nel salone reagisce al costo, non all'esito: se sei in vista, l'archivista alza gli occhi */
    reagisce: function (R, fascia, grado) { if (grado >= 1 || fascia === 'failure') { R.bressan({ alza: 1 }); R.attendi(2.4).then(function () { R.bressan({}); }); } },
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
      'route:banchina': function (R, c) { return c.momento === 'notte' ? null : R.gesto(function (t) { return Poses.press(t, [20, 104], 74); }, 1.0); },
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
    punti: { porta: [AL_PORTO] }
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
    punti: { porta: [AL_PORTO] }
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

  /* ---------------- i testi del motore, detti dal protagonista ----------------
   * Il libro parla in seconda persona. Qui ogni testo dell'autore che può arrivare con un evento ha la sua
   * versione in prima, legata allo stesso id: se la storia ne aggiunge uno, test/demo.test.ts lo chiede. */
  var PAROLE = {
    imprevisti: {
      doganiere: 'Un doganiere mi ferma e vuole sapere che cosa faccio sulla banchina. Mi lascia andare dopo un bel po\' di domande.',
      rete: 'Una rete di carico si sgancia dalla gru e mi cade a un palmo dai piedi. Mezza banchina si volta a guardarmi.',
      ragazzo: 'Un ragazzo scalzo mi fissa, poi corre via verso il Gallo.',
      agguato_banchina: 'Fra due file di barili, qualcuno mi sbarra la strada.',
      prezzo_banchina: 'Un facchino mi ha visto, e vuole una moneta per stare zitto.',
      rissa: 'Scoppia una rissa a due tavoli dal mio. Una panca vola, qualcuno sanguina dal naso.',
      ubriaco: 'Un ubriaco mi si attacca al braccio e vuole offrirmi da bere. Ci metto un\'ora a liberarmene.',
      agguato_gallo: 'Teodoro il Pesce si alza dal suo tavolo e mi fa cenno di seguirlo fuori. Non è un invito.',
      prezzo_gallo: 'Per farmi coprire devo offrire da bere a mezza taverna.',
      capitano: 'Un capitano mi chiede chi sono e per chi lavoro. Rispondo, ma lui mi guarda come chi si ricorderà della mia faccia.',
      guardia_archivio: 'Passa una guardia della capitaneria. Aspetto che se ne vada.',
      prezzo_archivio: 'Un capitano mi trattiene con le sue domande, e perdo un\'ora a rispondere.',
      cane: 'Un cane da guardia si lancia contro un cancello, abbaiando. Mi si stringe lo stomaco.',
      guardiano: 'Il guardiano fa il giro con la lanterna. Resto fermo nell\'ombra finché non passa.',
      prezzo_magazzini: 'Mi strappo la mano su un chiodo, uscendo.',
      offerta: 'Il sagrestano mi tende la cassetta delle offerte e non si sposta finché non ci metto qualcosa.',
      vedova: 'Una vedova vestita di nero mi chiede se ho notizie di una nave. Non ne ho, e lei torna a pregare.',
      prezzo_chiesa: 'Il sagrestano ha visto tutto, e la cassetta delle offerte vuole una moneta.',
      marinaio: 'Un marinaio mi chiede che cosa faccio lì. Borbotto qualcosa, e lui mi guarda allontanarmi.',
      scricchiolio: 'La nave scricchiola, e sopra di me qualcuno si ferma ad ascoltare. Trattengo il fiato finché i passi non si allontanano.',
      prezzo_nave: 'Mi sbuccio le mani su una cima ruvida.'
    },
    /* i prezzi e i doni scritti in una prova: «scena:scelta» */
    prezzi: {
      'archivio:sottrarre': 'Un capitano mi vede infilare il registro nella borsa e lo dice a Bressan, che manda un ragazzo da Grimani. Sulla Santa Rita adesso sanno che qualcuno cerca Matteo.',
      'passerella:facchini': 'Il nostromo mi guarda un momento di troppo. Quando sono sotto, lo sento dire alla guardia di tenere d\'occhio la stiva.',
      'passerella:mentire': 'Il nostromo mi lascia passare, ma manda un mozzo a chiedere a Grimani se è vero.',
      'passerella:portello': 'Un marinaio vede le mie gambe sparire nel portello, e avverte la guardia.'
    },
    doni: {},
    /* il terreno perso difendendosi, per avversario */
    perdite: { teodoro: 'Mi butto contro le casse: il coltello va a vuoto, ma il fracasso si sente lontano.' },
    crolli: {
      fatica: 'Mi addormento in piedi, appoggiato a un muro. Quando riapro gli occhi sono passate due ore.',
      nervi: 'Mi tremano le mani e non riesco a pensare. Mi fermo finché non passa.'
    },
    ambiente: { freddo: 'Il freddo della notte mi entra nelle ossa.' },
    preparazioni: { osservato: 'Ho osservato il posto.', travestimento: 'Ho un travestimento adatto.', complice: 'Qualcuno mi copre.', diversivo: 'Ho creato un diversivo.' },
    /* le reazioni, «persona:reazione», e le bugie */
    reazioni: { 'bressan:furto': 'ha saputo che ho preso il registro', 'teodoro:battuto': 'l\'ho battuto' },
    bugie: { mandato_da_grimani: 'che mi manda Grimani' }
  };

  return { scene: S, persone: PERSONE, parole: PAROLE };
})();
