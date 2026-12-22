// ─────────────────────────────────────────────────────────────
// THE OP-1 ARCHIVE — SAMMIBABE Collection (the #op-1-archive section of /workshop/).
//
//   src/data/op1-archive.json → { schema, categories, collections, resources }
//
// Written by the OP-1 Archive section of the private music admin. Only resources that are on the
// site are ever in this file: drafts and trashed ones live in the private vault.
//
// A resource:
//   id           permanent identity, e.g. "ND-O-001" (never changes, never reused)
//   slug         its address on the page: /workshop/#op1-<slug>
//   status       "published"          unavailable   true: still listed, marked as not available
//   title, description, creator       category, collection: ids from the two lists above
//   sourceUrl    its page on OP-1.fun (only ever under /users/sammibabe/)
//   hosting      "hosted": files are here, in public/downloads/op1/<slug>/, exactly as she uploaded
//                them (size and sha256 are checked before every deploy)
//                "external": no file here, the button goes to sourceUrl and says so
//   files        [{ path, name (the original filename), format, size, sha256 }]
//   external     { name, format, size }: what OP-1.fun offers, for the listing
//   preview      optional MP3 in public/audio/op1/      image + alt: optional picture (.jpg and .webp)
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';

const file = new URL('./op1-archive.json', import.meta.url);
export const op1Manifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { schema: 1, categories: [], collections: [], resources: [] };
export const op1Resources = op1Manifest.resources.filter((r) => r.status === 'published');
export const op1Downloadable = op1Resources.filter((r) => r.hosting === 'hosted' && !r.unavailable && (r.files || []).length);

// The ZIP bundles, made by build.mjs from the files above (never committed): one of everything
// kept here, one per category with two or more resources, one per resource with several files.
const bytes = (list) => list.reduce((n, r) => n + r.files.reduce((m, f) => m + f.size, 0), 0);
export const op1Bundles = [
  ...(op1Downloadable.length > 1 ? [{ path: '/downloads/op1/sammibabe-op-1-archive.zip', label: 'everything kept here', resources: op1Downloadable }] : []),
  ...op1Manifest.categories.map((c) => ({ path: `/downloads/op1/sammibabe-${c.id}.zip`, label: c.name, resources: op1Downloadable.filter((r) => r.category === c.id) }))
    .filter((b) => b.resources.length > 1 && b.resources.length < op1Downloadable.length),
  ...op1Downloadable.filter((r) => r.files.length > 1).map((r) => ({ path: `/downloads/op1/${r.slug}.zip`, label: r.title, resources: [r], one: r.id })),
].map((b) => ({ ...b, size: bytes(b.resources) }));
