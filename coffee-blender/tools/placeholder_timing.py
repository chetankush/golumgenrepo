"""Placeholder voice timing (until the real narration exists): writes data/words.json + data/lines.json in the voice tool's format.
Skips if a real narration is already there. Run from the project folder: python3 tools/placeholder_timing.py"""
import json, pathlib
P = pathlib.Path(__file__).resolve().parent.parent
if (P / 'data/narration.wav').exists(): raise SystemExit('real narration exists; keeping its timing')
S = json.loads((P / 'script.json').read_text()); t = S.get('lead', 0.35); words, lines = [], []
for i, ln in enumerate(S['lines']):
    s0 = t
    for w in ln['text'].split():
        d = 0.1 + 0.03 * len(w); words.append({'w': w, 'line': i, 's': round(t, 3), 'e': round(t + d, 3)}); t += d + 0.04
    lines.append({'i': i, 'text': ln['text'], 'start': round(s0, 3), 'end': round(t, 3)}); t += 0.3
(P / 'data').mkdir(exist_ok=True)
(P / 'data/words.json').write_text(json.dumps(words, indent=1))
(P / 'data/lines.json').write_text(json.dumps({'duration': round(t, 3), 'placeholder': True, 'lines': lines}, indent=1))
print('placeholder timing', round(t, 2), 's')
