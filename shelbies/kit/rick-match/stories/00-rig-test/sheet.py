"""Character sheet: every gang member x 8 expressions, labelled. python -I sheet.py out.png"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); ST = os.path.join(H, "..", "01-salted-cows")
for p in (os.path.join(ST, "chars"), ST, os.path.join(ST, "..", "..", "kit2")): sys.path.insert(0, os.path.abspath(p))
import vec, cast
from vec import Canvas
from PIL import Image, ImageDraw, ImageFont
CAST = [("boss", "THE BOSS", "grey tweed cap, charcoal overcoat, pinstripe waistcoat, red tie, gold watch chain"),
        ("brother", "THE OLDER BROTHER", "brown tweed cap, brown overcoat, moustache, stubble, watch chain"),
        ("young", "THE YOUNG ONE", "blue tweed cap, navy overcoat, blue tie, freckles")]
EX = ["stern", "smirk", "sly", "grin", "laugh", "shout", "shock", "rage"]
vec.SS = 2; R = 52; CW, RH, TOP = 250, 640, 110
def cell(job):   # one figure on its own small canvas (the big canvas was far slower than 24 small ones)
    role, ex = job; cv = Canvas(CW, RH - 60); cast.person(cv, CW // 2, 150, R, cast.ROLES[role], dict(face=cast.EXPR[ex])); return cv.out()
if __name__ == "__main__":
    from multiprocessing import Pool
    jobs = [(role, ex) for role, _, _ in CAST for ex in EX]
    with Pool(8) as pool: cells = pool.map(cell, jobs)
    im = Image.new("RGBA", (CW * len(EX) + 60, TOP + RH * len(CAST)), (0, 0, 0, 0))
    for i, c_ in enumerate(cells): im.alpha_composite(c_, (30 + CW * (i % len(EX)), TOP + RH * (i // len(EX))))
    bg = Image.new("RGBA", im.size, (214, 205, 190, 255)); bg.alpha_composite(im); bg = bg.convert("RGB"); d = ImageDraw.Draw(bg)
    F = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"; f1, f2, f3 = ImageFont.truetype(F, 44), ImageFont.truetype(F, 22), ImageFont.truetype(F, 24)
    d.text((30, 24), "1920s CITY GANG - character sheet (original characters, period style)", font=f1, fill=(30, 26, 34))
    for r, (_, name, desc) in enumerate(CAST):
        y = TOP + r * RH + 8; d.text((30, y), name, font=f3, fill=(30, 26, 34)); d.text((30 + d.textlength(name, font=f3) + 16, y + 2), desc, font=f2, fill=(80, 72, 70))
        for c, ex in enumerate(EX): d.text((30 + CW * c + CW // 2 - d.textlength(ex, font=f2) / 2, TOP + r * RH + RH - 44), ex, font=f2, fill=(80, 72, 70))
    bg.save(sys.argv[1]); print("wrote", sys.argv[1], bg.size)
