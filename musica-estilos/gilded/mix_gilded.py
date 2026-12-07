"""Iluminura dourada: bordao, orgao positivo, coro sintetico (quintas paralelas), sinos; modo D doriano/frigio; 54 bpm; sem foley."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from _core import *

BPM = 54; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = {'D5': (38, [50, 57, 62, 69]), 'Dm': (38, [50, 57, 62, 65]), 'C': (36, [48, 55, 60, 64]), 'Bb': (46, [53, 58, 62, 65]),
      'F': (41, [53, 57, 60, 65]), 'Gm': (43, [55, 58, 62, 67]), 'A5': (45, [52, 57, 64, 69]), 'Eb': (39, [51, 58, 63, 67])}
I = [.5, .6, .65, .75, .7, .75, .75, .8, .8, 1.0, 1.0, .65, .5, .45, .5]
sec = [(0, T0[4], ['D5', 'Dm', 'C', 'Dm', 'Bb', 'C', 'Dm', 'D5'], 1),
       (T0[4], T0[9], ['C', 'Dm', 'Bb', 'C', 'F', 'Gm', 'A5', 'Dm'], 1),
       (T0[9], T0[11], ['Dm', 'C', 'Bb', 'A5'], .5),
       (T0[11], SIL0, ['Gm', 'A5'], 1),
       (T0[12], T0[13], ['Dm', 'Eb'], .5),
       (T0[13], T0[14], ['Gm', 'A5'], .6),
       (T0[14], DUR + 1, ['D5'], 1)]
ev = chord_events(sec, BAR)
DOR = [m for o in range(3, 8) for m in [12 * o + x for x in (2, 4, 5, 7, 9, 11, 0)]]  # D dorico
PHR = [m for o in range(3, 8) for m in [12 * o + x for x in (2, 3, 5, 7, 9, 10, 0)]]   # D frigio

# bordao continuo
put(drone(38, T0[12] - 2.6 - SIL0 + SIL0 - 0, .5, a=2.5, r=.3), 0, 1, -.1)
put(drone(45, SIL0 - 1.5, .28, a=3.5, r=.3), 0, 1, .1)
put(drone(38, T0[14] - T0[12] + .0, .55, a=1.2, r=1.0), T0[12], 1, 0)
put(drone(39, T0[13] - T0[12], .3, a=1.5, r=.4), T0[12], 1, .2)          # segunda menor: fome
put(drone(45, T0[14] - T0[13], .3, a=1.0, r=.6), T0[13], 1, .1)
put(drone(38, DUR - T0[14] + 1, .6, a=1.0, r=1.0), T0[14], 1, 0)
put(drone(45, DUR - T0[14] + 1, .3, a=1.0, r=1.0), T0[14], 1, .1)

for t, d, name in ev:
    b, up = CH[name]; s = scene(t); dark = T0[12] <= t < T0[13]
    # orgao positivo (acorde aberto)
    g = .1 * I[s]
    for k, m in enumerate(up): put(organ(m, d, g * (.8 if dark else 1)), t, 1, -.3 + k * .2)
    put(organ(b + (0 if dark else 12), d, g * 1.2), t, 1, 0)
    if s in (9, 10):
        for k, m in enumerate(up): put(organ(m + 12, d, g * .6), t, 1, .4 - k * .2)
    # coro sustentado nos acordes (a partir da cena 1)
    if s >= 1 and not dark:
        for k, m in enumerate(up[1:3]): put(choir(m, d, .09 * I[s], 'o'), t, 1, -.3 + k * .5)
    # sino afinado no inicio de cada compasso na estrada
    if 4 <= s <= 8 and abs(((t - T0[4]) / BAR) % 2) < .01: put(bell(b + 24, .3, 1.4), t, 1, -.5)
    if dark: put(choir(b + 12, d, .1, 'u'), t, 1, 0)

# canto (melodia) com quinta paralela abaixo
def chant(scale, a, b_, seed, lo, hi, gain, voices=(0, -7), vow='a'):
    for t, m, d in walk(scale, a, b_, BEAT, [2, 3, 4, 2, 1, 6], seed, lo, hi, rest=.12, steps=(-1, -1, 0, 1, 1, 2, -2)):
        s = scene(t)
        for v in voices: put(choir(m + v, d, gain * I[s] * (1 if v == 0 else .7), vow), t, 1, .15 if v == 0 else -.2)
chant(DOR, T0[1], T0[4], 3, 62, 74, .26)
chant(DOR, T0[4], T0[9], 7, 62, 74, .28)
chant(DOR, T0[9], T0[11], 11, 62, 79, .3, voices=(0, -7, 12))
chant(DOR, T0[11], SIL0 - .1, 5, 62, 72, .22)
chant(PHR, T0[12], T0[13] - .1, 9, 55, 67, .2, voices=(0, -5), vow='u')
put(choir(69, 5.4, .24, 'a'), T0[13], 1, 0); put(choir(62, 5.4, .2, 'a'), T0[13], 1, -.2)   # gancho em suspensao (A)
put(choir(62, 3.7, .26, 'o'), T0[14], 1, .1); put(choir(57, 3.7, .22, 'o'), T0[14], 1, -.2)

# sinos: abertura, altar (triplice), gancho, volta
for k, m in enumerate([62, 69, 74]): put(bell(m, .6, 1.5), .4 + k * 1.1 * 1.0, 1, -.3 + k * .3)
for k, m in enumerate([62, 69, 74, 81]): put(bell(m, .55, 1.6), T0[9] + .1 + k * 1.1, 1, -.4 + k * .27)
put(bell(50, .7, 2.2), T0[9], 1, 0); put(bell(57, .5, 2.0), T0[10] + 1.0, 1, .2)
put(bell(57, .5, 2.0), T0[13] + .1, 1, 0)
for k, m in enumerate([62, 69, 74]): put(bell(m, .55, 1.8), T0[14] + .3 + k * 1.0, 1, -.3 + k * .3)
put(bell(45, .35, 2.4), T0[12] + .1, 1, 0)

finish('gilded', rt=5.0, wet=.55, dark=3800, out_dir=os.path.dirname(os.path.abspath(__file__)))
