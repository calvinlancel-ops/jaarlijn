# Spreekt de zinnen van zinnen.mjs in. Een eigen stem per persoon: gemengd uit de tien stemmen van Supertonic 3 (Supertone Inc., OpenRAIL-M), daarna iets hoger of lager gedraaid.
# Gebruik: python spreek.py <modelmap> lijst.json <uitmap> [deel/aantal]
import sys, json, os, hashlib, re, struct, numpy as np, soundfile as sf, sherpa_onnx as S
#  mengsel van sprekers (0-4 vrouw, 5-9 man), tempo, draai (onder 1 = lager en ouder)
STEM = {'Riet': ({4: .65, 0: .35}, .95, .97), 'Harm': ({6: 1}, .93, .94), 'Samira': ({3: 1}, 1.0, 1.0), 'Bram': ({5: 1}, 1.08, 1.02), 'Ilse van Loon': ({2: 1}, 1.0, 1.0), 'Winston': ({9: 1}, .9, .92), 'Kees': ({8: .7, 9: .3}, .9, .92), 'Evert Kramer': ({7: .65, 5: .35}, .93, .95), 'Gerrit': ({6: .5, 8: .5}, .94, 1.0),
  'Jolanda': ({1: 1}, 1.03, 1.0), 'Henk': ({7: 1}, 1.02, 1.0), 'Beller': ({5: .5, 8: .5}, 1.0, .98), 'Belster': ({4: .5, 2: .5}, 1.0, .95), 'Reclame': ({7: .5, 5: .5}, 1.12, 1.05), 'Toos': ({0: .5, 4: .5}, .88, .92), 'Henk van de duiven': ({6: .5, 9: .5}, .96, 1.02), 'Nadia': ({1: .5, 3: .5}, 1.02, .97), 'Sem': ({5: .8, 3: .2}, 1.05, 1.1), 'Piet': ({8: .5, 7: .5}, 1.0, .97),
  'm': ({7: .5, 8: .5}, 1.0, 1.0), 'v': ({3: .5, 1: .5}, 1.0, 1.0), 'm2': ({6: .6, 5: .4}, 1.0, 1.0), 'v2': ({2: .6, 0: .4}, 1.0, 1.0),
  'Dorien Kuiper': ({1: .55, 4: .45}, 1.02, .98), 'Fenna': ({3: .6, 4: .4}, 1.03, 1.07), 'Onbekend nummer': ({3: .6, 4: .4}, 1.03, 1.07),
  'Rutger': ({5: .5, 9: .5}, 1.06, 1.0), 'Teun': ({7: .5, 9: .5}, .9, .9)}
NAAM = list(STEM)
def mix(bron, doel):
    b = open(bron, 'rb').read(); d = struct.unpack('<6q', b[:48]); f = np.frombuffer(b[48:], '<f4'); n = d[0]; a = f[:n * d[1] * d[2]].reshape(n, -1); c = f[n * d[1] * d[2]:].reshape(n, -1); W = np.zeros((len(NAAM), n), 'f4')
    for i, k in enumerate(NAAM):
        for s, w in STEM[k][0].items(): W[i, s] = w
    open(doel, 'wb').write(struct.pack('<6q', len(NAAM), *d[1:3], len(NAAM), *d[4:]) + (W @ a).astype('<f4').tobytes() + (W @ c).astype('<f4').tobytes())
def maak(M, uit, th=2):
    v = os.path.join(uit, f'stemmen{os.getpid()}.bin'); mix(M + '/voice.bin', v); m = S.OfflineTtsSupertonicModelConfig(duration_predictor=M + '/duration_predictor.onnx', text_encoder=M + '/text_encoder.onnx', vector_estimator=M + '/vector_estimator.onnx', vocoder=M + '/vocoder.onnx', tts_json=M + '/tts.json', unicode_indexer=M + '/unicode_indexer.bin', voice_style=v)
    return S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=m, num_threads=th, provider='cpu'), max_num_sentences=1))
# ── getallen als woord
E_ = 'nul een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien'.split(); T_ = ' tien twintig dertig veertig vijftig zestig zeventig tachtig negentig'.split(' ')
def getal(n):
    if n < 20: return E_[n]
    if n < 100: a, b = divmod(n, 10); return T_[a] if not b else E_[b] + ('ën' if E_[b].endswith('e') else 'en') + T_[a]
    if n < 1000: a, b = divmod(n, 100); return ('' if a == 1 else E_[a]) + 'honderd' + (getal(b) if b else '')
    a, b = divmod(n, 1000); return ('' if a == 1 else getal(a)) + 'duizend' + (' ' + getal(b) if b else '')
def jaar(n): return getal(n // 100) + (getal(n % 100) if n % 100 else 'honderd') if 1100 < n < 2000 else getal(n)
def spreekbaar(t):
    t = t.replace('“', '').replace('”', '').replace('’', "'").replace('‘', "'").replace('…', '...').replace('×', ' bij ').replace('E.K.', 'E K.').replace("'83", 'drieëntachtig').replace("'84", 'vierentachtig'); t = re.sub(r'(\d+),(\d)', lambda m: getal(int(m[1])) + ' komma ' + getal(int(m[2])), t); t = re.sub(r'\d+', lambda m: jaar(int(m[0])), t); t = re.sub(r"\s*\.\.\.\s*", '... ', t).strip(); return t[0].upper() + t[1:] if t else t
sleutel = lambda stem, t: hashlib.sha1((repr(STEM[stem]) + stem + '|' + spreekbaar(t)).encode()).hexdigest()[:16]
def zeg(tts, stem, t, stappen=12, extra=1.):
    g = S.GenerationConfig(); g.sid = NAAM.index(stem); g.speed = STEM[stem][1] / STEM[stem][2] * extra; g.num_steps = stappen; g.extra = {'lang': 'nl'}; g.silence_scale = .5; a = tts.generate(spreekbaar(t), g); x = np.asarray(a.samples, 'f4'); return draai(x, STEM[stem][2]), a.sample_rate
def draai(x, k): n = int(len(x) / k); return x if k == 1 else np.interp(np.arange(n) * k, np.arange(len(x)), x).astype('f4')
if __name__ == '__main__':
    M, lijst, uit = sys.argv[1:4]; deel, van = map(int, (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/')); os.makedirs(uit, exist_ok=True); L = json.load(open(lijst)); taak = {sleutel(s, t): (s, t) for _, t, _, s in L}; taak = [(k, *q) for k, q in taak.items() if not os.path.exists(f'{uit}/{k}.wav')][deel::van]; tts = maak(M, uit); import time; t0 = time.time(); tot = 0; print('te doen', len(taak), flush=True)
    for i, (k, s, t) in enumerate(taak):
        x, sr = zeg(tts, s, t); sf.write(f'{uit}/{k}.tmp.wav', x, sr, 'PCM_16'); os.replace(f'{uit}/{k}.tmp.wav', f'{uit}/{k}.wav'); tot += len(x) / sr
        if i % 50 == 49: print(i + 1, 'van', len(taak), round(tot / 60, 1), 'min geluid', round(time.time() - t0), 's', flush=True)
    print('klaar', round(tot / 60, 1), 'min'); [os.remove(f'{uit}/{f}') for f in os.listdir(uit) if f == f'stemmen{os.getpid()}.bin']
