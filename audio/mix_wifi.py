# Final mix of "Blocky World: Rahasia Sinyal Wi-Fi": the unchanged narration + a synthesized pizzicato score + all
# required SFX, timed to the 23 beats of src/videos/wifi/story.ts. Narration is the reference (-1 dB peak); music sits
# ~-18 dB under it and SFX ~-12 dB. Beat 15 (48.4-52.1 s) is silent except for the voice. Music stops at beat 23 (80.9 s)
# and ends on one soft "ding". Writes public/audio/mix.wav (48 kHz / stereo / 24-bit, 86.6 s).
import os, subprocess, sys
import numpy as np
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from dsp import (SR, ns, tt, dbg, rng, lp, hp, bp, colored, fades, read_wav, write_wav,
                 st, pan, place, integrated, true_peak)

DUR = 86.6
N = ns(DUR)
VOICE_MP3 = os.path.join(ROOT, "public", "voice", "voice.mp3")
CACHE = os.path.join(HERE, "_cache")

# beat spans (s) from AGENTS.md / story.ts
B = {1: (0.0, 3.6), 2: (3.6, 4.7), 3: (4.7, 7.2), 4: (7.2, 11.1), 5: (11.1, 14.4), 6: (14.4, 19.3),
     7: (19.3, 22.7), 8: (22.7, 24.0), 9: (24.0, 28.4), 10: (28.4, 32.3), 11: (32.3, 37.1), 12: (37.1, 40.1),
     13: (40.1, 44.6), 14: (44.6, 48.4), 15: (48.4, 52.1), 16: (52.1, 55.5), 17: (55.5, 58.8), 18: (58.8, 62.1),
     19: (62.1, 66.7), 20: (66.7, 69.8), 21: (69.8, 75.2), 22: (75.2, 80.9), 23: (80.9, DUR)}
SILENT = B[15]

# ------------------------------------------------------------------ synthesis helpers
def dec(n, tau, attack=0.002):
    t = np.arange(n) / SR
    return np.exp(-t / max(tau, 1e-4)) * np.minimum(1.0, t / max(attack, 1e-5))

def tone(f, dur, tau=0.15, f1=None, amp=1.0, h=1.0):
    n = ns(dur); t = np.arange(n) / SR
    ff = f + (f1 - f) * (t / max(dur, 1e-6)) if f1 else f
    x = np.sin(2 * np.pi * ff * t) + h * 0.4 * np.sin(4 * np.pi * ff * t)
    return amp * x * dec(n, tau)

def nz(dur, lo=180, hi=7000, tau=0.12, amp=1.0, seed=0, attack=0.002):
    n = ns(dur); r = rng(seed)
    x = colored(n, r, 0.3)
    if lo: x = bp(x, lo, min(hi, SR / 2 - 100), 2)
    x = x / (np.abs(x).max() + 1e-9)
    return amp * x * dec(n, tau, attack)

def add(*xs):
    n = max(len(x) for x in xs)
    o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o

def arch(n, k=1.0):
    t = np.arange(n) / max(n - 1, 1)
    return np.sin(np.pi * t) ** k

def modal(freqs, dur, tau=0.15, amp=1.0, seed=0):
    n = ns(dur); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        x += np.sin(2 * np.pi * f * t + 6.283 * rng(seed + int(f)).random()) * np.exp(-t / (tau * (500 / f) ** 0.25))
    return amp * x / len(freqs)

def strike(lo=90, hi=40, tau=0.18, amp=1.0, seed=3):
    return add(tone(lo, tau * 3, tau, hi, amp, 1.7), nz(0.06, 200, 2500, 0.02, amp * 0.5, seed))

# ------------------------------------------------------------------ the score
NOTES = {"D": 62, "Eb": 63, "F": 65, "G": 67, "A": 69, "Bb": 70, "C": 72}
CH = [0, -4, 5, 7]  # Dm, Bb, Gm, A (semitone offsets from D)

