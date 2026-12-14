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

# ======== SILENT FILM: piano de sala (levemente desafinado), violino, temas por cena. La menor/Do maior, 96 bpm ========
S = T0; BEAT = .625
PC = {'A': 9, 'F': 5, 'D': 2, 'E': 4, 'C': 0, 'G': 7}
IV = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'dim': [0, 3, 6]}
def tri(name):
    r = PC[name[0]]; q = name[1:]
    return 36 + ((r - 36) % 12), [55 + ((r - 55) % 12) + i for i in IV[q]]
SF = [[('Am', 0)], [('F', 0)], [('Dm', 0), ('E7', 4.0)], [('C', 0)], [('Am', 0)], [('C', 0)], [('G', 0)],
      [('Dm', 0), ('E7', 3.8)], [('F', 0), ('G7', 3.0)], [('C', 0)], [('F', 0), ('G7', 2.9), ('C', 4.4)],
      [('Am', 0)], [('Adim', 0)], [('Dm', 0), ('E7', 2.8)], [('Am', 0)]]
STY = ['arp', 'arp', 'arp', 'arp', 'stride', 'stride', 'stride', 'stride', 'stride', 'grand', 'grand', 'arp', 'low', 'trem', 'arp']
DYN = [.7, .75, .8, 1.0, .85, .95, .9, .9, 1.05, 1.3, 1.2, .6, .7, 1.0, .7]
def roll(notes, t, g, spread=.035, dur=2.0, pan=0):
    for k, m in enumerate(notes): put(piano(m, dur, g), t + k * spread, 1, pan + (k - 1.5) * .05)
for i, segs in enumerate(SF):
    d = DURS[i] if i != 11 else SIL0 - S[11] - .05; dy = DYN[i]; sty = STY[i]
    for s, (name, off) in enumerate(segs):
        end = segs[s + 1][1] if s + 1 < len(segs) else d
        t0 = S[i] + off; dur = end - off; b, tr = tri(name)
        if sty == 'arp':
            pat = [b, tr[0], tr[1], tr[2], tr[1], tr[0]]
            for j, t in enumerate(grid(t0, t0 + dur - .05, BEAT / 2)): put(piano(pat[j % 6], .55, .11 * dy * (1.15 if j % 6 == 0 else .85)), t, 1, -.2)
        elif sty in ('stride', 'grand'):
            big = sty == 'grand'
            for j, t in enumerate(grid(t0, t0 + dur - .05, BEAT)):
                k = j % 4
                if k in (0, 2):
                    bn = b if k == 0 else b + 7
                    put(piano(bn, .5, .14 * dy), t, 1, -.3)
                    if big: put(piano(bn + 12, .5, .1 * dy), t, 1, -.2)
                else:
                    for n_ in tr: put(piano(n_, .45, .075 * dy), t, 1, .1)
                    if big:
                        for n_ in tr: put(piano(n_ + 12, .45, .05 * dy), t, 1, .15)
            if big: roll([b] + tr, t0, .1 * dy, dur=2.5)
        elif sty == 'low':
            for j, t in enumerate(grid(t0, t0 + dur - .05, 2 * BEAT)):
                put(piano(b - 12, 1.1, .16), t, 1, -.2); put(piano(b, 1.1, .1), t, 1, -.1)
            for t in grid(t0, t0 + dur - .05, 4 * BEAT): roll([m - 12 for m in tr], t + .6, .09, spread=.09, dur=2.2)
        elif sty == 'trem':
            steps = grid(t0, t0 + dur - .05, BEAT / 4)
            for j, t in enumerate(steps):
                c = (S[i] and (t - S[i]) / DURS[i]) if True else 0
                for n_ in tr[:3]: put(piano(n_ - 12 + (12 if j % 2 else 0), .22, (.045 + .08 * c) * dy), t, 1, .05)
            for t in grid(t0, t0 + dur - .05, BEAT): put(piano(b - 12, .6, .12 * dy), t, 1, -.3)
# rolos de abertura e fecho: acorde de La menor
roll([45, 57, 60, 64], S[0], .12, spread=.05, dur=2.8)
roll([33, 45, 57, 60, 64], S[14] + 2.9, .13, spread=.06, dur=4.0)

# temas (mao direita): (tempo em batidas, nota, duracao em batidas) por cena
MEL = {0: [(0, 76, 3), (3, 72, 1), (4, 71, 1.5), (5.5, 69, 3)],
       1: [(0, 72, 2), (2, 69, 1), (3, 72, 1.5), (4.5, 77, 2), (6.5, 76, 2)],
       2: [(0, 74, 2), (2, 77, 1.5), (3.5, 76, 1), (4.5, 74, 1.8), (6.5, 76, 2), (8.5, 80, 2), (10.5, 71, 2.4)],
       3: [(0, 72, 1), (1, 76, 1), (2, 79, 1), (3, 84, 2.5), (5.5, 83, 1), (6.5, 81, 1), (7.5, 79, 2), (9.5, 84, 3.3)],
       4: [(0, 72, 1), (1, 76, 1), (2, 81, 2), (4, 79, 1), (5, 76, 1.6)],
       5: [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2, 79, 1), (3, 76, .5), (3.5, 74, .5), (4, 72, 1), (5, 74, 1), (6, 76, 2), (8, 79, 1), (9, 76, 1), (10, 72, 1.5)],
       6: [(0, 79, 1), (1, 83, 1), (2, 81, 1), (3, 79, 1), (4, 74, 1.9)],
       7: [(0, 74, 1), (1, 77, 1), (2, 76, 2), (4, 69, 1), (5, 72, 1), (6, 76, 1), (7, 80, 1), (8, 71, 1.5), (9.5, 76, 2)],
       8: [(0, 77, 2), (2, 81, 1.5), (3.5, 84, 1.5), (5, 83, 2.3)],
       9: [(0, 84, 2), (2, 79, 1), (3, 76, 1), (4, 79, 2.6)],
       10: [(0, 77, 1.5), (1.5, 81, 1.5), (3, 84, 1.7), (4.7, 83, 1.5), (6.2, 84, 3.2)],
       11: [(0, 76, 1.5), (1.5, 72, 1.5), (3, 69, 1.7)],
       13: [(0, 74, 1.5), (1.5, 77, 1.5), (3, 81, 1.5), (4.5, 80, 4.2)],
       14: [(0, 76, 2), (2, 72, 1), (3, 69, 2.9)]}
VIO = {3, 8, 9, 10, 14}
for i, ns in MEL.items():
    for bt, m, bd in ns:
        t = S[i] + bt * BEAT; d = bd * BEAT * .95
        if i == 11: d = min(d, SIL0 - t - .15)
        put(piano(m, d, .17 * DYN[i]), t, 1, .15)
        if i in (9, 10): put(piano(m - 12, d, .09 * DYN[i]), t, 1, .05)
        if i in VIO: put(violin(m, d, .1 * DYN[i]), t + .02, 1, -.1)

reverb(.55, .16, 7000)
finish(hiss=.0022)
