"""Rig test on the Mac: the kit's Toon walks into the coffee café, stops, says one Kokoro line with lip sync, and casts a shadow.
blender -b <coffee.blend> -P test_rig.py -- <outdir> [pct] [taa] [frames a-b]"""
import bpy, os, sys, json, math
from mathutils import Vector as V
HERE = os.path.dirname(os.path.abspath(__file__)); STORY = os.path.join(HERE, "..", "01-salted-cows"); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
for p in (os.path.join(STORY, "rig"), STORY, os.path.join(ROOT, "kit2")): sys.path.insert(0, os.path.abspath(p))
import toonrig as TR
a = sys.argv[sys.argv.index("--") + 1:]; OUT = a[0]; PCT = int(a[1]) if len(a) > 1 else 50; TAA = int(a[2]) if len(a) > 2 else 16
FPS, VO_AT = 24, 1.7                       # the line starts 1.7 s in, after the walk
NF = int((VO_AT + 3.9) * FPS)
FR = range(*(int(x) + d for x, d in zip(a[3].split("-"), (0, 1)))) if len(a) > 3 else range(1, NF + 1)
S = bpy.context.scene
for o in [o for o in S.objects if o.name.startswith(("Leo_", "Card"))]: bpy.data.objects.remove(o)   # the coffee short's cut-outs and labels
S.render.fps = FPS; S.frame_start, S.frame_end = 1, NF; S.render.resolution_percentage = PCT; S.eevee.taa_render_samples = TAA
sun = max((o for o in S.objects if o.type == "LIGHT" and o.data.type == "SUN"), key=lambda o: o.data.energy)
key = bpy.data.objects.new("card_key", None); S.collection.objects.link(key)
key.location = sun.matrix_world.to_3x3() @ V((0, 0, 1)) * 40     # the cards shade toward the one sun
# (kit quirk: DEF has no mo_teeth, so it is keyed below)

# camera: a slow push that lands on him as he starts talking, then a moving hold (move-land-hold, eased keys)
old = S.camera; cam = bpy.data.objects.new("TestCam", bpy.data.cameras.new("TestCam")); S.collection.objects.link(cam); S.camera = cam
cam.data.lens = 30; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8
aim = bpy.data.objects.new("TestAim", None); S.collection.objects.link(aim); cam.data.dof.focus_object = aim
c = cam.constraints.new("TRACK_TO"); c.target = aim; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
for f, cp, ap in ((1, (0.1, 0.6, 1.45), (-0.8, 3.7, 1.0)), (46, (0.1, 0.85, 1.4), (0.2, 3.7, 1.0)), (NF, (0.15, 1.05, 1.38), (0.22, 3.7, 1.0))):   # inside the room (facade is y 0-0.3)
    cam.location = cp; cam.keyframe_insert("location", frame=f); aim.location = ap; aim.keyframe_insert("location", frame=f)
if old: bpy.data.objects.remove(old)

# Leo stand-in (the kit's "he" outfit): walks in from the left, plants his feet, then faces us and talks
WALK0, WALK1 = 1, 40
P0, P1 = V((-1.5, 3.7, 0.025)), V((0.2, 3.7, 0.025))
def root(f):
    t = min(max((f - WALK0) / (WALK1 - WALK0), 0), 1); e = t * t * (3 - 2 * t); return P0.lerp(P1, e)
def fwd(f): return V((1, 0, 0))
def make_steps(f_a, f_b, period=12, swing=7, lead=0.3, side=0.09):
    ev = {"L": [], "R": []}; k = 0
    while f_a + k * period <= f_b:
        for s_, off in (("L", 0.0), ("R", period / 2)):
            fl = f_a + k * period + off; fd = fl + swing; F_ = fwd(fd); Sd = V((F_.y, -F_.x, 0)) * (side if s_ == "L" else -side)
            p = root(fd) + F_ * lead * (1 if fd < WALK1 else 0) + Sd; p.z = 0.025; ev[s_].append((fl, fd, p))
        k += 1
    for s_, dx in (("L", -0.13), ("R", 0.13)):   # last step: feet side by side once he faces us
        fl = ev[s_][-1][1] + 2 + (4 if s_ == "R" else 0); ev[s_].append((fl, fl + 7, P1 + V((dx, 0, 0))))
    return ev
def plant_fn(ev, start):
    def fn(f):
        cur = start.copy()
        for fl, fd, tgt in ev:
            if f < fl: return cur
            if f < fd:
                t = (f - fl) / (fd - fl); e = t * t * (3 - 2 * t); p = cur.lerp(tgt, e); p.z += 0.16 * math.sin(math.pi * t); return p
            cur = tgt
        return cur
    return fn
he = TR.Toon("leo", os.environ.get("ROLE", "he"), 1.75, key, cam, seed=3, root=root)
st = make_steps(WALK0, WALK1 - 6)
he.plant["L"] = plant_fn(st["L"], P0 + V((0, 0.09, 0))); he.plant["R"] = plant_fn(st["R"], P0 + V((0, -0.09, 0)))
K = he.key; f0 = VO_AT * FPS
K(1, mo_teeth=0.0, pL=1, pR=1, dir=1, turn=0.9, lean=6, mo_smile=0.6, eo=0.8, look=0.5)
K(WALK1 - 4, turn=0.9, lean=4)
K(WALK1 + 4, turn=0.0, lean=-2, look=0.0, squash=0.97)                    # settles, turns to us
K(f0 - 3, aRx=0.75, aRy=3.0, brow_lift=0.3, eo=0.95)                       # anticipation before "Five dollars"
K(f0 + 8, aRx=1.25, aRy=4.3, lean=-4, tilt=-6)                              # hand up: five
K(f0 + 0.95 * FPS, aRx=1.05, aRy=3.6, tilt=6, brow=0.15)                   # "a day?" head tilt
K(f0 + 1.5 * FPS, aRx=1.35, aRy=4.6, aLx=-1.25, aLy=4.3, lean=3, hop=0.05, squash=1.05, eo=1.0, brow_lift=0.4)   # "That's..." both arms up
K(f0 + 2.3 * FPS, hop=0.0, squash=1.0)
K(f0 + 3.0 * FPS, aRx=0.9, aRy=2.9, aLx=-0.9, aLy=2.9, lean=0, tilt=0, mo_smile=0.9, brow_lift=0.1)   # lands, grins (moving hold)
if os.environ.get("ROLE") == "boss":   # the boss: stern, talks through a tight mouth (no grin), small gestures
    he.talk_smile, he.talk_teeth = 0.05, 0.35
    for f_ in list(he.ch.get("mo_smile", {})): he.ch["mo_smile"][f_] = 0.12
    K(1, brow=-0.12, eo=0.55); K(f0 + 1.5 * FPS, eo=0.7, brow_lift=0.1, hop=0.0, squash=1.0)
he.speak([(0.0, 3.0)], -VO_AT, os.path.join(HERE, "data/words.json"), os.path.join(HERE, "data/narration.wav"), fps=FPS, nf=NF, gain=0.7 if os.environ.get("ROLE") == "boss" else 1.0)
he.solve(list(range(1, NF + 1)))
faces = TR.paint_faces([he], list(FR), python=os.path.join(ROOT, "..", ".venv/bin/python"))
os.makedirs(OUT, exist_ok=True)
for f in FR:
    S.frame_set(f); he.pose(f, faces[("leo", f)]); bpy.context.view_layer.update()
    S.render.filepath = os.path.join(OUT, "f_%04d.png" % f); bpy.ops.render.render(write_still=True)
print("RIGTEST done", len(FR), "frames ->", OUT)
