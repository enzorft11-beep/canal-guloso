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

# ======== WOODCUT: tambores de pele, duduk, corda dedilhada seca, bordao grave. Modo re frigio/dorico, 60 bpm ========
S = T0
# bordao (arco grave) por secao
def drone(a, b, notes, g=.07, first=False):
    for m, k in notes: put(bowed(m, b - a, g * k, lpf=650, rel=1.5, a=.3 if first else 1.4), a, 1, -.2 + (m % 7) * .07)
drone(S[0], S[4], [(38, 1), (45, .7), (50, .4)], first=True)
drone(S[4], S[9], [(38, 1), (45, .7), (50, .4), (57, .25)])
drone(S[9], S[11], [(38, 1), (45, .8), (50, .6), (54, .5), (57, .5)], g=.085)
drone(S[11], SIL0 - .05, [(38, 1), (45, .6)])
drone(S[12], S[13], [(26, 1.2), (38, .8), (39, .45), (44, .35)], g=.075)
drone(S[13], S[14], [(38, 1), (45, .7), (46, .4)])
drone(S[14], 80, [(38, 1), (45, .8), (50, .5)])

# tambores
for i in range(4):
    put(tom(55, .9), S[i]); put(tom(70, .35), S[i] + 1.0, 1, .2)
for k, off in enumerate((2, 4, 5.5, 6.5, 7.3)): put(tom(62 + k * 3, .25 + k * .1), S[3] + off, 1, -.2)
for t in grid(S[4], S[9], 1.0):
    k = int(round(t - S[4])) % 4
    put(tom([55, 75, 60, 75][k], [.8, .35, .55, .35][k]), t, 1, [0, .3, -.1, .3][k])
for t in grid(S[9], S[11], 1.0):
    k = int(round(t - S[9])) % 2
    put(tom(52, .9 if k == 0 else .6), t); put(tom(95, .28), t + .5, 1, .3)
put(tom(45, 1.0, 1.4), S[9], 1, 0)
put(tom(55, .6), S[11]); put(tom(60, .4), S[11] + 2.0)
put(tom(40, 1.1, 1.8), S[12] + .05)
t, i = S[13] + .2, 0
while t < S[14] - .4:
    put(tom(58, .7), t); put(tom(72, .45), t + .28, 1, .2); t += 1.0 - .07 * i; i += 1
put(tom(55, .7), S[14]); put(tom(55, .4), S[14] + 1.2); put(tom(50, .6), S[14] + 2.4)

# corda dedilhada seca
for i in range(4):
    put(pluck(38, 3, .45), S[i] + .02); put(pluck(45, 2.5, .25), S[i] + 2.0, 1, .2)
put(pluck(50, 2, .25), S[2] + 4.0, 1, -.2)
for k, m in enumerate((57, 62, 65, 69, 72, 74)): put(pluck(m, 2.0, .24), S[3] + .6 + k * .8, 1, -.4 + k * .16)
P1 = [50, 57, 62, 57, 50, 57, 65, 57]; P2 = [50, 57, 63, 57, 50, 56, 63, 56]; P3 = [50, 57, 66, 57, 50, 57, 69, 57]
for j, t in enumerate(grid(S[4], S[9], .5)):
    P = P2 if S[7] <= t < S[8] else P1
    put(pluck(P[j % 8], 1.1, .22 if j % 4 == 0 else .13), t, 1, .35 if j % 2 else -.35)
for j, t in enumerate(grid(S[9], S[11], .5)):
    put(pluck(P3[j % 8], 1.2, .3 if j % 4 == 0 else .17), t, 1, .35 if j % 2 else -.35)
for j, t in enumerate(grid(S[9], S[11], 1.0)): put(pluck([74, 78, 81, 78][j % 4], 1.5, .17), t + .25, 1, .5)
for k, m in enumerate((50, 57, 62)): put(pluck(m, 1.6, .2), S[11] + k * 1.0)
put(pluck(26, 3, .45), S[12] + .05)
put(pluck(38, 3.5, .4), S[14] + .02)
for k, m in enumerate((50, 57, 62)): put(pluck(m, 1.8, .3), S[14] + .3 + k * 1.0, 1, .1)

# duduk (inicio rel, nota, dur) por cena
ML = {0: [(.4, 69, 3.0), (3.5, 67, 1.8)], 1: [(.3, 65, 2.2), (2.8, 67, 1.0), (3.9, 65, 1.4)],
      2: [(.2, 62, 2.0), (2.4, 65, 1.4), (3.9, 69, 3.8)], 3: [(.3, 69, 1.8), (2.2, 72, 1.8), (4.1, 74, 3.5)],
      4: [(.2, 62, 1.8), (2.2, 65, 1.6)], 5: [(0, 62, 1), (1.2, 65, .8), (2.1, 67, 1.5), (3.8, 65, .9), (5, 62, 2)],
      6: [(0, 67, 1.5), (1.8, 69, 1.8)], 7: [(.3, 63, 2.2), (2.8, 62, 1.8), (5, 65, 2)], 8: [(.2, 69, 2.0), (2.5, 74, 2.0)],
      9: [(0, 74, 1.0), (1.2, 78, 1.4), (2.8, 76, 1.2)], 10: [(0, 78, 1.6), (1.8, 76, 1.4), (3.4, 74, 2.8)],
      11: [(.2, 69, 2.0)], 12: [(.2, 51, 2.8)], 13: [(.3, 62, 1.3), (1.8, 65, 1.2), (3.2, 69, 2.2)],
      14: [(.2, 69, 1.0), (1.4, 67, .9), (2.5, 62, 3.0)]}
for i, notes in ML.items():
    for o, m, d in notes:
        put(duduk(m, d, .5 if i < 9 or i > 10 else .6, vd=.02 if i == 12 else .010), S[i] + o, 1, .1)
        if i in (3, 9, 10): put(duduk(m - 12, d, .3), S[i] + o, 1, -.3)

reverb(.9, .18, 5000)
finish(hiss=0.0)
