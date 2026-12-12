"""Põe a narração do Felix (Speechma) por cima da trilha original do óleo, cena por cena.
Cada fala começa no início da sua cena (+ pequena folga); a música abaixa enquanto a voz fala.
uso: python3 mix_voz.py voz.mp3 musica.wav saida.wav"""
import sys, subprocess, wave
import numpy as np
sys.path.insert(0, '/home/user/canal-guloso/serie-da-criacao-a-cruz')
import voz
SR = 48000
DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71]
T0 = np.concatenate([[0], np.cumsum(DURS)])[:-1]
f_voz, f_mus, out = sys.argv[1:4]
sil, dur = voz.silencios(f_voz)
longas = sorted(sorted(sil, key=lambda s: s[1] - s[0])[-14:])
lim = [0] + [s[1] for s in longas]
fin = [s[0] for s in longas] + [sil[-1][0] if sil[-1][1] >= dur - .05 else dur]
v = voz.carregar(f_voz, SR); v = v / (np.max(np.abs(v)) + 1e-9) * .95
mus = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f_mus, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
N = int(80 * SR); mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
fala = np.zeros(N, np.float32)
for i, (a, b) in enumerate(zip(lim, fin)):
    folga = DURS[i] - (b - a); assert folga > 0, (i, folga)
    ini = T0[i] + min(.4, folga * .4)
    seg = v[int(max(0, a - .04) * SR):int((b + .04) * SR)]
    k = int(ini * SR); fala[k:k + len(seg)] += seg[:N - k]
env = np.convolve(np.abs(fala), np.ones(int(.4 * SR)) / int(.4 * SR), mode='same')
env = np.clip(env / (np.percentile(env[env > 0], 90) + 1e-9), 0, 1)
mix = mus * (0.8 - 0.45 * env)[:, None] + fala[:, None] * .9
mix /= max(1., np.max(np.abs(mix)) / .97)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', out)
