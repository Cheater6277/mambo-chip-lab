"""Synthesize the factory guide with MamboTTS, then build its MP3 bank.

Use Python 3.10+, ffmpeg on PATH and an installed Windows MamboTTS
portable runtime with its Mandarin voice engine running on localhost.
python -B -X utf8 tools/build-narrator.py --home E:/Tool/MamboTTS --port 9880
python -B -X utf8 tools/build-narrator.py --verify
No software is needed to play these lines on the published site.
The ignored WAV cache is keyed by script. Remove the corresponding
local WAV to retry a take after changing voices or engine settings.
"""
import argparse
import base64
from array import array
import contextlib
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time
from math import sqrt
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'tools' / 'relay-review' / 'factory-voice'
OUTPUT = ROOT / 'relay' / 'narrator-pack.js'
SCRIPT = {
    'gate': '跟我来，先在门岗刷卡，访客还要登记找人接。',
    'clean': '换好洁净服，再进风淋室，把身上的浮尘吹走。',
    'bond': '看，芯片底下这滴胶，能把它固定在引线框架上。',
    'store': '仓库发料先扫批号，再看材料有没有过期。',
    'agv': '小车送来料盒，先对接，再核对批号，才能上料。',
    'probe': '探针碰到焊盘，测过的每颗芯片，都在图上留个记号。',
    'dice': '先磨薄晶圆背面，再沿着切割道，把芯片分开。',
    'wire': '细金属丝一头连芯片，一头接到框架的引脚上。',
    'mold': '模具合起来，树脂填进空隙，固化后就能保护芯片。',
    'finish': '剪掉连筋，弯出引脚，再核对表面的批号。',
    'burn': '这批要做老化，通电加温，让早期故障提前暴露。',
    'test': '分选机负责送件，测试机测电性能，再按结果分档。',
    'ship': '出货前，质量员要核对批号、数量和放行记录。',
    'service': '换线得换工装，核对配方，首件合格才能继续。',
    'lab': '换了新胶，先用小批试片，对比强度和空洞。',
    'meeting': '交班啦！哪批暂停了，谁来跟进，什么时候复查？',
    'swap': '按芯片尺寸，选合适的吸嘴。',
    'cal': '用九个点，把图像坐标换成机器坐标。',
    'glue': '控制胶量，压下去才不会溢胶。',
    'pick': '下方顶针托起芯片，上方吸嘴接住。',
    'press': '对准位置，控制下压力，再松开吸嘴。',
    'alarm': '先暂停，看看哪一个信号不对。',
    'gel': '托盘下方抽气，胶膜向下凹，吸嘴就能拾取芯片。',
    'trace': '沿着轨迹出胶，留意胶线有没有断开。',
    'force': '测力前先记零点，再用已知载荷复核。',
    'height': '先测板面高度，再算吸嘴要落多深。',
    'align': '找到两个标记点，算出基板的位置和转角。',
    'inspect': '抬头看！上视相机会检查芯片有没有吸歪。',
    'cobwire': '焊线从芯片焊盘出发，跨过这段距离，连到板上。',
    'encap': '看，胶体铺开，盖住芯片和金线，把接点保护起来。',
    'boardtest': '夹具压合，探针接触测试点，看看电路通不通。',
    'flatpick': '吸嘴轻轻落下，等真空稳定，再把物料提起来。',
    'manual': '这台设备要人工上料，核对料盒和机台编号，再扫码交接。',
    'relay0': '沿着切割道分开晶圆，下一棒接好啦！',
    'relay1': '收到！我来点胶，把芯片贴到板上。',
    'relay2': '轮到我啦，金线把信号引到板上。',
    'relay3': '我来滴胶保护金线，测试点要留出来哦！',
    'relay4': '探针接上测试点，这块板通过啦！',
}

def spoken(key):
    # Only the synthesizer sees these phonetic hints. The default Mandarin
    # engine otherwise reads 落下 as là xià and 载荷 as zài hé.
    return SCRIPT[key].replace('落下', '洛下').replace('载荷', '载贺')

def path_for(key):
    digest = hashlib.sha256(spoken(key).encode()).hexdigest()[:12]
    return CACHE / f'{key}-{digest}.wav'

def synthesize(args):
    missing = [k for k in args.keys or SCRIPT if not path_for(k).exists()]
    if not missing:
        return
    adapter = ROOT / 'tools' / 'mambo-audio'
    if args.port or not (adapter/'render.py').exists():
        worker = contextlib.nullcontext(f'http://127.0.0.1:{args.port or 9880}')
        home, env = args.home.resolve(), dict(os.environ, PYTHONUTF8='1')
    else:
        sys.path.insert(0, str(adapter))
        import render
        render.log = CACHE / f'narrator-{os.getpid()}.log'
        worker = render.worker()
        home, env = render.home, render.environment()
    with worker as url:
        for k in missing:
            start = time.monotonic()
            dest = path_for(k)
            pending = dest.with_suffix('.pending.wav')
            cmd = [home / 'runtime' / 'python.exe', '-B', '-m', 'mambotts', 'synth',
                   spoken(k), '-o', pending, '--api-url', url, '--speed', '1.02',
                   '--no-cache', '--json']
            subprocess.run(cmd, cwd=home, env=env, check=True, timeout=240)
            pending.replace(dest)
            print(k, SCRIPT[k], '%.1fs' % (time.monotonic() - start), flush=True)

