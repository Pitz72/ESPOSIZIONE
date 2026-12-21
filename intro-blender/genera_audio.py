# -*- coding: utf-8 -*-
"""
ESPOSIZIONE — Sintesi audio procedurale cinematografica (48 kHz, stereo, 16-bit WAV)

Sincronizzata al fotogramma esatto (24 fps, 216 fotogrammi = 9.000 s) con
costruisci_scena.py:
  - Respiro sub-bass scuro (Al coperto)
  - Lama d'aria dell'otturatore che si apre
  - Micro-scatti tipografici e di registro sui dati in emersione
  - Impatti fisici modellati dei due dadi (ceramica terracotta a sinistra, avorio
    a destra) su ardesia levigata, con rimbalzi e doppi tocchi di spigolo:
      * Dado 3: f 70, 84, 92, 97
      * Dado 4: f 82, 96, 104, 109
  - Armonici cristallini sulle onde "Traccia" (quinta giusta La4 / Mi5)
  - Accordo caldo in Re sus2/5 (pad d'archi/piano feltrato) all'apertura zenitale
  - Riverbero di sala tramite convoluzione stereo FFT e normalizzazione a -1.5 dBFS.

Uso:
  python genera_audio.py
  (oppure con il Python interno di Blender: blender --background --python genera_audio.py)
"""

import math
import os
import wave

import numpy as np

QUI = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(QUI, "audio")
OUT_WAV = os.path.join(OUT_DIR, "esposizione_intro.wav")

SR = 48000
FPS = 24.0
N_FRAMES = 216
DUR = N_FRAMES / FPS  # 9.0 s
N = int(round(DUR * SR))


def f2t(frame: float) -> float:
    return (frame - 1.0) / FPS


def pan_gains(pan: float):
    """Panoramica a potenza costante (-1 sinistra, +1 destra)."""
    a = (np.clip(pan, -1.0, 1.0) + 1.0) * 0.25 * math.pi
    return math.cos(a), math.sin(a)


def add_stereo(buf: np.ndarray, t0: float, mono: np.ndarray, pan: float = 0.0, gain: float = 1.0):
    i0 = int(round(t0 * SR))
    if i0 >= N:
        return
    src_start = 0
    if i0 < 0:
        src_start = -i0
        i0 = 0
    count = min(N - i0, len(mono) - src_start)
    if count <= 0:
        return
    gl, gr = pan_gains(pan)
    seg = mono[src_start : src_start + count]
    buf[i0 : i0 + count, 0] += seg * (gain * gl)
    buf[i0 : i0 + count, 1] += seg * (gain * gr)


def smooth_env(t: np.ndarray, t0: float, t1: float) -> np.ndarray:
    x = np.clip((t - t0) / max(1e-6, t1 - t0), 0.0, 1.0)
    return x * x * (3.0 - 2.0 * x)


def pink_noise(length: int, rng: np.random.Generator) -> np.ndarray:
    white = rng.standard_normal(length)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(length, 1.0 / SR)
    scale = 1.0 / np.maximum(freqs, 18.0) ** 0.55
    scale[0] = 0.0
    out = np.fft.irfft(spec * scale, n=length)
    out /= max(1e-9, np.std(out))
    return out


def fft_bandpass(sig: np.ndarray, f_lo: float, f_hi: float) -> np.ndarray:
    spec = np.fft.rfft(sig)
    freqs = np.fft.rfftfreq(len(sig), 1.0 / SR)
    mask = smooth_env(freqs, f_lo * 0.65, f_lo * 1.15) * (1.0 - smooth_env(freqs, f_hi * 0.85, f_hi * 1.45))
    return np.fft.irfft(spec * mask, n=len(sig))


def synth_swept_whoosh(dur: float, f_start: float, f_end: float, rng: np.random.Generator) -> np.ndarray:
    """Soffio d'aria d'otturatore filtrato a bande morbide con sweep di frequenza."""
    m = int(dur * SR)
    t = np.linspace(0.0, dur, m, endpoint=False)
    noise = pink_noise(m, rng)
    # Crossfade tra 4 bande fisse per uno sweep ultra-morbido senza artefatti
    bands = np.geomspace(f_start, f_end, 5)
    out = np.zeros(m)
    u = t / dur
    for k in range(5):
        fc = bands[k]
        bp = fft_bandpass(noise, fc * 0.55, fc * 1.75)
        center = k / 4.0
        w = np.exp(-0.5 * ((u - center) / 0.24) ** 2)
        out += bp * w
    env = np.sin(math.pi * u) ** 1.45
    out *= env
    out /= max(1e-9, np.max(np.abs(out)))
    return out


