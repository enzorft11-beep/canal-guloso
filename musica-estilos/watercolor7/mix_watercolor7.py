"""Parte 7 (Egito), aquarela: harpa, violao de nylon, flauta, cordas suaves; modo D lidio/mixolidio; 72 bpm; sem foley."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from _core import *
import _core as C
C.SIL0 = float(C.T0[7]) - .75; C.SIL1 = float(C.T0[7]); SIL0, SIL1 = C.SIL0, C.SIL1   # silencio antes de 'Deus agiu'

BPM = 72; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = {'Dadd9': (38, [54, 57, 62, 64, 69]), 'Gmaj9': (43, [55, 59, 62, 66, 69]), 'Bm7': (47, [54, 57, 62, 66, 69]),
      'Asus4': (45, [52, 57, 62, 64, 69]), 'Em7': (40, [55, 59, 62, 67, 71]), 'A': (45, [52, 57, 61, 64, 69]),
      'Dm': (38, [53, 57, 62, 65, 69]), 'Bbadd9': (46, [53, 58, 62, 65, 67]), 'Gm': (43, [55, 58, 62, 67, 70])}
I = [.4, .45, .5, .6, .5, .55, .35, .9, .7, .8, .7, .6, .75, .5, .4]   # intensidade por cena
sec = [(0, T0[3], ['Dm', 'Bbadd9', 'Gm', 'A'], 1),
       (T0[3], T0[6], ['Gm', 'Bbadd9', 'Dm', 'A', 'Gm', 'Dm'], 1),
       (T0[6], SIL0, ['Dm', 'Gm'], 1),
       (T0[7], T0[12], ['Bbadd9', 'Gm', 'Dm', 'A', 'Bbadd9', 'Gm', 'Asus4', 'A'], 1),
       (T0[12], T0[13], ['Dadd9', 'Gmaj9'], 1),
       (T0[13], T0[14], ['Bbadd9', 'Asus4'], 1),
       (T0[14], DUR + 1, ['Dadd9'], 1)]
ev = chord_events(sec, BAR)
PENT = [m for o in range(3, 8) for m in [12 * o + 2, 12 * o + 4, 12 * o + 6, 12 * o + 9, 12 * o + 11]]   # D E F# A B
PENTm = [m for o in range(3, 8) for m in [12 * o + 2, 12 * o + 5, 12 * o + 7, 12 * o + 9, 12 * o]]

for t, d, name in ev:
    b, up = CH[name]; s = scene(t); dark = T0[6] <= t < SIL0; hook = T0[13] <= t < T0[14]
    # cordas suaves
    for k, m in enumerate(up[:4]):
        put(strings(m, d, .075 * I[s], cut=650 if dark else 1500, a=.9, r=1.2), t, 1, -.4 + k * .27)
    put(strings(b + 12, d, .1 * I[s], cut=500, a=.8, r=1.0), t, 1, 0)
    if dark:
        put(drone(38, d, .07, a=1.0, r=1.5), t, 1, 0)
        put(harp(b + 12, .5), t + .3, 1, -.2); put(harp(up[2], .35), t + 1.7, 1, .3)
        continue
    if hook:
        for k, m in enumerate(up[:4]): put(harp(m + 12, .4), t + k * BEAT, 1, -.4 + k * .27)
        continue
    # harpa: arpejo
    pat = [0, 2, 1, 3, 2, 4, 3, 1]; step = BEAT / 2 if s >= 4 else BEAT
    pat = pat if s >= 4 else [0, 2, 1, 3]
    if s >= 7 and s <= 11: pat = [0, 1, 2, 3, 4, 3, 2, 1]
    for k in range(int(d / step)):
        m = up[pat[k % len(pat)]] + (12 if s < 4 and k % 2 else 0)
        put(harp(m, .8 * (.7 + .3 * I[s])), t + k * step, 1, -.35 + .12 * (k % 6))
    # violao: caminhada a partir da estrada
    if 3 <= s <= 11:
        for off, q in ((0, 'b'), (1, 1), (1.5, 2), (2, 'b5'), (3, 1)):
            tt = t + off * BEAT
            if tt - t >= d - .1: break
            m = b + 12 if q == 'b' else b + 19 if q == 'b5' else up[q] - 12 + 12
            put(guitar(m, .7), tt, 1, .35)
    if s == 12:
        for k, m in enumerate(up[1:]): put(bell(m + 24, .22, .8), t + .2 + k * BEAT / 2, 1, -.5 + k * .3)

# flauta: melodia
mel = []
for a_, b_, sd in ((T0[2], T0[6], 3), (T0[7], T0[12], 8)):
    mel += walk(PENTm, a_, b_, BEAT, [1, 1, 2, .5, .5, 1.5, 3], sd, 67, 84, rest=.2)
mel += walk(PENT, T0[12], T0[13] - .1, BEAT, [2, 3, 2], 12, 69, 86, rest=.1)
mel += walk(PENT, T0[13], T0[14] - .3, BEAT, [2, 3], 5, 67, 83, rest=.1, start=81)
mel += [(T0[14] + .2, 74, 3.2)]
for t, m, d in mel:
    s = scene(t); put(flute(m, d, (.12 if T0[6] <= t < SIL0 else .17) * (.7 + .5 * I[s])), t, 1, .15)
# abertura: arpejo ascendente que se repete no fim
for k, m in enumerate([50, 57, 62, 64, 69]):
    put(harp(m, .5), .3 + k * .4, 1, -.3 + k * .15)
    put(harp(m, .5), T0[14] + .4 + k * .45, 1, -.3 + k * .15)
finish('watercolor7', rt=3.2, wet=.42, dark=4500, out_dir=os.path.dirname(os.path.abspath(__file__)))
