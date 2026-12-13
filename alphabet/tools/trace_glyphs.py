"""Trace the approved glyphs to vectors.

Reads  alphabet/mapping.json and alphabet/source/masks/DG-xxxx.png (each glyph's own ink,
       cut from alphabet/source/reference.jpg, black on white)
Writes alphabet/glyphs/DG-xxxx.svg, one per glyph, in font units (1000 per em):
       x runs from 0 to the glyph's advance width, y = -(height above the baseline),
       so the font build only has to flip y.

Each glyph keeps the size it was written at and its height in the row of the page
(the middle of its row on the graph paper sits at MIDLINE units above the baseline),
so the font keeps the rise and fall of the handwriting.

    pip install potracer opencv-python numpy
    python3 alphabet/tools/trace_glyphs.py
"""
import json, os, sys
import cv2, numpy as np, potrace

ROOT = os.path.join(os.path.dirname(__file__), '..')
UNITS_PER_PX = 14.0   # 56 px of graph paper row = 784 units
MIDLINE = 380         # units above the baseline for the middle of a written row
SIDE = 100            # side bearing, units, each side
UP = 4                # trace at 4x for smooth curves

mapping = json.load(open(os.path.join(ROOT, 'mapping.json')))
out_dir = os.path.join(ROOT, 'glyphs')
os.makedirs(out_dir, exist_ok=True)

def trace(mask):
    m = cv2.copyMakeBorder(mask, 4, 4, 4, 4, cv2.BORDER_CONSTANT, 0)
    m = cv2.resize(m, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC)
    m = cv2.GaussianBlur(m, (0, 0), UP * 0.7) > 127
    return potrace.Bitmap(~m).trace(turdsize=40 * UP, alphamax=1.0, opticurve=True, opttolerance=0.25)

for gid, meta in mapping['glyphs'].items():
    img = cv2.imread(os.path.join(ROOT, 'source', 'masks', f'{gid}.png'), 0)
    if img is None:
        sys.exit(f'missing mask for {gid}')
    ink = (img < 128).astype(np.uint8) * 255
    x0, y0, w, h = meta['box']
    k = UNITS_PER_PX / UP
    # pixel (px, py) in the 4x padded image -> font units
    fx = lambda px: (px / UP - 4) * UNITS_PER_PX + SIDE
    fy = lambda py: -(MIDLINE - ((py / UP - 4) + y0 - meta['rowCentre']) * UNITS_PER_PX)  # stored as -y
    pt = lambda p: f'{fx(p.x):.0f} {fy(p.y):.0f}'
    d = []
    for curve in trace(ink):
        d.append('M' + pt(curve.start_point))
        for s in curve.segments:
            d.append(f'L{pt(s.c)}L{pt(s.end_point)}' if s.is_corner else f'C{pt(s.c1)} {pt(s.c2)} {pt(s.end_point)}')
        d.append('Z')
    adv = round(w * UNITS_PER_PX + 2 * SIDE)
    top = round(-(MIDLINE - (y0 - meta['rowCentre']) * UNITS_PER_PX))
    bottom = round(-(MIDLINE - (y0 + h - meta['rowCentre']) * UNITS_PER_PX))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1000 {adv} 1300" data-glyph="{gid}" '
           f'data-advance="{adv}" data-top="{-top}" data-bottom="{-bottom}">'
           f'<path fill-rule="nonzero" d="{"".join(d)}"/></svg>\n')
    open(os.path.join(out_dir, f'{gid}.svg'), 'w').write(svg)
print(f'traced {len(mapping["glyphs"])} glyphs into alphabet/glyphs/')