def synth_micro_tick(freq: float, rng: np.random.Generator) -> np.ndarray:
    """Piccolo scatto meccanico/tipografico di precisione (8-16 ms)."""
    m = int(0.045 * SR)
    t = np.arange(m) / SR
    click = np.sin(2.0 * math.pi * freq * t) * np.exp(-t * 210.0)
    click += 0.5 * np.sin(2.0 * math.pi * freq * 1.63 * t) * np.exp(-t * 320.0)
    burst = rng.standard_normal(m) * np.exp(-t * 680.0) * 0.45
    sig = click + fft_bandpass(burst, 1200.0, 6200.0)
    sig *= smooth_env(t, 0.0, 0.0004)
    sig /= max(1e-9, np.max(np.abs(sig)))
    return sig


def synth_die_hit(modes, thud_hz: float, brightness: float, double_ms: float, rng: np.random.Generator) -> np.ndarray:
    """Impatto fisico di un dado in ceramica/avorio su ardesia levigata."""
    m = int(0.26 * SR)
    t = np.arange(m) / SR

    def single_tap(amp_scale: float, pitch_mul: float):
        s = np.zeros(m)
        # Transiente di contatto (0.8 ms)
        imp = rng.standard_normal(m) * np.exp(-t * (1100.0 / max(0.5, brightness)))
        imp = fft_bandpass(imp, 900.0, 7500.0 * brightness)
        s += imp * 1.25
        # Modi risonanti inarmonici del dado e della pietra
        for i, (hz, amp, decay) in enumerate(modes):
            f_eff = hz * pitch_mul
            # lieve pitch drop all'impatto (fisicamente realistico)
            phase = 2.0 * math.pi * (f_eff * t + 0.018 * f_eff * (1.0 - np.exp(-t * 180.0)) / 180.0)
            s += amp * np.sin(phase) * np.exp(-t * decay)
        # Corpo sordo dell'ardesia
        thud_phase = 2.0 * math.pi * (thud_hz * t + 45.0 * (1.0 - np.exp(-t * 90.0)) / 90.0)
        s += 0.62 * np.sin(thud_phase) * np.exp(-t * 36.0)
        s *= smooth_env(t, 0.0, 0.00035)
        return s * amp_scale

    out = single_tap(1.0, 1.0)
    if double_ms > 0.0:
        sh = int(round(double_ms * 0.001 * SR))
        tap2 = single_tap(0.38, 1.045)
        out[sh:] += tap2[: m - sh]
    out /= max(1e-9, np.max(np.abs(out)))
    return out


def synth_glass_ping(freq: float, dur: float = 2.2) -> np.ndarray:
    """Armonico cristallino tenuissimo per l'onda Traccia."""
    m = int(dur * SR)
    t = np.arange(m) / SR
    s = (
        1.0 * np.sin(2.0 * math.pi * freq * t) * np.exp(-t * 1.85)
        + 0.28 * np.sin(2.0 * math.pi * freq * 2.0 * t) * np.exp(-t * 3.1)
        + 0.09 * np.sin(2.0 * math.pi * freq * 3.01 * t) * np.exp(-t * 4.8)
    )
    s *= smooth_env(t, 0.0, 0.012)
    return s


def synth_felt_note(freq: float, dur: float = 4.2) -> np.ndarray:
    """Nota calda da pianoforte feltrato (armonici morbidi, attacco vellutato)."""
    m = int(dur * SR)
    t = np.arange(m) / SR
    s = np.zeros(m)
    partials = [(1.0, 1.0, 0.72), (2.0004, 0.42, 1.25), (3.0012, 0.16, 1.95), (4.003, 0.055, 2.8)]
    for mult, amp, dec in partials:
        s += amp * np.sin(2.0 * math.pi * freq * mult * t) * np.exp(-t * dec)
        # leggerissimo battimento di corda doppia
        s += (amp * 0.45) * np.sin(2.0 * math.pi * freq * mult * 1.0011 * t + 0.7) * np.exp(-t * (dec * 1.05))
    s *= smooth_env(t, 0.0, 0.018) * (1.0 - smooth_env(t, dur - 0.65, dur))
    s /= max(1e-9, np.max(np.abs(s)))
    return s


