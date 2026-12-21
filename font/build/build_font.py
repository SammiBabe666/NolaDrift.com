"""Build Drift Glyphs — Nola Drift: OTF, TTF, WOFF2 and WOFF.

One source: alphabet/mapping.json (which glyph is which character, approved by Nola Drift)
and alphabet/glyphs/*.svg (the traced glyphs). Font details: font/source/fontinfo.json.

    pip install fonttools brotli
    python3 font/build/build_font.py            # builds font/exports/v<version>/
    python3 font/build/build_font.py --force    # rebuild a version that already exists
    python3 font/build/build_font.py --northern # the Northern dialect: alphabet/northern/, font/northern/

A released version is never overwritten without --force: raise "version" in fontinfo.json
for a new release. The site copies of the WOFF2 (public/fonts/) and the downloads
(public/downloads/drift-glyphs/) are refreshed by font/build/package.py.
"""
import json, os, re, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.misc.timeTools import timestampNow
from fontTools.svgLib.path import parse_path
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NORTH = '--northern' in sys.argv
ABC = os.path.join(ROOT, 'alphabet/northern' if NORTH else 'alphabet')
FONT = os.path.join(ROOT, 'font/northern' if NORTH else 'font')
info = json.load(open(os.path.join(FONT, 'source/fontinfo.json')))
mapping = json.load(open(os.path.join(ABC, 'mapping.json')))
VERSION = info['version']
OUT = os.path.join(FONT, 'exports', f'v{VERSION}')
if os.path.exists(OUT) and '--force' not in sys.argv:
    sys.exit(f'{os.path.relpath(OUT, ROOT)} already exists. Raise "version" in {os.path.relpath(FONT, ROOT)}/source/fontinfo.json for a new release, or pass --force.')
os.makedirs(OUT, exist_ok=True)

confirmed = [c for c in mapping['characters'] if c['status'] == 'confirmed']
skipped = [c['id'] for c in mapping['characters'] if c['status'] != 'confirmed']
if skipped:
    print('left out (not confirmed):', ', '.join(skipped))

def gname(cid):
    return cid.replace('-', '_')

def outline(gid):
    """The glyph's outline as recorded pen commands, y flipped to font space, and its advance."""
    svg = open(os.path.join(ABC, 'glyphs', f'{gid}.svg')).read()
    d = re.search(r' d="([^"]+)"', svg).group(1)
    adv = int(re.search(r'data-advance="(\d+)"', svg).group(1))
    rec = RecordingPen()
    parse_path(d, TransformPen(rec, (1, 0, 0, -1, 0, 0)))
    return rec, adv

glyphs = {}          # glyph name -> (recording, advance)
cmap = {}            # code point -> glyph name
alternates = []      # (base glyph name, alt glyph name)
for c in confirmed:
    name = gname(c['id'])
    glyphs[name] = outline(c['glyph'])
    cmap[int(c['pua'][2:], 16)] = name
    if c['latin']:
        cmap[ord(c['latin'])] = name
        if c['latin'].isalpha():
            cmap[ord(c['latin'].lower())] = name
    for a in c['alternates']:
        alt = f'{name}.ss01'
        glyphs[alt] = outline(a['glyph'])
        cmap[int(a['pua'][2:], 16)] = alt
        alternates.append((name, alt))
by_latin = {(c['latin'] or '{' + c['id'][3:] + '}'): gname(c['id']) for c in confirmed}
for cp, ch in mapping.get('aliases', {}).items():
    if ch in by_latin:
        cmap[int(cp[2:], 16)] = by_latin[ch]

UPM, ASC, DESC = info['unitsPerEm'], info['ascender'], info['descender']
order = ['.notdef', 'space'] + list(glyphs)
cmap[0x20] = 'space'
cmap[0xA0] = 'space'

def notdef(pen):
    pen.moveTo((60, 0)); pen.lineTo((60, 700)); pen.lineTo((440, 700)); pen.lineTo((440, 0)); pen.closePath()
    pen.moveTo((110, 50)); pen.lineTo((390, 50)); pen.lineTo((390, 650)); pen.lineTo((110, 650)); pen.closePath()

