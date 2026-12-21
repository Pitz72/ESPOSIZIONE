/* La regia: tiene insieme il motore di ESPOSIZIONE e la scena.
 * Il motore dice che scena è, quali scelte ci sono e che cosa succede; la messa in scena dice dove si recita
 * e con quali parole; la regia fa camminare il personaggio, apre il quadro, tira, e passa da un luogo all'altro.
 * Tutte le attese sono a tempo di gioco: così, per le prove, si può far avanzare il gioco a mano (Game.step). */
(function () {
  'use strict';
  var E = Esposizione, K = Palco, MS = MessaInScena, $ = function (id) { return document.getElementById(id); };
  var lerp = Rig.lerp, ease = Rig.ease, clamp = Rig.clamp;

  var gioco = E.prepare(SR_DATI.ambientazione, SR_DATI.storia);
  var semeUrl = /[?&]seme=(\d+)/.exec(location.search);
  var seme = semeUrl ? +semeUrl[1] : Math.floor(Math.random() * 1e9);
  /* La partita è del motore: la demo la conserva e la passa ad agisci, e del mondo sa soltanto
   * ciò che dice la vista, a parole (scene, status) e in id e numeri (memory). */
  var partita = null, mem = null, vista = null;
  /* La partita si conserva nel browser a ogni scelta. Con un seme nell'indirizzo si sta provando: non si legge e non si scrive niente.
   * Un salvataggio che non si apre non si tocca finché chi gioca non decide di ricominciare: allora va da parte, e resta. */
  var CHIAVE = 'esposizione:santa-rita:demo:1', conserva = false;
  function cassetto(fai) { try { return fai(window.localStorage); } catch (e) { return undefined; } }
  function salva() {
    if (!conserva) return;
    cassetto(function (c) { c.setItem(CHIAVE, JSON.stringify({ salvataggio: E.save(gioco, partita), stiva: !!K.palchi.stiva.pagato })); });
  }
  function conservata() {
    var testo = semeUrl ? null : cassetto(function (c) { return c.getItem(CHIAVE); }), d;
    if (!testo) return null;
    try { d = JSON.parse(testo); } catch (e) { return { testo: testo, perche: 'Il salvataggio è rovinato.' }; }
    try { return { testo: testo, aperta: E.load(gioco, d && d.salvataggio), stiva: !!(d && d.stiva) }; } catch (e) { return { testo: testo, perche: e.message }; }
  }
  function tieni(p) { partita = p; mem = E.view(gioco, p).memory; salva(); }
  tieni(E.newGame(gioco, seme));
  var MOMENTI = { alba: 'Alba', giorno: 'Giorno', sera: 'Sera', notte: 'Notte' };

  K.monta($('scena'));
  var io = new K.Attore('io', Costumi.io);
  var corrente = { id: null, palco: null, ms: null };
  var modo = 'attesa';   // 'libero': si cammina e si clicca; 'battute': scorre il testo; 'scelta': un foglio è aperto; 'azione': la scena fa da sé
  var giro = 0;          // ogni clic del giocatore apre un giro nuovo: quello vecchio, se era a metà, si ferma

  /* ---------- il tempo di gioco e le attese ---------- */
  var tempo = 0, attese = [];
  function attendi(s) { return new Promise(function (ok) { attese.push({ t: s, ok: ok }); }); }

  /* ---------- il protagonista ---------- */
  var VEL = 132, VEL_CORSA = 318, PASSO_CORSA = 210, FUSIONE = 0.2;   // con un doppio clic corre
  var mov = { tipo: 'fermo', clipT: 0, meta: null, gesto: null, fissa: null, c: 0, d: 1, verso: 0, ok: null };
  var daPosa = null, fusT = FUSIONE, ultima = null;
  var lanterna = { g: null, vetro: null };
  function cambia() { daPosa = ultima; fusT = daPosa ? 0 : FUSIONE; }
  function fermati() { mov.tipo = 'fermo'; mov.meta = null; mov.gesto = null; mov.fissa = null; daPosa = null; ultima = null; fusT = FUSIONE; }

  /* cammina fino a x. Risolve con true all'arrivo, con false se un altro clic l'ha fermato */
  function cammina(x, dir) {
    return new Promise(function (ok) {
      var lim = K.attivo.limiti; x = clamp(x, lim[0], lim[1]);
      if (mov.meta) mov.meta.ok(false);
      if (mov.tipo === 'seduto') { mov.tipo = 'fermo'; cambia(); }
      mov.meta = { x: x, dir: dir || 0, ok: ok }; mov.corsa = false;
      if (Math.abs(x - io.x) < 1.5) { arrivato(); return; }
      io.dir = x > io.x ? 1 : -1;
      if (mov.tipo !== 'cammina') { cambia(); mov.tipo = 'cammina'; mov.clipT = 0.12; }
    });
  }
  function arrivato() {
    var m = mov.meta; mov.meta = null; io.x = m.x; if (m.dir) io.dir = m.dir;
    if (mov.tipo === 'cammina') { cambia(); mov.tipo = 'fermo'; }
    m.ok(true);
  }
  /* un gesto: fn(t, tempo) → posa, con t da 0 a 1 in `durata` secondi. o: { a: istante in cui succede qualcosa, fai } */
  function gesto(fn, durata, o) {
    return new Promise(function (ok) { cambia(); mov.tipo = 'gesto'; mov.gesto = { fn: fn, d: durata, t: 0, o: o || {}, fatto: false, ok: ok }; });
  }
  /* una posa tenuta: fn(tempo, k), con k che sale da 0 a 1. rilascia() la scioglie */
  function fissa(fn, sec) { cambia(); mov.tipo = 'fissa'; mov.fissa = { fn: fn, k: 0, v: 1 / (sec || 0.5), vuole: 1, ok: null }; }
  function rilascia() {
    return new Promise(function (ok) { if (mov.tipo !== 'fissa') { ok(); return; } mov.fissa.vuole = 0; mov.fissa.ok = ok; });
  }
  function siedi(d) { return new Promise(function (ok) { cambia(); mov.tipo = 'siede'; mov.c = 0; mov.d = d; mov.verso = 1; mov.ok = ok; }); }
  function alzati(d) { return new Promise(function (ok) { if (mov.tipo !== 'seduto') { ok(); return; } mov.tipo = 'siede'; mov.c = 1; mov.d = d; mov.verso = -1; mov.ok = ok; }); }

  function posaOra() {
    var p;
    switch (mov.tipo) {
      case 'cammina': p = mov.corsa ? Rig.CLIPS.run.pose(mov.clipT) : Rig.CLIPS.walk.pose(mov.clipT); break;
      case 'gesto': p = mov.gesto.fn(clamp(mov.gesto.t, 0, 1), tempo); break;
      case 'fissa': p = mov.fissa.fn(tempo, ease(mov.fissa.k)); break;
      case 'siede': case 'seduto': p = Poses.sit(mov.c, 0, tempo); break;
      default: p = SRPose.fermo(tempo);
    }
    return p.pose || p;
  }

  /* ---------- che cosa sa il gioco, detto in breve alla messa in scena ---------- */
  function statoMondo(id) { return mem.world[id] ? mem.world[id].value : undefined; }
  function contesto(da) {
    return {
      v: vista, p: mem, da: da, momento: mem.period,
      sa: function (n) { return !!mem.clues[n] && mem.clues[n] !== 'disproved'; },
      fatto: function (f) { return !!mem.facts[f]; },
      ha: function (c) { return (mem.items[c] || 0) > 0; },
      stato: statoMondo,
      traccia: function (z) { return mem.trace[z] || 0; },
      conosce: function (p) { return !!mem.people[p] && mem.people[p].level >= 1; },
      vale: function (cond) { return E.holds(gioco, partita, cond); }
    };
  }
  function scelta(id) { return vista.choices.filter(function (s) { return s.id === id; })[0]; }
  function sceglibile(s) { return !!s && (s.available || !!(s.variants && s.variants.some(function (x) { return x.available; }))); }

  /* ---------- chi viene con me ----------
   * Un compagno (Lucia) segue il protagonista da un luogo all'altro, un passo dietro di lui:
   * cammina quando lui cammina, si ferma e lo guarda quando lui si ferma. Sta dietro di lui nella scena. */
  var seguito = {}, giaCon = {};   // giaCon: chi era già con me, per sapere chi si è appena unito
  function compagni() {
    /* i compagni del motore, più chi la messa in scena fa seguire (Matteo, dopo che l'ho liberato) */
    var ids = Object.keys(mem.companions).concat((corrente.ms && corrente.ms.segue) || []), P = K.attivo;
    Object.keys(seguito).forEach(function (id) { if (ids.indexOf(id) < 0 || seguito[id].P !== P) { seguito[id].a.esci(); delete seguito[id]; } });
    ids.forEach(function (id, i) {
      if (seguito[id] || !Costumi[id] || !P) return;
      var a = new K.Attore('seg-' + id, Costumi[id]);
      var x0 = !giaCon[id] && P.posizioneDi ? P.posizioneDi(id) : null;   // chi si è appena unito parte da dove stava (Lucia, in chiesa, da dove pregava)
      a.entra(P, clamp(x0 != null ? x0 : io.x - io.dir * 72 * (i + 1), P.limiti[0], P.limiti[1]), io.dir);
      P.L.attori.insertBefore(a.g, io.g);
      seguito[id] = { a: a, P: P, i: i, clip: 0 };
    });
    giaCon = {}; ids.forEach(function (id) { giaCon[id] = true; });
  }
  function muoviCompagni(dt) {
    var lim = K.attivo.limiti;
    Object.keys(seguito).forEach(function (id) {
      var s = seguito[id], a = s.a, meta = clamp(io.x - io.dir * 72 * (s.i + 1), lim[0], lim[1]), d = meta - a.x;
      if (Math.abs(d) > 6 && (mov.tipo === 'cammina' || Math.abs(d) > 40)) {
        var passo = (mov.corsa ? VEL_CORSA : VEL) * dt;
        a.x += clamp(d, -passo, passo); a.dir = d > 0 ? 1 : -1;
        s.clip = (s.clip + passo / (mov.corsa ? PASSO_CORSA : Rig.WALK_LENGTH)) % 1;
        a.posa(mov.corsa ? Rig.CLIPS.run.pose(s.clip) : Rig.CLIPS.walk.pose(s.clip));
      } else { a.dir = io.x >= a.x ? 1 : -1; a.posa(SRPose.fermo(tempo, { fase: 0.6 + s.i * 0.3 })); }
      a.metti();
    });
  }

  /* ---------- le bande ---------- */
  function bande() {
    compagni();
    var st = vista.status, sc = SR_DATI.storia.deadlines[0];
    UI.tempo({ momento: MOMENTI[mem.period], nave: { fatte: mem.deadlines[sc.id].filled, su: sc.boxes, testo: st.deadlines[0] }, stati: st.world.concat(st.wounds, st.moods) });
    UI.cose(st.items);
    var acc = (mem.items.lanterna_accesa || 0) > 0;
    if (lanterna.g) lanterna.g.setAttribute('display', acc ? 'inline' : 'none');
    lanterna.accesa = acc;
  }

  /* ---------- il testo ---------- */
  var avantiP = null, rigaT = 0;
  function durata(t) { return 2.1 + t.length * 0.056; }
  function aspettaAvanti(sec) { return new Promise(function (ok) { avantiP = { t: sec, el: 0, ok: ok }; }); }
  function avanti(forza) {
    if (!avantiP || (!forza && avantiP.el < 0.3)) return false;
    var a = avantiP; avantiP = null; a.ok(); return true;
  }
  function nomePersona(per, c) { return typeof per.nome === 'function' ? per.nome(c) : per.nome || ''; }
  function recita(righe, c) {
    var i = 0;
    function prossima() {
      if (i >= righe.length) { UI.riga(null); UI.dialogo(null); return Promise.resolve(); }
      var r = righe[i++], x;
      if (r.fai) { x = r.fai(R, c); return (x && x.then ? x : Promise.resolve()).then(prossima); }
      modo = 'battute'; rigaT = 0;
      if (r.chi || r.tu) {
        var per = MS.persone[r.tu ? 'io' : r.chi], testo = r.t || r.tu;
        UI.riga(null);
        UI.dialogo({ nome: r.tu ? '' : nomePersona(per, c), abito: per.costume ? Costumi[per.costume].abito : null, sfondo: per.sfondo, testo: '«' + testo + '»', tu: !!r.tu });
        return aspettaAvanti(durata(testo) * 1.5).then(function () { UI.dialogo(null); return prossima(); });
      }
      var tipo = r.io ? 'io' : r.nota ? 'nota' : 'did', t = r.io || r.nota || r.did;
      UI.dialogo(null); UI.riga({ tipo: tipo, testo: t });
      return aspettaAvanti(durata(t)).then(prossima);
    }
    return prossima();
  }
  /* una riga detta mentre si gioca: non ferma niente, sparisce da sola */
  function di(testo) { if (!testo) return; UI.riga({ tipo: 'io', testo: testo }); rigaT = durata(testo); }

  /* le parole del motore per gli imprevisti sono in seconda persona: qui le versioni in prima */
  var IMPREVISTI = {
    doganiere: 'Un doganiere mi ferma e vuole sapere che cosa faccio sulla banchina. Mi lascia andare dopo un bel po\' di domande.',
    rete: 'Una rete di carico si sgancia dalla gru e mi cade a un palmo dai piedi. Mezza banchina si volta a guardarmi.',
    ragazzo: 'Un ragazzo scalzo mi fissa, poi corre via verso il Gallo.',
    agguato_banchina: 'Fra due file di barili, qualcuno mi sbarra la strada.',
    capitano: 'Un capitano mi chiede chi sono e per chi lavoro. Rispondo, ma lui mi guarda come chi si ricorderà della mia faccia.',
    guardia_archivio: 'Passa una guardia della capitaneria. Aspetto che se ne vada.'
  };
  var riscritti = [];
  SR_DATI.ambientazione.repertoire.forEach(function (v) { if (IMPREVISTI[v.id]) riscritti.push([v.text, IMPREVISTI[v.id]]); });
  function inPrima(t) { for (var i = 0; i < riscritti.length; i++) if (t.indexOf(riscritti[i][0]) >= 0) return t.replace(riscritti[i][0], riscritti[i][1]); return t; }

  /* dopo un'azione: ciò che il motore annota va negli avvisi; ciò che racconta, in didascalia */
  /* una risposta a una domanda (§31): le parole fra «» le dice la persona, il resto è didascalia */
  function battute(e) {
    var r = [], t = e.text, re = /«([^»]*)»/g, k = 0, m;
    function did(x) { x = x.replace(/^[\s,.;:]+|\s+$/g, ''); if (x && !/^dice [^,.]+\.?$/i.test(x)) r.push({ did: x }); }
    while ((m = re.exec(t))) { did(t.slice(k, m.index)); r.push({ chi: e.data.person, t: m[1] }); k = re.lastIndex; }
    did(t.slice(k));
    return r;
  }
  function annota(eventi) {
    var racconto = [], tiro = null;
    eventi.forEach(function (e) {
      if (e.kind === 'roll' || e.kind === 'noRoll') { tiro = e; return; }
      if (e.kind === 'answer' && e.data && MS.persone[e.data.person]) { racconto.push.apply(racconto, battute(e)); return; }
      if (e.kind === 'mishap' || e.kind === 'death' || e.kind === 'text') racconto.push({ did: inPrima(e.text) });
      else if (e.kind !== 'outcome' || !tiro) UI.avviso(e.text, e.kind);
    });
    return racconto;
  }

  /* ---------- entrare in una scena ---------- */
  var primaVolta = true;
  function entra(da, racconto) {
    vista = E.view(gioco, partita);
    var id = vista.scene.id, ms = MS.scene[id], c = contesto(da);
    var palcoId = !ms ? 'sipario' : typeof ms.palco === 'function' ? ms.palco(c) : ms.palco;
    if (palcoId === 'resta') palcoId = corrente.palco || 'sipario';
    var cambio = palcoId !== corrente.palco;
    c.cambio = cambio; c.cambioScena = id !== corrente.id;
    modo = 'azione'; K.punti(null); UI.nome(''); UI.lettura(null);
    var p = Promise.resolve();
    if (racconto && racconto.length) p = p.then(function () { return recita(racconto, c); });
    if (cambio) {
      p = p.then(function () { if (corrente.palco) { UI.velo(true); return attendi(0.55); } })
        .then(function () {
          io.esci();
          var P = K.attiva(palcoId); P.scena = {};
          var arr = ms ? (typeof ms.arrivo === 'function' ? ms.arrivo(c) : ms.arrivo) : 'dentro';
          var pos = P.entra[arr] || P.entra[Object.keys(P.entra)[0]];
          io.entra(P, pos[0], pos[1]); fermati(); K.scosta(0); K.segui(io.x);
          K.momento(c.momento, true); K.nebbia(c.stato('tempo') === 'nebbia', true);
          manoLume(P);
          corrente = { id: id, palco: palcoId, ms: ms };
          bande();
          if (primaVolta && ms && ms.apre) { primaVolta = false; return UI.cartello(ms.apre); }
        })
        .then(function () { UI.cartello(null); UI.velo(false); return attendi(0.45); });
    } else {
      p = p.then(function () { K.momento(c.momento); K.nebbia(c.stato('tempo') === 'nebbia'); corrente = { id: id, palco: palcoId, ms: ms }; bande(); });
    }
    return p.then(function () {
      if (vista.ending) return recita(ms && ms.testo ? (typeof ms.testo === 'function' ? ms.testo(c) : ms.testo) : [], c).then(function () { return finale(ms, c); });
      if (!ms) { UI.lettura({ luogo: vista.scene.place, momento: vista.scene.period.split(',')[0], titolo: vista.scene.title, testo: vista.scene.text, nota: 'Questo luogo non è ancora disegnato: la scena si legge.' }); return libero(); }
      var righe = ms.sempre || cambio ? (typeof ms.testo === 'function' ? ms.testo(c) : ms.testo || []) : [];
      return recita(righe, c).then(function () {
        if (!vista.pending && ms.auto && sceglibile(scelta(ms.auto))) return avvia(scelta(ms.auto));
        return libero();
      });
    });
  }

  /* la luce della lanterna in mano: una per luogo, creata quando serve */
  function manoLume(P) {
    if (!P.lumeMano) P.lumeMano = K.lume(P.L, 0, 0, { raggio: 220, giu: 20, senzaFiamma: true });
    if (!lanterna.g) {
      lanterna.g = K.el('g', { display: 'none' }, io.gOggetto);
      lanterna.g.innerHTML = K.lanternaSvg({ scala: 0.78, accesa: true });
    }
  }

  /* le scelte in fila sopra la scena: per un «quasi», un confronto, un luogo che si legge */
  function chiedi(lista, o) {
    modo = 'scelta'; K.punti(null); UI.nome(''); UI.altre(0);
    return UI.scelte(lista, o);
  }

  /* ---------- muoversi liberamente ---------- */
  function mappa(c) { var ms = corrente.ms, m = ms && ms.punti; return (typeof m === 'function' ? m(c) : m) || {}; }
  /* le domande (§31) stanno sulla persona a cui si fanno, se nella scena c'è il suo punto */
  function domandeDi(pid) { return vista.choices.filter(function (s) { return s.kind === 'ask' && s.person === pid; }).map(function (s) { return s.id; }); }
  function idsDi(pid, c) {
    var ids = mappa(c)[pid];
    if (!ids) return [];
    if (ids === '*') return vista.choices.map(function (s) { return s.id; });
    ids = ids.concat(domandeDi(pid));
    /* «Ci riprovo» sta sullo stesso punto della prova non riuscita */
    var rp = scelta('retry');
    if (rp && ids.indexOf(rp.retries) >= 0) return ids.concat(['retry']);
    return ids;
  }
  function guardaDi(pid, c) { var ms = corrente.ms, g = ms && ms.guarda && ms.guarda[pid]; return typeof g === 'function' ? g(c) : g; }
  function libero() {
    var ms = corrente.ms;
    if (vista.ending) return;
    if (vista.pending || vista.confrontation || !ms || ms.apriScelte) {
      /* nei luoghi disegnati gli oggetti si usano dall'inventario: «Accendo la lanterna» non sta fra le risposte di una conversazione */
      var lista = ms ? vista.choices.filter(function (s) { return s.id.indexOf('combine:') !== 0; }) : vista.choices;
      return chiedi(lista, { capo: vista.pending ? vista.pending.text : vista.confrontation ? '' : 'Che cosa fai?', confronto: vista.confrontation }).then(function (s) { return avvia(s); });
    }
    var c = contesto(), m = mappa(c), attivi = {}, P = K.attivo;
    Object.keys(P.punti).forEach(function (pid) { if (m[pid] || guardaDi(pid, c)) attivi[pid] = true; });
    K.punti(attivi);
    modo = 'libero';
    UI.altre(altreScelte().length);
  }
  /* le scelte che non stanno su nessun punto della scena (e non sono un oggetto da usare): per loro resta un tasto */
  function altreScelte() {
    var m = mappa(contesto()), su = {};
    Object.keys(m).forEach(function (pid) { (m[pid] === '*' ? vista.choices.map(function (s) { return s.id; }) : m[pid].concat(domandeDi(pid))).forEach(function (id) { su[id] = true; }); });
    if (scelta('retry')) su.retry = true;
    return vista.choices.filter(function (s) { return !su[s.id] && s.id.indexOf('combine:') !== 0 && sceglibile(s); });
  }

  /* un punto cliccato. Su una persona o una cosa si aprono i gesti lì dov'è il punto, anche se c'è una sola
   * cosa da fare: così prima di agire si legge che cosa si farà. Il personaggio si muove solo dopo la scelta.
   * Le porte e le uscite (un solo gesto, «vai») restano dirette; un punto senza niente da fare si guarda.
   * Lo sguardo non diventa un gesto: in messa-in-scena.js «guarda» è ciò che si vede quando non resta niente da fare. */
  function gestoMs(s) { var ms = corrente.ms, g = ms && ms.gesti && ms.gesti[s.id.split('@')[0]]; return g ? Object.assign({}, s, { gesto: g }) : s; }
  function punto(pid) {
    if (modo !== 'libero') return Promise.resolve();
    var mio = ++giro, P = K.attivo, def = P.punti[pid], ms = corrente.ms, c = contesto();
    var lista = idsDi(pid, c).map(scelta).filter(Boolean), aperte = lista.filter(sceglibile), guarda = guardaDi(pid, c);
    var verso = def.dir || (def.x + def.w / 2 >= def.sta ? 1 : -1);
    function doveDi(s) { var b = s.id.split('@')[0]; return ms.dove && ms.dove[b] != null ? ms.dove[b] : def.sta; }
    function chiusaDi(s) { return (ms.chiusa && ms.chiusa[s.id]) || (s.requiresText ? 'Mi serve: ' + s.requiresText + '.' : ''); }
    if (!lista.length || (lista.length === 1 && UI.gestoDi(gestoMs(lista[0])) === 'vai')) {
      return cammina(aperte.length ? doveDi(aperte[0]) : def.sta, verso).then(function (ok) {
        if (!ok || mio !== giro || modo !== 'libero') return;
        if (!aperte.length) { di((lista[0] && chiusaDi(lista[0])) || guarda || ''); return; }
        return avvia(aperte[0]);
      });
    }
    var nodo = P.nodiPunti && P.nodiPunti[pid], dove = nodo ? nodo.getBoundingClientRect() : null;
    modo = 'scelta'; K.punti(null); UI.nome(''); UI.riga(null); rigaT = 0;
    return UI.gesti(lista.map(gestoMs), { dove: dove }).then(function (s) {
      libero();
      if (!s) return;
      s = scelta(s.id) || s;
      if (!sceglibile(s)) { di(chiusaDi(s)); return; }
      var mio2 = ++giro;
      return cammina(doveDi(s), verso).then(function (ok) {
        if (!ok || mio2 !== giro || modo !== 'libero') return;
        return avvia(s);
      });
    });
  }
  function tutteLeScelte() {
    if (modo !== 'libero') return;
    giro++;
    chiedi(altreScelte(), { capo: 'Che altro posso fare?', chiudibile: true }).then(function (s) { if (!s) return libero(); return avvia(s); });
  }

  /* ---------- fare una scelta ---------- */
  function avvia(s) {
    var ms = corrente.ms, c = contesto(), base = s.id.split('@')[0];
    modo = 'azione'; K.punti(null); UI.nome(''); UI.riga(null); rigaT = 0;
    var p = Promise.resolve();
    if (ms && ms.dove && ms.dove[base] != null && Math.abs(io.x - ms.dove[base]) > 2) p = cammina(ms.dove[base], 1);
    return p.then(function () {
      if (s.frame) return prova(s);
      var pr = ms && ms.prima && ms.prima[base] ? ms.prima[base](R, c) : null;
      if (base === 'combine:accendi') pr = gesto(function (t, tm) { return SRPose.accendi(t, tm); }, 1.7);
      return (pr && pr.then ? pr : Promise.resolve()).then(function () { return agisci(s.id); });
    });
  }
  function agisci(id) {
    var da = corrente.id, sosp = vista.pending, ms = corrente.ms, r = E.act(gioco, partita, id);
    tieni(r.game);
    /* chi nel «quasi» prende tutto ci è riuscito: la scena lo mostra come dopo un tiro riuscito. Fuori da un confronto, allo scoperto, arriva invece il rovescio */
    if (id === 'almost:all' && sosp.check && ms && ms.reagisce && (vista.confrontation || sosp.check.grade < 2)) ms.reagisce(R, 'success', sosp.check.grade, sosp.check.choice);
    var tiro = r.events.filter(function (e) { return e.kind === 'roll'; })[0];
    if (tiro && tiro.data) { UI.avviso(tiro.text, 'roll'); gesto(function (t, tm) { return SRPose.reazione(tiro.data.band, t, tm); }, 1.7); }
    return entra(da, annota(r.events));
  }

  /* una prova: il dubbio, i dadi, il timbro; intanto il personaggio ci prova, e poi reagisce.
   * La scena resta al suo posto: la prova le sta sopra, e si vede il personaggio che tenta. */
  function prova(s) {
    var ms = corrente.ms, base = s.id.split('@')[0], tenta = ms && ms.tenta && ms.tenta[base], ris = null, da = corrente.id;
    var pensa = ms && ms.pensa && ms.pensa[base];
    rigaT = 0;
    return UI.quadro(s, {
      pensiero: typeof pensa === 'function' ? pensa(contesto()) : pensa,
      nomeDi: function (id) { var chi = id.split(':')[1], pp = SR_DATI.storia.people.filter(function (x) { return x.id === chi; })[0]; return pp ? pp.name.split(',')[0] : chi; },
      tira: function (id) {
        ris = E.act(gioco, partita, id); tieni(ris.game);
        var t = ris.events.filter(function (e) { return e.kind === 'roll' && e.data; })[0], es = ris.events.filter(function (e) { return e.kind === 'outcome' && e.data; })[0];
        return { tiro: t ? t.data : null, fascia: t ? t.data.band : es ? es.data.band : 'success', grado: t ? t.data.grade : es ? es.data.grade : 0 };
      },
      alTiro: function () { if (tenta) fissa(tenta(), 0.55); },
      alTimbro: function (fascia, grado) {
        gesto(function (t, tm) { return SRPose.reazione(fascia, t, tm); }, 1.8);
        if (ms && ms.reagisce) ms.reagisce(R, fascia, grado, base);
      }
    }).then(function (id) {
      if (id == null) return libero();
      return entra(da, annota(ris.events));
    });
  }

  /* ---------- le cose in mano ---------- */
  function cosaCliccata(id, nome) {
    if (modo !== 'libero') return;
    var comb = SR_DATI.storia.combinations.filter(function (k) { return k.from.indexOf(id) >= 0 && sceglibile(scelta('combine:' + k.id)); })[0];
    if (comb) { giro++; avvia(scelta('combine:' + comb.id)); return; }
    di(id === 'lettera' ? '«Se non torno, cerca Lucia alla chiesa dei marinai. Non fidarti di nessuno che lavori per Grimani.»' : nome + '.');
  }

  /* ---------- la fine ---------- */
  /* un finale: la messa in scena può dare il titolo e il testo riscritto in prima persona; altrimenti resta quello del libro */
  function finale(ms, c) {
    modo = 'fine'; K.punti(null); UI.altre(0);
    var f = ms && ms.finale ? (typeof ms.finale === 'function' ? ms.finale(c) : ms.finale) : {};
    return UI.cartello({ titolo: f.titolo || 'Fine', testo: f.testo || vista.scene.text, pulsante: 'Ricomincia' }).then(function () { location.reload(); });
  }

  /* ---------- ciò che la messa in scena può chiedere alla regia ---------- */
  var R = {
    cammina: cammina, gesto: gesto, attendi: attendi, siedi: siedi, alzati: alzati, di: di,
    get palco() { return K.attivo; }, io: io,
    bressan: function (g) { K.palchi.archivio.scena = K.palchi.archivio.scena || {}; K.palchi.archivio.scena.bressan = g; },
    ronda: function (v) { K.palchi.cortile.scena = K.palchi.cortile.scena || {}; K.palchi.cortile.scena.ronda = v; },
    /* al Gallo: { zeno: { sporge }, teodoro: 'esce' }; si somma a ciò che c'era */
    gallo: function (o) { var s = K.palchi.gallo.scena = K.palchi.gallo.scena || {}; for (var k in o) s[k] = o[k]; },
    /* in chiesa: { lucia: 'parla' } la fa voltare verso di me */
    /* ai magazzini: { allarme: true, allarmeX } il guardiano si alza con la lanterna */
    magazzini: function (o) { var s = K.palchi.magazzini.scena = K.palchi.magazzini.scena || {}; for (var k in o) s[k] = o[k]; },
    /* sulla Santa Rita: { serraParla, prende: x, allarme, guardiaVoltata } sul ponte; { teodoro: 'in piedi' | 'dorme' | 'pagato', matteo: 'guarda' } in stiva */
    ponte: function (o) { var s = K.palchi.ponte.scena = K.palchi.ponte.scena || {}; for (var k in o) s[k] = o[k]; },
    stiva: function (o) { var s = K.palchi.stiva.scena = K.palchi.stiva.scena || {}; for (var k in o) s[k] = o[k]; if (o.teodoro === 'pagato') K.palchi.stiva.pagato = true; },
    /* sulla banchina: { teodoro: 'agguato' | 'a terra' | 'scappa' | 'conta' | 'via', teodoroX, teodoroDir, salpa }; nella torre: { alzato } */
    banchina: function (o) { var s = K.palchi.banchina.scena = K.palchi.banchina.scena || {}; for (var k in o) s[k] = o[k]; },
    torre: function (o) { var s = K.palchi.torre.scena = K.palchi.torre.scena || {}; for (var k in o) s[k] = o[k]; },
    chiesa: function (o) { var s = K.palchi.chiesa.scena = K.palchi.chiesa.scena || {}; for (var k in o) s[k] = o[k]; },
    /* il tempo che passa: buio, una didascalia, di nuovo luce */
    passaTempo: function (testo) {
      UI.velo(true);
      return attendi(0.55).then(function () { UI.riga({ tipo: 'did', testo: testo }); return attendi(1.5); }).then(function () { UI.riga(null); UI.velo(false); return attendi(0.4); });
    }
  };

  /* ---------- un fotogramma ---------- */
  function aggiorna(dt) {
    var i, a;
    if (UI.diarioAperto) return;   // si sta leggendo: la scena aspetta, e nessuna battuta passa sotto il libro
    tempo += dt; fusT += dt;
    for (i = attese.length - 1; i >= 0; i--) { a = attese[i]; a.t -= dt; if (a.t <= 0) { attese.splice(i, 1); a.ok(); } }
    if (avantiP) { avantiP.el += dt; if (avantiP.el >= avantiP.t) avanti(true); }
    if (rigaT > 0) { rigaT -= dt; if (rigaT <= 0 && modo !== 'battute') UI.riga(null); }
    switch (mov.tipo) {
      case 'cammina':
        if (!mov.meta) { cambia(); mov.tipo = 'fermo'; break; }
        var dx = mov.meta.x - io.x, passo = (mov.corsa ? VEL_CORSA : VEL) * dt;
        if (Math.abs(dx) <= passo) arrivato();
        else { io.x += dx > 0 ? passo : -passo; mov.clipT = (mov.clipT + passo / (mov.corsa ? PASSO_CORSA : Rig.WALK_LENGTH)) % 1; }
        break;
      case 'gesto':
        var g = mov.gesto; g.t += dt / g.d;
        if (g.o.fai && !g.fatto && g.t >= (g.o.a || 0.5)) { g.fatto = true; g.o.fai(); }
        if (g.t >= 1) { cambia(); mov.tipo = 'fermo'; mov.gesto = null; g.ok(); }
        break;
      case 'fissa':
        var f = mov.fissa; f.k = clamp(f.k + (f.vuole ? 1 : -1) * dt * f.v, 0, 1);
        if (!f.vuole && f.k <= 0) { cambia(); mov.tipo = 'fermo'; mov.fissa = null; if (f.ok) f.ok(); }
        break;
      case 'siede':
        mov.c = clamp(mov.c + mov.verso * dt / mov.d, 0, 1);
        if (mov.verso > 0 && mov.c >= 1) { mov.tipo = 'seduto'; mov.ok(); }
        else if (mov.verso < 0 && mov.c <= 0) { cambia(); mov.tipo = 'fermo'; mov.ok(); }
        break;
    }
  }
  function disegna(dt) {
    if (!K.attivo) return;
    var posa = posaOra(), appeso = null;
    if (lanterna.accesa && mov.tipo !== 'gesto' && mov.tipo !== 'siede' && mov.tipo !== 'seduto') appeso = SRPose.conLanterna(posa, mov.tipo === 'fissa' ? 0.5 : 0, tempo);
    if (daPosa && fusT < FUSIONE) posa = Poses.mix(daPosa, posa, ease(fusT / FUSIONE));
    ultima = posa; io.posa(posa); io.metti();
    var P = K.attivo;
    if (lanterna.g) {
      lanterna.g.setAttribute('display', appeso ? 'inline' : 'none');
      if (appeso) lanterna.g.setAttribute('transform', 'translate(' + appeso[0].toFixed(2) + ' ' + (-appeso[1]).toFixed(2) + ')');
    }
    if (P.lumeMano) {
      if (lanterna.accesa) {
        var q = io.punto(appeso ? [appeso[0], appeso[1] - 15] : [14, 96]);
        P.lumeMano.buco.setAttribute('cx', q[0].toFixed(1)); P.lumeMano.buco.setAttribute('cy', (q[1] + 20).toFixed(1));
        if (P.lumeMano.calore) { P.lumeMano.calore.setAttribute('cx', q[0].toFixed(1)); P.lumeMano.calore.setAttribute('cy', (q[1] + 8).toFixed(1)); }
        P.lumeMano.alone.setAttribute('cx', q[0].toFixed(1)); P.lumeMano.alone.setAttribute('cy', q[1].toFixed(1));
        if (P.lumeMano.nucleo) { P.lumeMano.nucleo.setAttribute('cx', q[0].toFixed(1)); P.lumeMano.nucleo.setAttribute('cy', q[1].toFixed(1)); }
      }
      K.lumeAcceso(P.lumeMano, lanterna.accesa ? 1 : 0, tempo);
    }
    muoviCompagni(dt);
    K.segui(io.x, dt);
    K.aggiorna(tempo, dt, { memoria: mem, vista: vista });
  }

  /* ---------- puntatore e tasti ---------- */
  var svg = $('scena');
  svg.addEventListener('pointerdown', function (ev) {
    if (modo === 'battute') { avanti(); return; }
    if (modo !== 'libero') return;
    var hot = ev.target.closest && ev.target.closest('.punto');
    if (hot) { punto(hot.getAttribute('data-punto')); return; }
    giro++; UI.riga(null); rigaT = 0;
    cammina(K.daSchermo(ev).x, 0);
  });
  svg.addEventListener('dblclick', function () { if (mov.tipo === 'cammina' && !mov.corsa) { cambia(); mov.corsa = true; } });
  svg.addEventListener('pointermove', function (ev) {
    var hot = modo === 'libero' && ev.target.closest && ev.target.closest('.punto');
    UI.nome(hot ? K.attivo.punti[hot.getAttribute('data-punto')].nome : '');
  });
  svg.addEventListener('pointerleave', function () { UI.nome(''); });
  $('riquadro').addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    /* col diario aperto la scena aspetta: il diario si sfoglia da sé, e si chiude */
    if (UI.diarioAperto) { if (b && b.id === 'chiudi-diario') UI.diario(null); return; }
    if (modo === 'battute' && !ev.target.closest('#scena') && !(b && b.id === 'b-diario')) avanti();
    if (!b) return;
    if (b.classList.contains('cosa')) cosaCliccata(b.getAttribute('data-cosa'), b.getAttribute('data-nome'));
    else if (b.id === 'b-scelte') tutteLeScelte();
    else if (b.id === 'b-diario') UI.diario(vista);
  });
  $('cose').addEventListener('pointerover', function (ev) { var b = ev.target.closest('.cosa'); UI.nome(b ? b.getAttribute('data-nome') : ''); });
  $('cose').addEventListener('pointerleave', function () { UI.nome(''); });
  $('b-diario').addEventListener('pointerover', function () { UI.nome('Il diario'); });
  $('b-diario').addEventListener('pointerleave', function () { UI.nome(''); });
  document.addEventListener('keydown', function (ev) {
    if (UI.diarioAperto) { if (ev.key === 'Escape' || ev.key === 'd' || ev.key === 'D') UI.diario(null); return; }
    if ((ev.key === 'd' || ev.key === 'D') && !UI.foglioAperto) { UI.diario(vista); return; }
    if (ev.key === ' ' || ev.key === 'Enter') { if (modo === 'battute' && avanti()) ev.preventDefault(); return; }
    if (ev.key === 'Escape') { if (UI.foglioAperto) UI.foglio.altra(); else if (UI.chiudibile) UI.scegli(-1); return; }
    if (/^[1-9]$/.test(ev.key) && UI.sceltaAperta && !UI.foglioAperto) UI.scegli(+ev.key - 1);
  });

  /* gli strumenti di prova, sotto il riquadro */
  function prova6() {
    if (modo !== 'libero') return;
    var r = E.passHours(gioco, partita, 3), ev = r.events;
    tieni(r.game);
    UI.avviso('Strumento di prova: passano tre ore.', 'tempo');
    entra(corrente.id, annota(ev));
  }
  $('prova-ore').addEventListener('click', prova6);
  /* ricominciare butta la partita: lo si chiede due volte */
  var certo = false;
  $('prova-nuova').addEventListener('click', function () {
    if (!certo && !semeUrl) { certo = true; $('prova-nuova').textContent = 'Sicuro? Ricomincia da capo'; setTimeout(function () { certo = false; $('prova-nuova').textContent = 'Nuova partita'; }, 4000); return; }
    conserva = false; cassetto(function (c) { c.removeItem(CHIAVE); }); location.href = location.pathname;
  });
  $('prova-seme').textContent = 'seme ' + seme;

  /* ---------- il ciclo ---------- */
  var ultimo = 0, fermo = false;
  function giroFoto(ora) {
    var dt = ultimo ? Math.min(0.05, (ora - ultimo) / 1000) : 0; ultimo = ora;
    if (!fermo) { aggiorna(dt); disegna(dt); }
    requestAnimationFrame(giroFoto);
  }

  UI.avvia({ attendi: attendi });
  UI.velo(true);
  /* si comincia: da dove si era rimasti, se c'è una partita e chi gioca lo vuole */
  function comincia() {
    var c = conservata();
    function dacapo() { conserva = !semeUrl; salva(); return entra(null); }
    if (!c || (c.aperta && E.view(gioco, c.aperta.game).ending)) return dacapo();
    modo = 'attesa';
    if (!c.aperta) {
      return UI.cartello({ titolo: 'La partita salvata non si apre', testo: c.perche + '\n\nÈ ancora qui: se ricominci la metto da parte, in questo browser, e non si cancella.', pulsante: 'Comincio da capo' }).then(function () {
        var altra = CHIAVE + ':da-parte:' + new Date().toISOString();
        /* se il browser non ha posto per metterla da parte, la partita nuova non si salva: meglio che perdere quella di prima */
        var messa = cassetto(function (s) { s.setItem(altra, c.testo); return s.getItem(altra) === c.testo; });
        if (messa) return dacapo();
        return entra(null);
      });
    }
    var v = E.view(gioco, c.aperta.game);
    return UI.cartello({ titolo: 'Il registro della Santa Rita', testo: 'Eri qui: ' + v.scene.place + ', ' + v.scene.period.split(',')[0] + '.' + (c.aperta.notices.length ? '\n\n' + c.aperta.notices.join(' ') : ''), pulsante: 'Riprendo', altro: 'Comincio da capo' }).then(function (r) {
      if (r === 'altro') return dacapo();
      conserva = true; primaVolta = false; K.palchi.stiva.pagato = c.stiva;
      seme = v.memory.seed; $('prova-seme').textContent = 'seme ' + seme;
      tieni(c.aperta.game);
      return UI.cartello(null).then(function () { return entra(null); });
    });
  }
  comincia().catch(function (e) { console.error(e); });
  requestAnimationFrame(giroFoto);

  /* per le prove: Game.step(0.05), Game.punto('registro'), Game.scegli('leggi'), Game.avanti() */
  window.Game = {
    get modo() { return modo; }, get vista() { return vista; }, get partita() { return partita; }, get scena() { return corrente.id; }, get palco() { return corrente.palco; },
    get tempo() { return tempo; }, io: io, mov: mov, K: K,
    pause: function (v) { fermo = v !== false; },
    step: function (dt, n) { for (var i = 0; i < (n || 1); i++) { aggiorna(dt); disegna(dt); } },
    avanti: function () { return avanti(true); },
    punto: punto, scegli: function (id) { return avvia(scelta(id)); }, ore: prova6, tutte: tutteLeScelte,
    /* da dove si raggiunge ogni scelta: i punti della scena, e «Altro da fare» */
    raggiungibili: function () { var c = contesto(), p = {}; Object.keys(mappa(c)).forEach(function (pid) { p[pid] = idsDi(pid, c); }); return { punti: p, altre: altreScelte().map(function (s) { return s.id; }) }; },
    /* solo per le prove: porta la partita in una scena senza passare dalle regole (gli effetti d'ingresso non si applicano) */
    salta: function (id, fatti) { tieni(E.jumpTo(gioco, partita, id, fatti)); return entra(corrente.id); }
  };
})();
