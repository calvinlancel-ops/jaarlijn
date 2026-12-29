# Maakt van de ingesproken zinnen kleine mp3's, achter elkaar in pakketten van een paar honderd kB, met een lijst erbij (media/s). Stem.js leest die.
# Gebruik: python stempak.py lijst.json <map met wav> <uitmap>
import sys, json, os, re, subprocess, numpy as np, soundfile as sf; from concurrent.futures import ThreadPoolExecutor
import spreek as P
lijst, wav, uit = sys.argv[1:4]; L = json.load(open(lijst)); MAX = 420_000
def som(t):
    h = 0x811c9dc5
    for c in t: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    s, D = '', '0123456789abcdefghijklmnopqrstuvwxyz'
    while h: h, r = divmod(h, 36); s = D[r] + s
    return s or '0'
kaal = lambda t: ' '.join(re.sub("[’'‘]", '', w).lower() for w in re.findall(r"[^\W_]+(?:[’'‘][^\W_]+)*", t.replace('…', '...')))
def knip(x, sr):
    n = sr // 100; F = np.array([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x) - n, n)]); g = max(F.max() * .02, .0012); a = np.flatnonzero(F > g); i, j = a[0], a[-1] + 1; act = F[F > F.max() * .12]; k = .088 / np.sqrt((act ** 2).mean()); k = min(k, .86 / np.abs(x).max() * 1.25)
    S, b = [], None
    for q in range(i, j):
        if F[q] <= F.max() * .035: b = q if b is None else b
        elif b is not None:
            if q - b >= 9: S += [int(b - i + 6), int(q - b)]
            b = None
    y = np.concatenate([np.zeros(int(.06 * sr), 'f4'), x[i * n:j * n] * k, np.zeros(int(.09 * sr), 'f4')]); m = int(.004 * sr); y[int(.06 * sr):][:m] *= np.linspace(0, 1, m); e = len(y) - int(.09 * sr); y[e - m:e] *= np.linspace(1, 0, m); return np.tanh(y * 1.05) / 1.05 if np.abs(y).max() > .86 else y, S
def doe(u):
    x, sr = sf.read(f'{wav}/{P.sleutel(u[3], u[1])}.wav', dtype='float32'); y, S = knip(x, sr); r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-ar', '24000', '-b:a', '32k', '-id3v2_version', '0', '-f', 'mp3', '-'], input=y.astype('<f4').tobytes(), capture_output=True, check=True); return r.stdout, round(len(y) / sr * 100), S
with ThreadPoolExecutor(4) as E: M = list(E.map(doe, L))
os.makedirs(uit, exist_ok=True); [os.remove(f'{uit}/{f}') for f in os.listdir(uit) if re.match(r's\d+\.mp3|lijst\.txt', f)]; K, pak, n, vorig = {}, b'', 0, None; I = {}
def sluit():
    global pak, n
    if pak: open(f'{uit}/s{n:02}.mp3', 'wb').write(pak); n += 1; pak = b''
orde = sorted(range(len(L)), key=lambda i: (list(dict.fromkeys(u[3] for u in L)).index(L[i][3]), i))
for i in orde:
    b, d, S = M[i]; u = L[i]
    if len(pak) + len(b) > MAX: sluit()
    k = som(u[0] + '|' + kaal(u[1])); assert k not in K or I[k] == (u[0], kaal(u[1])), ('botsing', u); K.setdefault(k, [n, len(pak), len(b), d] + ([S] if S else [])); I[k] = (u[0], kaal(u[1])); pak += b
sluit(); json.dump({'n': n, 's': [q for q in dict.fromkeys(u[0] for u in L)], 'k': K}, open(f'{uit}/lijst.txt', 'w'), separators=(',', ':')); print('pakketten', n, 'zinnen', len(K), 'MB', round(sum(len(m[0]) for m in M) / 1e6, 1), 'min', round(sum(m[1] for m in M) / 6000, 1))
