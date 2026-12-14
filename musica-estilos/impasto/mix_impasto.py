"""Pintura a oleo: romantica; cordas amplas, trompas, piano, tímpanos; Mi menor -> Do/Sol; 66 bpm; sem foley."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from _core import *

BPM = 66; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = {'Em9': (40, [55, 59, 62, 66, 71]), 'C': (36, [48, 55, 60, 64, 67]), 'G': (43, [55, 59, 62, 67, 71]),
      'G/B': (47, [55, 62, 67, 71, 74]), 'D': (38, [50, 57, 62, 66, 69]), 'D/F#': (42, [50, 57, 62, 66, 69]),
      'Am': (45, [52, 57, 60, 64, 69]), 'Bm': (47, [54, 59, 62, 66, 71]), 'B7': (47, [54, 57, 63, 66, 69]),
      'Em': (40, [52, 55, 59, 64, 67])}
I = [.45, .55, .65, .75, .6, .7, .7, .75, .8, 1.0, 1.0, .65, .6, .5, .5]
sec = [(0, T0[4], ['Em9', 'C', 'G', 'D', 'Em9', 'C', 'Am', 'B7'], 1),
       (T0[4], T0[9], ['G', 'D/F#', 'Em', 'C', 'G/B', 'Am', 'D', 'Bm'], 1),
       (T0[9], T0[11], ['C', 'G/B', 'Am', 'D', 'G'], .5),
       (T0[11], SIL0, ['Em', 'Bm'], 1),
       (T0[12], T0[13], ['Em'], 1),
       (T0[13], T0[14], ['C', 'B7'], 1),
       (T0[14], DUR + 1, ['Em9'], 1)]
ev = chord_events(sec, BAR)
EMIN = [m for o in range(3, 8) for m in [12 * o + x for x in (4, 6, 7, 9, 11, 0, 2)]]

for t, d, name in ev:
    b, up = CH[name]; s = scene(t); dark = T0[12] <= t < T0[13]; hook = T0[13] <= t < T0[14]; big = s in (9, 10)
    # cordas amplas
    for k, m in enumerate(up):
        put(strings(m, d, .08 * I[s], cut=900 if dark else 2800, a=.7, r=1.0, trem=.55 if dark else 0), t, 1, -.5 + k * .25)
    put(strings(b, d, .13 * I[s], cut=450, a=.6, r=.9), t, 1, -.1)
    put(strings(b + 12, d, .1 * I[s], cut=600, a=.6, r=.9), t, 1, .1)
    # trompas suaves (estrada em diante)
    if s >= 4 and not dark:
        for k, m in enumerate(up[1:4]): put(horn(m - 12 + (12 if big else 0), d, (.1 if big else .06) * I[s]), t + .1, 1, .3 - k * .3)
    # piano: arpejos
    if (not dark and not hook) or big:
        st = BEAT / 2; seq = [b + 12, up[0], up[1], up[2], up[3], up[2], up[1], up[0]] if big else [up[0], up[1], up[2], up[1]]
        for k in range(int(d / st)):
            put(piano(seq[k % len(seq)], st * 1.5, .6 * (.6 + .4 * I[s])), t + k * st, 1, -.2 + .07 * (k % 4))
        put(piano(b, d, .5), t, 1, -.3)
    # timpanos e rufar
    if big and (t - T0[9]) % BAR < .01 or big and abs(t - T0[9]) < .01: put(timp(b - 12 if b > 40 else b, .7), t, 1, 0)
    if dark:
        put(piano(b + 12, d, .5), t + .1, 1, -.2); put(piano(up[1], d, .35), t + 1.4, 1, .2)
        put(timp(28, .45), t, 1, 0); put(timp(28, .3), t + .9, 1, 0); put(timp(28, .35), t + 1.8, 1, 0)
    if hook:
        for k, m in enumerate(up[:4]): put(piano(m + 12, 1.5, .4), t + k * BEAT * .75, 1, -.3 + k * .2)

# melodia: violinos (e trompa no altar)
mel = []
for a, b_, sd, lo, hi in ((T0[1], T0[4], 2, 67, 81), (T0[4], T0[9], 6, 67, 83), (T0[9], T0[11], 3, 71, 86), (T0[11], SIL0 - .1, 8, 64, 79)):
    mel.append((walk(EMIN, a, b_, BEAT, [2, 1, 1.5, .5, 3, 1], sd, lo, hi, rest=.1, steps=(-2, -1, -1, 0, 1, 1, 2, 3)), a))
for ms, a in mel:
    for t, m, d in ms:
        s = scene(t); put(strings(m, d, .2 * I[s], cut=4500, a=.18, r=.5, trem=0), t, 1, .25)
        if s in (9, 10): put(horn(m - 12, d, .14 * I[s]), t, 1, -.2); put(strings(m + 12, d, .1, cut=5000, a=.18, r=.5), t, 1, .35)
# fome: violoncelo grave sombrio, gancho: nota suspensa
for t, m, d in walk(EMIN, T0[12], T0[13] - .1, BEAT, [2, 3], 4, 52, 64, rest=0):
    put(strings(m, d, .2, cut=1100, a=.4, r=.6), t, 1, -.1)
put(strings(83, 5.3, .16, cut=4000, a=.5, r=.9), T0[13], 1, .2)
put(strings(76, 3.7, .2, cut=4000, a=.4, r=1.0), T0[14] + .2, 1, .2); put(horn(64, 3.6, .1), T0[14], 1, -.2)
# volta e abertura: Em9 com timbres iguais
for t0 in (0.2, T0[14] + .3):
    for k, m in enumerate([40, 52, 59, 62, 66, 71]): put(piano(m, 2.4, .5), t0 + k * .22, 1, -.3 + k * .12)
put(timp(40, .5), T0[9], 1, 0)
finish('impasto', rt=3.6, wet=.4, dark=5500, out_dir=os.path.dirname(os.path.abspath(__file__)))
