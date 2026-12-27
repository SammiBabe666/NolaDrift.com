// ─────────────────────────────────────────────────────────────
// THE ALTAR — the published gear, in the order it is shown.
//
//   src/data/altar.json → /altar/ (the collection; each piece at /altar/#<slug>)
//
// Written by the Gear & Altar Manager in the private music admin. Only gear that is on the site is ever
// in this file: drafts, hidden and trashed pieces live in the private vault, never here (this
// repository is public on GitHub).
//
// A piece of gear (only id, slug, status, title and category are always there):
//   id           permanent identity, e.g. "ND-A-001" (never changes, never reused)
//   slug         its place on the page (/altar/#slug), fixed once it has been on the site
//   title        gear name          subtitle   its nickname       maker      who made it
//   category     one word or two    kind       what it is, shown in place of the category
//   tagline      one line           featured   true: marked and framed in gold
//   description  her words: a blank line starts a new paragraph
//   passages     [{ label, text }] short labelled notes ("Its role"); without a label, a plain line
//   notes        personal notes, in her own voice
//   specs        one per line, "Name: value"
//   firmware, firmwareVersion, developer, license
//   website, makerUrl, docsUrl       links; links [{ label, url }] any others
//   images       [{ image, width, height, alt, caption }], the first is the main one. `image` is
//                /images/gear/<name>; <name>.jpg/.webp and <name>-sm.jpg/.webp exist
// Every file is checked before each deploy (scripts/music-check.mjs and scripts/check.mjs).
// ─────────────────────────────────────────────────────────────
import { readFileSync } from 'node:fs';

export const altarManifest = JSON.parse(readFileSync(new URL('./altar.json', import.meta.url), 'utf8'));
export const gear = (altarManifest.gear || []).filter((g) => g.status === 'published');

// Links elsewhere on the site to a piece that has since been hidden or removed lead to the Altar itself.
export function altarLinks(html, base) {
  const known = new Set(['tools', ...gear.map((g) => g.slug)]);
  return html.replace(/href="([^"]*\/altar\/)#([a-z0-9-]+)"/g, (all, path, hash) => (path === `${base}altar/` && !known.has(hash) ? `href="${path}"` : all));
}
