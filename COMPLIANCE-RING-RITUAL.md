# Compliance note: Ring Ritual self-audit

**Date:** 14 December 2026

NolaDrift.com introduces **Nola Drift Ring Ritual** (its card in `src/data/projects.mjs`) and announces its
releases in What's New (`src/data/updates.mjs`). The tool itself lives in
[SammiBabe666/nola-drift-ring-ritual](https://github.com/SammiBabe666/nola-drift-ring-ritual) and is hosted on the
FX Hub.

## The audit
Ring Ritual was audited for Teenage Engineering code. Versions 1.0.0 to 1.2.0 had no Teenage Engineering files,
libraries, fonts or images, but parts of their loop rules, loop-file writer and wording followed the code and text
of Teenage Engineering's own loop set tool too closely. Those parts were rewritten from scratch in **1.2.1**.

Full details: [COMPLIANCE.md in the Ring Ritual repository](https://github.com/SammiBabe666/nola-drift-ring-ritual/blob/main/COMPLIANCE.md).

## What changes here
- Ring Ritual's card moves to **v1.2.1** and its description says it's written from scratch.
- What's New gets a 1.2.1 entry about the rewrite.
- Nothing on this site describes Ring Ritual as working "the way" Teenage Engineering's tool works.

## Scope
This audit covered Ring Ritual only, not the rest of this site.

*Ring Ritual is not affiliated with, sponsored by, or endorsed by Teenage Engineering.*
