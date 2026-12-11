// Syntax-check every JavaScript file the site ships or builds with, without running it.
//   npm run check:js   (also part of npm test)
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    if (f === 'node_modules' || f === 'dist' || f.startsWith('.')) continue;
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(m?js)$/.test(f)) files.push(p);
  }
})(root);

let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { bad++; console.error(`✗ ${relative(root, f)}\n${String(e.stderr).trim()}\n`); }
}
if (bad) { console.error(`${bad} of ${files.length} JavaScript files have syntax errors`); process.exit(1); }
console.log(`javascript: ${files.length} files, no syntax errors`);
