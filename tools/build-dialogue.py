"""Build the on-shift dialogue pack with the same Mandarin MamboTTS as the guide.

python -B -X utf8 tools/build-dialogue.py --home E:/Tool/MamboTTS --port 9880
python -B -X utf8 tools/build-dialogue.py --verify

The latter decodes MP3s with FFmpeg, without a sound device or TTS engine.
"""
import argparse
import base64
import hashlib
from importlib import import_module
import json
from pathlib import Path
from tempfile import TemporaryDirectory

# Reuse the guide's official CLI invocation, ignored WAV cache and PCM decoder.
guide = import_module('build-narrator')
guide.CACHE = guide.CACHE.with_name('walk-dialogue')
OUTPUT = guide.ROOT / 'relay' / 'dialogue-pack.js'
PREFIX = 'window.WALK_LINES='
# Acting role, time available before the next response, displayed words.
SCRIPT = {
    'hello':   ('mambo', 2.8, '早呀！我来接早班。'),
    'card':    ('guard', 2.8, '曼波，刷一下工牌。'),
    'pass':    ('guard', 2.7, '好啦，去更衣吧！'),
    'gown':    ('mambo', 4.0, '帽子、拉链、手套，都齐啦。'),
    'shower':  ('mambo', 4.4, '两扇门都关好，风淋才会启动。'),
    'wind':    ('mambo', 3.6, '哇，耳朵要被吹跑啦！'),
    'call':    ('mambo', 4.2, '固晶机缺料，帮我叫辆小车吧！'),
    'send':    ('store', 4.5, '收到，七号批，送到二号固晶机。'),
    'loaded':  ('store', 3.4, '料盒到位，小车出发！'),
    'dock':    ('mambo', 4.3, '先对接，再核对机台和批号。'),
    'in':      ('store', 3.4, '核对通过，满盒送进去。'),
    'out':     ('mambo', 4.3, '空盒带回来，下一批还能用。'),
    'fault':   ('mambo', 3.6, '咦？吸嘴真空低，机台停了！'),
    'hold':    ('tech',  4.8, '这批我先挂起，麻烦设备工程师过来。'),
    'check':   ('ee',    3.7, '到了，我来查真空曲线。'),
    'fix':     ('ee',    3.6, '吸嘴漏气，换好再试吸。'),
    'ok':      ('ee',    4.3, '真空恢复了，请工艺确认首件。'),
    'first':   ('pe',    4.6, '首件贴装位置合格，胶量也正常。'),
    'release': ('pe',    3.4, '记录已签，继续生产吧。'),
    'done':    ('mambo', 3.6, '收到！复机时间我来记。'),
}
guide.SCRIPT = {key: row[2] for key, row in SCRIPT.items()}

# Keep Mambo's original pitch. Use small pitch and cadence changes so listeners
# can also hear the change of speaker on the radio or in an off-camera reply.
PROFILES = {
    'mambo': (1.000, 1.00),
    'guard': (0.945, 0.96),
    'store': (1.045, 1.02),
    'tech':  (1.075, 1.05),
    'ee':    (0.915, 0.98),
    'pe':    (1.025, 0.94),
}


def envelope(frames):
    norm = sorted(frames)[int(.91 * len(frames))]
    return [min(100, round(96 * (a * .76 + b * .24) / norm))
            for a, b in zip(frames, frames[1:] + [0])]


def encode(key):
    role, slot, text = SCRIPT[key]
    pitch, pace = PROFILES[role]
    src = guide.path_for(key)
    dest = src.with_suffix('.mp3')
    raw, peak, rms, _ = guide.analyze(src)
    # Allow for the final syllable and a small gap before a handoff.
    pace = max(pace, raw / (slot - .17))
    if pace > 1.19:
        raise ValueError(f'Record a shorter take for {key} ({raw:.2f}s in {slot:.2f}s)')
    filters = []
    if pitch != 1:
        filters.extend(['aresample=32000', f'asetrate={round(32000 * pitch)}',
                        'aresample=32000'])
    if pace != pitch:
        filters.append(f'atempo={pace / pitch:.6f}')
    filters.extend(['afade=t=in:d=0.003', 'areverse', 'afade=t=in:d=0.016', 'areverse',
                    f'volume={min(.77 / peak, .092 / rms):.6f}'])
    guide.ffmpeg(src, '-af', ','.join(filters), '-ac', '1', '-ar', '24000',
                 '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1',
                 '-write_id3v1', '0', '-id3v2_version', '0', '-write_xing', '1', dest)
    duration, _, _, frames = guide.analyze(dest)
    print(f'{key:8} {role:6} {duration:5.2f} / {slot:.2f}s  {text}')
    data = base64.b64encode(dest.read_bytes()).decode('ascii')
    return dict(text=text, url='data:audio/mpeg;base64,' + data,
                duration=round(duration, 5), levels=envelope(frames))


def verify(lines):
    if lines.keys() != SCRIPT.keys():
        raise ValueError(f'Dialogue keys differ: {lines.keys() ^ SCRIPT.keys()}')
    with TemporaryDirectory() as tmp:
        src = Path(tmp) / 'clip.mp3'
        seen, total = set(), 0
        for key, clip in lines.items():
            _, slot, text = SCRIPT[key]
            if clip['text'] != text or not clip['url'].startswith('data:audio/mpeg;base64,'):
                raise ValueError(f'Check text or media for {key}')
            track = base64.b64decode(clip['url'].split(',', 1)[1], validate=True)
            digest = hashlib.sha256(track).digest()
            if digest in seen:
                raise ValueError(f'Duplicate dialogue: {key}')
            seen.add(digest)
            src.write_bytes(track)
            duration, peak, rms, frames = guide.analyze(src)
            if abs(duration - clip['duration']) > .002 or duration > slot:
                raise ValueError(f'Check handoff timing for {key}: {duration:.2f}s')
            if not .03 < rms < .18 or not .1 < peak < 1:
                raise ValueError(f'Check volume for {key}')
            # Different FFmpeg builds can round a PCM sample a bit differently.
            expected, stored = envelope(frames), clip['levels']
            if len(stored) != len(expected) or any(
                not 0 <= v <= 100 or abs(v - e) > 1 for v, e in zip(stored, expected)
            ):
                raise ValueError(f'Check lip envelope for {key}')
            if max(stored[:8]) < 10 or max(stored[-16:]) < 10:
                raise ValueError(f'Check lead-in and tail silence for {key}')
            total += duration
    print(f'PASS  {len(lines)} distinct dialogue clips, {total:.2f}s, '
          'slot limits, gain and 30 Hz lip envelopes')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--home', type=Path, default=Path('E:/Tool/MamboTTS'))
    ap.add_argument('--port', type=int)
    ap.add_argument('--verify', action='store_true',
                    help='Check bundled MP3s without invoking MamboTTS')
    ap.add_argument('--keys', choices=SCRIPT, nargs='+',
                    help='Only synthesize missing lines from this list')
    args = ap.parse_args()
    if args.verify:
        data = OUTPUT.read_text(encoding='utf-8').strip()
        verify(json.loads(data.removeprefix(PREFIX).removesuffix(';')))
    else:
        guide.CACHE.mkdir(exist_ok=True, parents=True)
        guide.synthesize(args)
        if all(guide.path_for(k).exists() for k in SCRIPT):
            lines = {k: encode(k) for k in SCRIPT}
            verify(lines)
            packed = json.dumps(lines, ensure_ascii=False, separators=(',', ':'))
            OUTPUT.write_text(PREFIX + packed + ';\n', encoding='utf-8', newline='\n')