def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def pizz(f, dur=0.3, amp=1.0, seed=1):
    L = max(2, int(SR / f))
    r = rng(seed)
    b = r.uniform(-1, 1, L)
    b = signal.lfilter([0.5, 0.5], [1.0], b)
    n = ns(dur); out = np.empty(n); i = 0
    while i < n:
        m = min(L, n - i)
        out[i:i + m] = b[:m]
        b = 0.5 * (b + np.roll(b, 1)) * 0.9982
        i += L
    t = np.arange(n) / SR
    out *= np.exp(-t * (4.0 / dur)) * np.minimum(1.0, t / 0.004)
    return amp * out / (np.abs(out).max() + 1e-9)

# (t0, t1, bpm, root midi, pattern, gain) — tempo climbs with the escalation
P = {"light": [0, 7, 12, 7, 3, 10, 12, 7], "high": [12, 7, 0, 7, 15, 10, 7, 3],
     "low": [0, -5, -12, -5], "drive": [0, 0, 7, 0, 3, 3, 10, 3],
     "bounce": [0, 12, 0, 7, 3, 12, 3, 10], "climb": [0, 2, 3, 5, 7, 8, 10, 12],
     "heavy": [0, -12, 0, 7, -5, -12, 0, -5]}
SEC = [(0.0, 4.7, 104, 62, "light", .5), (4.7, 11.1, 108, 62, "drive", .55),
       (11.1, 19.3, 116, 64, "high", .55), (19.3, 22.7, 92, 55, "low", .55),
       (24.0, 28.4, 84, 55, "low", .4), (28.4, 37.1, 128, 62, "drive", .6),
       (37.1, 44.6, 132, 60, "bounce", .55), (44.6, 48.4, 100, 55, "low", .35),
       (52.1, 55.5, 140, 62, "bounce", .55), (55.5, 58.8, 140, 64, "drive", .6),
       (58.8, 62.1, 148, 67, "climb", .55), (62.1, 66.7, 96, 50, "heavy", .65),
       (66.7, 69.8, 88, 45, "heavy", .55), (69.8, 75.2, 120, 57, "bounce", .5),
       (75.2, 80.9, 108, 62, "high", .65)]

