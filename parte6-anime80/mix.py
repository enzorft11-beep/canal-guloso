"""Original score for Abrão (Parte 6), synthesized in numpy: string pad, FM electric piano, FM bell,
analog arpeggio, soft slap bass, light drum machine, synth brass. No sound effects (user's choice).
84 bpm; sections follow story.js. Writes out/mix.wav (48 kHz stereo)."""
import os, json
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71]
T0 = np.concatenate([[0], np.cumsum(DURS)[:-1]]); DUR = float(sum(DURS))
N = int(DUR * SR) + SR
BPM = 84; BEAT = 60 / BPM; BAR = 4 * BEAT
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, d, s, r, sus_len):
    a, d, r = int(a * SR), int(d * SR), int(r * SR); sl = max(0, int(sus_len * SR) - a - d)
    return np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, s, max(d, 1)), np.full(sl, s), np.linspace(s, 0, max(r, 1))])[:n] if n else None
def put(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += sig[:j - i] * gain * l; R[i:j] += sig[:j - i] * gain * r
def lp(x, fc, order=2): return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)

def pad(m, dur, gain=.05):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for dt in (-.11, 0, .09):
        ph = (f * 2 ** (dt / 12) * t) % 1; x += 2 * ph - 1
    x = lp(x, 1900); e = np.ones(n)
    a, r = int(.9 * SR), int(1.5 * SR); e[:a] = np.linspace(0, 1, a); e[-r:] = np.linspace(1, 0, r)
    return x * e * gain
def epiano(m, dur, gain=.12):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; f = mtof(m)
    idx = 1.6 * np.exp(-t * 4) + .25; mod = np.sin(2 * np.pi * f * t) * idx
    tine = np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 30) * .25
    x = np.sin(2 * np.pi * f * t + mod) + tine
    e = np.exp(-t * 1.6); e[:200] *= np.linspace(0, 1, 200); r = int(.3 * SR); e[-r:] *= np.linspace(1, 0, r)
    return x * e * gain
def bell(m, gain=.07):
    n = int(3.5 * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * np.exp(-t * 2.5))
    e = np.exp(-t * 1.4); e[:100] *= np.linspace(0, 1, 100); return x * e * gain
def arp(m, gain=.045):
    n = int(.22 * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sign(np.sin(2 * np.pi * f * t)) * .6 + (2 * ((f * t) % 1) - 1) * .4
    x = lp(x, 2600) * np.exp(-t * 14); return x * gain
def bass(m, dur, gain=.16):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .18 * np.sin(6 * np.pi * f * t)
    x += np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 40) * .6   # slap pop
    e = np.exp(-t * 2.5); e[:60] *= np.linspace(0, 1, 60); e[-300:] *= np.linspace(1, 0, 300); return x * e * gain
