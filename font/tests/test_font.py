"""Technical tests for Drift Glyphs:   python3 font/tests/test_font.py   (--northern: the Northern dialect)
Checks every export of the current version against alphabet/mapping.json, validates it with
OTS (the sanitiser browsers use), and checks the ZIP. Writes font/tests/results-font.json."""
import json, os, sys, zipfile
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.areaPen import AreaPen
import ots

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NORTH = '--northern' in sys.argv
FONT = os.path.join(ROOT, 'font/northern' if NORTH else 'font')
info = json.load(open(os.path.join(FONT, 'source/fontinfo.json')))
mapping = json.load(open(os.path.join(ROOT, 'alphabet/northern/mapping.json' if NORTH else 'alphabet/mapping.json')))
DOC, ZIP = info.get('docBase', 'Drift-Glyphs'), info.get('zipBase', 'Nola-Drift-Drift-Glyphs-Font')
V = info['version']; EXP = os.path.join(FONT, 'exports', f'v{V}'); PS = info['postScriptName']
chars = [c for c in mapping['characters'] if c['status'] == 'confirmed']
fails, passed = [], 0

def check(cond, msg):
    global passed
    if cond: passed += 1
    else: fails.append(msg)

for ext in ('otf', 'ttf', 'woff', 'woff2'):
    path = os.path.join(EXP, f'{PS}.{ext}')
    check(os.path.exists(path), f'{ext}: missing')
    r = ots.sanitize(path, os.devnull, capture_output=True)
    check(r.returncode == 0, f'{ext}: OTS rejected it: {r.stderr.decode()[:200]}')
    f = TTFont(path); cmap = f.getBestCmap(); gs = f.getGlyphSet(); hmtx = f['hmtx']
    name = f['name']
    check(name.getDebugName(1) == info['familyName'], f'{ext}: family name is {name.getDebugName(1)}')
    check(V in (name.getDebugName(5) or ''), f'{ext}: version string lacks {V}')
    check(cmap.get(0x20) == 'space' and hmtx['space'][0] > 0, f'{ext}: no usable space')
    for c in chars:
        g = cmap.get(int(c['pua'][2:], 16))
        check(g is not None, f'{ext}: {c["pua"]} ({c["id"]}) not mapped')
        if c['latin']:
            check(cmap.get(ord(c['latin'])) == g, f'{ext}: "{c["latin"]}" does not give the glyph of {c["id"]}')
            if c['latin'].isalpha():
                check(cmap.get(ord(c['latin'].lower())) == g, f'{ext}: lowercase "{c["latin"].lower()}" differs from uppercase')
        for a in c['alternates']:
            check(cmap.get(int(a['pua'][2:], 16)) == g + '.ss01', f'{ext}: alternate {a["pua"]} not mapped to {g}.ss01')
    # unsupported characters must fall back, not be drawn as look-alikes
    for ch in 'éÉ&@#$%*()[]{}<>/\\|~`^_+=€£':
        check(ord(ch) not in cmap, f'{ext}: "{ch}" is mapped but has no approved glyph')
    # every glyph drawn, in its own space, wound the right way
    ymax = ymin = 0
    for gn in f.getGlyphOrder():
        if gn in ('.notdef', 'space'): continue
        b = BoundsPen(gs); gs[gn].draw(b)
        check(b.bounds is not None, f'{ext}: {gn} is empty')
        if b.bounds: ymax, ymin = max(ymax, b.bounds[3]), min(ymin, b.bounds[1])
        if b.bounds:
            adv, lsb = hmtx[gn]
            check(adv > 0 and b.bounds[0] >= 0 and b.bounds[2] <= adv, f'{ext}: {gn} spills outside its advance (overlap risk)')
        a = AreaPen(gs); gs[gn].draw(a)
        check((a.value > 0) if ext == 'otf' else (a.value < 0), f'{ext}: {gn} outer contours wound the wrong way')
    # ss01 feature
    gsub = f['GSUB'].table if 'GSUB' in f else None
    tags = [fr.FeatureTag for fr in gsub.FeatureList.FeatureRecord] if gsub else []
    if any(c['alternates'] for c in chars): check('ss01' in tags and 'salt' in tags, f'{ext}: ss01/salt missing')
    os2 = f['OS/2']; hhea = f['hhea']
    check(os2.usWinAscent >= ymax and os2.usWinDescent >= -ymin, f'{ext}: win metrics would clip glyphs')
    check(hhea.ascent == info['ascender'] and hhea.descent == info['descender'], f'{ext}: hhea metrics differ from fontinfo')
    check(os2.fsType == 0, f'{ext}: embedding restricted (fsType {os2.fsType})')

zp = os.path.join(EXP, f'{ZIP}-v{".".join(V.split(".")[:2])}.zip')
check(os.path.exists(zp), 'zip: missing')
if os.path.exists(zp):
    z = zipfile.ZipFile(zp); check(z.testzip() is None, 'zip: corrupt member')
    names = [os.path.basename(n) for n in z.namelist()]
    for need in [f'{PS}.otf', f'{PS}.ttf', f'{PS}.woff2', f'{PS}.woff', 'README.md', 'LICENSE.txt', 'CHARACTER-MAP.md', f'{DOC}-Character-Map.csv', f'{DOC}-Installation-Guide.pdf', f'{DOC}-Alphabet-Reference.pdf']:
        check(need in names, f'zip: lacks {need}')
    for n in z.namelist():
        if n.endswith(('.otf', '.ttf', '.woff2')):
            check(z.read(n) == open(os.path.join(EXP, os.path.basename(n)), 'rb').read(), f'zip: {n} differs from the export')

os.makedirs(os.path.join(FONT, 'tests'), exist_ok=True)
res = {'version': V, 'passed': passed, 'failed': len(fails), 'failures': fails}
json.dump(res, open(os.path.join(FONT, 'tests/results-font.json'), 'w'), indent=1)
print(f'font: {passed} checks pass' + (f', {len(fails)} FAIL:\n - ' + '\n - '.join(fails) if fails else ' (otf, ttf, woff, woff2, zip)'))
sys.exit(1 if fails else 0)
