import os
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71]
T0 = np.concatenate([[0], np.cumsum(DURS)[:-1]])
OUT_DUR = 80.0
N = int((OUT_DUR + 8) * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
SIL0, SIL1 = T0[12] - 0.75, T0[12]          # silencio total antes da cena 12

def mtof(m): return 440 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def tt(n): return np.arange(n) / SR
def norm(x): return x / (np.abs(x).max() + 1e-9)
def shape(n, a, r):
    e = np.ones(n); a = int(min(a * SR, n // 2)); r = int(min(r * SR, n // 2))
    if a > 0: e[:a] = np.linspace(0, 1, a)
    if r > 0: e[n - r:] *= np.linspace(1, 0, r)
    return e
def put(sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR)); j = min(N, i + len(sig))
    if j <= i: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += sig[:j - i] * gain * l; R[i:j] += sig[:j - i] * gain * r
def grid(a, b, step): return np.arange(a, b - 1e-9, step)
def saw_ph(ph): return 2 * (ph % 1) - 1

def reverb(rt, mix, lpf=6000):
    global L, R
    n = int(rt * 1.5 * SR); t = tt(n)
    for k in range(2):
        ir = lp(rng.standard_normal(n), lpf) * np.exp(-t * 6.9 / rt)
        ir /= np.sqrt((ir ** 2).sum())
        w = fftconvolve(L if k == 0 else R, ir)[:N]
        if k == 0: wl = w
        else: wr = w
    L = L + wl * mix; R = R + wr * mix

def finish(hiss=0.0):
    """Zera o silencio, emenda a cauda do reverb no inicio (loop), normaliza a 0.7 e grava WAV 24-bit."""
    M = int(OUT_DUR * SR)
    l, r = L.copy(), R.copy()
    if hiss:
        for x in (l, r): x += hp(rng.standard_normal(N), 2500) * hiss
    i0, i1 = int(SIL0 * SR), int(SIL1 * SR); f = 2400
    for x in (l, r):
        x[i0 - f:i0] *= np.linspace(1, 0, f); x[i0:i1] = 0
    out = np.stack([l, r], 1)
    main = out[:M].copy(); tail = out[M:M + 4 * SR]
    main[:len(tail)] += tail                      # o fim ressoa para dentro do comeco
    fo = int(.2 * SR); main[-fo:] *= np.linspace(1, 0, fo)[:, None]
    fi = int(.04 * SR); main[:fi] *= np.linspace(0, 1, fi)[:, None]
    main[i0:i1] = 0
    main *= 0.7 / np.abs(main).max()
    sf.write(os.path.join(HERE, 'mix.wav'), main.astype(np.float32), SR, subtype='PCM_24')
    print('mix.wav', main.shape[0] / SR, 's', 'peak', np.abs(main).max())

# ---------------- instrumentos ----------------
def bowed(m, dur, g=.1, lpf=1500, rel=1.2, a=.5, det=(-.1, 0, .1)):
    n = int((dur + rel) * SR); t = tt(n); f = mtof(m); x = 0
    for dt in det:
        x = x + saw_ph(f * 2 ** (dt / 12) * t * (1 + .0015 * np.sin(2 * np.pi * .3 * t + dt)))
    return norm(lp(x, lpf)) * shape(n, a, rel) * g
def pluck(m, dur=2.4, g=.3, bright=1.0):
    n = int(dur * SR); t = tt(n); f = mtof(m); x = np.zeros(n)
    for k in range(1, 14):
        if f * k > 9000: break
        x += np.sin(2 * np.pi * f * k * t * (1 + .0002 * k * k)) / k ** 1.1 * np.exp(-t * (2.2 + 1.3 * k * bright + f / 120))
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 200) * .05
    x[-400:] *= np.linspace(1, 0, 400)
    return norm(x) * g
def duduk(m, dur, g=.1, vd=.010, rel=.35):
    n = int((dur + rel) * SR); t = tt(n); f = mtof(m)
    ve = np.clip((t - .35) / .6, 0, 1)
    fr = f * (1 + vd * ve * np.sin(2 * np.pi * 5.1 * t)) * (1 - .035 * np.exp(-t * 14))
    ph = np.cumsum(fr) / SR
    amps = [1, .3, .85, .18, .6, .1, .35, .06, .2]
    x = sum(a * np.sin(2 * np.pi * (k + 1) * ph) for k, a in enumerate(amps)) / 3.6
    x = x + .1 * bp(rng.standard_normal(n), 1800, 3800) * np.clip(t * 4, 0, 1)
    return norm(lp(x, 3200)) * shape(n, .09, rel) * g
def tom(p=60, g=.5, dur=1.0):
    n = int(dur * SR); t = tt(n)
    ph = np.cumsum(p * (1 + 1.2 * np.exp(-t * 30))) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-t * 6) + .35 * np.sin(2 * np.pi * ph * 1.58) * np.exp(-t * 9)
    x += lp(rng.standard_normal(n), 700) * np.exp(-t * 60) * .5
    x[-200:] *= np.linspace(1, 0, 200)
    return norm(x) * g