def kick(gain=.35):
    n = int(.35 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * gain
def snare(gain=.16):   # gated: noise body cut sharp
    n = int(.24 * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 900) * .7 + np.sin(2 * np.pi * 190 * t) * .5
    e = np.ones(n); e[int(.18 * SR):] = np.linspace(1, 0, n - int(.18 * SR)); e *= np.exp(-t * 6)
    return x * e * gain
def hat(gain=.03):
    n = int(.05 * SR); t = np.arange(n) / SR; return hp(rng.standard_normal(n), 7000) * np.exp(-t * 80) * gain
def brass(notes, dur, gain=.06):
    n = int((dur + .5) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notes:
        for dt in (-.07, .07):
            ph = (mtof(m) * 2 ** (dt / 12) * t) % 1; x += 2 * ph - 1
    fenv = 600 + 3400 * np.exp(-t * 3)
    y = np.zeros(n); blk = 2400
    for i in range(0, n, blk): y[i:i + blk] = lp(x[i:i + blk], float(fenv[i]))   # stepped filter sweep
    e = np.ones(n); a = int(.04 * SR); e[:a] = np.linspace(0, 1, a); r = int(.5 * SR); e[-r:] = np.linspace(1, 0, r)
    return y * e * gain

# chords as MIDI (root-position voicings with 7ths/9ths)
CH = {
    'Dmaj9': [50, 57, 61, 64, 66], 'Bm9': [47, 54, 57, 61, 62], 'Gmaj7': [43, 50, 54, 57, 59], 'A69': [45, 52, 54, 57, 59],
    'F#m7': [42, 49, 52, 56, 57], 'Em9': [40, 47, 50, 54, 55], 'Asus': [45, 52, 55, 57, 62], 'Gmaj9': [43, 50, 54, 57, 59, 62],
    'D/F#': [42, 50, 54, 57, 61], 'Bmadd9': [47, 54, 59, 61, 62],
}
def chord_at(t):
    if t < T0[4]: seq = ['Dmaj9', 'Bm9', 'Gmaj7', 'A69']; base = 0
    elif t < T0[9]: seq = ['Gmaj7', 'A69', 'F#m7', 'Bm9']; base = T0[4]
    elif t < T0[11]: seq = ['Gmaj9', 'D/F#', 'Em9', 'Asus']; base = T0[9]
    elif t < T0[14]: seq = ['Bmadd9', 'Gmaj7']; base = T0[11]
    else: seq = ['Dmaj9']; base = T0[14]
    k = int((t - base) // (BAR * (2 if t < T0[4] else 1)))
    return CH[seq[k % len(seq)]]

SIL0, SIL1 = T0[12] - .75, T0[12]   # one beat of true silence before "Houve fome"
def gate(t): return not (SIL0 <= t < SIL1)

# —— pad through the whole film (changes every 2 bars in the night section, every bar after) ——
t = 0.0
while t < DUR:
    step = BAR * (2 if t < T0[4] else 1)
    if t < T0[12] - .75 or t >= T0[12]:
        dur = min(step, (SIL0 - t) if t < SIL0 else step)
        for m in chord_at(t):
            if m >= 48: put(pad(m, dur, .028 if T0[11] <= t < T0[14] else .036), t, 1, -.3 + (m % 5) * .15)
    t += step

# —— FM electric piano: night and altar sections, gentle syncopated comping ——
for t in np.arange(0, DUR, BAR):
    if t < T0[4] or T0[9] <= t < T0[11] or t >= T0[14]:
        for k, off in enumerate([0, 1.5 * BEAT, 2.5 * BEAT]):
            for m in chord_at(t)[1:4]: put(epiano(m + 12, BEAT * 1.4, .05), t + off, 1, .2)
# —— brass hits: the first title, the promise, the altar ——
put(brass([62, 66, 69, 73], 1.2, .05), T0[0] + 1.9, 1, 0)
put(brass([62, 67, 71, 74], 2.0, .045), T0[3] + .02, 1, 0)
put(brass([67, 71, 74, 78], 3.5, .06), T0[9] + .05, 1, 0)
# —— FM bells: stars lighting up (promise) and the loop ——
for k in range(16): put(bell([74, 78, 81, 83, 86][k % 5], .035), T0[3] + .4 + k * BEAT / 2, 1, -.6 + (k % 5) * .3)
for k in range(5): put(bell([74, 78, 81, 85, 86][k], .04), T0[14] + .3 + k * BEAT, 1, .3)
put(bell(86, .05), T0[8] + .1, 1, .2)
# —— road: arpeggio, slap bass, light drum machine ——
for t in np.arange(T0[4] + BAR, T0[11], BEAT / 4):
    ch = chord_at(t); i = int(round((t - T0[4]) / (BEAT / 4)))
    put(arp(ch[1:][i % 4] + 12, .03), t, 1, .5 if i % 2 else -.5)
for t in np.arange(T0[4], T0[11], BEAT):
    b = int(round((t - T0[4]) / BEAT)); ch = chord_at(t)
    if b % 2 == 0 or b % 4 == 3: put(bass(ch[0] - 12 + (7 if b % 4 == 3 else 0), BEAT * .9, .13), t, 1, 0)
    if t >= T0[5]:
        if b % 4 in (0, 2): put(kick(.28), t)
        if b % 4 in (1, 3): put(snare(.1), t, 1, .1)
        put(hat(.025), t + BEAT / 2, 1, .3)
# —— loop: last bar resolves on the opening chord, so the end flows back into the start ——

# reverb (short room + long hall), master
ir_n = int(2.2 * SR); tt = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-tt * 2.6); irR = rng.standard_normal(ir_n) * np.exp(-tt * 2.6)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
wl = fftconvolve(L, irL)[:N]; wr = fftconvolve(R, irR)[:N]
L2, R2 = L + wl * .35, R + wr * .35
# silence beat: hard mute (including tails) then the pad re-enters
i0, i1 = int(SIL0 * SR), int(SIL1 * SR)
for x in (L2, R2): x[i0 - 2400:i0] *= np.linspace(1, 0, 2400); x[i0:i1] = 0
# fade in at the start (CRT power-on) and keep the end open for the loop
fi = int(.4 * SR); L2[:fi] *= np.linspace(0, 1, fi); R2[:fi] *= np.linspace(0, 1, fi)
out = np.stack([L2, R2], 1)[:int(DUR * SR)]
fo = int(.25 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
pk = np.abs(out).max(); out = out / pk * .7
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), out.astype(np.float32), SR, subtype='PCM_24')
print('mix', out.shape[0] / SR, 's')
