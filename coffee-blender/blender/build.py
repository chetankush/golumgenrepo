# "The real cost of your coffee": a realistic golden-hour café in Blender, flat Leo cut-outs, ONE camera move, 3D label cards.
# Run (from the project folder):  blender -b -P blender/build.py -- [eevee|cycles]      → writes blender/coffee.blend
# Timing comes from data/words.json + data/lines.json (real voice or tools/placeholder_timing.py), so re-running re-times the film.
import bpy, json, math, random, sys, pathlib
from mathutils import Vector

P = pathlib.Path(__file__).resolve().parent.parent
ENGINE = (sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 1 else 'cycles').lower()
FPS = 30; random.seed(7)
WORDS = json.loads((P / 'data/words.json').read_text()); LINES = json.loads((P / 'data/lines.json').read_text())
DUR = LINES['duration'] + (2.6 if LINES.get('placeholder') else 0.2)   # the voice tool's duration already includes the outro
def w(line, n):   # start time of word n of a line
    ws = [x for x in WORDS if x['line'] == line]; return ws[min(n, len(ws) - 1)]['s']
def L(i): return LINES['lines'][i]['start']
def Le(i): return LINES['lines'][i]['end']
F = lambda t: 1 + round(t * FPS)

# ── reset ──
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.fps = FPS; S.frame_start, S.frame_end = 1, F(DUR)
S.render.resolution_x, S.render.resolution_y = 1080, 1920   # YouTube Shorts native 9:16
col = S.collection

# ── materials ──
def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes, nt.links, nt.nodes['Principled BSDF']
def bump(nt, bsdf, scale=40, strength=0.15, detail=8):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; nt.links.new(n.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], bsdf.inputs['Normal']); return n
def rough_var(nt, bsdf, lo, hi, scale=12):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; r = nt.nodes.new('ShaderNodeMapRange')
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = lo, hi; nt.links.new(n.outputs['Fac'], r.inputs['Value']); nt.links.new(r.outputs['Result'], bsdf.inputs['Roughness'])
def solid(name, rgb, rough=0.5, metal=0.0, bumpS=0.08, bscale=60, var=None):
    m, nt, N, Lk, b = node_mat(name); b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if bumpS: bump(nt, b, bscale, bumpS)
    if var: rough_var(nt, b, *var)
    return m