def timp(m, g=.5, dur=3.0):
    n = int(dur * SR); t = tt(n); f = mtof(m) * (1 + .35 * np.exp(-t * 18)); ph = np.cumsum(f) / SR
    x = sum(a * np.sin(2 * np.pi * ph * k) * np.exp(-t * d) for a, k, d in ((1, 1, 1.8), (.5, 1.5, 2.6), (.3, 2, 3.5), (.2, 2.4, 4)))
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 35) * .6
    x[-300:] *= np.linspace(1, 0, 300)
    return norm(x) * g
def organ(m, dur, g=.1, reg=(1, .7, .5, .4, .25, .3, .15), mult=(1, 2, 3, 4, 5, 6, 8), rel=.4, a=.06, trem=.03):
    n = int((dur + rel) * SR); t = tt(n); f = mtof(m); x = 0
    for r_, k in zip(reg, mult):
        if f * k < 10000: x = x + r_ * np.sin(2 * np.pi * f * k * t)
    x = x * (1 + trem * np.sin(2 * np.pi * 5.6 * t))
    x = x + hp(rng.standard_normal(n), 3000) * np.exp(-t * 40) * .15 * np.abs(x).max()
    return norm(x) * shape(n, a, rel) * g
FORM = {'a': [(750, 1, .12), (1150, .5, .12), (2600, .14, .12)], 'o': [(500, 1, .12), (850, .4, .12), (2500, .08, .12)]}
def choir(m, dur, g=.1, v='a', rel=.9, a=.6):
    n = int((dur + rel) * SR); t = tt(n); f = mtof(m); src = 0
    for dt in (-.12, 0, .1):
        fr = f * 2 ** (dt / 12) * (1 + .006 * np.clip((t - .5) / .5, 0, 1) * np.sin(2 * np.pi * (5 + dt * 3) * t + dt * 10))
        src = src + saw_ph(np.cumsum(fr) / SR)
    x = .5 * lp(src, 500)
    for fc, gn, w in FORM[v]: x = x + gn * 3 * bp(src, fc * (1 - w), fc * (1 + w))
    return norm(x) * shape(n, a, rel) * g
def horn(m, dur, g=.1, rel=.35, a=.1):
    n = int((dur + rel) * SR); t = tt(n); f = mtof(m)
    s = saw_ph(f * t) + .6 * saw_ph(f * 1.003 * t)
    sw = np.clip(t / .5, 0, 1)
    x = lp(s, 700) + (lp(s, 2400) - lp(s, 700)) * sw
    return norm(x) * shape(n, a, rel) * g
def piano(m, dur, g=.15):
    n = int((dur + .35) * SR); t = tt(n); f = mtof(m); x = np.zeros(n); d0 = .9 + (m - 40) * .02
    for dtn in (-.0016, .0016):
        for k in range(1, 11):
            fk = f * k * np.sqrt(1 + .0006 * k * k) * (1 + dtn)
            if fk > 10000: break
            x += np.sin(2 * np.pi * fk * t) / k ** 1.15 * np.exp(-t * (d0 + .55 * k))
    x += lp(rng.standard_normal(n), 2500) * np.exp(-t * 70) * .12 * np.abs(x).max()
    e = np.where(t < dur, 1.0, np.exp(-(t - dur) * 22)); e[:100] *= np.linspace(0, 1, 100)
    return norm(x) * e * g
def violin(m, dur, g=.1, rel=.25):
    n = int((dur + rel) * SR); t = tt(n); f = mtof(m)
    ve = np.clip((t - .3) / .5, 0, 1); ph = np.cumsum(f * (1 + .007 * ve * np.sin(2 * np.pi * 5.7 * t))) / SR; x = 0
    for k in range(1, 15):
        if f * k > 9000: break
        x = x + np.sin(2 * np.pi * k * ph) / k ** .9
    x = norm(lp(x, 3500)) + .05 * bp(rng.standard_normal(n), 2500, 5000)
    return norm(x) * shape(n, .1, rel) * g

# ======== ENGRAVING: orgao, cordas graves, coro, trompas, timpano. Re menor -> Re maior no altar, 54 bpm ========
S = T0; BEAT = 60 / 54
CH = {'Dm': [50, 57, 62, 65], 'Bb': [46, 53, 58, 62], 'Gm': [43, 55, 58, 62], 'A': [45, 57, 61, 64], 'F': [53, 57, 60, 65],
      'C': [48, 55, 60, 64], 'Bm': [47, 54, 59, 62], 'D': [50, 57, 62, 66], 'G': [43, 55, 59, 62], 'Asus': [45, 52, 57, 62],
      'X': [38, 39, 44, 50]}
ROOT = {'Dm': 26, 'Bb': 34, 'Gm': 31, 'A': 33, 'F': 29, 'C': 36, 'Bm': 35, 'D': 26, 'G': 31, 'Asus': 33, 'X': 26}
SC = [[('Dm', 0)], [('Bb', 0)], [('Gm', 0)], [('A', 0)], [('Dm', 0)], [('F', 0)], [('C', 0)], [('Gm', 0)], [('A', 0)],
      [('D', 0)], [('G', 0), ('A', 2.8)], [('Bm', 0)], [('X', 0)], [('Asus', 0)], [('Dm', 0)]]
