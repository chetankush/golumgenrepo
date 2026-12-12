# Render the film as PNG frames: blender -b blender/coffee.blend -P blender/render.py -- <percent> <samples> <outdir>
import bpy, sys
a = sys.argv[sys.argv.index('--') + 1:]; S = bpy.context.scene; S.render.resolution_percentage = int(a[0])
if S.render.engine == 'CYCLES': S.cycles.samples = int(a[1])
else: S.eevee.taa_render_samples = int(a[1])
S.render.filepath = a[2].rstrip('/') + '/f_'; bpy.ops.render.render(animation=True)
