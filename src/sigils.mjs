// ─────────────────────────────────────────────────────────────
// The sigils: four hand-drawn marks by Nola Drift, traced to vectors from her
// original ink and pencil drawings. Part of the site's design language, beside the moth.
// See "Design language" in MAINTENANCE_GUIDE.md for where and how they are used.
// Standalone files (black on transparent) are in public/images/sigils/; pages draw
// them from one shared sprite, public/images/sigils/sigils.svg, so it is fetched once.
// ─────────────────────────────────────────────────────────────

export const SIGILS = {
  radiant: { name: 'The Radiant Eye', about: 'a small eye within a crescent, crowned by a beaded staff and ringed by rays', viewBox: '0 0 58.0 100' },
  descent: { name: 'The Descent', about: 'a crescent on a staff, a rising triangle and a downward triangle, with four forked marks', viewBox: '0 0 67.1 100' },
  watcher: { name: 'The Watcher', about: 'a thorned inverted triangle crossed by a staff, with an open eye at its heart', viewBox: '0 0 54.0 100' },
  vessel: { name: 'The Vessel', about: 'a crescent cup holding a small triangle, a staff that breaks into a star and runs long below', viewBox: '0 0 73.6 100' },
};