DYN = [.55, .6, .65, .95, .6, .7, .75, .75, .95, 1.3, 1.15, .8, .6, .65, .6]
CHOIR = {0: .35, 3: 1, 5: .5, 8: 1, 9: 1.3, 10: 1.2, 11: .8, 13: .5, 14: .6}
PAN = lambda k: -.5 + (k % 5) * .25
for i, segs in enumerate(SC):
    d = DURS[i]; dy = DYN[i]
    if i == 11: d = SIL0 - S[11] - .1
    for s, (name, off) in enumerate(segs):
        end = segs[s + 1][1] if s + 1 < len(segs) else d
        dur = end - off; t = S[i] + off; ch = CH[name]
        for k, m in enumerate(ch): put(bowed(m, dur, .075 * dy, lpf=1500 if k else 900, rel=1.0, a=.7, det=(-.1, .1, 0, .06)), t, 1, PAN(k))
        put(bowed(ch[0] - 12, dur, .09 * dy, lpf=500, rel=1.0, a=.7), t, 1, 0)
        reed = name == 'X'
        for k, m in enumerate(ch):
            if reed: put(organ(m, dur, .05, reg=(1, .9, .8, .7, .6, .5, .4, .3), mult=(1, 2, 3, 4, 5, 6, 7, 8), a=.5, rel=1.0), t, 1, PAN(k))
            else: put(organ(m, dur, .045 * dy, a=.25, rel=.8), t, 1, PAN(k + 2))
        put(organ(ROOT[name], dur, .13 * (1.2 if reed else dy), reg=(1, .35, .2), mult=(1, 2, 3), a=.4, rel=.9), t, 1, 0)
        if i in CHOIR:
            c = CHOIR[i]
            for k, m in enumerate(ch): put(choir(m, dur, .06 * c, 'a', a=.8), t, 1, PAN(k + 1))
if True:  # coro sombrio em "o" na fome: aglomerado em semitons
    for k, m in enumerate((50, 51, 56)): put(choir(m, 3.0, .05, 'o', a=1.0, rel=.3), S[12] + .1, 1, PAN(k))

# melodia (soprano de coro dobrada por flauta de orgao)
MEL = {0: [(.6, 69, 4.4)], 1: [(.4, 70, 2.4), (3, 69, 2.3)], 2: [(.4, 67, 3.5), (4.1, 65, 3.8)],
       3: [(.3, 69, 2.4), (3.0, 73, 2.4), (5.6, 76, 2.4)], 4: [(.3, 65, 3.5)], 5: [(.3, 69, 3), (3.5, 65, 3.6)],
       6: [(.2, 67, 3.4)], 7: [(.3, 70, 3), (3.6, 67, 3.5)], 8: [(.2, 73, 2.2), (2.6, 76, 1.9)],
       9: [(.2, 78, 2.0), (2.3, 74, 1.8)], 10: [(.1, 79, 2.6), (2.9, 76, 2.9)], 11: [(0, 78, 2.5)],
       13: [(.3, 74, 4.8)], 14: [(.2, 69, 1.6), (1.9, 74, 3.5)]}
for i, ns in MEL.items():
    for o, m, d in ns:
        put(choir(m + 12 if False else m, d, .09 * DYN[i], 'a', a=.35), S[i] + o, 1, .15)
        put(organ(m, d, .05 * DYN[i], reg=(1, .35, .15), mult=(1, 2, 3), a=.12), S[i] + o, 1, -.15)

# trompas
HR = {0: [(.5, [57], 2.2), (2.8, [62], 2.2)], 3: [(.3, [57, 61, 64, 69], 4.5)], 8: [(.2, [57, 61, 64, 69], 3.5)],
      9: [(.1, [50, 57, 62, 66, 69], 3.8)], 10: [(.1, [43, 55, 59, 62, 67], 2.6), (2.9, [45, 57, 61, 64, 69], 2.8)],
      13: [(.5, [62], 3.8)], 14: [(.3, [50, 57], 3.3)]}
for i, ls in HR.items():
    for o, ms, d in ls:
        for k, m in enumerate(ms): put(horn(m, d, .075 * DYN[i]), S[i] + o, 1, -.3 + k * .15)

# timpanos
put(timp(38, .5), S[3]); put(timp(33, .5), S[8]); put(timp(26, .7), S[12] + .05)
for t in grid(S[5], S[8], 2 * BEAT): put(timp(38, .2), t)
for k, t in enumerate(grid(S[9], S[10], .33)): put(timp(38, .3 + .5 * k / 18), t)
put(timp(38, .9), S[9])
for t in grid(S[10], S[11] - .6, BEAT * 2): put(timp(43 if t < S[10] + 2.8 else 33, .35), t)
put(timp(33, .5), S[13] + .1); put(timp(33, .4), S[13] + .9); put(timp(33, .35), S[13] + 1.5)
put(timp(38, .45), S[14]); put(timp(26, .35), S[14] + 2.4, 1, 0)

reverb(4.0, .55, 4500)
finish()
