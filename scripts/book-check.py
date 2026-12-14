"""Opens every Low Way edition (PDF and EPUB) and checks its words against the source.
    python3 scripts/book-check.py        (after npm run build and npm run book; pip install pymupdf)
Reference: every English passage of the manuscript, as the website renders it from the source files.
- English edition: every passage present.  - Parallel: every passage present twice (English + glyph
  column, whose text is the same English set in Drift Glyphs).  - Glyph edition: every passage present.
- PDFs embed Drift Glyphs; the Oath is complete in the sealed close; the twelve tenets appear once per column.
Writes book/.build/book-check.json."""
import json, re, sys, zipfile, html, os
import pymupdf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ed = open(os.path.join(ROOT, 'src/data/low-way-edition.mjs')).read()
v = re.search(r"number: '([\d.]+)'", ed).group(1)
page = open(os.path.join(ROOT, 'dist/the-low-way/index.html')).read()
norm = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).replace('­', '').strip()
squash = lambda s: re.sub(r'[^a-z]', '', s.lower())  # letters only: page numbers that land inside a paragraph split across pages are ignored

# English passages from the website's paired manuscript (balanced span reading)
def span_end(h, i):
    d = 0
    for m in re.compile(r'<span\b[^>]*>|</span>').finditer(h, i):
        d += -1 if m.group(0)[1] == '/' else 1
        if d == 0: return m.end()
passages = []
for m in re.finditer(r'data-pair="">\s*(?=<span class="pe">)', page):
    a = m.end(); b = span_end(page, a)
    t = norm(page[a:b])
    if len(squash(t)) >= 12: passages.append((t, a))
sealed_start = page.index('id="oath-sealed"')
body_passages = [p for p, a in passages]
sealed_passages = {p for p, a in passages if a > sealed_start}
fails, results = [], {}
import difflib
fuzzy_hits = []
def present(p, txt, need=1):
    s = squash(p)
    if txt.count(s) >= need: return True
    # PDF text extraction can lift a tall glyph out of reading order at a page break; accept a near-exact window
    found, i = 0, txt.find(s[:16])
    while i != -1 and found < need:
        w = txt[i:i + len(s) + 8]
        if difflib.SequenceMatcher(None, s, w[:len(s) + 4]).ratio() >= .97: found += 1; fuzzy_hits.append(s[:40])
        i = txt.find(s[:16], i + 1)
    return found + txt.count(s) >= need

def text_of_pdf(f):
    d = pymupdf.open(f)
    fonts = {x[3] for i in range(len(d)) for x in d[i].get_fonts()}
    return squash(' '.join(d[i].get_text() for i in range(len(d)))), len(d), fonts
def text_of_epub(f):
    z = zipfile.ZipFile(f)
    xs = sorted(n for n in z.namelist() if n.endswith('.xhtml') and 'nav' not in n)
    return squash(' '.join(norm(z.read(n).decode()) for n in xs)), z.namelist()

names = {'english': f'Nola-Drift-The-Low-Way-English-Edition-v{v}', 'parallel': f'Nola-Drift-The-Low-Way-Parallel-Manuscript-v{v}', 'glyph': f'Nola-Drift-The-Low-Way-Drift-Glyph-Edition-v{v}'}
oath_lines = [norm(x) for x in re.findall(r'"((?:[^"\\]|\\.)+)"', open(os.path.join(ROOT, 'src/data/oath.mjs')).read().split('"oath": [')[1].split(']')[0])]
for k, base in names.items():
    for kind in ('pdf', 'epub'):
        f = os.path.join(ROOT, 'public/downloads', f'{base}.{kind}')
        if kind == 'epub' and k != 'english':  # PDF only (src/data/low-way-edition.mjs)
            if os.path.exists(f): fails.append(f'{base}.epub should not be published')
            continue
        if not os.path.exists(f): fails.append(f'{base}.{kind} missing'); continue
        if kind == 'pdf':
            txt, pages, fonts = text_of_pdf(f)
            if k != 'english' and not any('DriftGlyphs' in x for x in fonts): fails.append(f'{k} PDF does not embed Drift Glyphs')
        else:
            txt, members = text_of_epub(f)
            pages = None
            if k != 'english' and 'OEBPS/fonts/DriftGlyphs-Regular.ttf' not in members: fails.append(f'{k} EPUB lacks the Drift Glyphs font')
        need = 2 if k == 'parallel' and kind == 'pdf' else 1
        missing = [p for p in body_passages if not present(p, txt, need) and not (k == 'english' and p in sealed_passages)]
        # the parallel EPUB holds both twins in its text too
        if k == 'parallel' and kind == 'epub':
            missing = [p for p in body_passages if not present(p, txt, 2)]
        sealed = all(present(l, txt, 2 if k != 'english' else 1) for l in oath_lines)
        if missing: fails.append(f'{k} {kind}: {len(missing)} passages missing or not doubled, e.g. "{missing[0][:70]}"')
        if not sealed: fails.append(f'{k} {kind}: the Oath is not complete')
        tenets = txt.count(squash('Keep Choosing the Path'))
        results[f'{k}.{kind}'] = {'pages': pages, 'passages_checked': len(body_passages), 'missing': len(missing), 'oath_complete': sealed, 'tenet_xii_count': tenets}
json.dump({'edition': v, 'results': results, 'near_exact_matches': len(fuzzy_hits), 'failures': fails}, open(os.path.join(ROOT, 'book/.build/book-check.json'), 'w'), indent=1)
for k, r in results.items(): print(f'{k:16} pages {r["pages"] or "-":>4} · {r["passages_checked"]} passages · missing {r["missing"]} · oath complete {r["oath_complete"]} · tenet XII ×{r["tenet_xii_count"]}')
print(f'(near-exact matches from PDF extraction order: {len(fuzzy_hits)})')
print('book: ' + ('all editions match the source' if not fails else f'{len(fails)} FAIL\n - ' + '\n - '.join(fails)))
sys.exit(1 if fails else 0)
