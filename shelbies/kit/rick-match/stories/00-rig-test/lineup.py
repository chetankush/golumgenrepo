"""Preview the gang lineup (PIL only): python -I lineup.py out.png"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); ST = os.path.join(H, "..", "01-salted-cows")
for p in (os.path.join(ST, "chars"), ST, os.path.join(ST, "..", "..", "kit2")): sys.path.insert(0, os.path.abspath(p))
import vec, cast
from vec import Canvas
from PIL import Image
vec.SS = 2; R = 90; cv = Canvas(1500, 1000)
for k, (nm, ex) in enumerate((("brother", "smirk"), ("boss", "stern"), ("young", "grin"))):
    cast.person(cv, 260 + k * 480, 200, R, cast.ROLES[nm], dict(face=cast.EXPR[ex]))
im = cv.out(); bg = Image.new("RGBA", im.size, (196, 186, 170, 255)); bg.alpha_composite(im); bg.convert("RGB").save(sys.argv[1]); print("wrote", sys.argv[1])
