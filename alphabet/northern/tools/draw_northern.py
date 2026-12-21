"""Draw the Northern Drift glyphs: strokes.json → glyphs/ND-*.svg (font units, baseline at y 0).

    pip install shapely
    python3 alphabet/northern/tools/draw_northern.py

Each stroke is followed with one marker nib, a little wider than it is tall, so upright strokes
are heavier than level ones, as they are in Nola Drift's own hand.
"""
import json, math, os
from shapely.geometry import MultiPoint, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely import affinity

HERE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
mapping = json.load(open(os.path.join(HERE, 'mapping.json')))
strokes = json.load(open(os.path.join(HERE, 'strokes.json')))['strokes']

NIB_W, NIB_H, TALL, SIDE = 13.5, 8.5, 100, 8.5   # in hundredths of a letter's height
UNIT = 7.6                                        # 100 → 760 font units
# How marks that are not letter-high sit: (scale, or height wanted; lift above the baseline)
SCALE = {'period': 1, 'colon': 1.9, '0': 1.9, 'hyphen': 1.9, 'line': 1.9, 'cross': 2.6, 'hang': 1.9}
HEIGHT = {'comma': 26, 'apostrophe': 24, 'quote': 24, 'semicolon': 60, 'question': 92, 'exclamation': 92}
LIFT = {'apostrophe': 68, 'quote': 68, 'hyphen': 42, '0': 6, 'comma': -16, 'semicolon': -16, 'colon': 14}

def nib(p):
    pts = []
    for i in range(40):
        c, s = math.cos(math.pi * i / 20), math.sin(math.pi * i / 20)
        pts.append((p[0] + NIB_W / 2 * math.copysign(abs(c) ** .75, c), p[1] + NIB_H / 2 * math.copysign(abs(s) ** .75, s)))
    return pts

def draw(key):
    st = strokes[key]
    whole = key in SCALE or key in HEIGHT
    ys = [p[1] for s in st for p in s if whole or len(s) > 1]
    top, base = min(ys), max(ys)
    left = min(p[0] for s in st for p in s)
    k = SCALE.get(key) or (HEIGHT.get(key, TALL) - NIB_H) / (base - top)
    if key == 'hang': base = st[0][0][1]          # its line sits on the baseline, the tail hangs below
    at = lambda p: ((p[0] - left) * k, (p[1] - base) * k - NIB_H / 2 - LIFT.get(key, 0))
    parts = []
    for s in st:
        q = [at(p) for p in s]
        if len(q) == 1: parts.append(Polygon(nib(q[0])).buffer(.4))
        parts += [MultiPoint(nib(a) + nib(b)).convex_hull for a, b in zip(q, q[1:])]
    g = affinity.scale(unary_union(parts), UNIT, UNIT, origin=(0, 0)).simplify(.35)
    return affinity.translate(g, SIDE * UNIT - g.bounds[0], 0)

for gid, info in mapping['glyphs'].items():
    g = draw(info['stroke'])
    d = ''
    for poly in getattr(g, 'geoms', [g]):
        poly = orient(poly, 1)
        for ring in [poly.exterior, *poly.interiors]:
            pts = [(round(x), round(y)) for x, y in ring.coords[:-1]]
            pts = [p for i, p in enumerate(pts) if p != pts[i - 1]]
            d += 'M' + 'L'.join(f'{x} {y}' for x, y in pts) + 'Z'
    x0, y0, x1, y1 = g.bounds
    adv = round(x1 + SIDE * UNIT)
    top, bottom = math.ceil(-y0), math.floor(-y1)
    with open(os.path.join(HERE, 'glyphs', gid + '.svg'), 'w') as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1250 {adv} 1550" data-advance="{adv}" data-top="{top}" data-bottom="{bottom}"><path d="{d}"/></svg>\n')
print(f"drew {len(mapping['glyphs'])} glyphs")