def ffmpeg(path, *args):
    return subprocess.check_output(
        ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', path, *args])

def analyze(path):
    raw = ffmpeg(path, '-ac', '1', '-ar', '24000', '-f', 's16le', '-')
    samples = array('h', raw)
    if sys.byteorder != 'little':
        samples.byteswap()
    if not 24000 < len(samples) < 24000*12:
        raise ValueError('Check speech duration: ' + str(path))
    frames = []
    for pos in range(0, len(samples), 800):
        piece = samples[pos:pos+800]
        frames.append(sqrt(sum(s*s for s in piece)/len(piece))/32768)
    active = [f for f in frames if f > 0.012]
    if len(active) < .30 * len(frames):
        raise ValueError('Sparse speech signal: ' + str(path))
    return (len(samples)/24000, max(map(abs, samples))/32768,
            sqrt(sum(f*f for f in active)/len(active)), frames)

# Semitone envelopes at the start, first emphasis, comma, reply and tail.
# Vary a phrase smoothly rather than snapping pitch at syllable boundaries.
# The MP3 reactions bypass this pass entirely.
ACTING = {
    'hello': (1.1, 2.9, -.4, 1.4, .1),
    'card': (1.3, .1, -.9, .7, -1.3),
    'pass': (.4, 2.3, -.5, .4, 1.6),
    'gown': (1.5, -.6, 1.3, -.5, 2.3),
    'shower': (1.1, .4, -1.3, .8, -1.5),
    'wind': (3.1, 1.3, -.2, 2.4, 1.3),
    'call': (.3, 1.1, -1.4, .8, 2.4),
    'send': (1.4, -.9, .9, .2, -1.6),
    'loaded': (1.2, -.6, .2, 1.1, 2.5),
    'dock': (1.1, -.9, 1.2, .2, -1.2),
    'in': (.4, 1.2, -.4, .7, -1.4),
    'out': (1.2, .4, -1.1, .6, 1.7),
    'fault': (2.8, 1.4, -.6, 1.1, -2.3),
    'hold': (.2, -1.5, .3, 1.3, -.8),
    'check': (1.5, -.6, .9, -.3, -1.4),
    'fix': (.7, -.4, -1.4, 1.2, -1.2),
    'ok': (1.4, -.1, -1.2, 1.1, -.8),
    'first': (1, -.1, -.7, .8, -1.5),
    'release': (.6, -1.1, .5, 1.3, -.2),
    'done': (2.6, .1, -.9, 1.3, 1.7),
}


def inflect(src, curve):
    """Render a continuously varying tape speed and light stress at 48 kHz.

    Normalize integrated travel so the last sample is reached on time. Pitch
    changes also speed up and slow down syllables within the phrase. The
    result is decoded again after encoding for lip and slot verification.
    """
    pcm = array('h', ffmpeg(src, '-ac', '1', '-ar', '48000', '-f', 's16le', '-'))
    if sys.byteorder != 'little':
        pcm.byteswap()
    n = len(pcm)
    # Five-millisecond control points. Smooth at each prosodic landmark.
    count = max(2, round(n / 240))
    pitch = []
    for i in range(count + 1):
        u = i / count * (len(curve) - 1)
        j = min(int(u), len(curve) - 2)
        v = u - j
        pitch.append(curve[j] + (curve[j+1] - curve[j]) * (v*v*(3-2*v)))
    rate = [2**(p/12) for p in pitch]
    mean = (sum(rate) - (rate[0]+rate[-1])*.5) / count
    out = array('h')
    pcm.extend([0, 0])
    x = 0.0
    for i in range(n):
        r = i*count/n
        j = int(r)
        step = (rate[j]+(rate[j+1]-rate[j])*(r-j))/mean
        k = min(int(x), n-1)
        f = x-k
        # Four-point cubic interpolation before the final low-pass/decimation.
        a,b,c,d = pcm[k-1],pcm[k],pcm[k+1],pcm[k+2]
        y = b + .5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
        out.append(max(-32768, min(32767, round(y*(1+.73*(step-1))))))
        x += step
    if sys.byteorder != 'little':
        out.byteswap()
    return out.tobytes()


def render_take(src, curve, *args):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 's16le',
                    '-ar', '48000', '-ac', '1', '-i', 'pipe:0', *args],
                   input=inflect(src, curve), check=True)


