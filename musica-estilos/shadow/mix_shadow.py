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
# ===== SHADOW: teatro de sombras. Escala hirajoshi em Re (D E F A Bb), brilhante no altar (D E F# A B) =====
def koto(m, g=1):
    x = add(m, [(k, 1 / k ** 1.1, 1.4 + .9 * k) for k in range(1, 8)], 3.0, g, .002, bend=-.4, bk=40)
    n = 200; x[:n] += hp(rng.standard_normal(n), 2500) * g * .1 * np.linspace(1, 0, n); return x
def oud(m, g=1): return lp(add(m, [(k, 1 / k ** 1.4, 2.2 + 1.2 * k) for k in range(1, 7)], 2.0, g, .004), 1600)
def sitar(m, g=1):
    w = [1, .7, .85, .6, .55, .45, .35, .3, .22, .18]
    x = add(m, [(k + 1, w[k], 1.3 + .5 * (k + 1)) for k in range(10)], 3.0, 1, .003, bend=-1.2, bk=18)
    return np.tanh(1.8 * x) * .55 * g
def tanp(m, g=1):
    x = add(m, [(1, 1, .5), (2, .6, .6), (3, .4, .7), (4, .5, .8), (5, .3, 1.0), (6.01, .4, 1.2), (7, .2, 1.5)], 5.0, 1, .03)
    return np.tanh(1.4 * x) * .6 * g
def gong(m, g=1):
    p = [(1, 1, .6), (1.003, .6, .7), (1.47, .8, .9), (2.09, .6, 1.2), (2.56, .5, 1.5), (3.14, .4, 1.9), (4.2, .25, 2.6)]
    return add(m, p, 7.0, g, .05)
def flute(m, dur, g=1): return sus(m, dur, [(1, 1), (2, .22), (3, .08)], g, att=.09, rel=.28, vib=.006, vf=5, vd=.6, breath=.02, lpf=5000, bend=-1.0)
def pl(s, tb, bar, inst, g, pan=0, oc=0):
    for b, m, d in mel(s): put(inst(m + oc, g), tb + b * bar / 4, 1, pan)
def pf(s, tb, bar, g, pan=0):
    for b, m, d in mel(s): put(flute(m, d * bar / 4 * .95, g), tb + b * bar / 4, 1, pan)
def sec(a, b): return float(E[a]), float(E[b])
def tanpura(tb, bar, g):
    for i, m in enumerate([45, 50, 50, 38]): put(tanp(m, g), tb + i * bar / 4, 1, -.3 + .2 * i)
def pedal(tb, bar, g, ms=(38, 45)):
    for k, m in enumerate(ms): put(drone(m, bar, g), tb, 1, -.2 + .4 * k)
ARP = [12, 19, 24, 19]
def arp(c, tb, bar, g, step=1):
    for k in range(4): put(koto(c + ARP[k], g), tb + k * bar / 4 * step, 1, -.4 + .25 * k)
# gongos nas viradas de cena
for tt, m, g in [(.25, 38, .16), (E[3], 38, .13), (E[9], 43, .28), (E[10], 38, .2), (E[12], 38, .1), (E[13], 45, .1), (E[14], 38, .12)]: put(gong(m, g), float(tt), 1, 0)
# A: noite/chamado
cA = [50, 50, 50, 46, 50, 50, 45, 50]
fA = ['r 4', 'A4 2 D5 1 E5 1', 'F5 2 E5 1 D5 1', 'E5 1 F5 1 A5 2', 'Bb5 2 A5 2', 'F5 1 E5 1 D5 2', 'A4 1 D5 1 F5 1 E5 1', 'D5 4']
t0, t1 = sec(0, 4); nb, bar = grid(t0, t1, 3.6)
for bi in range(nb):
    tb = t0 + bi * bar; c = cA[bi % 8]
    tanpura(tb, bar, .07); pedal(tb, bar, .035, (38, 45, 52) if bi == 0 else (38, 45))
    arp(c, tb + (.5 if bi == 0 else 0), bar, .09 if bi else .12, 1 if bi else 1.2)
    pf(fA[bi % 8], tb, bar, .1, .15)
    if bi >= 4: put(oud(c - 12, .12), tb, 1, -.2); put(oud(c - 5, .09), tb + bar / 2, 1, -.2)
