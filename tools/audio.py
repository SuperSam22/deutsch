"""Озвучує data/verbs.js і data/words.js голосом Piper, пише audio/*.mp3 та audio/index.js.
Запуск: python tools/audio.py шлях/до/de_DE-thorsten-medium.onnx   (потрібні piper-tts і ffmpeg)
Ім'я файлу – FNV-1a від тексту, як Core.audioName. Наявні файли не переробляє, зайві видаляє."""
import json, re, subprocess, sys, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio'


def name(text):
    h = 0x811c9dc5
    for b in text.encode('utf-8'):
        h = (h ^ b) * 0x01000193 & 0xffffffff
    return f'{h:08x}'


def texts():
    s = '\n'.join(re.sub(r'^\s*//.*$', '', (ROOT / 'data' / f).read_text(encoding='utf-8'), flags=re.M) for f in ('verbs.js', 'words.js'))
    lit = r'("(?:[^"\\]|\\.)*")'
    get = lambda key: [json.loads(x) for x in re.findall(r'\b' + key + r': ' + lit, s)]
    gaps, answers = get('gap'), get('answer')
    assert len(gaps) == len(answers), 'gap і answer мають іти парами'
    full = [g.replace('___', a) for g, a in zip(gaps, answers)]
    return list(dict.fromkeys(get('verb') + get('word') + [re.sub(r'[\[\]]', '', t) for t in get('de')] + full))


def main():
    from piper import PiperVoice
    all_texts = [t for t in texts() if t]
    names = {name(t): t for t in all_texts}
    assert len(names) == len(all_texts), 'два тексти дали однакове ім’я'
    OUT.mkdir(exist_ok=True)
    for f in OUT.glob('*.mp3'):
        if f.stem not in names:
            f.unlink()
    todo = [(n, t) for n, t in names.items() if not (OUT / f'{n}.mp3').exists()]
    print(f'усього {len(names)}, озвучити {len(todo)}', flush=True)
    voice = PiperVoice.load(sys.argv[1]) if todo else None
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as pool:
        def encode(n):
            wav, part = Path(tmp) / f'{n}.wav', Path(tmp) / f'{n}.mp3'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-18:TP=-2',
                            '-ar', '22050', '-ac', '1', '-b:a', '40k', '-map_metadata', '-1', part], check=True)
            (OUT / f'{n}.mp3').write_bytes(part.read_bytes())
            wav.unlink()
        jobs = []
        for i, (n, t) in enumerate(todo, 1):
            with wave.open(str(Path(tmp) / f'{n}.wav'), 'wb') as f:
                voice.synthesize_wav(t if t[-1] in '.?!' else t + '.', f)   # крапка дає спокійну інтонацію
            jobs.append(pool.submit(encode, n))
            if i % 100 == 0:
                print(i, flush=True)
        for j in jobs:
            j.result()
    size = sum((OUT / f'{n}.mp3').stat().st_size for n in names)
    (OUT / 'index.js').write_text('// Створює tools/audio.py. Не редагувати вручну.\n'
        f'window.AUDIO = {{ mb: {size / 1e6:.1f}, names: "{" ".join(sorted(names))}".split(" ") }};\n', encoding='utf-8', newline='\n')
    print('готово', len(names), 'файлів,', round(size / 1e6, 1), 'МБ')


main()