def hexc(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def wood(name, c1, c2, scale=3.0, planks=False):
    m, nt, N, Lk, b = node_mat(name)
    wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.inputs['Scale'].default_value = scale; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 4
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 8, 1); Lk.new(tc.outputs['Object'], mp.inputs['Vector']); Lk.new(mp.outputs['Vector'], wv.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*hexc(c1), 1); cr.color_ramp.elements[1].color = (*hexc(c2), 1); Lk.new(wv.outputs['Fac'], cr.inputs['Fac'])
    if planks:
        br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0; br.offset = 0.5; br.inputs['Mortar Size'].default_value = 0.004; br.inputs['Brick Width'].default_value = 1.6; br.inputs['Row Height'].default_value = 0.16
        br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (0.75, 0.7, 0.65, 1); br.inputs['Mortar'].default_value = (0.25, 0.2, 0.17, 1); Lk.new(tc.outputs['Object'], br.inputs['Vector'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        Lk.new(cr.outputs['Color'], mx.inputs[6]); Lk.new(br.outputs['Color'], mx.inputs[7]); Lk.new(mx.outputs[2], b.inputs['Base Color'])
    else: Lk.new(cr.outputs['Color'], b.inputs['Base Color'])
    rough_var(nt, b, 0.32, 0.6, 9); bump(nt, b, 90, 0.05); return m
def brick(name, c1='#7e3c2a', c2='#5e2c20', mortar='#a89a86', scale=2.2):
    m, nt, N, Lk, b = node_mat(name); br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = 0.018; br.inputs['Color1'].default_value = (*hexc(c1), 1); br.inputs['Color2'].default_value = (*hexc(c2), 1); br.inputs['Mortar'].default_value = (*hexc(mortar), 1)
    br.inputs['Bias'].default_value = 0.1; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.pi / 2, 0, 0); Lk.new(tc.outputs['Object'], mp.inputs['Vector']); Lk.new(mp.outputs['Vector'], br.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 30; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'OVERLAY'; mx.inputs['Factor'].default_value = 0.6
    Lk.new(br.outputs['Color'], mx.inputs[6]); Lk.new(nz.outputs['Color'], mx.inputs[7]); Lk.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.85
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.5; bp.invert = True; Lk.new(br.outputs['Fac'], bp.inputs['Height']); Lk.new(bp.outputs['Normal'], b.inputs['Normal']); return m
def glass(name, tint=(0.95, 0.98, 1.0), rough=0.03):
    m, nt, N, Lk, b = node_mat(name); b.inputs['Base Color'].default_value = (*tint, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.45
    lp = N.new('ShaderNodeLightPath'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); out = N['Material Output']
    Lk.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); Lk.new(b.outputs['BSDF'], mx.inputs[1]); Lk.new(tr.outputs['BSDF'], mx.inputs[2]); Lk.new(mx.outputs['Shader'], out.inputs['Surface'])   # light passes through (skill: glass shadow fix)
    return m
def emit(name, rgb, strength):
    m, nt, N, Lk, b = node_mat(name); b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = strength; return m
def stripes(name, a, b2, n=14):
    m, nt, N, Lk, b = node_mat(name); wv = N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = n; wv.inputs['Distortion'].default_value = 0; wv.bands_direction = 'X'
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; cr.color_ramp.elements[0].color = (*hexc(a), 1); cr.color_ramp.elements[1].position = 0.5; cr.color_ramp.elements[1].color = (*hexc(b2), 1)
    tc = N.new('ShaderNodeTexCoord'); Lk.new(tc.outputs['Object'], wv.inputs['Vector']); Lk.new(wv.outputs['Fac'], cr.inputs['Fac']); Lk.new(cr.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.8; b.inputs['Sheen Weight'].default_value = 0.5
    bump(nt, b, 200, 0.1); return m

PH = P.parent / 'assets/polyhaven'   # Poly Haven CC0, 2K jpg: diff / nor_gl / rough (see coffee-blender/README.md)
def pbr(name, pid, tile=2.0, tint=None, rough_k=1.0, nstr=1.0):
    """Poly Haven texture, box-projected in object space (meters), so boxes need no UVs. tile = meters per repeat."""
    m, nt, N, Lk, b = node_mat(name); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / tile,) * 3
    Lk.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(nm, cs):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(str(PH / pid / f'{nm}.jpg')); t.image.colorspace_settings.name = cs
        t.projection = 'BOX'; t.projection_blend = 0.15; Lk.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = img('diff', 'sRGB'); col = d.outputs['Color']
    if tint:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; mx.inputs[7].default_value = (*tint, 1)
        Lk.new(col, mx.inputs[6]); col = mx.outputs[2]
    Lk.new(col, b.inputs['Base Color'])
    r = img('rough', 'Non-Color'); mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = rough_k; Lk.new(r.outputs['Color'], mr.inputs[0]); Lk.new(mr.outputs[0], b.inputs['Roughness'])
    n = img('nor_gl', 'Non-Color'); nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstr; Lk.new(n.outputs['Color'], nm.inputs['Color']); Lk.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m

M = dict(
    brick=pbr('Brick', 'red_brick_03', 2.2), brickIn=pbr('BrickIn', 'red_brick_03', 2.0, tint=(1.0, 0.86, 0.76)), floor=pbr('Floor', 'wood_floor_worn', 2.4), walnut=pbr('Walnut', 'dark_wooden_planks', 2.0, rough_k=0.8),
    green=solid('Green paint', hexc('#1f4a3a'), 0.45, bumpS=0.04, var=(0.35, 0.6)), cream=solid('Cream plaster', hexc('#e9dcc4'), 0.9, bumpS=0.12, bscale=25), ceiling=solid('Ceiling', hexc('#2a2420'), 0.9),
    chrome=solid('Chrome', (0.9, 0.9, 0.92), 0.12, 1.0, bumpS=0.01, var=(0.08, 0.22)), brass=solid('Brass', hexc('#c8963a'), 0.3, 1.0, var=(0.22, 0.42)), black=solid('Black metal', hexc('#1a1a1c'), 0.45, 0.8, var=(0.35, 0.6)),
    concrete=pbr('Concrete', 'concrete_pavement', 3.0), asphalt=pbr('Asphalt', 'asphalt_02', 4.0), glass=glass('Glass'), cup=solid('Paper cup', hexc('#f4efe6'), 0.65, bumpS=0.02),
    sleeve=solid('Kraft sleeve', hexc('#a8743f'), 0.85, bumpS=0.15, bscale=200), lid=solid('Lid', hexc('#2b2b2b'), 0.4), gold=solid('Coin gold', hexc('#e0a83a'), 0.28, 1.0, bumpS=0.05, bscale=300, var=(0.2, 0.4)),
    slate=solid('Chalkboard', hexc('#1e2422'), 0.85, bumpS=0.1, bscale=50), chalk=emit('Chalk', (0.9, 0.88, 0.82), 0.25), leaf=solid('Leaf', hexc('#3f7a35'), 0.55, bumpS=0.1), pot=solid('Terracotta', hexc('#b8643f'), 0.8, bumpS=0.2),
    bulb=emit('Bulb', (1.0, 0.62, 0.28), 30), awning=stripes('Awning', '#1f4a3a', '#efe6d2'), paper=solid('Card paper', hexc('#fbf7ee'), 0.7, bumpS=0.03, bscale=400), ink=solid('Card ink', hexc('#1d1a17'), 0.5, bumpS=0),
    signGold=solid('Sign gold', hexc('#e8b54a'), 0.3, 0.9), pastry=solid('Pastry', hexc('#c9843f'), 0.6, bumpS=0.3, bscale=30), cream2=solid('Ceramic', hexc('#f3efe8'), 0.25), beans=solid('Beans', hexc('#3a2214'), 0.5, bumpS=0.6, bscale=120),
    rust=solid('Ink red', hexc('#d9462b'), 0.5, bumpS=0), grn=solid('Ink green', hexc('#1f8a4c'), 0.5, bumpS=0))

# ── geometry helpers ──
def box(name, size, loc, mat, bevel=0.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    o.data.materials.append(mat); return o
def cyl(name, r, h, loc, mat, verts=48, r2=None, bevel=0.004, rot=(0, 0, 0)):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth()
    if bevel: md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    o.data.materials.append(mat); return o
def sph(name, r, loc, mat, scale=(1, 1, 1), sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = bpy.context.object; o.name = name; o.scale = scale; bpy.ops.object.shade_smooth(); o.data.materials.append(mat); return o
FONT_B = bpy.data.fonts.load(str(P.parent / 'egg-village/fonts/Inter-Black.otf')); FONT_C = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Chalkduster.ttf')
def text(name, body, loc, size, mat, font=FONT_B, rot=(math.pi / 2, 0, 0), extrude=0.0, align='CENTER'):
    bpy.ops.object.text_add(location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.data.body = body; o.data.font = font; o.data.size = size; o.data.extrude = extrude
    o.data.align_x = align; o.data.align_y = 'CENTER'; o.data.materials.append(mat); return o
def key(o, path, t, val, interp=None):
    setattr(o, path, val) if not isinstance(val, tuple) else setattr(o, path, val); o.keyframe_insert(path, frame=F(t))
def fcurves_of(o):
    ad = o.animation_data
    if not ad or not ad.action: return []
    if hasattr(ad.action, 'fcurves'): return list(ad.action.fcurves)
    from bpy_extras import anim_utils
    bag = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot); return list(bag.fcurves) if bag else []
def interp(o, kind):
    for fc in fcurves_of(o):
        for k in fc.keyframe_points: k.interpolation = kind

# ════════ STREET ════════
box('Road', (40, 20, 0.2), (0, -13.4, -0.12), M['asphalt'], 0)
box('Sidewalk', (40, 3.4, 0.16), (0, -1.7, 0.0), M['concrete'], 0.02)
for i in range(-12, 13): box(f'Joint{i}', (0.02, 3.4, 0.01), (i * 1.5, -1.7, 0.085), M['asphalt'], 0)
box('Curb', (40, 0.25, 0.2), (0, -3.5, 0.0), M['concrete'], 0.02)
# facade at y=0 (brick), window x -3.8..-0.6 z 0.6..3.0, door x 0.4..1.6 z 0..2.6
for nm, sx, x0, z0, sz in [('WL', 1.2, -4.4, 0, 4.4), ('WB', 3.2, -2.2, 0, 0.6), ('WT', 3.2, -2.2, 3.0, 1.4), ('WM', 1.0, -0.1, 0, 4.4), ('WD', 1.2, 1.0, 2.6, 1.8), ('WR', 3.4, 3.3, 0, 4.4)]:
    box('Facade' + nm, (sx, 0.3, sz), (x0, 0.15, z0 + sz / 2), M['brick'], 0.005)
box('Sill', (3.4, 0.36, 0.08), (-2.2, -0.05, 0.6), M['green'])
for x in (-3.8, -2.2, -0.6): box('Mullion', (0.08, 0.1, 2.4), (x, 0.02, 1.8), M['green'])
box('Transom', (3.2, 0.1, 0.08), (-2.2, 0.02, 2.55), M['green'])
g = box('WindowGlass', (3.2, 0.01, 2.4), (-2.2, 0.05, 1.8), M['glass'], 0)
for x in (0.4, 1.6): box('DoorFrame', (0.1, 0.32, 2.6), (x, 0.15, 1.3), M['green'])
door = box('Door', (1.1, 0.06, 2.5), (0.45, 0.0, 1.25), M['green']); door.data.transform(__import__('mathutils').Matrix.Translation((0.55, 0, 0))); door.rotation_euler.z = math.radians(100)   # held open, hinged at x 0.45
aw = box('Awning', (5.6, 1.4, 0.04), (-1.0, -0.65, 3.1), M['awning'], 0.01, rot=(math.radians(-18), 0, 0))
box('AwningRail', (5.6, 0.05, 0.05), (-1.0, -1.32, 2.88), M['black'])
sg = box('SignBoard', (3.4, 0.08, 0.6), (-1.0, -0.06, 3.75), M['green'])
text('SignText', 'CORNER COFFEE', (-1.0, -0.11, 3.75), 0.36, M['signGold'], extrude=0.01)
# lamp post (passes close to the lens = parallax) + bench + planters
cyl('LampPole', 0.06, 3.6, (-3.0, -2.9, 1.8), M['black'], 24); cyl('LampHead', 0.22, 0.32, (-3.0, -2.9, 3.7), M['black'], 32, r2=0.08)
sph('LampBulb', 0.1, (-3.0, -2.9, 3.52), M['bulb'])
bpy.ops.object.light_add(type='POINT', location=(-3.0, -2.9, 3.45)); l = bpy.context.object; l.data.energy = 60; l.data.color = (1, 0.7, 0.4); l.data.shadow_soft_size = 0.1
for x in (-4.1, 2.2):
    cyl('Planter', 0.32, 0.6, (x, -0.55, 0.38), M['pot'], 32, r2=0.26)
    for k in range(14): sph('Bush', 0.18, (x + random.uniform(-0.25, 0.25), -0.55 + random.uniform(-0.25, 0.25), 0.75 + random.uniform(0, 0.4)), M['leaf'], (1, 1, 0.8), 2)
box('BenchSeat', (1.5, 0.45, 0.06), (3.4, -1.1, 0.48), M['walnut']); box('BenchBack', (1.5, 0.05, 0.4), (3.4, -0.9, 0.78), M['walnut'])
for x in (2.75, 4.05): box('BenchLeg', (0.06, 0.45, 0.46), (x, -1.1, 0.23), M['black'])
text('AFrameTxt', 'COFFEE\n$5', (1.9, -1.25, 0.75), 0.16, M['chalk'], FONT_C, rot=(math.radians(75), 0, 0))
box('AFrame', (0.6, 0.04, 0.95), (1.9, -1.21, 0.48), M['slate'], rot=(math.radians(-15), 0, 0))

# ════════ INTERIOR ════════
box('Floor', (8.8, 7.0, 0.05), (0, 3.5, 0.0), M['floor'], 0)
box('Ceiling', (8.8, 7.0, 0.1), (0, 3.5, 3.45), M['ceiling'], 0)
box('BackWall', (8.8, 0.2, 3.5), (0, 7.0, 1.75), M['brickIn'], 0)
for x in (-4.5, 4.5): box('SideWall', (0.2, 7.0, 3.5), (x, 3.5, 1.75), M['cream'], 0)
for x in (-3.0, -1.0, 1.0, 3.0): box('Beam', (0.18, 7.0, 0.22), (x, 3.5, 3.3), M['walnut'])
# counter
box('CounterBody', (4.6, 0.7, 1.0), (0.1, 4.65, 0.5), M['green'])
for i in range(23): box('Slat', (0.03, 0.02, 0.86), (-2.1 + i * 0.2, 4.29, 0.5), M['walnut'], 0.004)
box('CounterTop', (4.8, 0.85, 0.06), (0.1, 4.62, 1.03), M['walnut'], 0.01)
box('FootRail', (4.4, 0.04, 0.04), (0.1, 4.12, 0.2), M['brass'])
# espresso machine
box('Espresso', (0.75, 0.5, 0.5), (1.75, 4.75, 1.31), M['chrome'], 0.03); box('EspressoTop', (0.7, 0.45, 0.04), (1.75, 4.75, 1.58), M['black'])
for k in range(2): cyl('GroupHead', 0.06, 0.12, (1.57 + k * 0.36, 4.47, 1.22), M['chrome'], 32); cyl('Portafilter', 0.012, 0.22, (1.57 + k * 0.36, 4.33, 1.18), M['black'], 12, rot=(math.radians(90), 0, 0))
for k in range(4): cyl('TopCup', 0.04, 0.06, (1.5 + k * 0.16, 4.8, 1.63), M['cream2'], 24)
sph('Gauge', 0.05, (1.75, 4.49, 1.44), M['brass'], (1, 0.4, 1))
# grinder
cyl('Grinder', 0.11, 0.38, (2.3, 4.78, 1.25), M['black'], 32); cyl('Hopper', 0.13, 0.22, (2.3, 4.78, 1.55), M['glass'], 32, r2=0.07)
# pastry case
box('CaseBase', (0.95, 0.5, 0.12), (-1.55, 4.7, 1.12), M['walnut']); box('CaseGlass', (0.95, 0.5, 0.42), (-1.55, 4.7, 1.39), M['glass'], 0.005)
for k in range(6):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.055, minor_radius=0.028, location=(-1.85 + (k % 3) * 0.3, 4.6 + (k // 3) * 0.18, 1.21)); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(M['pastry'])
# back bar shelves, jars, mugs, plants, chalkboard
for z in (1.35, 1.8): box('Shelf', (3.6, 0.3, 0.04), (0.2, 6.78, z), M['walnut'])
for i in range(9):
    x = -1.4 + i * 0.4
    if i % 3 == 0: cyl('Jar', 0.08, 0.24, (x, 6.78, 1.49), M['glass'], 32); cyl('JarBeans', 0.07, 0.16, (x, 6.78, 1.45), M['beans'], 24)
    else: cyl('Mug', 0.055, 0.1, (x, 6.78, 1.42), M['cream2'], 24); cyl('Mug2', 0.055, 0.1, (x + 0.12, 6.78, 1.87), M['cream2'], 24)
box('Chalkboard', (2.2, 0.05, 0.95), (0.2, 6.86, 2.55), M['slate']); box('ChalkFrame', (2.32, 0.04, 1.07), (0.2, 6.88, 2.55), M['walnut'])
text('ChalkTxt', 'MENU\nCOFFEE  $5\nLATTE  $6', (0.2, 6.82, 2.55), 0.19, M['chalk'], FONT_C)
for (x, y) in ((-4.0, 6.4), (4.0, 6.4), (-4.0, 1.0)):
    cyl('Pot', 0.22, 0.45, (x, y, 0.24), M['pot'], 32, r2=0.18)
    for k in range(26): sph('Leaf', 0.12, (x + random.uniform(-0.3, 0.3), y + random.uniform(-0.3, 0.3), 0.6 + random.uniform(0, 1.0)), M['leaf'], (1, 0.5, 0.25), 2).rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))
# tables + stools by the window
for (x, y) in ((-3.1, 1.6), (-1.6, 2.4)):
    cyl('TableTop', 0.38, 0.04, (x, y, 0.75), M['walnut'], 48); cyl('TableLeg', 0.04, 0.72, (x, y, 0.37), M['black'], 16); cyl('TableFoot', 0.22, 0.03, (x, y, 0.02), M['black'], 32)
    for a in (0.6, 3.4): cyl('Stool', 0.18, 0.04, (x + math.cos(a) * 0.6, y + math.sin(a) * 0.6, 0.46), M['walnut'], 32); cyl('StoolLeg', 0.03, 0.44, (x + math.cos(a) * 0.6, y + math.sin(a) * 0.6, 0.22), M['black'], 12)
    cyl('TableCup', 0.045, 0.08, (x + 0.1, y, 0.81), M['cream2'], 24)
# pendant Edison bulbs over the counter
for i, x in enumerate((-1.8, -0.6, 0.6, 1.8)):
    cyl('Cord', 0.006, 0.9, (x, 4.6, 3.0), M['black'], 8, bevel=0); cyl('Shade', 0.14, 0.16, (x, 4.6, 2.5), M['brass'], 32, r2=0.04)
    sph('Edison', 0.06, (x, 4.6, 2.38), M['bulb'], (1, 1, 1.4))
    bpy.ops.object.light_add(type='POINT', location=(x, 4.6, 2.3)); l = bpy.context.object; l.data.energy = 45; l.data.color = (1, 0.62, 0.32); l.data.shadow_soft_size = 0.05

# ════════ LIGHT + ATMOSPHERE ════════
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(76), 0, math.radians(-20))); sun = bpy.context.object; sun.data.energy = 9.0; sun.data.color = (1.0, 0.68, 0.42); sun.data.angle = math.radians(0.8)
bpy.ops.object.light_add(type='AREA', location=(0, 3.0, 3.3)); fill = bpy.context.object; fill.data.energy = 18; fill.data.size = 4; fill.data.color = (0.75, 0.82, 1.0)   # cool fill so the shadows hold detail
world = bpy.data.worlds.new('Sky'); S.world = world; world.use_nodes = True; wn = world.node_tree.nodes; wl = world.node_tree.links
tc = wn.new('ShaderNodeTexCoord'); sep = wn.new('ShaderNodeSeparateXYZ'); wl.new(tc.outputs['Generated'], sep.inputs[0])
ramp = wn.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.48; ramp.color_ramp.elements[0].color = (1.0, 0.62, 0.35, 1); ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (0.32, 0.5, 0.85, 1)
wl.new(sep.outputs['Z'], ramp.inputs['Fac']); wl.new(ramp.outputs['Color'], wn['Background'].inputs['Color']); wn['Background'].inputs['Strength'].default_value = 0.55
haze = box('Haze', (8.6, 6.7, 3.35), (0, 3.55, 1.7), M['cream'], 0); haze.data.materials.clear()
hm = bpy.data.materials.new('Haze'); hm.use_nodes = True; hn = hm.node_tree.nodes; hn.remove(hn['Principled BSDF']); pv = hn.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = 0.03; pv.inputs['Anisotropy'].default_value = 0.55; pv.inputs['Color'].default_value = (1, 0.92, 0.82, 1)
hm.node_tree.links.new(pv.outputs[0], hn['Material Output'].inputs['Volume']); haze.data.materials.append(hm); haze.visible_shadow = False

# ════════ LEO (flat cut-outs, one plane per pose; only one renders at a time) ════════
SP = json.loads((P / 'sprites/sprite.json').read_text()); HEIGHT = 1.62; kpx = HEIGHT / (SP['feetPx'] - SP['topPx']); PW, PH = SP['CW'] * kpx, SP['CH'] * kpx
def sprite(name):
    m = bpy.data.materials.new('Leo_' + name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; b = N['Principled BSDF']; im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(str(P / f'sprites/{name}.png')); im.interpolation = 'Cubic'
    nt.links.new(im.outputs['Color'], b.inputs['Base Color']); nt.links.new(im.outputs['Alpha'], b.inputs['Alpha']); nt.links.new(im.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.35; b.inputs['Roughness'].default_value = 0.9
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.name = 'Leo_' + name; o.scale = (PW, PH, 1); bpy.ops.object.transform_apply(scale=True, rotation=True)
    o.data.transform(__import__('mathutils').Matrix.Translation((0, 0, PH / 2 - (SP['CH'] - SP['feetPx']) * kpx))); o.data.materials.append(m); o.location = (1.3, 3.75, 0.025); return o
POSE = {n: sprite(n) for n in ('cup', 'shrug', 'think', 'thumb', 'point')}
def pose_track(plan):   # plan: [(t, name)]
    for n, o in POSE.items():
        o.hide_render = True; o.hide_viewport = True; o.keyframe_insert('hide_render', frame=0); o.keyframe_insert('hide_viewport', frame=0)
        for t, nm in plan: o.hide_render = o.hide_viewport = (nm != n); o.keyframe_insert('hide_render', frame=F(t)); o.keyframe_insert('hide_viewport', frame=F(t))
        interp(o, 'CONSTANT')
pose_track([(0, 'cup'), (w(1, 0), 'shrug'), (L(2), 'think'), (w(3, 0), 'point'), (L(4), 'thumb')])
# ════════ CUPS: one per workday ════════
def paper_cup(name, x, y, z0):
    g = cyl(name, 0.045, 0.14, (x, y, z0 + 0.07), M['cup'], 40, r2=0.058); s = cyl(name + 'Slv', 0.053, 0.05, (x, y, z0 + 0.07), M['sleeve'], 40, r2=0.06, bevel=0); l = cyl(name + 'Lid', 0.061, 0.018, (x, y, z0 + 0.149), M['lid'], 40)
    for o in (s, l): o.parent = g; o.matrix_parent_inverse = g.matrix_world.inverted()
    return g
def pop(o, t, s1=1.0, dur=0.4):
    s1 = s1 * o.scale[0]; o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=F(t) - 1); o.scale = (s1 * 1.12,) * 3; o.keyframe_insert('scale', frame=F(t + dur * 0.6)); o.scale = (s1,) * 3; o.keyframe_insert('scale', frame=F(t + dur))
CUPS = [paper_cup(f'Cup{i}', -0.7 + i * 0.22, 4.38, 1.06) for i in range(5)]
for i, c in enumerate(CUPS): pop(c, w(2, 1) + i * 0.12)
# ════════ COIN STACKS: one stack per year, 1 coin = $200 ════════
FV = [1300 * ((1.07 ** n - 1) / 0.07) for n in range(1, 11)]; assert abs(FV[-1] - 17961) < 1
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.05, depth=0.011); coin_mesh = bpy.context.object.data; coin_mesh.materials.append(M['gold']); bpy.ops.object.shade_smooth()
cm = bpy.context.object.modifiers.new('bev', 'BEVEL'); cm.width = 0.002; cm.segments = 2; bpy.ops.object.modifier_apply(modifier='bev'); bpy.data.objects.remove(bpy.context.object)
t0, t1 = w(3, 7), w(3, 19); STACKS = []
for yr, v in enumerate(FV):
    n = round(v / 200); x = -1.6 + yr * 0.22; ty = t0 + (t1 - t0) * yr / 9; top = 0
    for k in range(n):
        o = bpy.data.objects.new(f'Coin{yr}_{k}', coin_mesh); col.objects.link(o); z = 1.066 + 0.0115 * k; o.location = (x + random.uniform(-0.004, 0.004), 4.62 + random.uniform(-0.004, 0.004), z); o.rotation_euler = (random.uniform(-0.02, 0.02), random.uniform(-0.02, 0.02), random.uniform(0, 6.3))
        tk = ty + 0.9 * k / max(1, n); o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=F(tk) - 1); o.scale = (1, 1, 1); o.keyframe_insert('scale', frame=F(tk)); interp(o, 'CONSTANT'); top = z
    STACKS.append((x, top))
# ════════ 3D LABEL CARDS (real objects, facing the camera) ════════
CARDS = []
def card(name, lines_, loc, t_in, t_out=None, w_=0.9, h_=0.3):
    c = box(name, (w_, h_, 0.02), (0, 0, 0), M['paper'], 0.012)
    y = 0.07 * (len(lines_) - 1)
    for i, (txt, size, mat) in enumerate(lines_):
        tx = text(name + f'T{i}', txt, (0, y - i * 0.14, 0.012), size, mat, rot=(0, 0, 0)); tx.parent = c
    c.location = loc; c.scale = (0.7, 0.7, 0.7)
    pop(c, t_in, 1.0, 0.35)
    if t_out: c.keyframe_insert('scale', frame=F(t_out) - 6); c.scale = (0, 0, 0); c.keyframe_insert('scale', frame=F(t_out))
    CARDS.append(c); return c
card('CardDay', [('$5 A DAY', 0.13, M['ink'])], (1.3, 3.6, 2.0), w(0, 2), L(2) - 0.1, 0.72, 0.22)
card('CardWeek', [('$25 / WEEK', 0.12, M['ink'])], (-0.3, 4.5, 1.5), w(2, 1), w(2, 6), 0.8, 0.22)
card('CardYear', [('$1,300 / YEAR', 0.12, M['rust'])], (-0.3, 4.5, 1.5), w(2, 7), w(3, 7), 0.95, 0.22)
card('CardRate', [('7% A YEAR', 0.1, M['ink'])], (-1.2, 4.5, 1.5), w(3, 7), w(3, 19), 0.62, 0.18)
card('CardTotal', [('≈ $18,000', 0.15, M['grn']), ('IN 10 YEARS', 0.07, M['ink'])], (STACKS[-1][0] - 0.3, 4.5, STACKS[-1][1] + 0.25), w(3, 19) + 1.0, None, 0.9, 0.34)

# ════════ CAMERA: one continuous move ════════
bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam; cam.data.lens = 26; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 24
aim = bpy.data.objects.new('Aim', None); col.objects.link(aim); tr = cam.constraints.new('TRACK_TO'); tr.target = aim; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
cam.data.dof.use_dof = True; cam.data.dof.focus_object = aim; cam.data.dof.aperture_fstop = 2.2
for c in CARDS: cr = c.constraints.new('COPY_ROTATION'); cr.target = cam   # cards stay square to the lens
CAM = [  # (t, camera pos, aim pos, lens): street → through the door → Leo → the cups → along the coin stacks → up the tallest → back to Leo
    (0.0, (1.0, -7.4, 1.6), (1.2, 3.75, 1.35), 30),
    (w(0, 5), (1.05, -4.4, 1.5), (1.25, 3.75, 1.35), 30),
    (L(1), (1.0, -1.0, 1.45), (1.3, 3.75, 1.35), 30),
    (L(2), (1.05, 0.9, 1.5), (1.25, 3.75, 1.3), 32),
    (w(2, 3), (0.0, 2.4, 1.35), (-0.25, 4.5, 1.25), 34),
    (L(3), (-0.15, 2.45, 1.38), (-0.35, 4.5, 1.28), 34),
    (w(3, 7), (-0.9, 2.6, 1.35), (-1.25, 4.6, 1.25), 32),
    (w(3, 14), (-0.3, 2.3, 1.65), (-0.2, 4.6, 1.5), 32),
    (L(4) - 0.2, (0.15, 2.0, 2.05), (0.3, 4.6, 1.75), 30),
    (Le(4) + 0.4, (0.7, 0.0, 1.7), (0.75, 4.2, 1.45), 28),   # stay back so Leo and the $18,000 card both fit
    (DUR, (1.0, -1.2, 1.62), (0.8, 4.0, 1.4), 30)]
for t, p, a, lens in CAM:
    cam.location = p; cam.keyframe_insert('location', frame=F(t)); aim.location = a; aim.keyframe_insert('location', frame=F(t)); cam.data.lens = lens; cam.data.keyframe_insert('lens', frame=F(t))
for o in (cam, aim):
    for fc in fcurves_of(o):
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'; k.handle_left_type = k.handle_right_type = 'AUTO'   # pass THROUGH keys (no stop)
# Leo yaw toward the camera
for o in POSE.values(): o.constraints.clear(); lt = o.constraints.new('LOCKED_TRACK'); lt.target = cam; lt.track_axis = 'TRACK_NEGATIVE_Y'; lt.lock_axis = 'LOCK_Z'

# ════════ RENDER SETTINGS ════════
vs = S.view_settings; vs.view_transform = 'AgX'
print('LOOKS', [l.name for l in bpy.types.ColorManagedViewSettings.bl_rna.properties['look'].enum_items_static][:20])
for look in ('AgX - Punchy', 'Punchy', 'AgX - Medium High Contrast', 'Medium High Contrast'):
    try: vs.look = look; break
    except Exception: pass
if ENGINE == 'eevee':
    S.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    e = S.eevee; e.taa_render_samples = 64
    for a, v in (('use_raytracing', True), ('use_shadows', True), ('volumetric_tile_size', '4'), ('volumetric_samples', 96), ('use_volumetric_shadows', True), ('volumetric_end', 25.0), ('fast_gi_method', 'GLOBAL_ILLUMINATION')):
        try: setattr(e, a, v)
        except Exception as ex: print('eevee skip', a, ex)
else:
    S.render.engine = 'CYCLES'; cy = S.cycles
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; cy.device = 'GPU'; print('DEVICES', [(d.name, d.type, d.use) for d in pr.devices])
    except Exception as ex: print('GPU setup failed, CPU', ex)
    cy.samples = 160; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03; cy.use_denoising = True; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 6; cy.volume_bounces = 1
    cy.sample_clamp_indirect = 6; cy.volume_step_rate = 4; S.render.use_persistent_data = True
    try: cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    except Exception: pass
for o in bpy.data.objects:
    if o.type == 'MESH' and o.data.materials and o.data.materials[0] == M['glass']: o.visible_shadow = False
if ENGINE == 'eevee':
    gm = M['glass']; b = gm.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = 0.18; b.inputs['Transmission Weight'].default_value = 0; b.inputs['Roughness'].default_value = 0.02
    for a, v in (('surface_render_method', 'BLENDED'), ('use_transparency_overlap', False)):
        try: setattr(gm, a, v)
        except Exception as ex: print('glass skip', a, ex)
S.render.image_settings.file_format = 'PNG'; S.render.film_transparent = False
# soft bloom + gentle vignette-free finish happens in ffmpeg (compositor API moved in 5.x); keep frames clean here
out = P / 'blender/coffee.blend'; bpy.ops.wm.save_as_mainfile(filepath=str(out))
print('BUILT', out, 'frames', S.frame_end, 'engine', S.render.engine, 'coins', sum(round(v / 200) for v in FV))