def music():
    out = np.zeros((2, N)); seed = 11
    for (t0, t1, bpm, root, pat, gain) in SEC:
        step = 60.0 / bpm / 2
        pat = P[pat]
        k = 0; t = t0
        while t < t1 - 0.05:
            bar = (k // 8) % 4
            f = mtof(root + CH[bar] + pat[k % len(pat)])
            seed += 1
            x = pizz(f, 0.34 if bpm > 120 else 0.5, gain, seed)
            place(out, pan(x, 0.25 * np.sin(k * 0.7)), t, 1.0)
            if k % 8 == 0:  # bass on the bar
                place(out, pan(pizz(mtof(root + CH[bar] - 12), 0.55, gain * 1.1, seed + 7), 0.0), t, 1.0)
            k += 1; t += step
    # a low sustained note as the last sun dies (22.7-24.0)
    place(out, pan(tone(mtof(38), 1.3, 0.7, amp=0.22), 0), B[8][0], 1)
    # beat 23: everything stops, one soft ding
    for i, f in enumerate([1046.5, 2.756 * 1046.5, 5.404 * 1046.5]):
        d = tone(f, 1.6, 0.55, amp=0.14 / (i + 1))
        place(out, pan(d, 0.1), 84.35, 1)
    place(out, pan(pizz(mtof(74), 0.6, 0.35, 99), 0.15), 85.5, 1)
    return out

# ------------------------------------------------------------------ the SFX cue list
def sfx():
    out = np.zeros((2, N)); s = 3

    def put(t, x, p=0.0, g=1.0):
        if SILENT[0] - 0.05 < t < SILENT[1] + 0.05: return
        place(out, pan(x, p), t, g)

    # 1 hook: phone tap, dead-Wi-Fi error blip, room tone
    put(0.55, nz(0.02, 1500, 6000, 0.01, 0.25, 1)); put(0.55, tone(1700, 0.05, 0.02, 1200, 0.1))
    put(2.15, tone(330, 0.22, 0.12, 220, 0.12)); put(2.15, nz(0.02, 1500, 6000, 0.01, 0.2, 2))
    # 2 "kita benerin": toolbox clank + latch
    put(3.85, modal([420, 760, 1310], 0.4, 0.18, 0.16)); put(4.4, strike(120, 55, 0.12, 0.2, 4))
    # 3 hammer vs the wall (kicks at 5.1 / 5.5 / 5.95)
    for t, g in [(4.98, 0.5), (5.38, 0.6), (5.83, 0.35)]:
        put(t, nz(0.22, 300, 3000, 0.09, 0.25, s), 0.1)
    for t, g in [(5.1, 1.0), (5.5, 1.15), (5.95, 0.7)]:
        put(t, strike(105, 38, 0.2, 0.8 * g, s + 1), 0.0); put(t, nz(0.09, 200, 2500, 0.03, 0.5 * g, s + 2))
    put(6.35, nz(0.7, 120, 900, 0.3, 0.4, 9))  # block crumbling
    # 4 neighbour through the hole: knock + pop
    put(7.6, strike(160, 90, 0.1, 0.4, 12), 0.35); put(8.0, nz(0.04, 800, 4000, 0.02, 0.2, 13), 0.35)
    # 5 one-way mirror: screwdriver ratchet, tap, cling
    for i in range(12):
        put(11.35 + i * 0.075, nz(0.02, 2000, 7000, 0.006, 0.14, 20 + i), 0.2)
    put(12.0, strike(220, 140, 0.09, 0.3, 30), 0.15); put(14.05, modal([1180, 1730, 2600], 0.5, 0.2, 0.12), 0.15)
    # 6 the mirror ignites the washing (tapi at 15.4)
    put(15.38, nz(0.5, 600, 6000, 0.22, 0.35, 40), 0.3)
    f = nz(3.9, 300, 4200, 3.5, 0.22, 41, 0.2)
    crack = np.zeros(ns(3.9)); r = rng(42)
    for _ in range(70):
        i = int(r.uniform(0, len(crack) - ns(0.02))); crack[i:i + ns(0.02)] += r.uniform(-1, 1, ns(0.02))
    crack = bp(crack, 900, 6000, 2); crack /= np.abs(crack).max() + 1e-9
    put(15.45, f + 0.5 * crack, -0.35)
    # 7 the dome descends
    put(19.6, tone(44, 2.9, 2.4, 26, 0.5) + nz(2.9, 40, 300, 1.8, 0.4, 50, 0.4), 0.0)
    put(20.3, nz(1.6, 60, 500, 0.9, 0.2, 51, 0.3), -0.4)
    # 8 the last sun edge, then the lights die (23.35)
    put(22.8, modal([1568, 2093, 2637], 0.9, 0.35, 0.1), 0.2)
    # 9 candles in the dark
    for t in (24.15, 24.45, 24.8):
        put(t, nz(0.09, 800, 5000, 0.03, 0.35, s + 20), -0.2)
        put(t, nz(0.35, 150, 900, 0.18, 0.2, s + 21), -0.2)
    # 10 floodlights "klak", staggered, then the electrical hum
    for i, t in enumerate((28.55, 28.68, 28.81, 28.94)):
        put(t, strike(180, 80, 0.08, 0.5, 60 + i), [-0.5, 0.5, -0.3, 0.3][i])
        put(t, nz(0.05, 1200, 6000, 0.02, 0.3, 70 + i), 0.0)
    hum = (tone(120, 3.8, 3.8, amp=0.05, h=0.6) + tone(240, 3.8, 3.8, amp=0.02, h=0.4))
    put(28.95, hum, 0.0)
    # 11 mosquito concert
    for i in range(5):
        t = B[11][0] + 0.4 + i * 0.85
        n = ns(0.8); tt_ = np.arange(n) / SR
        buzz = np.sin(2 * np.pi * (470 + 60 * np.sin(2 * np.pi * 23 * tt_)) * tt_) * dec(n, 0.5, 0.05)
        put(t, buzz * 0.1 + nz(0.8, 2500, 9000, 0.5, 0.05, 80 + i, 0.1), -0.6 + 0.3 * i)
    # 12 ancient frogs
    for i, t in enumerate((37.25, 38.0, 38.55, 39.4)):
        n = ns(0.5); tt_ = np.arange(n) / SR
        cr = np.sin(2 * np.pi * 95 * tt_) * (signal.square(2 * np.pi * 28 * tt_, 0.35) > 0) * dec(n, 0.4, 0.02)
        put(t, bp(cr, 180, 1400, 2) * 0.35, [-0.5, 0.6, -0.2, 0.4][i], 1)
    # 13 croaking breaks the glass (kicks at 40.8 / 41.0)
    n = ns(1.6); glass = np.zeros(n); r = rng(90)
    for _ in range(24):
        f0 = r.uniform(1600, 9000)
        glass += modal([f0, f0 * 1.51, f0 * 2.3], 1.6, r.uniform(0.08, 0.3), 0.06, int(f0))
    glass = add(glass, nz(1.2, 3000, 12000, 0.12, 0.25, 91))
    put(40.8, stone := strike(90, 35, 0.18, 0.5, 92), 0.0)
    put(41.0, glass, 0.1)
    put(41.05, nz(0.8, 2500, 9000, 0.3, 0.12, 93), -0.3)  # tinkle
    # 14 acoustic foam pressed
    for t in (44.85, 45.35, 46.0, 46.6, 47.2):
        put(t, nz(0.16, 400, 1600, 0.06, 0.3, s + 30), 0.0)
        put(t, tone(170, 0.12, 0.05, 80, 0.15), 0.0)
    # 16 LAN cable pulled: ratchet sweep
    for i in range(26):
        put(52.25 + i * 0.105, nz(0.02, 1400, 6000, 0.006, 0.18, 100 + i), 0.25 * np.sin(i))
    put(55.2, nz(0.4, 200, 2000, 0.1, 0.25, 130), 0.1)
    # 17 internet fast, but the cable trips the foot (tapi at 56.1)
    put(55.6, nz(0.12, 200, 1400, 0.04, 0.35, 131), 0.3)
    put(56.1, stone, 0.0)
    put(56.14, modal([520, 880, 1500], 0.6, 0.18, 0.3), 0.3)   # phone thrown
    put(56.4, strike(140, 70, 0.15, 0.4, 132), 0.35)            # toilet lid
    # 18 private satellite: servo whir, lock
    n = ns(1.7); tt_ = np.arange(n) / SR
    servo = (np.sin(2 * np.pi * (300 + 160 * tt_ / 1.7) * tt_) * 0.1) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt_))
    put(59.3, servo + nz(1.7, 800, 4000, 1.4, 0.05, 140, 0.3), 0.3)
    put(60.9, modal([900, 1400, 2100], 0.3, 0.1, 0.18), 0.3)
    # 19 the giant bill shoots up, then the transformer blows (63.3)
    put(62.25, nz(0.9, 300, 5000, 0.5, 0.25, 150, 0.2), 0.0)
    put(62.3, tone(70, 0.8, 0.4, 35, 0.35), 0.0)
    put(63.3, nz(0.9, 40, 9000, 0.35, 0.55, 151), 0.0)
    put(63.3, tone(1600, 0.7, 0.25, 90, 0.35), 0.1)
    put(63.32, strike(70, 25, 0.5, 0.8, 152), 0.0)
    put(63.4, nz(2.0, 50, 600, 1.3, 0.3, 153, 0.3), 0.0)
    # 20 mini reactor: hum, steam, geiger ticks
    n = ns(3.0); tt_ = np.arange(n) / SR
    rh = (np.sin(2 * np.pi * 50 * tt_) + 0.5 * np.sin(2 * np.pi * 100 * tt_)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * tt_))
    put(66.75, rh * 0.1 + nz(3.0, 2000, 10000, 2.8, 0.06, 160, 0.3), 0.0)
    rr = rng(161)
    for _ in range(16):
        put(66.9 + rr.uniform(0, 2.6), nz(0.008, 2500, 9000, 0.003, 0.2, int(rr.integers(999))), rr.uniform(-.6, .6))
    # 21 green tap water (tapi at 71.1)
    put(71.08, tone(900, 0.1, 0.04, 380, 0.2), 0.4)
    for i in range(6):
        put(71.15 + i * 0.33, tone(760 - i * 60, 0.09, 0.03, 320, 0.16), 0.4)
    put(71.6, nz(1.3, 600, 4000, 1.1, 0.24, 170, 0.2), 0.35)  # the tap running green
    put(73.2, nz(0.06, 1200, 6000, 0.02, 0.2, 171), 0.2)       # phone swipe
    # 22 epic wide + the tiny closet: neon klak, far ding
    put(75.4, tone(48, 1.8, 1.6, 30, 0.3), -0.1)
    put(76.4, strike(200, 90, 0.1, 0.4, 180), 0.2); put(76.4, tone(1200, 0.25, 0.12, 1200, 0.06), 0.2)
    put(77.6, tone(1568, 0.5, 0.2, 1568, 0.05), 0.55)
    # 23 reset: Wi-Fi off, data on 5 s, done
    put(81.5, nz(0.02, 1500, 6000, 0.01, 0.25, 190)); put(81.5, tone(1600, 0.05, 0.02, 1100, 0.1))
    put(82.3, nz(0.03, 1200, 5000, 0.01, 0.3, 191)); put(82.3, tone(700, 0.08, 0.03, 500, 0.12))
    put(83.0, nz(0.03, 1200, 5000, 0.01, 0.3, 192)); put(83.0, tone(880, 0.1, 0.04, 660, 0.12))
    return out