# B: estrada
cB = [50, 50, 46, 45, 50, 46, 45]
mB = ['D5 1 F5 .5 E5 .5 D5 1 A4 1', 'A4 1 D5 1 E5 1 F5 1', 'F5 1.5 E5 .5 D5 1 Bb4 1', 'E5 1 A5 1 F5 1 E5 1', 'D5 1 F5 .5 E5 .5 D5 1 A4 1', 'Bb4 1 D5 1 F5 2', 'E5 2 A4 2']
t0, t1 = sec(4, 9); nb, bar = grid(t0, t1, 3.6)
for bi in range(nb):
    tb = t0 + bi * bar; c = cB[bi % 7]
    tanpura(tb, bar, .06); pedal(tb, bar, .03)
    for k in range(8): put(oud(c + [0, 7, 12, 7][k % 4] , .12 if k % 2 == 0 else .08), tb + k * bar / 8, 1, -.3)
    for k, gg in [(0, .12), (2, .07), (4, .09), (6, .07)]: put(wood(820 if k % 4 == 0 else 640, gg), tb + k * bar / 8, 1, .3)
    pl(mB[bi % 7], tb, bar, sitar, .17, .1)
# C: altar, mais cheio e luminoso (pentatonica maior)
cC = [50, 55, 57]
mC = ['D5 1 F#5 1 A5 2', 'B5 1 A5 1 G5 1 E5 1', 'F#5 1 E5 1 D5 2']
fC = ['A5 2 D6 2', 'B5 2 G5 2', 'A5 1 F#5 1 D5 2']
t0, t1 = sec(9, 11); nb, bar = grid(t0, t1, 3.6)
for bi in range(nb):
    tb = t0 + bi * bar; c = cC[bi % 3]
    tanpura(tb, bar, .09); pedal(tb, bar, .05, (38, 45, 50, 54))
    for k in range(8): put(koto(c + [12, 19, 24, 31, 24, 19, 28, 19][k], .09), tb + k * bar / 8, 1, -.5 + .14 * k)
    for k in range(8): put(oud(c - 12 + [0, 7][k % 2], .1), tb + k * bar / 8, 1, -.2)
    for k in range(8): put(wood(900, .07 if k % 2 == 0 else .04), tb + k * bar / 8, 1, .35)
    pl(mC[bi % 3], tb, bar, sitar, .17, -.1); pl(mC[bi % 3], tb, bar, koto, .12, .15, 12); pf(fC[bi % 3], tb, bar, .11, .2)
# D: sul
t0 = float(E[11]); bar = SIL0 - t0
tanpura(t0, bar, .05); pedal(t0, bar, .03); pf('A5 1 F5 1 D5 2', t0, bar, .09); put(koto(62, .08), t0 + .1); put(koto(69, .06), t0 + bar * .6)
# H: fome (D com Eb, grave, sombria)
t0 = float(E[12]); bar = float(E[13] - E[12])
pedal(t0, bar, .035, (26, 38, 45)); put(drone(39, bar, .035, att=.6), t0, 1, .1)
put(oud(38, .22), t0 + .05, 1, -.2); put(oud(39, .18), t0 + bar * .5, 1, .2); put(koto(75, .06), t0 + bar * .8, 1, .3)
# F: gancho, em La, sem resolver
t0, t1 = sec(13, 14); nb, bar = grid(t0, t1, 3.6)
for bi, s in enumerate(['D5 1 E5 1 A5 2', 'E5 3 r 1']):
    tb = t0 + bi * bar; tanpura(tb, bar, .05); pedal(tb, bar, .035, (33, 40, 45))
    pf(s, tb, bar, .1, .1); put(koto([57, 52][bi] + 12, .09), tb + .2); put(koto([64, 59][bi] + 12, .07), tb + bar * .5)
    put(oud(45 if bi == 0 else 40, .12), tb, 1, -.2)
# G: volta a noite, repousa em D sus2 (D A E): acorde de abertura
t0 = float(E[14]); bar = TOTAL - t0
tanpura(t0, bar, .05); pedal(t0, bar, .045, (38, 45, 52)); arp(50, t0 + .2, bar, .1, 1)
pf('A4 1 D5 3', t0, bar, .1, .15); put(koto(62, .1), t0 + bar * .55); put(koto(69, .09), t0 + bar * .55 + .08); put(koto(76, .08), t0 + bar * .55 + .16)
finish('shadow', rt=3.0, wet=.4, lpf=5500)
