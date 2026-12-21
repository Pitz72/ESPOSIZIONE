# Intro cinematografica di ESPOSIZIONE (Blender)

Cartella dedicata e separata dal resto del repository che contiene il progetto Blender, gli script di generazione, il sonoro sintetizzato e i file video finali della sigla di apertura ufficiale di **ESPOSIZIONE**.

## Idea e regia — *Dal coperto allo scoperto*

La durata complessiva è di **9 secondi** (216 fotogrammi a 24 fotogrammi al secondo, formato panoramico Full HD 1920×1080), girati in un unico piano sequenza continuo senza stacchi:

1. **Al coperto (0,0 – 2,2 s):** una lastra scura d'ardesia levigata emerge dal buio sotto una lama stretta di luce calda, come un otturatore che si apre in camera oscura. La luce radente rivela un reticolo editoriale inciso, i riferimenti dei dati e la curva di probabilità di due dadi a sei facce con il picco sul sette, mentre le undici lettere di *esposizione* salgono dalla pietra dal centro verso i lati.
2. **In vista (2,2 – 4,5 s):** la macchina da presa stringe in macro sulle due *i* senza puntino e sulla *z*. Due dadi fisici tridimensionali a sei facce, con fori concavi veri e facce opposte che sommano a sette, cadono nel fascio di luce, rimbalzano con contatto geometrico esatto sul piano, lasciano onde sottili concentriche (*Traccia*) che si incrociano sull'asse centrale e si fermano esattamente sui due mirini: il dado terracotta mostra **tre**, il dado avorio mostra **quattro** (totale **sette**).
3. **Allo scoperto (4,3 – 6,8 s):** una risalita continua porta la camera fino allo zenit perfetto. I due dadi che dominavano l'inquadratura si rivelano essere i puntini delle due *i* della parola intera. Le quattro squadrette del *Quadro* abbracciano per un attimo il titolo prima di dissolversi insieme agli assi di costruzione; entra al centro il descrittore corsivo *narrative rpg engine* e la luce si apre in modo uniforme.
4. **La firma (6,8 – 9,0 s):** tenuta pulita e nitida sul logotipo ufficiale negativo, seguita da una dissolvenza morbida verso il nero.

## Rispetto del logotipo ufficiale

Lo script legge direttamente e senza modificarlo il file vettoriale ufficiale in `typst/assets/logo/esposizione-centrata-negativo.svg`, seguendo tutte le regole di `typst/assets/logo/USO.md`:

- nessuna ricomposizione con un carattere di sistema: i tracciati di *esposizione* e di *narrative rpg engine* sono importati integralmente dal file ufficiale;
- variante centrata negativa su fondo scuro (consigliata per le schermate di titolo dei giochi);
- il dado del tre è l'unico accento cromatico (terracotta); tutto il resto è in avorio su fondo scuro;
- nel fermo immagine finale i dadi conservano esattamente faccia (tre e quattro, in quest'ordine), posizione e inclinazione originali, con ampio margine libero attorno al marchio (oltre il doppio dell'altezza della lettera *o*).

## Contenuto della cartella

| File | Descrizione |
|---|---|
| `esposizione_intro_1080p.mp4` | Video finale Full HD con audio stereo sincronizzato (H.264 / AAC). |
| `esposizione_intro_1080p_muto.mp4` | Stessa traccia video senza audio, utile per motori di gioco con gestione sonora autonoma. |
| `poster_finale_1080p.png` | Fotogramma finale pulito (n. 192) a piena risoluzione. |
| `audio/esposizione_intro.wav` | Colonna sonora e sound design stereo a 48 kHz sintetizzati proceduralmente. |
| `esposizione_intro.blend` | File di progetto Blender 5.2 pronto da aprire o personalizzare. |
| `costruisci_scena.py` | Script Python che ricostruisce da zero l'intera scena, i dadi, le luci, la camera e il compositor. |
| `genera_audio.py` | Script Python (solo `numpy` e libreria standard) che genera la traccia audio sincronizzata ai fotogrammi. |
| `renderizza.ps1` | Comando unico PowerShell per ricostruire la scena, produrre anteprime o rigenerare i video finali. |

I due video MP4 non sono nel repository: pesano 17 MB, e la storia di un repository pubblico se li porterebbe dietro per sempre. Si rifanno con `.\renderizza.ps1 -Finale`. Quelli renderizzati il 18 dicembre 2026 restano soltanto nella cartella di lavoro.

## Come rigenerare

Servono **Blender 5.2** (o successivo) e **FFmpeg** nel `PATH`. Dalla cartella `intro-blender/`:

```powershell
# 8 fotogrammi chiave di controllo (1280x720)
.\renderizza.ps1 -Anteprima

# Animazione completa 1920x1080 + audio + MP4
.\renderizza.ps1 -Finale

# Solo rigenerazione della traccia audio e nuovo mux video
.\renderizza.ps1 -SoloAudio
```

Le cartelle temporanee `frames/` e `anteprime/` sono escluse dal tracciamento tramite il `.gitignore` locale.