def build_hall_ir(dur: float, rng: np.random.Generator) -> np.ndarray:
    """Risposta all'impulso stereo morbida di sala scura/cinema (2.6 s)."""
    m = int(dur * SR)
    t = np.arange(m) / SR
    ir = np.zeros((m, 2))
    # Prime riflessioni discrete per sensazione di spazio reale
    taps = [
        (0.017, 0.34, -0.55), (0.029, 0.28, 0.60), (0.043, 0.24, -0.30),
        (0.061, 0.20, 0.42), (0.083, 0.16, -0.68), (0.109, 0.13, 0.50),
    ]
    for dt, g, p in taps:
        idx = int(dt * SR)
        if idx < m:
            gl, gr = pan_gains(p)
            ir[idx, 0] += g * gl
            ir[idx, 1] += g * gr
    # Coda diffusa filtrata (calda, senza asprezze metalliche)
    for ch in range(2):
        n = rng.standard_normal(m)
        env = smooth_env(t, 0.015, 0.095) * np.exp(-t * 1.95)
        tail = fft_bandpass(n * env, 95.0, 3800.0)
        tail += 0.35 * fft_bandpass(n * (env ** 1.6), 2400.0, 7200.0)
        ir[:, ch] += tail * 0.42
    ir /= max(1e-9, np.sqrt(np.sum(ir * ir))) * 0.65
    return ir


