# Test stills: blender -b blender/coffee.blend -P blender/stills.py -- <percent> <samples> <out_prefix> f1,f2,...
import bpy, sys, time
a = sys.argv[sys.argv.index('--') + 1:]; pct, spp, out, frames = int(a[0]), int(a[1]), a[2], [int(x) for x in a[3].split(',')]
S = bpy.context.scene; S.render.resolution_percentage = pct
if S.render.engine == 'CYCLES': S.cycles.samples = spp
else: S.eevee.taa_render_samples = spp
for f in frames:
    S.frame_set(f); S.render.filepath = f'{out}_{f:04d}.png'; t = time.time(); bpy.ops.render.render(write_still=True); print(f'STILL {f} {time.time() - t:.1f}s')
