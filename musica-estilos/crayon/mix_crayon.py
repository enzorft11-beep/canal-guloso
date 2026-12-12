"""Trilha original sintetizada em numpy (sem efeitos sonoros). 80,0 s, 48 kHz estereo, WAV 24-bit, pico 0,7.
Secoes seguem as cenas de story.js; silencio total de 0,75 s antes da cena 12; final resolve no acorde de abertura."""
import os, re, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71]
E = np.concatenate([[0], np.cumsum(DURS)]); T0 = E[:-1]      # E[i] = inicio da cena i
TOTAL = 80.0
SIL0, SIL1 = float(E[12] - .75), float(E[12])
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
# ===== CRAYON: livro de giz de cera. Do maior, glockenspiel + ukulele + piano de brinquedo + baixo suave =====
UKE = {'C': [67, 60, 64, 72], 'Am': [69, 60, 64, 69], 'F': [69, 60, 65, 69], 'G': [67, 62, 67, 71], 'Dm': [69, 62, 65, 69]}
UKE['C9'] = UKE['C']
ROOT = {'C': 48, 'C9': 48, 'Am': 45, 'F': 41, 'G': 43, 'Dm': 50}
PAD = {'C': [48, 55, 64], 'C9': [48, 55, 62, 64], 'Am': [45, 52, 60, 64], 'F': [41, 53, 57, 60], 'G': [43, 50, 59, 62], 'Dm': [38, 45, 53, 57]}
def uke(m, g=1): return lp(add(m, [(k, 1 / k ** 1.2, 2.4 + 1.3 * k) for k in range(1, 9)], 1.8, g, .003), 3400)
def glock(m, g=1): return add(m, [(1, 1, 2.6), (2.76, .3, 6), (5.4, .12, 10), (8.9, .05, 16)], 2.4, g, .002)
def toy(m, g=1):
    x = add(m, [(1, 1, 6), (2.02, .45, 9), (3.1, .22, 14), (5.2, .1, 20)], 1.2, g, .001)
    n = 150; x[:n] += hp(rng.standard_normal(n), 3000) * g * .08 * np.linspace(1, 0, n); return x
def bassn(m, g=1): return add(m, [(1, 1, 3.5), (2, .4, 6), (3, .12, 9)], 1.2, g, .01)
def shk(g=1):
    n = int(.07 * SR); return hp(rng.standard_normal(n), 5500) * np.sin(np.linspace(0, np.pi, n)) ** 2 * g
def padn(m, dur, g):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.004 * t)
    e = np.minimum(1, t / .5); ri = int(dur * SR); e[ri:] *= np.linspace(1, 0, n - ri); return lp(x, 1500) * e * g
def strum(ch, t, g, down=True, pan=0):
    nt = UKE[ch] if down else UKE[ch][::-1]
    for i, m in enumerate(nt): put(uke(m, g * (1 if down else .8)), t + i * .011, 1, pan + (i - 1.5) * .1)
def finger(ch, t, bar, g):
    for i, p in enumerate([0, 2, 3, 2, 1, 2, 3, 2]): put(uke(UKE[ch][p], g), t + i * bar / 8, 1, .15)
def pads(ch, tb, bar, g):
    for k, m in enumerate(PAD[ch]): put(padn(m, bar, g), tb, 1, -.3 + .2 * k)
def pm(s, tb, bar, inst, g, oc=0, pan=0):
    for b, m, d in mel(s): put(inst(m + oc, g), tb + b * bar / 4, 1, pan)
def sec(a, b): return float(E[a]), float(E[b])
def roots(ch, tb, bar, g):
    put(bassn(ROOT[ch], g), tb, 1, 0); put(bassn(ROOT[ch] + 7, g * .7), tb + bar / 2, 1, 0)

# A: noite e chamado (cenas 0-3)
progA = ['C9', 'C', 'C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G']
melA = ['E5 2 G5 2', 'A5 1 G5 3', 'E5 1 G5 1 A5 1 G5 1', 'E5 1.5 D5 .5 C5 2', 'F5 1 A5 1 G5 1 F5 1', 'E5 1 D5 1 D5 2',
        'G5 1 C6 1 B5 1 A5 1', 'G5 2 E5 2', 'F5 1 A5 1 C6 1 A5 1', 'G5 3 r 1']
t0, t1 = sec(0, 4); nb, bar = grid(t0, t1, 2.6)
for bi in range(nb):
    tb = t0 + bi * bar; ch = progA[bi % 10]; s = melA[bi % 10]
    pads(ch, tb, bar, .03); finger(ch, tb, bar, .09 if bi < 2 else .13)
    if bi >= 6: roots(ch, tb, bar, .2)
    if bi < 2: pm(s, tb, bar, glock, .15)
    elif bi < 6: pm(s, tb, bar, toy, .14); pm(s, tb, bar, glock, .05, 12)
    else: pm(s, tb, bar, glock, .13); pm(s, tb, bar, toy, .09)
