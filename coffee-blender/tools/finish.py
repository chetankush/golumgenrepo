"""Finish the Blender film: sound mix + burned one-word captions + encode.
  python3 tools/finish.py            (from the project folder, after frames/ is rendered)
Sound: narration, local lofi music (ducked under the voice), café room tone, cup pops, coin clinks, card ticks, a door whoosh.
Every sound time comes from data/words.json, the same clock blender/build.py keys the animation to."""
import json, subprocess, pathlib, numpy as np
from scipy.io import wavfile
from scipy import signal

P = pathlib.Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(3)
W = json.loads((P / 'data/words.json').read_text()); LN = json.loads((P / 'data/lines.json').read_text())
nframes = len(list((P / 'frames').glob('f_*.png'))); DUR = nframes / 30
def w(line, n): ws = [x for x in W if x['line'] == line]; return ws[min(n, len(ws) - 1)]['s']
def L(i): return LN['lines'][i]['start']
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    if x.ndim > 1: x = x.mean(1)
    return signal.resample_poly(x, SR, sr) if sr != SR else x
N = int(DUR * SR) + SR; mix = np.zeros(N, np.float32)
def put(x, t, g=1.0): i = int(t * SR); x = x[: max(0, N - i)]; mix[i:i + len(x)] += x * g

voice = load(P / 'data/narration.wav'); put(voice, 0, 1.0)
music_p = P / 'audio/music.wav'
if not music_p.exists(): subprocess.run(['python3', str(P.parent / 'audio-tools/make_music.py'), 'lofi', str(int(DUR) + 2), str(music_p)], check=True)
music = load(music_p)[:N]
v = np.zeros(N, np.float32); v[:min(N, len(voice))] = voice[:N]; env = np.abs(v); env = signal.filtfilt(*signal.butter(2, 4 / (SR / 2)), env)   # duck the music under the voice
duck = 1 - 0.55 * np.clip(env / (env.max() * 0.25), 0, 1); fade = np.clip(np.arange(N) / SR / 0.8, 0, 1) * np.clip((DUR - np.arange(N) / SR) / 1.5, 0, 1)
mix[:len(music)] += music * 0.16 * duck[:len(music)] * fade[:len(music)]
room = signal.lfilter(*signal.butter(2, 900 / (SR / 2)), rng.standard_normal(N)).astype(np.float32); mix += room / np.abs(room).max() * 0.012   # café room tone

t = np.arange(int(0.25 * SR)) / SR
def clink(f=3200): return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 28) * 0.18
def pop(): return np.sin(2 * np.pi * (520 + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 30) * 0.25
def tick(): return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 80) * 0.2
def whoosh(): n = rng.standard_normal(len(t) * 3); b = signal.lfilter(*signal.butter(2, [300 / (SR / 2), 2500 / (SR / 2)], 'band'), n); return b * np.hanning(len(b)) * 0.08

put(whoosh(), max(0, L(1) - 0.6))
for i in range(5): put(pop(), w(2, 1) + i * 0.12, 0.8)                     # the five cups (build.py: w(2,1) + i*0.12)
for tt in (w(0, 2), w(2, 1), w(2, 7), w(3, 7), w(3, 19) + 1.0): put(tick(), tt, 0.9)   # cards pop in
t0, t1 = w(3, 7), w(3, 19)
for yr in range(10):                                                          # coins land on each stack
    ty = t0 + (t1 - t0) * yr / 9
    for k in range(6): put(clink(2900 + rng.integers(0, 900)), ty + k * 0.15, 0.5 + 0.05 * yr)
mix /= max(1e-6, np.abs(mix).max()) / 0.89                                    # peak about -1 dB
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))

# master to -14 LUFS (Rick's Clips level): gain + limiter at -2 dB, gain re-measured until within 0.3 LU
def lufs(f):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.rsplit(' I:', 1)[1].split('LUFS')[0])
master, g = P / 'data/master.wav', 0.0
for _ in range(4):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(P / 'data/mix.wav'), '-af', f'volume={g:.2f}dB,alimiter=limit=0.79:level=false', '-ar', '48000', str(master)], check=True)
    got = lufs(master)
    if abs(got + 14) < 0.3: break
    g += -14 - got
print(f'master {got:.1f} LUFS (gain {g:+.1f} dB)')

# one-word captions (ASS), plus small honest notes
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h}:{m:02d}:{s:05.2f}'
ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920', '', '[V4+ Styles]',
       'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
       'Style: Word,Inter Black,104,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,9,4,5,40,40,0,1',
       'Style: Note,Inter ExtraBold,30,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,4,0,2,60,60,150,1', '', '[Events]',
       'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
for i, x in enumerate(W):
    e = W[i + 1]['s'] if i + 1 < len(W) and W[i + 1]['line'] == x['line'] else x['e'] + 0.15
    txt = x['w'].upper().strip(',.?!')
    ass.append(f'Dialogue: 0,{ts(x["s"])},{ts(e)},Word,,0,0,0,,{{\\pos(540,1330)\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}}{txt}')
ass.append(f'Dialogue: 0,{ts(w(3, 7))},{ts(L(4))},Note,,0,0,0,,7% is a long-run stock market average, not guaranteed')
ass.append(f'Dialogue: 0,{ts(L(4))},{ts(DUR)},Note,,0,0,0,,A simple money lesson, not financial advice')
(P / 'data/captions.ass').write_text('\n'.join(ass) + '\n')

out = P / 'renders/coffee-real-cost.mp4'; fonts = P.parent / 'egg-village/fonts'
vf = f"vignette=angle=0.42,noise=alls=2:allf=t,ass={P / 'data/captions.ass'}:fontsdir={fonts}"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', str(P / 'frames/f_%04d.png'), '-i', str(master), '-vf', vf,
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', str(out)], check=True)
print(out, f'{DUR:.2f} s')
