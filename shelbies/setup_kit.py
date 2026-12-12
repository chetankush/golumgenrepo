"""Rebuild shelbies/kit from Mr Quad's free kit (not in git: it is his code).
  python3 setup_kit.py ~/Downloads/Cartoon_Shorts_Kit_free.zip
Unzips, copies the kit, points it at this folder, switches the GPU to Metal and Windows fonts to Mac ones,
applies our gang patch (patches/salted-cows-gang.diff) and makes kit/.venv. Safe to re-run only on an empty kit/."""
import pathlib, re, shutil, subprocess, sys, tempfile, zipfile
HERE = pathlib.Path(__file__).resolve().parent; KIT = HERE / "kit"
assert len(sys.argv) == 2, __doc__
if KIT.exists() and any(p.name != "rick-match" for p in KIT.iterdir()): sys.exit(f"{KIT} already has files: move it away first")
with tempfile.TemporaryDirectory() as td:
    zipfile.ZipFile(sys.argv[1]).extractall(td)
    src = next(pathlib.Path(td).rglob("rick-style-short")) / "kit"
    shutil.copytree(src, KIT, dirs_exist_ok=True)   # dirs_exist_ok: our tracked 00-rig-test files may already be there
root = str(KIT)
for p in KIT.rglob("*.py"):
    s = p.read_text(encoding="utf8"); t = s.replace("C:\\" + "cartoon-kit", root).replace("C:/" + "cartoon-kit", root)
    t = re.sub(re.escape(root) + r"((?:\\[A-Za-z0-9_.\-]+)+)", lambda m: root + m.group(1).replace("\\", "/"), t)   # Windows sub-paths
    t = t.replace('compute_device_type = "OPTIX"', 'compute_device_type = "METAL"').replace('for t in ("OPTIX", "CUDA"):', 'for t in ("METAL", "OPTIX", "CUDA"):')
    t = t.replace('"C:/Windows/Fonts/arialbd.ttf"', '"/System/Library/Fonts/Supplemental/Arial Bold.ttf"')
    if t != s: p.write_text(t, encoding="utf8")
subprocess.run(["patch", "-p1", "-N", "-i", str(HERE / "patches/salted-cows-gang.diff")], cwd=KIT / "rick-match/stories/01-salted-cows", check=True)
subprocess.run([sys.executable, "-m", "venv", str(KIT / ".venv")], check=True)
subprocess.run([str(KIT / ".venv/bin/pip"), "install", "-q", "numpy", "pillow", "scipy", "opencv-python-headless", "faster-whisper", "requests"], check=True)
subprocess.run([str(KIT / ".venv/bin/python"), "-I", "rig/toonparts.py", "parts", "boss", "brother", "young"], cwd=KIT / "rick-match/stories/01-salted-cows", check=True)
print("kit ready:", KIT)