# B: estrada (cenas 4-8)
progB = ['F', 'C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'G']
m1, m2, m3 = 'A5 1 A5 .5 G5 .5 F5 1 A5 1', 'G5 1 G5 .5 F5 .5 E5 1 G5 1', 'B5 1 B5 .5 A5 .5 G5 1 B5 1'
melB = [m1, m2, m3, 'C6 2 A5 1 E5 1', m1, m2, 'B5 1 B5 .5 A5 .5 G5 1 D6 1', 'C6 2 E6 1 C6 1', 'A5 1 C6 1 A5 1 F5 1', 'D5 1 G5 1 B5 2']
t0, t1 = sec(4, 9); nb, bar = grid(t0, t1, 2.6)
for bi in range(nb):
    tb = t0 + bi * bar; ch = progB[bi % 10]
    pads(ch, tb, bar, .02)
    for pos, dn, gg in [(0, 1, .2), (2, 1, .15), (3, 0, .12), (5, 0, .12), (6, 1, .15), (7, 0, .1)]: strum(ch, tb + pos * bar / 8, gg, bool(dn), -.1)
    roots(ch, tb, bar, .22)
    for k in range(8): put(shk(.05 if k % 2 == 0 else .035), tb + k * bar / 8, 1, .4)
    pm(melB[bi % 10], tb, bar, toy, .14); pm(melB[bi % 10], tb, bar, glock, .07, 12)
# C: altar (cenas 9-10), a parte mais cheia
progC = ['F', 'G', 'C', 'Am']
melC = ['A5 2 C6 2', 'B5 1 D6 1 B5 2', 'C6 1 E6 1 D6 1 C6 1', 'C6 2 A5 2']
t0, t1 = sec(9, 11); nb, bar = grid(t0, t1, 2.6)
for bi in range(nb):
    tb = t0 + bi * bar; ch = progC[bi % 4]
    pads(ch, tb, bar, .05)
    for q in range(4): strum(ch, tb + q * bar / 4, .22 if q % 2 == 0 else .16, True, -.1)
    roots(ch, tb, bar, .26)
    for k in range(8): put(glock(UKE[ch][[0, 1, 2, 3, 2, 1, 0, 3][k]] + 12, .06), tb + k * bar / 8, 1, -.3 + .08 * k)
    for k in range(8): put(shk(.04), tb + k * bar / 8, 1, .4)
    pm(melC[bi % 4], tb, bar, toy, .15); pm(melC[bi % 4], tb, bar, glock, .13, 12, .2)
# D: sul (cena 11), esvaindo antes do silencio
t0 = float(E[11]); nb, bar = grid(t0, SIL0, 2.6)
pads('Am', t0, bar, .03); strum('Am', t0, .13); pm('E5 1 D5 1 C5 2', t0, bar, glock, .12); roots('Am', t0, bar, .12)
# H: fome, sombria (cena 12): Re menor grave, sem glockenspiel
t0 = float(E[12]); bar = float(E[13] - E[12])
for k, m in enumerate(PAD['Dm']): put(padn(m - 0, bar, .05), t0, 1, -.2 + .15 * k)
put(bassn(38, .3), t0, 1, 0); put(toy(62, .12), t0 + .1, 1, -.2); put(toy(65, .1), t0 + bar * .45, 1, .2); put(toy(64, .09), t0 + bar * .75, 1, 0)
put(uke(62, .08), t0 + .05); put(uke(57, .07), t0 + bar * .5)
# F: gancho (cena 13), pergunta no ar
t0, t1 = sec(13, 14); nb, bar = grid(t0, t1, 2.6)
for bi, (ch, s) in enumerate(zip(['Dm', 'G'], ['F5 1 A5 1 D6 2', 'G5 1 B5 1 D6 2'])):
    tb = t0 + bi * bar; pads(ch, tb, bar, .035); finger(ch, tb, bar, .11); roots(ch, tb, bar, .17)
    pm(s, tb, bar, glock, .15); pm(s, tb, bar, toy, .08)
# G: volta a noite, resolve em Do add9 (acorde de abertura)
t0 = float(E[14]); bar = TOTAL - t0
pads('C9', t0, bar, .05); strum('C9', t0, .22); put(bassn(48, .24), t0); put(bassn(36, .2), t0)
pm('G5 1 E5 1 C5 2', t0, bar, glock, .15); put(glock(74, .08), t0 + bar * .5); put(glock(76, .08), t0 + bar * .5 + .1)
finish('crayon', rt=1.6, wet=.28, lpf=7000)
