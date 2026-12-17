// ─────────────────────────────────────────────────────────────
// MUSIC PAGES — the parts of the site that show releases and demos:
// the featured release and "Featured music" on /drift/, /discography/,
// each /discography/<slug>/ page, and /demos/.
//
// Like render-core.mjs this needs only data, never files: the build also publishes it
// at /_admin/music-pages.mjs so the private music admin can preview a new or edited
// release with exactly these templates before anything is published.
// ─────────────────────────────────────────────────────────────

import { esc, url, ext, fmtDate, heading, pageHero, pic, voice, placeholder, listenRow, bandcampPlayer, audioPlayer, releaseCard } from './render-core.mjs';

// The featured release block on /drift/.
export const featuredRelease = (featured) => `<section class="band featured-release" aria-labelledby="fr-h">
  <div class="fr-cover">${pic({ src: featured.cover, alt: featured.coverAlt, w: 700, h: 700 })}</div>
  <div class="fr-body">
    <p class="eyebrow mono">new ${esc(featured.type.toLowerCase())} · ${esc(fmtDate(featured.date))}</p>
    <h2 id="fr-h">${esc(featured.title)}</h2>
    <p class="lede">${esc(featured.summary)}</p>
    ${audioPlayer(featured, { compact: true })}
    ${listenRow({ bandcamp: featured.links.bandcamp, spotify: featured.links.spotify, apple: featured.links.apple, hyperfollow: featured.links.hyperfollow })}
  </div>
</section>`;

// "Featured music" on /drift/: the three newest releases and the listening links.
export const featuredMusic = (releases, links) => `<section class="band" aria-labelledby="music-h">
  ${heading({ eyebrow: 'the archive of sound', title: 'Featured music', id: 'music-h' })}
  <div class="release-grid">${releases.slice(0, 3).map(releaseCard).join('')}</div>
  <ul class="listen-all">${links.filter((l) => l.listen).map((l) => `<li>${ext(l.url, esc(l.label), 'btn btn-ghost')}</li>`).join('')}</ul>
</section>`;

// Every demo is listed on /demos/ in one player (newest first, plays straight through);
// /demos/#<slug> lands on that demo's row in the player and starts it (see site.js);
// the Drift page links there with a button.
const demosPlayer = (demos, demosIntro) => audioPlayer({ title: demosIntro.title, cover: '/images/nola-crown', tracks: demos.map((d, i) => ({ n: i + 1, title: d.title, audio: d.audio, time: d.time, slug: d.slug })) }, { compact: true });

// The body of /demos/.
export const demosBody = (demos, demosIntro) => `
${pageHero({ eyebrow: demosIntro.eyebrow, title: esc(demosIntro.title), lede: esc(demosIntro.lede) })}
<section class="band demo-list" aria-label="Demos, newest first">
  <div class="drift-demo demo-player">${demosPlayer(demos, demosIntro)}</div>
  ${demos.filter((d) => d.photoAlt).map((d) => `<figure class="drift-demo drift-demo-photo" id="${esc(d.slug)}-notes">
    ${pic({ src: d.cover + '-wide', alt: d.photoAlt, w: 1200, h: 900 })}
    <figcaption class="mono">${esc(d.title)} · ${esc(fmtDate(d.date))}${d.genre ? ` · ${esc(d.genre)}` : ''}${d.tags && d.tags.length ? ` · ${d.tags.map(esc).join(', ')}` : ''}</figcaption>${d.description ? `
    <p class="demo-about">${esc(d.description)}</p>` : ''}${d.notes ? `
    <p class="demo-notes mono">${esc(d.notes)}</p>` : ''}
  </figure>`).join('\n  ')}
</section>
<p class="band center"><a class="btn btn-ghost" href="${url('/drift/')}">Back home</a> <a class="btn btn-ghost" href="${url('/discography/')}">The finished releases →</a></p>`;

// The body of /discography/.
export const discographyBody = (releases, links) => `
${pageHero({ eyebrow: 'v · discography', mark: 'watcher', title: 'The archive of sound', lede: 'Every release, newest first.' })}
<section class="band"><div class="release-grid big">${releases.map(releaseCard).join('')}</div></section>
<section class="band center disc-demos">${heading({ eyebrow: 'off the desk', title: 'Demos from the drift', cls: 'center' })}<p>Rough recordings, improvisations and sketches, unpolished and caught as they happened.</p><a class="btn btn-ghost" href="${url('/demos/')}">Listen to the demos →</a></section>
<section class="band center">${heading({ eyebrow: 'everywhere', title: 'Listen wherever you are', cls: 'center' })}<ul class="listen-all">${links.filter((l) => l.listen).map((l) => `<li>${ext(l.url, esc(l.label), 'btn btn-ghost')}</li>`).join('')}</ul></section>`;