def convolve_stereo(sig: np.ndarray, ir: np.ndarray) -> np.ndarray:
    n_fft = 1 << int(math.ceil(math.log2(len(sig) + len(ir) - 1)))
    out = np.zeros_like(sig)
    for ch in range(2):
        ys = np.fft.irfft(np.fft.rfft(sig[:, ch], n_fft) * np.fft.rfft(ir[:, ch], n_fft), n=n_fft)
        out[:, ch] = ys[: len(sig)]
    return out


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    rng = np.random.default_rng(7)
    t = np.arange(N) / SR

    dry = np.zeros((N, 2), dtype=np.float64)
    wet_send = np.zeros((N, 2), dtype=np.float64)

    # 1. Sub-bass scuro (D1 36.71 Hz + D2 73.42 Hz)
    sub_env = smooth_env(t, 0.0, 2.1) * (0.65 + 0.35 * smooth_env(t, 3.0, 4.9)) * (1.0 - smooth_env(t, 6.9, 8.85))
    sub = (0.58 * np.sin(2.0 * math.pi * 36.71 * t) + 0.42 * np.sin(2.0 * math.pi * 73.42 * t)) * sub_env
    dry[:, 0] += sub * 0.21
    dry[:, 1] += sub * 0.21

    # 2. Respiro otturatore iniziale (f 2..52) e risalita gru (f 96..162)
    w1 = synth_swept_whoosh(2.35, 130.0, 760.0, rng)
    add_stereo(wet_send, f2t(2), w1, pan=-0.12, gain=0.22)
    w2 = synth_swept_whoosh(2.85, 190.0, 1180.0, rng)
    add_stereo(wet_send, f2t(96), w2, pan=0.05, gain=0.21)

    # 3. Micro-scatti tipografici (11 lettere dal centro verso i lati)
    center_idx = 6.0
    for idx in range(11):
        delay_f = abs(idx - center_idx) * 4.4
        f_tick = 18.0 + delay_f
        pan = (idx - 5.0) / 7.5
        freq = 2150.0 + (idx % 4) * 260.0
        tk = synth_micro_tick(freq, rng)
        add_stereo(dry, f2t(f_tick), tk, pan=pan, gain=0.055)
        add_stereo(wet_send, f2t(f_tick), tk, pan=pan, gain=0.045)

    # 4. Impatti fisici dei due dadi
    modes_d3 = [(640.0, 0.55, 58.0), (1380.0, 0.42, 92.0), (2610.0, 0.30, 145.0), (4120.0, 0.18, 220.0)]
    modes_d4 = [(735.0, 0.52, 62.0), (1560.0, 0.44, 98.0), (2980.0, 0.32, 155.0), (4650.0, 0.20, 235.0)]

    for frame, amp, bright, dbl in ((70, 0.90, 1.00, 9.5), (84, 0.46, 1.12, 4.5), (92, 0.22, 1.22, 0.0), (97, 0.09, 1.30, 0.0)):
        hit = synth_die_hit(modes_d3, 112.0, bright, dbl, rng)
        add_stereo(dry, f2t(frame), hit, pan=-0.28, gain=amp * 1.08)
        add_stereo(wet_send, f2t(frame), hit, pan=-0.28, gain=amp * 0.56)

    for frame, amp, bright, dbl in ((82, 0.92, 1.05, 7.8), (96, 0.45, 1.16, 4.0), (104, 0.21, 1.25, 0.0), (109, 0.085, 1.32, 0.0)):
        hit = synth_die_hit(modes_d4, 122.0, bright, dbl, rng)
        add_stereo(dry, f2t(frame), hit, pan=+0.32, gain=amp * 1.12)
        add_stereo(wet_send, f2t(frame), hit, pan=+0.32, gain=amp * 0.58)

    # 5. Armonici cristallini sulle onde "Traccia" (quinta giusta La4 + Mi5)
    add_stereo(wet_send, f2t(70), synth_glass_ping(440.0, 2.5), pan=-0.26, gain=0.14)
    add_stereo(wet_send, f2t(82), synth_glass_ping(659.25, 2.7), pan=+0.30, gain=0.14)

    # 6. Pad caldo di apertura "Allo scoperto" (Re sus2/5: D2, A2, D3, E3, A3, E4)
    pad_notes = [
        (73.42, 0.24, 0.0, -0.05),
        (110.00, 0.22, 0.15, +0.18),
        (146.83, 0.20, 0.30, -0.22),
        (164.81, 0.11, 0.65, +0.32),
        (220.00, 0.16, 0.45, -0.30),
        (329.63, 0.09, 1.10, +0.26),
    ]
    pad_l = np.zeros(N)
    pad_r = np.zeros(N)
    for hz, amp, lag, pan in pad_notes:
        env = smooth_env(t, 3.05 + lag, 5.15 + lag * 0.6) * (1.0 - smooth_env(t, 7.15, 8.90))
        # leggera modulazione organica di battimento (zero vibrazione artificiale)
        tone = (
            0.70 * np.sin(2.0 * math.pi * hz * t)
            + 0.22 * np.sin(2.0 * math.pi * hz * 1.0018 * t + 1.1)
            + 0.08 * np.sin(2.0 * math.pi * hz * 2.0 * t) * smooth_env(t, 4.2, 6.0)
        ) * env * amp
        gl, gr = pan_gains(pan)
        pad_l += tone * gl
        pad_r += tone * gr
    wet_send[:, 0] += pad_l * 0.64
    wet_send[:, 1] += pad_r * 0.64
    dry[:, 0] += pad_l * 0.24
    dry[:, 1] += pad_r * 0.24

    # 7. Due note intime di pianoforte feltrato sul lock-up (3+4=7 -> Re3+La3, descrittore -> Mi4)
    add_stereo(dry, f2t(106), synth_felt_note(146.83, 4.4), pan=-0.10, gain=0.19)
    add_stereo(wet_send, f2t(106), synth_felt_note(146.83, 4.4), pan=-0.10, gain=0.22)
    add_stereo(dry, f2t(109), synth_felt_note(220.00, 4.2), pan=+0.14, gain=0.15)
    add_stereo(wet_send, f2t(109), synth_felt_note(220.00, 4.2), pan=+0.14, gain=0.20)
    add_stereo(wet_send, f2t(136), synth_felt_note(329.63, 3.3), pan=+0.22, gain=0.12)
    add_stereo(wet_send, f2t(162), synth_felt_note(293.66, 2.3), pan=-0.06, gain=0.08)

    # 8. Riverbero di sala stereo
    ir = build_hall_ir(2.6, rng)
    wet = convolve_stereo(wet_send, ir)
    mix = dry + wet * 0.68

    # Rimozione DC, soft-limiting morbido, fade-in/out puliti, normalizzazione -1.5 dBFS
    mix -= np.mean(mix, axis=0, keepdims=True)
    peak_raw = max(1e-9, np.max(np.abs(mix)))
    mix = np.tanh((mix / peak_raw) * 1.15) / math.tanh(1.15)
    mix *= 10.0 ** (-1.5 / 20.0)
    fade = smooth_env(t, 0.0, 0.08) * (1.0 - smooth_env(t, DUR - 0.50, DUR))
    mix *= fade[:, None]

    pcm = np.clip(np.round(mix * 32767.0), -32768, 32767).astype("<i2")
    with wave.open(OUT_WAV, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    print(f"[OK] Audio sintetizzato: {OUT_WAV} ({DUR:.2f}s, {SR} Hz stereo)")


if __name__ == "__main__":
    main()