# ------------------------------------------------------------------ mix
def voice():
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, "voice48.wav")
    if not os.path.exists(p):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", VOICE_MP3, "-ar", str(SR), "-ac", "2", p], check=True)
    x, sr = read_wav(p)
    assert sr == SR
    out = np.zeros((2, N)); m = min(N, x.shape[1]); out[:, :m] = x[:, :m]
    return out

def rms(x):
    return float(np.sqrt(np.mean(x ** 2) + 1e-20))

def main():
    v = voice()
    v *= 0.891 / (np.abs(v).max() + 1e-9)            # narration: -1 dBFS peak
    vr = rms(v)

    msc = music()
    msc *= vr * dbg(-18) / (rms(msc) + 1e-12)          # music ~-18 dB under the narration
    msc[:, ns(SILENT[0]):ns(SILENT[1])] = 0

    fx = sfx()
    fx *= vr * dbg(-12) / (np.percentile(np.abs(fx), 99.9) + 1e-12)      # SFX ~-12 dB

    mix = v + msc + fx
    mix = fades(mix, 0.01, 0.35)
    # master: -15.5 LUFS integrated, true peak <= -1.2 dBTP (scale only: no clipping distortion)
    mix = msc_and_master(mix)
    out = os.path.join(ROOT, "public", "audio", "mix.wav")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_wav(out, mix, 24)
    print("voice LUFS %.1f  music LUFS %.1f  sfx LUFS %.1f  mix LUFS %.1f  peak %.1f dBTP  %.2f s"
          % (integrated(v), integrated(msc), integrated(fx), integrated(mix), true_peak(mix), mix.shape[1] / SR))

def msc_and_master(x):
    cur = integrated(x)
    if np.isfinite(cur):
        x = x * dbg(-15.5 - cur)
    pk = true_peak(x)  # dBTP
    if pk > -1.2:
        x = x * dbg(-1.2 - pk)
    return x

if __name__ == "__main__":
    main()
