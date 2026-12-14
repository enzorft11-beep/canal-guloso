"""Trilha original sintetizada em numpy (sem efeitos sonoros). 80,0 s, 48 kHz estereo, WAV 24-bit, pico 0,7.
Secoes seguem as cenas de story.js; silencio total de 0,75 s antes da cena 12; final resolve no acorde de abertura."""
import os, re, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71]
E = np.concatenate([[0], np.cumsum(DURS)]); T0 = E[:-1]      # E[i] = inicio da cena i
TOTAL = 80.0
SIL0, SIL1 = float(E[10] - .75), float(E[10])
N = int(TOTAL * SR) + 3 * SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def nm(s):
    g = re.match(r'([A-G])([#b]?)(-?\d)', s)
    return 12 * (int(g[3]) + 1) + NOTE[g[1]] + (1 if g[2] == '#' else -1 if g[2] == 'b' else 0)
def mel(s):
    tk = s.split(); out = []; b = 0.0
    for i in range(0, len(tk), 2):
        d = float(tk[i + 1])
        if tk[i] != 'r': out.append((b, nm(tk[i]), d))
        b += d
    return out
def put(sig, t, g=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i or i < 0: return
    a = (pan + 1) * np.pi / 4
    L[i:j] += sig[:j - i] * g * np.cos(a); R[i:j] += sig[:j - i] * g * np.sin(a)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def grid(t0, t1, bar0):
    nb = max(1, int(round((t1 - t0) / bar0))); return nb, (t1 - t0) / nb
def add(m, parts, ln, g=1.0, atk=.004, bend=0.0, bk=25, rel=.01):
    n = int(ln * SR); t = np.arange(n) / SR; f = mtof(m) * 2 ** (bend * np.exp(-t * bk) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(n)
    for r, a, d in parts:
        if mtof(m) * r < 18000: x += a * np.sin(ph * r) * np.exp(-t * d)
    x *= np.minimum(1, t / atk); k = int(rel * SR); x[-k:] *= np.linspace(1, 0, k); return x * g
def sus(m, dur, parts, g=1.0, att=.05, rel=.12, vib=.004, vf=5.3, vd=.3, breath=0.0, lpf=None, bend=0.0):
    n = int((dur + rel) * SR); t = np.arange(n) / SR
    f = mtof(m) * (1 + vib * np.sin(2 * np.pi * vf * t) * np.minimum(1, t / max(vd, 1e-3))) * 2 ** (bend * np.exp(-t * 12) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(n)
    for r, a in parts: x += a * np.sin(ph * r)
    e = np.minimum(1, t / att); ri = int(dur * SR)
    if ri < n: e[ri:] *= np.linspace(1, 0, n - ri)
    if breath: x += bp(rng.standard_normal(n), 1500, 6000) * breath
    if lpf: x = lp(x, lpf)
    return x * e * g
def drone(m, dur, g=1.0, att=1.0, rel=1.2, lpf=900):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.003 * t) + .3 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * 1.002 * t)
    e = np.minimum(1, t / att); ri = int(dur * SR)
    if ri < n: e[ri:] *= np.linspace(1, 0, n - ri)
    return lp(x, lpf) * e * g
def wood(f=900, g=1.0, ln=.2):
    n = int(ln * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * (1 + .12 * np.exp(-t * 60)) * t) * np.exp(-t * 34) + bp(rng.standard_normal(n), 1200, 4000) * np.exp(-t * 180) * .25
    return x * g
def finish(slug, rt=2.0, wet=.3, lpf=6500):
    n = int(rt * SR); t = np.arange(n) / SR; irs = []
    for _ in range(2):
        ir = lp(rng.standard_normal(n) * np.exp(-t * 6.9 / rt), lpf); k = int(.012 * SR); ir[:k] *= np.linspace(0, 1, k)
        irs.append(ir / np.sqrt((ir ** 2).sum()))
    l = L + fftconvolve(L, irs[0])[:N] * wet; r = R + fftconvolve(R, irs[1])[:N] * wet
    i0, i1 = int(round(SIL0 * SR)), int(round(SIL1 * SR)); k = int(.04 * SR); k2 = int(.006 * SR)
    for x in (l, r):
        x[i0 - k:i0] *= np.linspace(1, 0, k); x[i0:i1] = 0; x[i1:i1 + k2] *= np.linspace(0, 1, k2)
    o = np.stack([l, r], 1)[:int(TOTAL * SR)]
    o = np.stack([hp(o[:, 0], 28, 1), hp(o[:, 1], 28, 1)], 1)
    fi = int(.2 * SR); fo = int(.25 * SR)
    o[:fi] *= np.linspace(0, 1, fi)[:, None]; o[-fo:] *= np.linspace(1, 0, fo)[:, None]
    o = o / np.abs(o).max() * .7
    os.makedirs(os.path.join(HERE, '..', slug), exist_ok=True)
    out = os.path.join(HERE, 'mix.wav'); sf.write(out, o, SR, subtype='PCM_24')
    print('mix', len(o) / SR, 's  peak', np.abs(o).max(), '->', out)
# ===== POPUP: livro pop-up. Valsa de caixinha de musica; celesta, pizzicato, clarinete, fagote; um tema por pagina (cena) =====
CH = {'C': (0, [0, 4, 7]), 'G': (7, [0, 4, 7]), 'F': (5, [0, 4, 7]), 'Am': (9, [0, 3, 7]), 'Dm': (2, [0, 3, 7]), 'Em': (4, [0, 3, 7]),
      'E7': (4, [0, 4, 7, 10]), 'E': (4, [0, 4, 7]), 'A7': (9, [0, 4, 7, 10]), 'D': (2, [0, 4, 7])}
def cel(m, g=1): return add(m, [(1, 1, 3), (2, .3, 5), (3, .12, 7), (4.02, .2, 8)], 2.0, g, .002)
def box(m, g=1): return add(m + 12, [(1, 1, 7), (2.76, .4, 12), (5.4, .2, 18)], .7, g, .001)
def pizz(m, g=1): return lp(add(m, [(k, 1 / k, 12 + 4 * k) for k in range(1, 7)], .4, g, .001), 4000)
def clar(m, d, g=1): return sus(m, d, [(1, 1), (3, .42), (5, .22), (7, .1), (9, .05)], g, att=.05, rel=.08, vib=.004, vd=.4, breath=.012, lpf=3500)
def bsn(m, d, g=1): return sus(m, d, [(k, 1 / k ** .9) for k in range(1, 11)], g, att=.04, rel=.08, vib=.003, vd=.5, breath=.01, lpf=1300)
def tri(g=1):
    n = int(.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 5200 * t) * np.exp(-t * 9) * g * .5
def tones(name):
    pc, iv = CH[name]; base = 55 + (pc - 7) % 12; return [base + i for i in iv], 43 + (pc - 7) % 12
# cena: (acordes, melodia por compasso, lead, comp, caixinha, madeira, fagote, ganho)
SC = {
 0: ('C G F C', ['E5 1 G5 1 C6 1', 'B5 2 D6 1', 'A5 1 C6 1 A5 1', 'G5 3'], 'cel', 'oom', 1, 0, 0, .7),
 1: ('Am Dm E7 Am', ['A4 2 C5 1', 'D5 1 F5 1 E5 1', 'E5 2 G#4 1', 'A4 3'], 'clar', 'oom', 0, 0, 1, .7),
 2: ('F C G C F G', ['C5 1 F5 1 A5 1', 'G5 2 E5 1', 'D5 1 G5 1 B5 1', 'C6 3', 'A5 1 F5 1 A5 1', 'G5 3'], 'clar', 'waltz', 0, 1, 1, .85),
 3: ('C Am F G C G', ['G5 1 C6 1 E6 1', 'D6 2 C6 1', 'A5 1 C6 1 F6 1', 'E6 2 D6 1', 'C6 1 E6 1 G6 1', 'G6 3'], 'cel', 'waltz', 1, 0, 1, .9),
 4: ('Am Dm E7', ['E5 2 C5 1', 'D5 2 F5 1', 'E5 3'], 'clar', 'oom', 0, 0, 1, .7),
 5: ('C F C G C F', ['C5 1 E5 1 G5 1', 'A5 2 F5 1', 'G5 1 E5 1 C5 1', 'D5 2 G4 1', 'E5 1 G5 1 C6 1', 'A5 1 G5 1 F5 1'], 'clar', 'waltz', 1, 1, 1, .9),
 6: ('G D G', ['B4 1 D5 1 G5 1', 'F#5 2 A5 1', 'G5 3'], 'clar', 'waltz', 0, 1, 1, .9),
 7: ('Am E Am Dm E Am', ['A4 1 C5 1 E5 1', 'E5 2 G#4 1', 'A4 1 C5 1 E5 1', 'D5 1 F5 1 A5 1', 'B4 2 G#4 1', 'A4 3'], 'bsn', 'waltz', 0, 1, 0, .85),
 8: ('C G C F', ['G5 1 C6 1 E6 1', 'D6 2 B5 1', 'C6 1 E6 1 G6 1', 'A5 3'], 'cel', 'oom', 1, 0, 1, .9),
 9: ('F C G', ['F4 1 A4 1 C5 1', 'C5 1 E5 1 G5 1', 'D5 1 G5 1 B5 1'], 'pizz', 'waltz', 1, 1, 1, 1.0),
 10: ('F C G Am C', ['A5 1 C6 1 F6 1', 'E6 2 C6 1', 'D6 1 B5 1 G5 1', 'C6 2 A5 1', 'C6 3'], 'cel', 'waltz', 1, 1, 1, 1.1),
 11: ('Am Dm', ['E5 1 D5 1 C5 1', 'A4 3'], 'clar', 'oom', 0, 0, 1, .6),
 13: ('Dm A7 Dm A7', ['D5 1 F5 1 A5 1', 'G5 2 F5 1', 'D5 1 F5 1 A5 1', 'C#6 2 r 1'], 'cel', 'oom', 1, 0, 1, .75),
 14: ('C G C', ['E5 1 G5 1 C6 1', 'B5 2 G5 1', 'C6 3'], 'cel', 'waltz', 1, 0, 1, .7),
}
KEY = {12: 11}
def scene(i, t0, t1, forced=None):
    chs, mls, lead, comp, bx, wd, fg, G = SC[KEY.get(i, i)]; chs = chs.split(); nb, bar = grid(t0, t1, 1.25)
    if forced: nb, bar = 1, t1 - t0
    bt = bar / 3
    for bi in range(nb):
        tb = t0 + bi * bar; ts, bass = tones(chs[bi % len(chs)]); s = mls[bi % len(mls)]
        if comp in ('oom', 'waltz'):
            put(pizz(bass, .28 * G), tb, 1, -.1)
            if comp == 'waltz':
                for k in (1, 2):
                    for j, m in enumerate(ts): put(pizz(m, .1 * G), tb + k * bt + j * .008, 1, .15 + .1 * j)
        if fg: put(bsn(bass, bt * .85, .14 * G), tb, 1, -.15)
        if bx:
            for k in range(6): put(box(ts[k % 3] + 12 * (k // 3), .05 * G), tb + k * bt / 2, 1, .3 if k % 2 else -.3)
        if wd: put(wood(880, .07 * G), tb + 2 * bt, 1, .4)
        if bi == 0 and i not in (10,):
            for j, m in enumerate(ts[:3]): put(cel(m + 24, .05 * G), t0 + j * .04, 1, .2)
        for b, m, d in mel(s):
            tt = tb + b * bt
            if lead == 'cel': put(cel(m, .15 * G), tt, 1, .1)
            elif lead == 'clar': put(clar(m, d * bt * .92, .17 * G), tt, 1, .1)
            elif lead == 'bsn': put(bsn(m - 12, d * bt * .8, .2 * G), tt, 1, .1); put(cel(m + 12, .06 * G), tt, 1, -.2)
            elif lead == 'pizz': put(pizz(m, .3 * G), tt, 1, .1); put(cel(m + 12, .09 * G), tt + .01, 1, -.2)
        if i in (9, 10): 
            for b, m, d in mel(s): put(cel(m + 12, .07 * G), tb + b * bt, 1, .25)
        if i in (3, 10, 13) or (i == 14 and bi == nb - 1):
            for b, m, d in mel(s)[:1]: put(clar(ts[1] + 12, bt * 2.5, .07 * G), tb, 1, -.2)
for i in (0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13): scene(i, float(E[i]), float(E[i + 1]))
scene(9, float(E[9]), SIL0)
scene(14, float(E[14]), TOTAL)
# cena 12: fome, sombria, valsa lenta e grave (fagote, clarinete grave, pizzicato esparso)
t0 = float(E[10]); bt = float(E[11] - E[10]) / 3
put(bsn(45, bt * 2, .09), t0, 1, -.1); put(bsn(46, bt * 1.1, .07), t0 + bt * 1.9, 1, -.1)
put(clar(64, bt * 2.8, .04), t0 + .05, 1, .2); put(clar(63, bt * 1.4, .03), t0 + bt * 1.6, 1, .2)
put(pizz(45, .12), t0, 1, 0); put(pizz(52, .1), t0 + bt, 1, .2); put(pizz(57, .08), t0 + bt * 2, 1, .2)
finish('popup', rt=1.5, wet=.25, lpf=6500)