def bounds(rec):
    b = BoundsPen(None); rec.replay(b); return b.bounds

metrics = {'.notdef': (500, 60), 'space': (info['spaceWidth'], 0)}
ymax, ymin = 700, 0
for n, (rec, adv) in glyphs.items():
    bx = bounds(rec)
    metrics[n] = (adv, round(bx[0]))
    ymax, ymin = max(ymax, bx[3]), min(ymin, bx[1])

fea = ''
if alternates:
    subs = '\n'.join(f'  sub {a} by {b};' for a, b in alternates)
    fea = f'feature ss01 {{\n  featureNames {{ name "Second hand: the alternate forms"; }};\n{subs}\n}} ss01;\nfeature salt {{\n{subs}\n}} salt;\n'

names = {
    'copyright': info['copyright'], 'familyName': info['familyName'], 'styleName': info['styleName'],
    'uniqueFontIdentifier': f"{info['postScriptName']};{VERSION}", 'fullName': f"{info['familyName']} {info['styleName']}",
    'version': f'Version {VERSION}', 'psName': info['postScriptName'], 'designer': info['designer'],
    'description': info['description'], 'vendorURL': info['vendorURL'], 'designerURL': info['designerURL'],
    'licenseDescription': info['license'], 'typographicFamily': info['familyName'], 'typographicSubfamily': info['styleName'],
}

def build(kind):
    fb = FontBuilder(UPM, isTTF=(kind == 'ttf'))
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    if kind == 'ttf':
        gl = {}
        for n in order:
            p = TTGlyphPen(None)
            if n == '.notdef': notdef(p)
            elif n == 'space': pass
            else: glyphs[n][0].replay(Cu2QuPen(p, max_err=1.0, reverse_direction=False))
            gl[n] = p.glyph()
        fb.setupGlyf(gl)
    else:
        cs = {}
        for n in order:
            p = T2CharStringPen(metrics[n][0], None)
            if n == '.notdef': notdef(p)
            elif n != 'space': glyphs[n][0].replay(ReverseContourPen(p))
            cs[n] = p.getCharString()
        fb.setupCFF(info['postScriptName'], {'FullName': names['fullName'], 'FamilyName': info['familyName'], 'Weight': 'Regular', 'Notice': info['copyright']}, cs, {})
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=ASC, descent=DESC, lineGap=0)
    fb.setupNameTable(names)
    fb.setupOS2(sTypoAscender=ASC, sTypoDescender=DESC, sTypoLineGap=0, usWinAscent=max(ASC, round(ymax)), usWinDescent=max(-DESC, -round(ymin)),
                sxHeight=760, sCapHeight=760, achVendID='NOLA', fsType=0, fsSelection=0x40 | 0x80, version=4,
                usWeightClass=400, usWidthClass=5, ulUnicodeRange1=1, ulUnicodeRange2=1 << 28)  # Basic Latin, Private Use Area
    fb.setupPost(isFixedPitch=0, underlinePosition=-200, underlineThickness=50)
    fb.setupHead(unitsPerEm=UPM, fontRevision=float(VERSION.rsplit('.', 1)[0]), created=timestampNow(), modified=timestampNow())
    if fea:
        addOpenTypeFeaturesFromString(fb.font, fea)
    return fb.font

base = os.path.join(OUT, info['postScriptName'])
otf = build('otf'); otf.save(base + '.otf')
ttf = build('ttf'); ttf.save(base + '.ttf')
for flavor in ('woff2', 'woff'):
    f = TTFont(base + '.ttf'); f.flavor = flavor; f.save(f'{base}.{flavor}')
json.dump({'version': VERSION, 'glyphs': len(order), 'codepoints': len(cmap), 'alternates': len(alternates), 'leftOut': skipped},
          open(os.path.join(OUT, 'build.json'), 'w'), indent=1)
print(f'built {info["familyName"]} v{VERSION}: {len(order)} glyphs, {len(cmap)} code points, {len(alternates)} alternates → {os.path.relpath(OUT, ROOT)}/')