def tour_curve(key):
    if key in ('gate', 'clean', 'agv', 'store', 'relay0', 'relay3'):
        return (1.25, -.65, 1, .2, -1.1)
    if key in ('alarm', 'force', 'height', 'probe', 'inspect'):
        return (.4, .9, -1.05, .5, -1.45)
    if SCRIPT[key].endswith('！'):
        return (.75, -.4, .8, -.65, 1.4)
    return (.4, 1.15, -.6, .55, -1.2)

def encode(key):
    src = path_for(key)
    dest = src.with_suffix('.mp3')
    # Match the active RMS of the original seven cues, leaving room for FX.
    _, peak, rms, _ = analyze(src)
    gain = min(.78/peak, .091/rms)
    render_take(src, tour_curve(key), '-af', f'volume={gain:.6f}', '-ac', '1', '-ar', '24000',
           '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1',
           '-write_id3v1', '0', '-id3v2_version', '0', '-write_xing', '1', dest)
    duration, peak, rms, frames = analyze(dest)
    if not .10 < peak < 1:
        raise ValueError(f'Check peak for {key}: {peak}')
    # Use the final, gapless MP3 decode for a 30 fps lip envelope. Look
    # ahead a fraction of one frame, just as the short recorded cues do.
    norm = sorted(frames)[int(.91*len(frames))]
    levels = [min(100, round(96*(a*.76+b*.24)/norm))
              for a,b in zip(frames, frames[1:]+[0])]
    print(f'{key:8} {duration:5.2f}s peak {peak:.2f}, rms {rms:.3f}, {len(levels)} frames')
    data = base64.b64encode(dest.read_bytes()).decode('ascii')
    return {'text': SCRIPT[key], 'url': 'data:audio/mpeg;base64,' + data,
            'duration': round(duration, 5), 'levels': levels}

def build():
    lines = {key: encode(key) for key in SCRIPT}
    if len({item['url'] for item in lines.values()}) != len(lines):
        raise ValueError('Duplicate narration')
    packed = json.dumps(lines, ensure_ascii=False, separators=(',', ':'))
    OUTPUT.write_text('window.FACTORY_LINES='+packed+';\n', encoding='utf-8', newline='\n')
    print(f'{len(lines)} narration clips, {OUTPUT.stat().st_size} bytes')

def verify():
    """Check bundled bytes and lips offline. Never play audio or execute JS."""
    data = OUTPUT.read_text(encoding='utf-8').strip()
    lines = json.loads(data.removeprefix('window.FACTORY_LINES=').removesuffix(';'))
    if lines.keys() != SCRIPT.keys():
        raise ValueError('Narration keys differ: ' + str(lines.keys() ^ SCRIPT.keys()))
    with TemporaryDirectory() as tmp:
        seen = set()
        total = 0
        for key, clip in lines.items():
            if clip['text'] != SCRIPT[key] or not clip['url'].startswith('data:audio/mpeg;base64,'):
                raise ValueError(f'Check text or media for {key}')
            track = base64.b64decode(clip['url'].split(',',1)[1], validate=True)
            digest = hashlib.sha256(track).digest()
            if digest in seen:
                raise ValueError(f'Duplicate audio: {key}')
            seen.add(digest)
            src = Path(tmp)/'clip.mp3'
            src.write_bytes(track)
            duration, peak, rms, frames = analyze(src)
            total += duration
            levels = clip['levels']
            if abs(duration-clip['duration']) > .002 or len(frames) != len(levels):
                raise ValueError(f'Unaligned duration: {key}')
            if key.startswith('relay') and duration > 5.30:
                raise ValueError(f'Longer than the handoff slot: {key}')
            if not .03 < rms < .18 or peak >= 1:
                raise ValueError(f'Check gain: {key}')
            # A loud syllable must never map to a closed mouth.
            if any(not 0 <= n <= 100 or (f > rms and n < 8)
                   for n,f in zip(levels,frames)):
                raise ValueError(f'Check lip envelope: {key}')
        print(f'PASS  {len(lines)} distinct MP3s, {total:.2f}s verified against 30 Hz lip envelopes')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--home', type=Path, default=Path('E:/Tool/MamboTTS'))
    ap.add_argument('--port', type=int)
    ap.add_argument('--verify', action='store_true',
                    help='Decode and check the published clips without running MamboTTS')
    ap.add_argument('--keys', nargs='+', choices=SCRIPT,
                    help='Generate only these missing WAVs, e.g. --keys gate clean')
    args = ap.parse_args()
    if args.verify:
        verify()
    else:
        CACHE.mkdir(exist_ok=True, parents=True)
        synthesize(args)
        if all(path_for(k).exists() for k in SCRIPT):
            build()
            verify()
