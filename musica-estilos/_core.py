"""Nucleo compartilhado das trilhas por estilo (Parte 6 Abrao). Sintese em numpy/scipy; sem foley."""
import os
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import soundfile as sf

SR = 48000
DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71]
T0 = np.concatenate([[0], np.cumsum(DURS)[:-1]])
DUR = 80.0
SIL0, SIL1 = float(T0[12]) - 0.75, float(T0[12])
N = int(DUR * SR) + SR * 8
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def scene(t): return int(np.clip(np.searchsorted(T0, t, 'right') - 1, 0, 14))
def lp(x, fc, o=2): return sosfilt(butter(o, min(fc, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, f1, f2, o=2): return sosfilt(butter(o, [f1, f2], 'band', fs=SR, output='sos'), x)
def ar(n, a, r):
    e = np.ones(n); a = min(int(a * SR), n // 2); r = min(int(r * SR), n // 2)
    if a > 0: e[:a] = np.linspace(0, 1, a)
    if r > 0: e[-r:] = np.linspace(1, 0, r)
    return e
def put(sig, t, gain=1.0, pan=0.0):
    if t >= DUR or gain == 0: return
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += sig[:j - i] * gain * l; R[i:j] += sig[:j - i] * gain * r

# ---------------- instrumentos ----------------
def harp(m, gain=1.0):
    n = int(3.2 * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    k0 = 1 + (m - 40) / 60
    for k in range(1, 8):
        if f * k > 9000: break
        x += np.sin(2 * np.pi * f * k * t + k) / k ** 1.15 * np.exp(-t * (1.0 + .8 * k) * k0)
    x *= np.minimum(1, t / .003); return x * gain * .5
def guitar(m, gain=1.0):
    n = int(2.4 * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for k in range(1, 10):
        if f * k > 7000: break
        x += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (2.2 + 1.6 * k))
    x = lp(x, 3200) + bp(rng.standard_normal(n), 150, 400) * np.exp(-t * 60) * .15
    x *= np.minimum(1, t / .002); return x * gain * .5
def flute(m, dur, gain=1.0):
    n = int((dur + .3) * SR); t = np.arange(n) / SR; f = mtof(m)
    vib = np.minimum(1, np.maximum(0, t - .25) / .4) * .0045 * np.sin(2 * np.pi * 5.1 * t)
    ph = 2 * np.pi * np.cumsum(f * (1 + vib)) / SR
    x = np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph)
    br = bp(rng.standard_normal(n), 2000, 6000) * .05 * (1 + 2 * np.exp(-t * 14))
    return (x + br) * ar(n, .07, .22) * gain * .5
def strings(m, dur, gain=1.0, cut=2000, a=.6, r=.9, trem=0.0):
    n = int((dur + r) * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for dt in (-.13, -.04, .05, .14):
        x += 2 * ((f * 2 ** (dt / 12) * t) % 1) - 1
    x = lp(x, cut) / 4
    if trem: x *= 1 - trem + trem * (.5 + .5 * np.sin(2 * np.pi * 8 * t))
    return x * ar(n, a, r) * gain
def organ(m, dur, gain=1.0):
    n = int((dur + .15) * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for h, a in zip([.5, 1, 2, 3, 4, 6], [.45, 1, .55, .35, .25, .12]):
        if f * h < 9000: x += a * np.sin(2 * np.pi * f * h * t + .2 * h) 
    x *= 1 + .006 * np.sin(2 * np.pi * 4.6 * t)
    x += hp(rng.standard_normal(n), 3000) * np.exp(-t * 90) * .12
    return x / 3 * ar(n, .035, .14) * gain
def choir(m, dur, gain=1.0, vowel='a'):
    n = int((dur + .6) * SR); t = np.arange(n) / SR; f = mtof(m)
    vib = np.minimum(1, np.maximum(0, t - .3) / .5) * .006 * np.sin(2 * np.pi * 5.3 * t)
    x = np.zeros(n)
    for dt in (-.12, 0, .1):
        ph = np.cumsum(f * 2 ** (dt / 12) * (1 + vib)) / SR % 1; x += 2 * ph - 1
    fm = {'a': (800, 1150, 2900), 'o': (500, 900, 2700), 'u': (350, 700, 2600)}[vowel]
    y = sum(bp(x, c * .88, c * 1.12) * a for c, a in zip(fm, (1, .6, .25)))
    y /= (np.abs(y).max() + 1e-9)
    return y * ar(n, .4, .6) * gain * .6
def bell(m, gain=1.0, ring=1.0):
    n = int(7 * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for r_, a, d in zip([.5, 1, 1.19, 1.5, 2, 2.5, 3.2, 4.2], [.6, 1, .7, .5, .5, .25, .15, .1], [.5, .6, .8, 1.0, 1.1, 1.5, 2, 2.6]):
        if f * r_ < 10000: x += a * np.sin(2 * np.pi * f * r_ * t) * np.exp(-t * d / ring)
    x *= np.minimum(1, t / .002); return x * gain * .22
def piano(m, dur, gain=1.0):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    sp = 1 + (m - 36) / 40
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk > 9000: break
        x += np.sin(2 * np.pi * fk * t) / k ** .9 * np.exp(-t * (1.2 + .5 * k) * sp * .6)
    x += lp(rng.standard_normal(n), 2500) * np.exp(-t * 70) * .05
    x *= np.minimum(1, t / .003); x *= np.minimum(1, np.linspace(1, 0, n) * n / (.6 * SR))
    return x * gain * .45
def horn(m, dur, gain=1.0, a=.14):
    n = int((dur + .5) * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for dt in (-.05, .05): x += 2 * ((f * 2 ** (dt / 12) * t) % 1) - 1
    dark, bright = lp(x, 650), lp(x, 2100)
    b = np.clip(t / (dur * .6 + .2), 0, 1) ** 1.5
    return (dark * (1 - b) + bright * b) / 2 * ar(n, a, .4) * gain
def timp(m, gain=1.0):
    n = int(2.8 * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.exp(-t * 18))) / SR) * np.exp(-t * 2.6)
    x += lp(rng.standard_normal(n), 400) * np.exp(-t * 30) * .5
    return x * gain * .8
def drone(m, dur, gain=1.0, a=2.0, r=2.0):
    n = int((dur + r) * SR); t = np.arange(n) / SR; f = mtof(m); x = np.zeros(n)
    for h, am in ((1, 1), (2, .5), (3, .3), (4, .15)):
        x += am * (np.sin(2 * np.pi * (f * h + .5) * t) + np.sin(2 * np.pi * (f * h - .5) * t)) / 2
    x *= 1 + .12 * np.sin(2 * np.pi * .13 * t)
    return x * ar(n, a, r) * gain * .5

# ---------------- composicao ----------------
def chord_events(sections, bar):
    """sections: [(ini, fim, seq, fator_do_compasso)] -> [(t, dur, nome)]"""
    ev = []
    for s0, s1, seq, fac in sections:
        t = s0; k = 0; ln = bar * fac
        while t < s1 - .05:
            d = min(ln, s1 - t)
            if s1 - t - d < 0 and False: pass
            if (s1 - (t + d)) < .3 * ln and (s1 - (t + d)) > 0: d = s1 - t
            ev.append((t, d, seq[k % len(seq)])); t += d; k += 1
    return ev
def walk(scale, t0, t1, beat, durs, seed, lo, hi, rest=.15, steps=(-2, -1, -1, 0, 1, 1, 2, 3, -3), start=None, hold_end=True):
    r = np.random.default_rng(seed); pool = [m for m in scale if lo <= m <= hi]
    i = len(pool) // 2 if start is None else min(range(len(pool)), key=lambda q: abs(pool[q] - start))
    t = t0; out = []
    while t < t1 - .05:
        d = float(r.choice(durs)) * beat; d = min(d, t1 - t)
        if t1 - t - d < .5 * beat: d = t1 - t
        if r.random() > rest:
            i = int(np.clip(i + r.choice(steps), 0, len(pool) - 1)); out.append((t, pool[i], d))
        t += d
    return out

# ---------------- master ----------------
def reverb(x, rt, wet, dark, pre=.02, seed=1):
    r = np.random.default_rng(seed); n = int(rt * 1.3 * SR); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-6.9 * t / rt)
    ir = lp(ir, dark, 1); ir = np.concatenate([np.zeros(int(pre * SR)), ir])
    ir /= np.sqrt((ir ** 2).sum()); return fftconvolve(x, ir)[:len(x)] * wet

def finish(slug, rt=3.0, wet=.35, dark=5000, out_dir=None):
    out_dir = out_dir or os.path.join(os.path.dirname(os.path.abspath(__file__)), slug)
    os.makedirs(out_dir, exist_ok=True)
    l = L + reverb(L, rt, wet, dark, seed=1); r = R + reverb(R, rt, wet, dark, seed=2)
    out = np.stack([l, r], 1)[:int(DUR * SR)]
    out = np.stack([hp(out[:, 0], 28, 2), hp(out[:, 1], 28, 2)], 1)
    i0, i1 = int(SIL0 * SR), int(SIL1 * SR); f = int(.06 * SR)
    out[i0 - f:i0] *= np.linspace(1, 0, f)[:, None]; out[i0:i1] = 0
    fi = int(.35 * SR); out[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(.30 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    out = out / np.abs(out).max() * .7
    sf.write(os.path.join(out_dir, 'mix.wav'), out.astype(np.float32), SR, subtype='PCM_24')
    print(slug, 'ok', out.shape[0] / SR, 's, pico', np.abs(out).max())
