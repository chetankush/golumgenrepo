"""Narration via ElevenLabs (needs ELEVENLABS_API_KEY in the environment, never stored). Writes data/narration.wav, lines.json, words.json.
  ELEVENLABS_API_KEY=... python3 tools/voice_eleven.py [voice_id] [speed]     one request for the whole script (continuous delivery)."""
import base64, json, os, subprocess, sys, urllib.request
from pathlib import Path
P = Path(__file__).resolve().parent.parent
key = os.environ['ELEVENLABS_API_KEY']
voice = sys.argv[1] if len(sys.argv) > 1 else 'nPczCjzI2devNBz1zQrb'   # Brian
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.08
lines = json.loads((P / 'script.json').read_text())['lines']
text = ' '.join(l['text'] for l in lines)
body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': 0.38, 'similarity_boost': 0.8, 'style': 0.45, 'use_speaker_boost': True, 'speed': speed}}).encode()
req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128', body, {'xi-api-key': key, 'Content-Type': 'application/json'})
r = json.loads(urllib.request.urlopen(req, timeout=120).read())
(P / 'data/_n.mp3').write_bytes(base64.b64decode(r['audio_base64']))
al = r['alignment']; ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
lead = 0.35
words, i, li, pos = [], 0, 0, 0
bounds = []; o = 0
for l in lines: bounds.append((o, o + len(l['text']))); o += len(l['text']) + 1
cur = ''; ws = None
for k, c in enumerate(ch + [' ']):
    if c.isspace() or k == len(ch):
        if cur:
            line = next(n for n, (a, b) in enumerate(bounds) if a <= ws < b + 1)
            words.append({'w': cur, 'line': line, 's': round(st[ws] + lead, 3), 'e': round(en[k - 1] + lead, 3)}); cur = ''
    else:
        if not cur: ws = k
        cur += c
ls = []
for n in range(len(lines)):
    w = [x for x in words if x['line'] == n]; ls.append({'i': n, 'text': lines[n]['text'], 'start': w[0]['s'], 'end': w[-1]['e']})
dur = round(words[-1]['e'] + 3.2, 3)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(P / 'data/_n.mp3'), '-af', f'adelay={int(lead*1000)}|{int(lead*1000)}', '-ar', '48000', '-ac', '2', str(P / 'data/narration.wav')], check=True)
(P / 'data/words.json').write_text(json.dumps(words, indent=1)); (P / 'data/lines.json').write_text(json.dumps({'duration': dur, 'voice': voice, 'lines': ls}, indent=1))
print('ok', dur, 's', len(words), 'words'); [print(l['i'], l['start'], l['end']) for l in ls]