// The body of /discography/<slug>/.
export function releaseBody(r, releases) {
  const others = releases.filter((o) => o !== r && (r.related.length ? r.related.includes(o.slug) : true)).slice(0, 3);
  // A single's story is shown open beneath the player instead of folded inside it.
  const single = r.tracks.length === 1 ? r.tracks[0] : null;
  const openStory = single && Array.isArray(single.note) ? single : null;
  return `
<section class="release-hero">
  <figure class="release-cover">${pic({ src: r.cover, alt: r.coverAlt, w: 700, h: 700, eager: true })}</figure>
  <div>
    <p class="eyebrow mono">${esc(r.type)} · ${r.tracks.length} track${r.tracks.length === 1 ? '' : 's'} · released ${esc(fmtDate(r.date))}</p>
    <h1>${esc(r.title)}</h1>
    <p class="lede">${esc(r.summary)}</p>
    <p class="mono tags">${r.tags.map(esc).join(' · ')}</p>
    ${listenRow(r.links)}
  </div>
</section>
${r.intro ? `<section class="band narrow release-intro" aria-label="About ${esc(r.title)}">
  <p class="eyebrow mono">before you listen</p>
  ${voice(r.intro, 'first')}
</section>` : ''}
<section class="band release-body">
  ${heading({ eyebrow: 'listen', title: r.tracks.length > 1 ? 'Play the record' : 'Play the single', lede: !openStory && r.tracks.some((t) => Array.isArray(t.note)) ? 'Each track keeps its story folded beneath it.' : '' })}
  ${audioPlayer(r, { compact: !!openStory }) || `<ol class="tracklist">${r.tracks.map((t) => `<li><span class="mono t-n">${String(t.n).padStart(2, '0')}</span><span class="t-title">${esc(t.title)}</span><span class="mono t-time">${esc(t.time)}</span></li>`).join('')}</ol>`}
  ${r.bandcampId ? `<div class="bc-wrap"><p class="mono">or listen &amp; buy on bandcamp</p>${bandcampPlayer(r, 'small')}</div>` : ''}
</section>
${openStory ? `<section class="band narrow track-story" aria-labelledby="story-h">
  ${heading({ eyebrow: 'the story', title: esc(openStory.storyTitle || openStory.title), id: 'story-h' })}
  ${voice(openStory.note)}
  ${openStory.noteSign ? `<p class="sig">${esc(openStory.noteSign)}</p>` : ''}
</section>` : ''}
<section class="band narrow release-statement" aria-labelledby="stmt-h">
  ${heading({ eyebrow: r.statementTitle ? 'artist statement' : 'from the artist', title: esc(r.statementTitle || 'Artist statement'), id: 'stmt-h' })}
  ${r.statement ? `${voice(r.statement)}${r.statementSign ? `<p class="sig">${esc(r.statementSign)}</p>` : ''}` : placeholder(`The story behind ${esc(r.title)} will be told here, in Nola Drift’s own words.`)}
</section>
${r.closing ? `<section class="band center release-closing" aria-label="A closing thought">
  <blockquote class="big-quote">${[].concat(r.closing.text).map((p) => `<p>${esc(p)}</p>`).join('')}</blockquote>
  <p class="mono">— ${esc(r.closing.by)}</p>
</section>` : ''}
${others.length ? `<section class="band">${heading({ eyebrow: 'more', title: 'Related releases' })}<div class="release-grid">${others.map(releaseCard).join('')}</div></section>` : ''}
<p class="band center release-foot"><a class="text-link" href="${url('/discography/')}">← all releases</a><a class="text-link" href="${url('/drift/')}">enter the Drift →</a></p>`;
}

// "Now playing in the drift" on the threshold (/). `np` comes from resolveNowPlaying().
export const nowPlayingSection = (np) => `<section class="gate-music" aria-labelledby="gm-h"><div class="gm-inner">
    <a class="gm-cover" href="${url(np.href)}" tabindex="-1" aria-hidden="true">${pic({ src: np.cover, alt: '', w: 700, h: 700, sizes: '(min-width: 48rem) 11rem, 7rem' })}</a>
    <div class="gm-body">
      <p class="wn-h mono">now playing in the drift · ${esc(np.kind)}</p>
      <h2 class="gm-title" id="gm-h"><a href="${url(np.href)}">${esc(np.title)}</a></h2>
      <p class="gm-line">${esc(np.line)}</p>
      <p class="gm-links mono"><a href="${url(np.href)}">listen here <span aria-hidden="true">→</span></a>${np.bandcamp ? ext(np.bandcamp, 'bandcamp') : ''}<a href="${url('/discography/')}">every release</a><a href="${url('/demos/')}">demos</a></p>
    </div>
  </div></section>`;

// What "Now playing" shows. setting: src/data/now-playing.json. Falls back to the featured
// release whenever the chosen release or demo is not on the site, so the threshold never breaks.
export function resolveNowPlaying(setting, releases, demos) {
  const featured = releases.find((r) => r.featured) || releases[0];
  const s = setting || {};
  const fromRelease = (r) => ({ kind: r.type.toLowerCase(), title: r.title, line: s.line || r.summary, href: `/discography/${r.slug}/`, cover: r.cover, bandcamp: r.links.bandcamp || '' });
  if (s.source === 'release') { const r = releases.find((x) => x.id === s.id); if (r) return fromRelease(r); }
  if (s.source === 'demo') {
    const d = demos.find((x) => x.id === s.id);
    if (d) return { kind: 'demo', title: d.title, line: s.line || d.description || 'A rough recording, straight off the desk.', href: `/demos/#${d.slug}`, cover: d.cover, bandcamp: '' };
  }
  if (!featured) return null;
  return { ...fromRelease(featured), line: s.source === 'featured' && s.line ? s.line : featured.summary };
}
