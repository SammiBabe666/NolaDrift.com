// ─────────────────────────────────────────────────────────────
// Every page of the site. Each entry: { path, title, description, body, ... }
// Content comes from src/data/ — edit there, not here.
// ─────────────────────────────────────────────────────────────

import { op1ArchiveSection } from './op1-render.mjs';
import { op1Manifest, op1Resources, op1Bundles } from './data/op1.mjs';
import { statSync, readFileSync } from 'node:fs';
import { site, hub, links, link, contact, dailyDrift } from './data/site.mjs';
import { artist } from './data/artist.mjs';
import { releases, linkLabels } from './data/releases.mjs';
import { altarIntro, tools } from './data/instruments.mjs';
import { gear } from './data/altar.mjs';
import { gearSection } from './altar-render.mjs';
import { fxHub, op1Intro, op1Projects, op1FeaturedVideo, hundekraft, otherWorks, otherWorksIntro, toolsIntro, creativeTools } from './data/projects.mjs';
import { featuredVideo, shelves } from './data/archive.mjs';
import { oath } from './data/oath.mjs';
import { drift, demos, demosIntro, tenets } from './data/drift.mjs';
import { rooms } from './data/rooms.mjs';
import { allRoomKeys } from './data/house.mjs';
import { shrinePages } from './shrine.mjs';
import { housePages } from './house.mjs';
import { dailyPages } from './daily.mjs';
import { whatsNew, updatesPage } from './updates.mjs';
import { whispers, whispersScript } from './whispers.mjs';
import { fieldGuidePage, artPic } from './field-guide.mjs';
import { decoderPages } from './decoder.mjs';
import { scriptoriumPage } from './scriptorium.mjs';
import { featuredRelease, featuredMusic, demosBody, discographyBody, releaseBody, nowPlayingSection, resolveNowPlaying } from './music-pages.mjs';
import { nowPlaying } from './data/music.mjs';
import { twitch, twitchSection } from './twitch.mjs';
import { writtenLanguageSection } from './low-way-language.mjs';
import { pair, sealedOath, twoScriptsNote } from './low-way-manuscript.mjs';
import { edition, editions, history } from './data/low-way-edition.mjs';
import { journalPages } from './journal.mjs';
import { gallery } from './data/gallery.mjs';
import { gallerySection, galleryLD } from './gallery-render.mjs';
import { dispatches } from './data/dispatches.mjs';
import { dispatchesSection, facebookInvitation, timelineBody, timelineLD, timelineIntro, TIMELINE_PATH } from './dispatches-render.mjs';
import { hubStats, tarotStats, numberWord, count } from './data/stats.mjs';
import {
  env, esc, url, abs, ext, fmtDate, shareImage, moth, layout, bare, heading, pageHero, pic, placeholder,
  listenRow, bandcampPlayer, roomGrid, audioPlayer, releaseCard, projectCard, workEntry, socialList, voice, sigil, glyphField, glyphLine, ver,
} from './lib.mjs';

const featured = releases.find((r) => r.featured) || releases[0];
const sameAs = links.map((l) => l.url);

const ARTIST_ID = () => abs('/') + '#nola-drift';
const artistLD = () => ({
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  '@id': ARTIST_ID(),
  name: 'Nola Drift',
  description: site.description,
  url: abs('/drift/'),
  image: abs('/images/nola-crown.jpg'),
  genre: ['Witch house', 'Dark ambient', 'Experimental electronic'],
  foundingLocation: { '@type': 'Place', name: site.location },
  sameAs,
});

const albumLD = (r) => ({
  '@context': 'https://schema.org',
  '@type': 'MusicAlbum',
  name: r.title,
  description: r.summary,
  datePublished: r.date,
  image: abs(shareImage(r.cover).path),
  url: abs(`/discography/${r.slug}/`),
  ...(/single/i.test(r.type) ? { albumReleaseType: 'https://schema.org/SingleRelease' } : /album/i.test(r.type) ? { albumReleaseType: 'https://schema.org/AlbumRelease' } : {}),
  genre: r.tags,
  byArtist: { '@type': 'MusicGroup', '@id': ARTIST_ID(), name: 'Nola Drift', url: abs('/drift/') },
  numTracks: r.tracks.length,
  track: { '@type': 'ItemList', numberOfItems: r.tracks.length, itemListElement: r.tracks.map((t) => ({ '@type': 'ListItem', position: t.n, item: { '@type': 'MusicRecording', name: t.title, byArtist: { '@id': ARTIST_ID() }, ...(/^\d+:\d{2}$/.test(t.time || '') ? { duration: 'PT' + t.time.replace(':', 'M') + 'S' } : {}) } })) },
  sameAs: Object.values(r.links),
});

// ═════════════════════════════════════════════════════════════
// THE THRESHOLD — gateway at /
// ═════════════════════════════════════════════════════════════
function gateway() {
  return {
    path: '/',
    sources: ['src/data/updates.mjs', 'src/data/updates.json', 'src/updates.mjs', 'src/updates-render.mjs', 'src/whispers.mjs', 'src/data/rooms.mjs', 'src/data/house/index.json', 'src/data/releases.mjs', 'src/data/music/releases.json', 'src/data/now-playing.json', 'src/data/dispatches.json', 'src/dispatches-render.mjs', 'src/twitch.mjs'],
    title: null,
    description: 'Two doors, one world. Enter the Drift — the music and philosophy of Nola Drift — or enter the FX Mic Hub, her workshop of custom effects for the Teenage Engineering EP–2350.',
    bodyClass: 'gate-body',
    jsonld: [artistLD()],
    // Old hub share links (noladrift.com/#fxshare=…) still open the FX Share Studio.
    head: `<script>if(/(^#|&)fxshare=/.test(location.hash))location.replace(${JSON.stringify(hub.url + 'share.html')}+location.hash)</script>`,
    wrap: bare,
    // Links open with Enter on their own; this lets Space open the Daily Drift moth too.
    scripts: (twitch.showVideo ? `<script src="${url('/js/twitch.js')}?v=${ver('/js/twitch.js')}" data-from="${esc(twitch.from)}"></script>` : '') + `<script src="${url('/js/dispatches.js')}?v=${ver('/js/dispatches.js')}" defer></script>` + whispersScript + `<script>document.querySelector('.threshold-daily').addEventListener('keydown',function(e){if(e.key===' '||e.key==='Spacebar'){e.preventDefault();this.click();}});</script>`,
    body: `<div class="grain" aria-hidden="true"></div>
${glyphField('/', 22)}
<main class="gate" id="main">
  <header class="gate-crest">
    ${sigil('watcher', 'sigil gate-sigil')}
    <h1><img src="${url('/images/nola-logo-silver-450.png')}" alt="Nola Drift" width="450" height="285"></h1>
    <p class="mono">${esc(site.epithet)} · ${esc(site.location)}</p>
  </header>

  <a class="door door-drift" href="${url('/drift/')}">
    <span class="door-bg" aria-hidden="true">
      <picture><source srcset="${url('/images/nola-figure.webp')}" type="image/webp"><img class="door-figure" src="${url('/images/nola-figure.png')}" alt="Illustrated portrait of Nola Drift: long dark hair, white face paint with black streaks, black lips and cat-eye glasses" width="900" height="923" fetchpriority="high"></picture>
      <span class="door-mist"></span>
    </span>
    <span class="door-inner">
      <span class="door-kicker mono">I · the artist</span>
      <span class="door-title">Enter the Drift</span>
      <span class="door-line">${esc(site.supporting)}</span>
      <span class="door-tags mono" aria-hidden="true">music · the low way · haunted comfort</span>
      <span class="door-cta">ENTER THE DRIFT <span aria-hidden="true">→</span></span>
    </span>
  </a>

  <div class="threshold">
    <span class="threshold-line" aria-hidden="true"></span>
    <a class="threshold-daily" href="${esc(dailyDrift.url)}" aria-label="Daily Omens &amp; Experiments — open the Daily Drift">
      <span class="threshold-moth">${moth()}</span>
      <span class="threshold-label mono"><span class="threshold-l1">Daily omens</span> <span class="threshold-l2">&amp; experiments</span></span>
    </a>
    <span class="threshold-line" aria-hidden="true"></span>
  </div>

  <a class="door door-hub" href="${esc(hub.url)}">
    <span class="door-bg" aria-hidden="true">
      <picture><source srcset="${url('/images/fx-mic.webp')}" type="image/webp"><img class="hub-mic" src="${url('/images/fx-mic.png')}" alt="The Teenage Engineering EP–2350 FX mic" width="600" height="810"></picture>
      <svg class="hub-scope" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <defs><pattern id="hub-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-width=".4" opacity=".35"/></pattern></defs>
        <rect width="400" height="300" fill="url(#hub-grid)"/>
        <path class="wave wave-a" d="M0 110 Q 12.5 70 25 110 T 50 110 T 75 110 T 100 110 T 125 110 T 150 110 T 175 110 T 200 110 T 225 110 T 250 110 T 275 110 T 300 110 T 325 110 T 350 110 T 375 110 T 400 110 T 425 110 T 450 110"/>
        <path class="wave wave-b" d="M0 110 Q 25 135 50 110 T 100 110 T 150 110 T 200 110 T 250 110 T 300 110 T 350 110 T 400 110 T 450 110 T 500 110"/>
      </svg>
      <span class="hub-knobs"><i></i><i></i><i></i><i></i></span>
      <span class="hub-meter"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
    </span>
    <span class="door-inner">
      <span class="door-kicker mono">II · the machines · EP–2350</span>
      <span class="door-title">Enter the FX Mic Hub</span>
      <span class="door-line">${esc(hub.line)}</span>
      <span class="door-tags mono" aria-hidden="true">fx packs · samples · forge · academy</span>
      <span class="door-cta">ENTER THE FX MIC HUB <span aria-hidden="true">→</span></span>
    </span>
  </a>

  ${dispatchesSection(dispatches)}

  ${facebookInvitation()}

  ${whatsNew(3)}

  ${(() => { const np = resolveNowPlaying(nowPlaying, releases, demos); return np ? nowPlayingSection(np) : ''; })()}

  ${twitchSection()}

  ${whispers()}

  <section class="gate-rooms" aria-labelledby="gr-h">
    <h2 class="wn-h mono" id="gr-h">The rooms of the house</h2>
    ${roomGrid(allRoomKeys(), 'room-grid room-grid-gate')}
  </section>

  <p class="gate-foot mono">${glyphLine('threshold', 9, 'glyph-line gate-glyphs').replace(/<(\/?)div/g, '<$1span')}<span class="gate-seals" aria-hidden="true">${sigil('radiant', 'sigil seal')}${sigil('descent', 'sigil seal')}${sigil('vessel', 'sigil seal')}${sigil('watcher', 'sigil seal')}</span>one entrance leads into the artist · the other into the machines · both belong to the same world<br><a class="gate-obs" href="${url('/observatory/')}">or wander the observatory: a living map of everything between the two doors</a><br><a class="gate-privacy" href="#" data-consent-open>privacy choices</a></p>
</main>`,
  };
}

// One section of the Drift page: heading and links on one side, her words on the other.
// `after` (optional) is shown full width beneath, e.g. a photograph or feature links.
const chapter = (id, c, more = '', after = '') => `<section class="band chapter chapter-${id}" aria-labelledby="${id}-h">
  <div class="chapter-head">
    ${heading({ eyebrow: c.eyebrow, title: esc(c.title), id: `${id}-h` })}
    ${more ? `<p class="chapter-more">${more}</p>` : ''}
  </div>
  ${voice(c.text)}
  ${after ? `<div class="chapter-after">${after}</div>` : ''}
</section>`;

// "My creative space" on /drift/: her own dithered snapshots of the desk (public/images/lowbit/).
const creativeSpace = () => `<div class="space-gallery" aria-label="Snapshots of the creative space">${[
  ['studio-desk-wide', 'Dithered photo in violet and grey of the whole desk: the Roland P-6, a laptop, the EP-1320 and the OP-XY side by side'],
  ['studio-op1-and-op-xy', 'Dithered photo in violet and grey of the OP-1 at an angle, the black OP-XY and a speaker grille behind it'],
  ['studio-ep1320-closeup', 'Dithered close-up in violet and grey of the K.O. Sidekick mixer’s knobs beside the EP-1320’s grid of pads'],
  ['studio-p6-and-ep1320', 'Dithered photo in violet and grey of the Roland P-6 beside the EP-1320, more small machines along the desk'],
  ['studio-low-angle', 'Dithered photo in violet and grey looking low across a white synth, cables and gear blurred behind'],
].map(([f, alt]) => `<figure>${pic({ src: '/images/lowbit/' + f, alt, w: 1024, h: 512, cls: 'pixelated' })}</figure>`).join('')}</div>`;

// Every demo is listed on /demos/ in one player (newest first, plays straight through);
// the Drift page links there with a button.

// ═════════════════════════════════════════════════════════════
// HOME — /drift/
// ═════════════════════════════════════════════════════════════
function home() {
  return {
    path: '/drift/',
    sources: ['src/data/drift.mjs', 'src/data/releases.mjs', 'src/data/music', 'src/data/hub-collections.json', 'src/data/gallery.json', 'src/gallery-render.mjs'],
    title: 'Haunted comfort music',
    description: site.description,
    jsonld: [artistLD(), albumLD(featured), galleryLD(gallery)].filter(Boolean),
    bodyClass: 'home',
    // the Gallery of the Drift's lightbox (the photos open without it too)
    scripts: `<script src="${url('/js/gallery.js')}?v=${ver('/js/gallery.js')}" defer></script>`,
    body: `
<section class="hero">
  <div class="hero-glow" aria-hidden="true"></div>
  ${moth('moth drift-moth')}
  <h1 class="hero-crest">${pic({ src: '/images/nola-crown', alt: 'Nola Drift', w: 1000, h: 1000, eager: true, cls: 'hero-img' })}</h1>
  <div class="hero-text">
    <p class="eyebrow mono">${esc(site.epithet)} · ${esc(site.location)}</p>
    <p class="hero-tag">${esc(site.tagline)}</p>
    <p class="hero-line">${esc(site.supporting)}</p>
    <div class="hero-actions">
      <a class="btn" href="${url(`/discography/${featured.slug}/`)}">Listen to ${esc(featured.title)}</a>
      <a class="btn btn-ghost" href="${url('/the-low-way/')}">Walk The Low Way</a>
    </div>
    <div class="hero-actions hero-actions-demos">
      <a class="btn btn-ghost" href="${url('/demos/')}">Demos from the drift</a>
    </div>
  </div>
</section>

${featuredRelease(featured)}

<section class="band intro split" aria-labelledby="intro-h">
  <div>
    ${heading({ eyebrow: drift.artist.eyebrow, title: esc(drift.artist.title), id: 'intro-h' })}
    ${voice(drift.artist.text, 'first')}
    <p class="chapter-more"><a class="text-link" href="${url('/artist/')}">Meet the artist →</a></p>
  </div>
  <figure class="portrait-frame">${pic({ src: '/images/nola-portrait', alt: 'Nola Drift in white face paint with black lips, dark streaks across her face and cat-eye glasses', w: 675, h: 900 })}</figure>
</section>

${chapter('lowway', drift.lowWay, `<a class="text-link" href="${url('/the-low-way/')}">Read the manifesto →</a><a class="text-link" href="${url('/the-low-way/#oath')}">Read the oath →</a><a class="text-link" href="${url('/field-guide/')}">Open the Field Guide →</a>`, `<ul class="tenet-strip" aria-label="The Low Way in six lines">${tenets.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`)}

${chapter('sound', drift.sound, `<a class="text-link" href="${url('/sound/')}">Hear the sound →</a><a class="text-link" href="${url('/discography/')}">The discography →</a>`)}
${featuredMusic(releases, links)}

${chapter('altar', drift.altar, `<a class="text-link" href="${url('/altar/')}">Meet the machines →</a>`, `<figure class="chapter-photo">${pic({ src: altarIntro.photo.src, alt: altarIntro.photo.alt, w: altarIntro.photo.w, h: altarIntro.photo.h })}</figure>${creativeSpace()}`)}

${chapter('workshop', drift.workshop, `<a class="text-link" href="${url('/workshop/')}">Enter the Workshop →</a>`, `<div class="feature-trio">
    <a class="feature" href="${url('/workshop/#fx-hub')}"><span class="mono">EP–2350</span><strong>FX Mic Hub</strong><span>${hubStats ? `${numberWord(hubStats.collections, { cap: true })} free FX collections` : 'Free FX collections'}, the Forge and the Performance Academy.</span></a>
    <a class="feature" href="${url('/workshop/#op-1')}"><span class="mono">OP-1</span><strong>Hollow Saint & Bloodmoon</strong><span>A haunted hurdy-gurdy and a dark organ with a haunted bell.</span></a>
    <a class="feature" href="${url('/tarot/')}"><span class="mono">${tarotStats.cards ? `${tarotStats.cards} cards` : 'the full deck'}</span><strong>The Tarot Room</strong><span>Draw a past, present and future reading from the Tarot Oracle.</span></a>
  </div>`)}

${chapter('tarot', drift.tarot, `<a class="text-link" href="${url('/tarot/')}">Draw three cards →</a>`)}

${chapter('archive', drift.archive, `<a class="text-link" href="${url('/archive/')}">Open the Archive →</a>`)}

${chapter('contact', drift.contact, `<a class="text-link" href="${url('/contact/')}">Say hello →</a>${contact.email ? `<a class="text-link" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>` : ''}`)}

${gallerySection(gallery)}

<section class="band rooms" aria-labelledby="rooms-h">
  ${heading({ eyebrow: 'every room', title: 'Wander the house', id: 'rooms-h' })}
  ${roomGrid(allRoomKeys(), 'room-grid room-grid-drift')}
</section>`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE ARTIST
// ═════════════════════════════════════════════════════════════
function artistPage() {
  return {
    path: '/artist/',
    sources: ['src/data/artist.mjs'],
    title: 'The Artist',
    description: 'Nola Drift is not a character. She is another expression of the real woman behind the music: goth at heart, endlessly curious, still becoming.',
    jsonld: [artistLD()],
    body: `
${pageHero({ eyebrow: 'i · the artist', mark: 'radiant', title: 'Not a mask. A mirror.', lede: esc(artist.notACharacter) })}
<section class="band artist-story">
  <figure class="diptych single">
    <div class="portrait-frame">${pic({ src: '/images/nola-split', alt: 'One face split down the middle: on the left the artist bare-faced in cat-eye glasses, on the right Nola Drift in white face paint, black lips, dark streaks and a knit cap', w: 860, h: 1147 })}</div>
    <figcaption class="mono">two mirrors facing · the same woman · ${esc(site.location)}</figcaption>
  </figure>
  <div class="prose dropcap">${artist.about.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
</section>
<section class="band" aria-labelledby="threads-h">
  ${heading({ eyebrow: 'threads', title: 'What runs through the work', id: 'threads-h' })}
  <div class="threads">${artist.threads
    .map((t) => `<article class="thread"><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>${t.more ? `<p>${esc(t.more)}</p>` : ''}${t.placeholder ? placeholder('More in the artist’s own words, coming soon.') : ''}</article>`)
    .join('')}</div>
</section>
<section class="band narrow rooted" aria-labelledby="rooted-h">
  <header class="sec-head center">
    <h2 id="rooted-h">${esc(artist.rooted.heading)}</h2>
    <p class="rooted-place">${esc(artist.rooted.place)}</p>
    <p class="rooted-sub">${esc(artist.rooted.subtitle)}</p>
  </header>
  <div class="prose">${artist.rooted.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
</section>
<figure class="band narrow art-plate">${artPic('static-oracle-portrait')}</figure>
<section class="band center">
  <p class="big-quote">a little haunted, a little whimsical, endlessly curious, and determined to leave something beautiful behind.</p>
  <div class="hero-actions"><a class="btn" href="${url('/sound/')}">Hear the sound</a><a class="btn btn-ghost" href="${url('/the-low-way/')}">Read The Low Way</a></div>
</section>`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE LOW WAY — the artist's own text, unchanged
// ═════════════════════════════════════════════════════════════
function lowWay() {
  // Part XVI (the written language) and the sealed Oath join the contents; her file is left as written.
  const raw = readFileSync(new URL('./content/the-low-way.html', import.meta.url), 'utf8').replaceAll('{{BASE}}', env.base)
    .replace(/(<li><a href="#declaration-of-becoming">[\s\S]*?<\/li>)\n<\/ol>\n<\/details>/, '$1\n<li class="toc-group">the written language</li>\n<li><a href="#written-language"><span class="r">XVI</span>the written language of the drift</a></li>\n<li class="toc-sealed"><a href="#oath-sealed"><span class="r">✦</span>the oath, sealed</a></li>\n</ol>\n</details>');
  if (!raw.includes('href="#written-language"')) throw new Error('The Low Way: could not add Part XVI to the contents');
  const split = raw.indexOf('</header>') + '</header>'.length;
  const head = raw.slice(0, split);
  // The Parallel Manuscript: every passage carries its English and its Drift Glyph twin (src/low-way-manuscript.mjs).
  const parts = pair(raw.slice(split) + oathSection() + expansionSection() + '\n<span class="orn" aria-hidden="true">✦ ✦ ✦</span>\n' + writtenLanguageSection(env.base) + '\n<span class="orn" aria-hidden="true">✦ ✦ ✦</span>\n' + sealedOath((n) => url(n === 'wordmark' ? '/images/nola-drift-blackletter.png' : '/images/sigils/watcher.svg')));
  return {
    path: '/the-low-way/',
    sources: ['src/content', 'src/data/oath.mjs', 'src/data/low-way-edition.mjs', 'src/low-way-manuscript.mjs', 'alphabet/mapping.json'],
    title: 'The Low Way',
    head: `<link rel="preload" href="${url('/fonts/drift-glyphs.woff2')}?v=${ver('/fonts/drift-glyphs.woff2')}" as="font" type="font/woff2" crossorigin>`,
    scripts: `<script type="module" src="${url('/js/low-way.mjs')}?v=${ver('/js/low-way.mjs')}"></script>`,
    description: 'The Low Way — a living philosophy by Nola Drift, now The Parallel Manuscript: the English and the Drift Glyph editions side by side. Darkness does not have to make you cruel. Survival can become something beautiful.',
    ogType: 'article',
    bodyClass: 'lowway',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: `${edition.title} — ${edition.subtitle}`, alternativeHeadline: 'The Low Way — A Living Philosophy', version: edition.number, datePublished: edition.date, description: 'A living philosophy by Nola Drift, in English and in the Drift Glyph Alphabet: darkness does not have to make you cruel, and survival can become something beautiful.', image: abs('/images/nola-crown.jpg'), inLanguage: 'en', author: { '@type': 'Person', name: 'Nola Drift', url: abs('/artist/') }, url: abs('/the-low-way/'), mainEntityOfPage: abs('/the-low-way/'), associatedMedia: Object.values(editions).flatMap((e) => [{ '@type': 'MediaObject', name: `The Low Way — ${e.name} (PDF)`, contentUrl: abs('/downloads/' + e.pdf), encodingFormat: 'application/pdf' }, ...(e.epub ? [{ '@type': 'MediaObject', name: `The Low Way — ${e.name} (EPUB)`, contentUrl: abs('/downloads/' + e.epub), encodingFormat: 'application/epub+zip' }] : [])]) }],
    body: `<div class="progress" aria-hidden="true"></div><div class="lowway-page" data-ed="english">${bookSticker()}${head}${editionSwitch()}${twoScriptsNote(env.base)}${parts}<figure class="art-plate lowway-art">${artPic('low-way-tree-pixel-art')}</figure>${bookEnd()}</div>`,
  };
}

// Reading modes: English, the Parallel Manuscript, the Drift Glyph edition (public/js/low-way.mjs).
function editionSwitch() {
  return `<div class="ed-bar" role="group" aria-label="Reading mode"><span class="ed-ed mono">${esc(edition.subtitle.toLowerCase())} · edition ${esc(edition.number)}</span><div class="ed-btns"><button type="button" data-ed="english" aria-pressed="true">English</button><button type="button" data-ed="parallel" aria-pressed="false">Parallel</button><button type="button" data-ed="glyph" aria-pressed="false">Drift Glyphs</button></div></div>`;
}

// The Low Way as free books (made by scripts/make-book.mjs from the same words)
const fileKB = (p) => `${Math.round(statSync(new URL('../public' + p, import.meta.url)).size / 1024)} KB`;
const dl = (file, label, kind, ed) => `<a class="lw-dl" href="${url('/downloads/' + file)}" download data-lw-kind="${kind}" data-lw-ed="${ed}"><span>${label}</span><span class="mono">${kind.toUpperCase()} · ${fileKB('/downloads/' + file)}</span></a>`;
const bookLinks = () => `<ul class="lw-dls">${Object.entries(editions).map(([k, e]) => `<li><p class="lw-ed-name">${esc(e.name)} <span class="mono">${esc(e.note)}</span></p><div>${dl(e.pdf, 'PDF', 'pdf', k)}${e.epub ? dl(e.epub, 'EPUB', 'epub', k) : ''}</div></li>`).join('')}
<li><p class="lw-ed-name">The alphabet <span class="mono">reference sheet and the Drift Glyphs font</span></p><div><a class="lw-dl" href="${url('/downloads/drift-glyphs/Drift-Glyphs-Alphabet-Reference.pdf')}" download data-lw-kind="pdf" data-lw-ed="reference"><span>Reference sheet</span><span class="mono">PDF · ${fileKB('/downloads/drift-glyphs/Drift-Glyphs-Alphabet-Reference.pdf')}</span></a><a class="lw-dl" href="${url('/decoder/')}#font-studio" data-lw-font><span>The font</span><span class="mono">Drift Glyphs · font studio</span></a></div></li></ul>
<p class="lw-ver mono">edition ${esc(edition.number)} · ${esc(new Date(edition.date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }))} · earlier editions: ${history.filter((h) => h.files).map((h) => `<a href="${url('/downloads/archive/' + h.files[0])}">${esc(h.number)} PDF</a> <a href="${url('/downloads/archive/' + h.files[1])}">EPUB</a>`).join(' · ')}</p>`;
function bookSticker() {
  return `<details class="book-sticker">
  <summary><span class="bs-free">free</span><span class="bs-main">books</span><span class="bs-dl">download</span><span class="vh"> The Low Way as free books: the Parallel Manuscript and the Drift Glyph edition as PDF, the English edition as PDF or EPUB</span></summary>
  <div class="bs-panel"><p class="mono">${esc(edition.title)} · ${esc(edition.subtitle.toLowerCase())} · edition ${esc(edition.number)}</p>${bookLinks()}</div>
</details>`;
}
function bookEnd() {
  return `<section class="book-end" aria-labelledby="book-end-h"><span class="orn" aria-hidden="true">✦ ✦ ✦</span><h2 id="book-end-h">Take it with you</h2><p>${esc(edition.line)} The whole of The Low Way in three editions, free.</p><div class="book-links">${bookLinks()}</div></section>`;
}

// Parts IX–XV — the expanded philosophy (text in src/content/the-low-way-expansion.html).
// Shared with the PDF and EPUB through scripts/make-book.mjs.
export function expansionSection() {
  return readFileSync(new URL('./content/the-low-way-expansion.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replaceAll('{{BASE}}', env.base);
}

// Part VIII — The Oath of The Low Way (text in src/data/oath.mjs)
export function oathSection() {
  const o = oath;
  const para = (p) =>
    p.startsWith('I will not be ashamed') ? `<p class="beat"><em>${esc(p)}</em></p>` : p.startsWith('Above all') ? `<p class="beat">${esc(p)}</p>` : `<p>${esc(p)}</p>`;
  const spans = (a) => a.map((x) => `<span>${esc(x)}</span>`).join('');
  return `
<span class="orn" aria-hidden="true">✦ ✦ ✦</span>
<section class="part manifesto oath" id="oath" aria-labelledby="h-oath">
  <span class="plabel">Part VIII</span>
  <h2 id="h-oath">${esc(o.title)}</h2>
  <p class="sub">${esc(o.subtitle)}</p>
  ${o.oath.map(para).join('\n  ')}
  <p class="final">${esc(o.walk)}</p>
  <p class="walk-lines">${spans(o.walkLines)}</p>
  <p class="beat">${esc(o.remember)}</p>
  <p class="lessons">${spans(o.lessons)}</p>
</section>
<span class="orn" aria-hidden="true">✦ ✦ ✦</span>
<section class="part" id="oath-tenets" aria-labelledby="h-oath-tenets">
  <span class="plabel">Part VIII · ii</span>
  <h2 id="h-oath-tenets">${esc(o.tenetsTitle)}</h2>
  <ol class="tenets oath-tenets">${o.tenets.map(([n, t, x], i) => `<li class="tenet" id="o${i + 1}"><span class="num">${n}</span><h3>${esc(t)}</h3><p class="line">${esc(x)}</p></li>`).join('')}</ol>
</section>
<section class="decl vow" id="vow" aria-labelledby="h-vow">
  <span class="plabel">Part VIII · iii</span>
  <h2 class="t" id="h-vow">${esc(o.vowTitle)}</h2>
  <p class="vows">${spans(o.vow)}</p>
  <p class="walk">${esc(o.vowWalk)}</p>
  <p class="close">${esc(o.vowEnd)}</p>
</section>`;
}

// ═════════════════════════════════════════════════════════════
// THE SOUND
// ═════════════════════════════════════════════════════════════
function sound() {
  const genres = [
    ['Witch house', 'Slowed, heavy, haunted: dark pads and ghostly vocals over ritual drums.'],
    ['Dark ambient', 'Space and shadow. Drones that hold you instead of rushing you.'],
    ['Experimental electronic', 'Unconventional textures, odd machines and the occasional happy accident.'],
    ['Atmospheric soundscapes', 'Music that feels like a memory from somewhere you’ve never been.'],
    ['Ritual-inspired electronics', 'Repetition, breath and percussion that turn listening into ceremony.'],
  ];
  const themes = ['Static', 'Memory', 'Ritual', 'Breath', 'Reflection', 'Transformation', 'Haunted comfort', 'Human connection'];
  return {
    path: '/sound/',
    title: 'The Sound',
    description: 'Haunted comfort music: witch house, dark ambient, experimental electronic and ritual-inspired soundscapes by Nola Drift.',
    body: `
${pageHero({ eyebrow: 'iii · the sound', mark: 'descent', title: 'Haunted comfort', lede: 'Dark music that holds you instead of hurting you. Static and breath, cathedrals and fields, ritual and rest.' })}
<section class="band split">
  <div class="prose">
    <p class="lede">“I’m not interested in chasing trends or proving how much I know. I’m interested in making things that feel something.”</p>
    <p>The Nola Drift sound lives where comfort and haunting overlap. It is built around Teenage Engineering instruments, experimentation, unconventional textures, haunting vocals, ritualistic percussion and the occasional happy accident.</p>
    <p>Texture matters more than polish. A hiss of tape, a breath caught on a microphone or a sample stretched until it turns to fog can carry more feeling than a perfect note. Experimentation isn’t a detour from the music. It is how the music gets found.</p>
    <p>Each track is another little world, another mirror: a way to turn an emotion that is hard to explain into something someone else might recognize.</p>
  </div>
  <figure class="static-panel">${pic({ src: '/images/speaker-glow', alt: 'A speaker grille glowing magenta and red in a dark room, a single white light shining from its side', w: 900, h: 1200 })}</figure>
</section>
<section class="band" aria-labelledby="genres-h">
  ${heading({ eyebrow: 'lineage', title: 'Genres it drifts between', id: 'genres-h' })}
  <dl class="genre-list">${genres.map(([g, t]) => `<div><dt>${esc(g)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
</section>
<section class="band" aria-labelledby="themes-h">
  ${heading({ eyebrow: 'recurring', title: 'The themes that keep returning', id: 'themes-h' })}
  <ul class="theme-cloud">${themes.map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join('')}</ul>
</section>
<section class="band center">
  ${heading({ eyebrow: 'hear it', title: esc(featured.title), cls: 'center' })}
  <div class="player-wrap">${audioPlayer(featured, { compact: true })}</div>
  <div class="hero-actions"><a class="btn" href="${url('/altar/')}">Meet the machines</a><a class="btn btn-ghost" href="${url('/discography/')}">Discography</a></div>
</section>`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE ALTAR — instruments
// ═════════════════════════════════════════════════════════════
// Tools of the trade: the devices and apps, from `tools` in src/data/instruments.mjs
function toolsSection() {
  const app = (a) => `<li class="tool"><div class="tool-top">${a.icon ? `<img src="${url(`/images/altar/apps/${a.icon}.webp`)}" alt="" width="144" height="144" loading="lazy" decoding="async">` : ''}<div><h4>${esc(a.name)}</h4><p class="mono dim">${esc(a.maker)}</p></div></div><p>${esc(a.what)}</p><p class="tool-get">${ext(a.url, `<span class="vh">${esc(a.name)} on the </span>App Store ↗`, 'text-link')}</p></li>`;
  return `<section class="band tools" id="tools" aria-labelledby="tools-h">
  ${heading({ eyebrow: 'in the bag', title: esc(tools.title), id: 'tools-h' })}
  <div class="prose">${tools.text.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
  <h3>The devices</h3>
  <ul class="tool-devices">${tools.devices.map((d) => `<li><strong>${esc(d.name)}</strong><span class="mono dim">${esc(d.kind)}</span></li>`).join('')}</ul>
  ${tools.groups.map((g) => `<h3>${esc(g.name)}</h3>
  <ul class="tool-list">${g.apps.map(app).join('')}</ul>`).join('\n  ')}
</section>`;
}

function altar() {
  return {
    path: '/altar/',
    sources: ['src/data/instruments.mjs', 'src/data/altar.json', 'src/altar-render.mjs'],
    scripts: `<script src="${url('/js/altar.js')}?v=${ver('/js/altar.js')}" defer></script>`,
    title: 'The Altar — Instruments',
    description: 'Small machines. Big feelings. The instruments behind Nola Drift: Teenage Engineering, Roland, M-VAVE and other small machines, plus the devices and apps used alongside them.',
    body: `
${pageHero({ eyebrow: 'iv · the altar', mark: 'vessel', title: esc(altarIntro.motto), lede: 'The machines and instruments that make the sound.' })}
<figure class="altar-banner">${pic({ src: altarIntro.banner.src, alt: altarIntro.banner.alt, w: altarIntro.banner.w, h: altarIntro.banner.h, eager: true })}</figure>
<section class="band narrow prose">${altarIntro.text.map((t) => `<p>${esc(t)}</p>`).join('')}</section>
${gearSection(gear)}
${toolsSection()}
<section class="band" aria-labelledby="session-h">
  ${heading({ eyebrow: 'low-bit', title: 'Mid-session', id: 'session-h', lede: 'The machines where they actually live: on the bed, between the blankets, mid-thought.' })}
  <div class="art-gallery art-gallery-3">${['altar-ep1320-op-xy', 'altar-keyboard-dithered', 'drift-gear-on-the-bed'].map((f) => `<figure class="art-plate">${artPic(f)}</figure>`).join('')}</div>
  <p class="center"><a class="text-link" href="${url('/field-guide/#the-altar')}">The Altar, in the Field Guide →</a></p>
</section>
<section class="band center"><a class="btn btn-ghost" href="${url('/workshop/')}">See what she builds for them</a></section>`,
  };
}

// ═════════════════════════════════════════════════════════════
// DEMOS FROM THE DRIFT — /demos/
// ═════════════════════════════════════════════════════════════
function demosPage() {
  return {
    path: '/demos/',
    sources: ['src/data/drift.mjs', 'src/data/music/demos.json', 'public/audio', 'public/images/demos'],
    title: 'Demos from the drift',
    description: 'Rough recordings, improvisations and sketches from Nola Drift, straight off the desk.',
    // Share preview: the photo from the newest demo that has one.
    ...(() => { const d = demos.find((x) => x.photoAlt); return d ? { image: d.cover + '-wide.jpg', imageAlt: d.photoAlt } : {}; })(),
    jsonld: [artistLD()],
    body: `${demosBody(demos, demosIntro)}`,
  };
}

// ═════════════════════════════════════════════════════════════
// DISCOGRAPHY + release pages
// ═════════════════════════════════════════════════════════════
function discography() {
  return {
    path: '/discography/',
    sources: ['src/data/releases.mjs', 'src/data/music/releases.json'],
    title: 'Discography',
    description: 'Every Nola Drift release, with listening links, track listings and Bandcamp players.',
    jsonld: [artistLD(), ...releases.map(albumLD)],
    body: `${discographyBody(releases, links)}`,
  };
}

function releasePage(r) {
  return {
    bodyClass: r.mood ? `mood-${r.mood}` : '',
    path: `/discography/${r.slug}/`,
    sources: ['src/data/releases.mjs', 'src/data/music/releases.json', 'public/audio'],
    title: `${r.title}`,
    description: `${r.title}, ${r.type.toLowerCase()} by Nola Drift, released ${fmtDate(r.date)}. ${r.summary}`,
    image: r.cover,
    imageAlt: r.coverAlt,
    ogType: 'music.album',
    jsonld: [albumLD(r)],
    body: `${releaseBody(r, releases)}`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE WORKSHOP
// ═════════════════════════════════════════════════════════════
// A community video featuring Nola Drift's OP-1 plugins (data: op1FeaturedVideo).
// Privacy-enhanced embed, no autoplay, starts at v.start, with a plain link to YouTube.
function featuredVideoBlock(v) {
  const t = v.start ? `?start=${v.start}` : '';
  return `<figure class="featured-video" id="${esc(v.id)}" aria-labelledby="${esc(v.id)}-h">
    <p class="eyebrow mono">featured · from the community</p>
    <h3 id="${esc(v.id)}-h">${esc(v.title)}</h3>
    <p>${esc(v.description)}</p>
    <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.videoId)}${t}" title="${esc(v.title)}: “${esc(v.videoTitle)}” by ${esc(v.channel)} on YouTube" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
    <figcaption class="small">Featuring <strong>Bloodmoon</strong> and <strong>Hollow Saint</strong>, OP-1 plugins by Nola Drift. Video: “${esc(v.videoTitle)}” by ${esc(v.channel)}. ${ext(v.url, 'Watch on YouTube from 0:38 ↗', 'text-link')}</figcaption>
  </figure>`;
}

function workshop() {
  return {
    path: '/workshop/',
    sources: ['src/data/projects.mjs', 'src/data/hub-collections.json', 'src/data/op1-archive.json', 'src/op1-render.mjs', 'src/lib.mjs'],
    scripts: `<script src="${url('/js/op1-archive.js')}?v=${ver('/js/op1-archive.js')}" defer></script>`,
    title: 'The Workshop',
    description: 'What Nola Drift builds beyond the music: the EP–2350 FX Mic Hub, the Ring Ritual creative audio tool, OP-1 creations Hollow Saint, Bloodmoon and the Tarot Oracle, the OP-1 Archive of downloadable sounds, and Other Works: Hurdy Gurdy, Project Erdtree, Daath, The Bronze Choir and GRAVEDRIFT.',
    body: `
${pageHero({ eyebrow: 'vi · the workshop', mark: 'descent', title: 'Built, then given away', lede: 'Instruments, effects and tools made for the music, then shared freely with the community.' })}
<nav class="band page-index" aria-label="On this page">
  <ol>
    <li><a href="#fx-hub"><span class="mono">i</span> FX Mic Hub</a></li>
    <li><a href="#tools"><span class="mono">ii</span> Creative tools</a></li>
    <li><a href="#op-1"><span class="mono">iii</span> OP-1 creations</a></li>
    <li><a href="#op-1-archive"><span class="mono">iv</span> The OP-1 Archive</a></li>
    <li><a href="#other-works"><span class="mono">v</span> Other Works</a></li>
  </ol>
</nav>
<section class="band hub-feature" id="fx-hub" aria-labelledby="hub-h">
  <div class="hub-panel">
    ${heading({ eyebrow: 'teenage engineering ep–2350 fx-mic', title: esc(fxHub.name), id: 'hub-h' })}
    <p class="lede">${esc(fxHub.intro)}</p>
    ${hubStats ? `<dl class="hub-stats" aria-label="The FX Mic Hub in numbers">
      <div><dt>collections</dt><dd>${hubStats.collections}</dd></div>
      <div><dt>packs</dt><dd>${hubStats.packs}</dd></div>
      <div><dt>effects</dt><dd>${hubStats.effects}</dd></div>
      <div><dt>samples</dt><dd>${hubStats.samples}</dd></div>
    </dl>` : ''}
    <ul class="hub-features">${fxHub.features.map((f) => `<li><strong>${esc(f.title)}</strong><span>${esc(f.text)}</span></li>`).join('')}</ul>
    <p>${ext(fxHub.url, 'Enter the FX Mic Hub →', 'btn btn-signal')}</p>
    <p class="small mono">${esc(fxHub.note)}</p>
  </div>
</section>
<section class="band" id="tools" aria-labelledby="tools-h">
  ${heading({ eyebrow: 'part of the fx hub collection', title: 'Creative tools', id: 'tools-h', lede: esc(toolsIntro) })}
  <div class="projects">${creativeTools.map(projectCard).join('')}</div>
  ${creativeTools.map((t) => `<p class="center" style="margin-top:2rem">${ext(t.explore.url, esc(t.explore.label), 'btn btn-signal')}</p>`).join('')}
</section>
<section class="band" id="op-1" aria-labelledby="op1-h">
  ${heading({ eyebrow: 'the original op-1', title: 'OP-1 creations', id: 'op1-h', lede: esc(op1Intro) })}
  <div class="projects">${op1Projects.map(projectCard).join('')}</div>
  ${featuredVideoBlock(op1FeaturedVideo)}
  <p class="center">${ext(hundekraft.url, `Install through the ${esc(hundekraft.label)} ↗`, 'text-link')}</p>
</section>
${op1ArchiveSection(op1Manifest, op1Resources, op1Bundles)}
<section class="band other-works" id="other-works" aria-labelledby="ow-h">
  ${heading({ eyebrow: 'beyond the releases · instrument development', title: 'Other Works', id: 'ow-h' })}
  <div class="ow-intro">${otherWorksIntro.map((p, i) => `<p${i === 0 ? ' class="lede"' : ''}>${esc(p)}</p>`).join('')}</div>
  <ol class="ow-index" aria-label="The projects">${otherWorks.map((w, i) => `<li style="--accent:${w.accent}"><a href="#${w.id}"><span class="mono">${String(i + 1).padStart(2, '0')}</span><strong>${esc(w.name)}</strong><span class="mono">${esc(w.category)}</span></a></li>`).join('')}</ol>
  <div class="works">${otherWorks.map(workEntry).join('')}</div>
</section>
<section class="band narrow small-print" id="notice" aria-labelledby="notice-h">
  <h2 class="mono small" id="notice-h">Notice</h2>
  <p>Nola Drift is an independent artist. Everything in the Workshop is an unofficial, fan-made community project. Nola Drift is not affiliated with, associated with, sponsored by or endorsed by Teenage Engineering AB, and nothing here is an official Teenage Engineering product, update or service.</p>
  <p>Teenage Engineering, OP-1, OP-XY, EP–2350, K.O. and other product names are trademarks of Teenage Engineering AB, used here only to say which instruments these works are made for. The Hundekraft OP-1 Workshop, Open-XY firmware and other third-party tools belong to their own makers. All other names and trademarks belong to their respective owners.</p>
  <p>These works are shared free, as they are, without any warranty. Installing plugins or custom firmware, or modifying an instrument, is done at your own risk: it may void your warranty, and it can cause data loss or other problems. Back up your instrument and your work first, and follow the maker’s own instructions. Nola Drift is not responsible for any damage or loss that comes from using these works.</p>
  <p>If you have a question about Teenage Engineering instruments themselves, please ask Teenage Engineering. For anything made here, <a href="${url('/contact/')}">get in touch</a>.</p>
</section>`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE TAROT ROOM
// ═════════════════════════════════════════════════════════════
// "Save your reading": the preview and save panel (public/js/tarot-save.js draws into it).
function relicDialog() {
  return `<dialog class="relic" aria-labelledby="relic-title" aria-describedby="relic-desc">
  <form method="dialog" class="relic-x-form"><button class="relic-x" aria-label="Close and return to your reading">×</button></form>
  <p class="eyebrow mono">an artifact from the drift</p>
  <h2 id="relic-title">Your reading, kept</h2>
  <p id="relic-desc" class="relic-desc">Your cards exactly as they fell, made into an image to keep. It is drawn here, in your browser; nothing is uploaded.</p>
  <fieldset class="relic-which" hidden><legend class="mono">which reading</legend>
    <label class="relic-chip"><input type="radio" name="relic-which" value="current" checked> <span>This reading</span></label>
    <label class="relic-chip"><input type="radio" name="relic-which" value="previous"> <span>The one before</span></label>
  </fieldset>
  <fieldset class="relic-choice"><legend class="mono">edition</legend>
    <label class="relic-opt relic-opt-midnight"><input type="radio" name="relic-edition" value="midnight" checked><span><b>I · The Midnight Oracle</b><small>violet night, silver ink, moth and moon</small></span></label>
    <label class="relic-opt relic-opt-archive"><input type="radio" name="relic-edition" value="archive"><span><b>II · The Forgotten Archive</b><small>aged parchment, dark ink, a damaged plate</small></span></label>
  </fieldset>
  <fieldset class="relic-choice"><legend class="mono">shape</legend>
    <label class="relic-opt"><input type="radio" name="relic-format" value="portrait" checked><span><b>Portrait 4:5</b><small data-pages="portrait">a set of images</small></span></label>
    <label class="relic-opt"><input type="radio" name="relic-format" value="story"><span><b>Story 9:16</b><small data-pages="story">one image</small></span></label>
  </fieldset>
  <label class="relic-note"><span class="relic-note-q">What does this reading leave with you? <span class="mono">optional</span></span>
    <textarea maxlength="240" rows="2" placeholder="A few words, if you like." aria-describedby="relic-note-help"></textarea>
    <small id="relic-note-help" class="mono">written onto your image as “a note from the wanderer” · stays on this device</small></label>
  <div class="relic-stage" aria-busy="true">
    <p class="relic-wait mono">Drawing your card…</p>
    <ol class="relic-pages" aria-label="Preview of your reading card"></ol>
  </div>
  <p class="relic-status" role="status" aria-live="polite"></p>
  <div class="relic-hold" hidden></div>
  <div class="relic-actions">
    <button type="button" class="btn" data-relic="save">Save Reading to Phone</button>
    <button type="button" class="btn btn-ghost" data-relic="share">Share</button>
    <button type="button" class="btn btn-ghost" data-relic="back">Back to the reading</button>
    <button type="button" class="btn btn-ghost" data-relic="new" data-act="deal">New reading</button>
  </div>
</dialog>`;
}

function tarot() {
  return {
    path: '/tarot/',
    sources: ['public/data/tarot.json'],
    title: 'The Tarot Room',
    description: 'Draw a three-card Past, Present and Future reading from the Tarot Oracle by Nola Drift, after A. E. Waite and the Rider-Waite-Smith deck.',
    bodyClass: 'tarot-body',
    body: `
${pageHero({ eyebrow: 'vii · the tarot room', mark: 'watcher', title: 'Draw three cards', lede: `Past, present, future. Three cards from the full ${tarotStats.cards ? `${tarotStats.cards}-card ` : ''}deck, read in the voice of the Tarot Oracle.` })}
<figure class="spread-photo">${pic({ src: '/images/tarot-deck', alt: 'A whole Rider-Waite-Smith deck scattered face up across a dark sheet: knights, pages, kings, the Star, Temperance, Justice and more', w: 1600, h: 900 })}</figure>
<section class="band tarot-room" data-deck="${url('/data/tarot.json')}" data-img="${url('/images/tarot/')}" data-signature="${url('/images/nola-drift-blackletter.png')}" data-share="${abs('/tarot/')}">
  <div class="tarot-controls">
    <button class="btn" type="button" data-act="deal">Deal a reading</button>
    <button class="btn btn-ghost" type="button" data-act="choose">Choose your own cards</button>
  </div>
  <p class="tarot-status mono" role="status" aria-live="polite">Breathe. Hold a question if you have one. Then deal, or choose your own cards.</p>
  <div class="tarot-pick" hidden>
    <p class="mono">choose three cards · <span data-picked>0</span> of 3</p>
    <ul class="pick-fan" aria-label="Face-down cards"></ul>
  </div>
  <ol class="spread" aria-label="Your reading"></ol>
  <div class="reading-detail" tabindex="-1"></div>
  <div class="journal-keep" hidden>
    <label class="journal-label mono" for="journal-note">a reflection, if you want one <span>(stays in this browser)</span></label>
    <textarea id="journal-note" rows="2" maxlength="1200"></textarea>
    <div class="journal-keep-row"><button class="btn btn-ghost" type="button" data-journal="keep">Keep this reading in your journal</button><p class="journal-keep-status mono" role="status" aria-live="polite"></p></div>
  </div>
${relicDialog()}
  <noscript>${placeholder('The Tarot Room needs JavaScript to shuffle the deck.')}</noscript>
</section>
<section class="band narrow card-of-day" aria-labelledby="cod-h" hidden>
  <p class="eyebrow mono">${sigil('watcher', 'sigil cod-sigil')}the card of the day</p>
  <h2 id="cod-h" class="cod-h">Today’s card</h2>
  <div class="cod-body"></div>
  <p class="cod-foot mono">one card for each day, the same for everyone who visits on that date · <a href="${esc(dailyDrift.url)}">today’s omen &amp; experiment, in the Daily Drift <span aria-hidden="true">→</span></a></p>
</section>
<section class="band narrow tarot-journal" aria-labelledby="journal-h" hidden>
  <p class="eyebrow mono">your reading journal</p>
  <h2 id="journal-h" class="journal-h" tabindex="-1">Readings you kept</h2>
  <p class="journal-note small">Kept only in this browser, on this device. Nothing is sent anywhere; clearing your browser’s data clears the journal too.</p>
  <p class="journal-empty mono">no readings kept yet · deal one above, then keep it</p>
  <ol class="journal-list"></ol>
  <button class="journal-clear mono" type="button" data-journal="clear" hidden>clear the journal</button>
</section>
<figure class="band narrow spread-small">${pic({ src: '/images/tarot-spread', alt: 'A three-card reading on a grey blanket: Ace of Wands, Judgement and The Moon, all reversed', w: 1400, h: 649 })}<figcaption class="mono">a reading from the real deck · ace of wands, judgement, the moon · all reversed</figcaption></figure>
<figure class="band narrow art-plate">${artPic('symbols-cards-scattered')}</figure>
<section class="band narrow small-print">
  <p>A tarot reading is a mirror for reflection, not a prediction. Nothing here is guaranteed to happen; take what is useful and leave the rest.</p>
  <p>Interpretations are from the <a href="${url('/workshop/#tarot-oracle')}">Tarot Oracle</a> by Nola Drift: original writing grounded in Arthur Edward Waite’s <cite>The Pictorial Key to the Tarot</cite> (1910). Card art by Pamela Colman Smith (1909), public domain.</p>
  <p>On reading the cards as symbols rather than predictions: <a href="${url('/field-guide/#the-tarot-room')}">The Tarot Room, in the Field Guide</a>.</p>
</section>`,
    scripts: `<script src="${url('/js/tarot.js')}" defer></script>
<script src="${url('/js/tarot-card.js')}" defer></script>
<script src="${url('/js/tarot-save.js')}" defer></script>
<script src="${url('/js/tarot-journal.js')}?v=${ver('/js/tarot-journal.js')}" defer></script>`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE ARCHIVE
// ═════════════════════════════════════════════════════════════
function archive() {
  const v = featuredVideo;
  const yt = link('youtube');
  const entry = (e) => {
    const t = `<strong>${esc(e.title)}</strong>${e.date ? ` <span class="mono">${esc(e.date)}</span>` : ''}${e.meta ? ` <span class="mono">${esc(e.meta)}</span>` : ''}${e.text ? `<span>${esc(e.text)}</span>` : ''}`;
    return `<li>${e.url ? ext(e.url, t) : e.path ? `<a href="${url(e.path)}">${t}</a>` : t}</li>`;
  };
  return {
    path: '/archive/',
    sources: ['src/data/archive.mjs', 'src/data/projects.mjs'],
    title: 'The Archive',
    description: 'Videos, experiments, writing, development projects and community work from Nola Drift.',
    body: `
${pageHero({ eyebrow: 'viii · the archive', mark: 'vessel', title: 'Everything left behind on purpose', lede: 'A growing shelf of videos, experiments, writing and tools.' })}
<section class="band" aria-labelledby="vid-h">
  ${heading({ eyebrow: 'youtube · @noladrift666', title: esc(v.videoId ? v.title : 'Videos'), id: 'vid-h' })}
  ${
    v.videoId
      ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.videoId)}" title="${esc(v.title)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>${v.caption ? `<p class="small">${esc(v.caption)}</p>` : ''}`
      : `<div class="video video-empty">${moth()}<p class="mono">videos live on the channel</p>${ext(yt.url, 'Visit the YouTube channel ↗', 'btn btn-ghost')}</div>`
  }
</section>
<section class="band" aria-labelledby="lowbit-h">
  ${heading({ eyebrow: 'snapshots', title: 'Low-bit', id: 'lowbit-h', lede: 'The machines and the drift around them, dithered down to a handful of colours.' })}
  <div class="gallery">
    <figure>${pic({ src: '/images/dither-p6', alt: 'Dithered photo in violet and grey of the Roland P-6 and Zoom R4 resting among plush toys', w: 960, h: 720 })}</figure>
    <figure>${pic({ src: '/images/dither-op1', alt: 'Dithered photo in violet and grey of an OP-1 keyboard at a steep angle', w: 1024, h: 512 })}</figure>
    ${['altar-op1-blue-dither', 'altar-ep-yellow-dither', 'altar-p6-and-mixer', 'low-way-tree-pixel-art', 'observatory-magenta-dither', 'language-glyphs', 'tarot-cards-fanned'].map((f) => `<figure>${artPic(f)}</figure>`).join('\n    ')}
  </div>
</section>
<section class="band shelves">${shelves
  .filter((s) => s.entries.length)
  .map((s) => `<article class="shelf" id="${s.id}"><p class="mono">${esc(s.label)}</p><h3>${esc(s.title)}</h3><ul>${s.entries.map(entry).join('')}</ul></article>`)
  .join('')}</section>
<section class="band center">${heading({ eyebrow: 'find her', title: 'Elsewhere', cls: 'center' })}${socialList('center-list')}</section>`,
  };
}

// ═════════════════════════════════════════════════════════════
// CONTACT + PRESS KIT
// ═════════════════════════════════════════════════════════════
const emailBlock = () =>
  contact.email
    ? `<p class="email-line"><a class="btn" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>`
    : placeholder('Contact email coming soon. Until then, reach Nola Drift through any of the profiles below.');

function contactPage() {
  return {
    path: '/contact/',
    title: 'Contact',
    description: 'Contact Nola Drift for bookings, collaborations, press, creative projects and general inquiries.',
    body: `
${pageHero({ eyebrow: 'ix · contact', mark: 'radiant', title: 'Send a signal', lede: 'For bookings, collaborations, press and everything in between.' })}
<section class="band narrow">${emailBlock()}</section>
<section class="band contact-grid">${contact.categories
  .map((c) => `<article class="contact-card"><h2>${esc(c.label)}</h2><p>${esc(c.text)}</p>${contact.email ? `<a class="text-link" href="mailto:${esc(contact.email)}?subject=${encodeURIComponent(c.label + ' — Nola Drift')}">Write about ${esc(c.label.toLowerCase())} →</a>` : ''}</article>`)
  .join('')}</section>
<section class="band center">
  ${heading({ eyebrow: 'for press', title: 'Electronic press kit', cls: 'center', lede: 'Bios, photographs, logo and links, ready to download.' })}
  <a class="btn" href="${url('/press-kit/')}">Open the press kit</a>
</section>
<section class="band center">${heading({ eyebrow: 'elsewhere', title: 'Find Nola Drift', cls: 'center' })}${socialList('center-list')}</section>`,
  };
}

// What the site counts and what it doesn't. Keep it true: change it whenever what the site does changes
// (public/js/consent.js, public/js/viewing.js, src/data/site.mjs → paypal).
function privacyPage() {
  const part = (h, html) => `<section class="band narrow press-section"><h2>${h}</h2><p>${html}</p></section>`;
  return {
    path: '/privacy/',
    title: 'Privacy',
    description: 'What noladrift.com counts and what it doesn’t: visits, video plays, other services, and how to change your mind.',
    bodyClass: 'press',
    threads: false,
    body: `
${pageHero({ eyebrow: 'what is counted here', title: 'Privacy', lede: 'Nola Drift is one artist’s website. This page says, plainly, what is counted here and what isn’t.', motif: false })}
${part('Visits', 'Google Analytics counts which pages are read, using cookies. In the EU, the UK and Switzerland those cookies stay off until you accept. Elsewhere they are on unless you decline. You can change your mind at any time with <a href="#" data-consent-open>privacy choices</a> at the bottom of any page.')}
${part('Video plays', 'This site counts how its videos are watched: which one, for how long, and how far. No names or IP addresses are kept. Outside Europe, a random number in your browser tells one person watching twice from two people; the copy we keep is scrambled and removed after 13 months. If you decline, your plays aren’t counted.')}
${part('What stays with you', 'A few features, such as the tarot journal, save things in your own browser. They are not sent to us. The Scriptorium asks to use your microphone and to reach your FM-1 only when you press its buttons, and nothing you hum or open there leaves your browser.')}
${part('Other services', 'YouTube, Twitch and Bandcamp players, PayPal and Buy Me a Coffee follow their own privacy policies when you use them.')}
${part('Nola Drift’s own YouTube statistics', `A private tool used only by Nola Drift reads her own channel’s statistics through YouTube API Services, with read-only access. They are stored privately and never sold or shared. Access can be removed at any time in ${ext('https://myaccount.google.com/connections', 'Google’s security settings', 'text-link')}. See the ${ext('https://www.youtube.com/t/terms', 'YouTube Terms of Service', 'text-link')} and the ${ext('https://policies.google.com/privacy', 'Google Privacy Policy', 'text-link')}.`)}
${part('Nola Drift’s own Facebook statistics', 'The same private dashboard also reads statistics from Nola Drift’s own Facebook Page, such as views, followers and reactions. It is read-only and is never shared or sold.')}
${part('Nola Drift’s own Twitch statistics', 'It also reads statistics from Nola Drift’s own Twitch channel, such as follower counts, the days people followed, and how many are watching. It is read-only, keeps no names, and is never shared or sold.')}
${part('Your data', `We don’t sell it. Questions, or want something removed? Write to <a class="text-link" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>.`)}
<p class="center small">Last changed December 30, 2026</p>`,
  };
}

function pressKit() {
  const dl = (href, label, meta) => `<li><a href="${url(href)}" download>${esc(label)}</a> <span class="mono">${esc(meta)}</span></li>`;
  return {
    path: '/press-kit/',
    sources: ['src/data/artist.mjs'],
    title: 'Press Kit',
    description: 'Nola Drift electronic press kit: short and long biographies, photographs, logo, music links and contact.',
    bodyClass: 'press',
    body: `
${pageHero({ eyebrow: 'electronic press kit', title: 'Nola Drift — press kit', lede: 'Everything you need to write about or feature Nola Drift.', motif: false })}
<section class="band narrow press-section"><h2>Short biography</h2><p>${esc(artist.shortBio)}</p></section>
<section class="band narrow press-section"><h2>Long biography</h2><p class="mono small">in the artist’s own words</p>${artist.about.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
<section class="band narrow press-section"><h2>Photographs</h2>
  <div class="press-photos">
    <figure>${pic({ src: '/images/nola-portrait', alt: 'Nola Drift portrait in white face paint and cat-eye glasses', w: 675, h: 900 })}<figcaption><a href="${url('/images/press/nola-drift-portrait.jpg')}" download>Download portrait</a> <span class="mono">JPG · 675×900</span></figcaption></figure>
    <figure>${pic({ src: '/images/nola-crown-600', alt: 'Nola Drift wordmark over a veiled crowned figure', w: 600, h: 600 })}<figcaption><a href="${url('/images/press/nola-drift-crown.jpg')}" download>Download crown image</a> <span class="mono">JPG · 1000×1000</span></figcaption></figure>
  </div>
  ${placeholder('High-resolution press photographs and photo credits to be supplied by the artist.')}
</section>
<section class="band narrow press-section"><h2>Logo</h2><div class="press-logo"><img src="${url('/images/nola-logo-silver-450.png')}" alt="Nola Drift blackletter wordmark" width="450" height="285" loading="lazy"></div><ul class="dl-list">${dl('/images/nola-logo-silver.png', 'Download logo (light, for dark backgrounds)', 'PNG · transparent · 900×569')}${dl('/images/press/nola-drift-logo.png', 'Download logo (original)', 'PNG · transparent · 900×569')}</ul></section>
<section class="band narrow press-section"><h2>Music & links</h2><ul class="dl-list">
  <li>Latest release: <a href="${url(`/discography/${featured.slug}/`)}">${esc(featured.title)}</a> <span class="mono">${esc(fmtDate(featured.date))}</span></li>
  ${links.map((l) => `<li>${ext(l.url, esc(l.label))} <span class="mono">${esc(l.url.replace(/^https:\/\//, '').replace(/\?.*$/, ''))}</span></li>`).join('')}
</ul></section>
<section class="band narrow press-section"><h2>Contact</h2>${emailBlock()}<p class="small">Genres: witch house · dark ambient · experimental electronic. Based in ${esc(site.location)}.</p></section>
<p class="band center no-print"><button class="btn btn-ghost" type="button" data-print>Print or save as PDF</button></p>`,
  };
}

// ═════════════════════════════════════════════════════════════
// 404 + legacy hub redirects
// ═════════════════════════════════════════════════════════════
// Every address the FX Mic Hub used while it lived at noladrift.com.
// After the domain switch these forward to the hub's new home.
export const LEGACY_PAGES = ['academy.html', 'build.html', 'chain.html', 'characters.html', 'dj-booth.html', 'dream-eater.html', 'drum-bass-jungle.html', 'forge.html', 'hip-hop.html', 'house-music.html', 'industrial.html', 'lofi.html', 'medieval.html', 'nola-drift.html', 'recovery.html', 'sample-forge.html', 'share.html', 'techno.html', 'witch-house.html', 'works.html', 'index.html'];
// Files that moved or were retired inside this site. GitHub Pages can't send a 301, so the
// 404 page forwards visitors to the closest replacement; Google still sees the old address
// as gone (a real 404), which is right for a file that no longer lives there.
export const MOVED_FILES = {
  'downloads/archive/the-low-way-2026-12-12.pdf': 'downloads/archive/Nola-Drift-The-Low-Way-v1.0.pdf',
  'downloads/archive/the-low-way-2026-12-12.epub': 'downloads/archive/Nola-Drift-The-Low-Way-v1.0.epub',
  // EPUBs retired 2026-12-14 (those editions are PDF only now): the same edition as a PDF.
  'downloads/Nola-Drift-The-Low-Way-Parallel-Manuscript-v2.0.epub': 'downloads/Nola-Drift-The-Low-Way-Parallel-Manuscript-v2.0.pdf',
  'downloads/Nola-Drift-The-Low-Way-Drift-Glyph-Edition-v2.0.epub': 'downloads/Nola-Drift-The-Low-Way-Drift-Glyph-Edition-v2.0.pdf',
};
export const LEGACY_DIRS = ['academy', 'assistant', 'characters', 'dj-booth', 'dream-eater', 'drum-bass-jungle', 'forge', 'hip-hop', 'house-music', 'hub', 'industrial', 'lofi', 'media', 'recovery', 'share', 'techno', 'favicon.png', 'apple-touch-icon.png'];

function notFound() {
  return {
    path: '/404.html',
    file: '404.html',
    title: 'Lost in the static',
    description: 'This page drifted away.',
    noSitemap: true,
    noindex: true,
    head: `<script>(function(){var b=${JSON.stringify(env.base)},p=location.pathname;if(p.indexOf(b)===0)p=p.slice(b.length);var m=${JSON.stringify(MOVED_FILES)};if(m[p]){location.replace(b+m[p]);return}var d=${JSON.stringify(LEGACY_DIRS)},f=${JSON.stringify(LEGACY_PAGES)},first=p.split('/')[0];if(d.indexOf(first)>-1||f.indexOf(p)>-1||/\\.zip$/i.test(p)){location.replace(${JSON.stringify(hub.url)}+p+location.search+location.hash)}})()</script>`,
    body: `${pageHero({ eyebrow: '404 · lost in the static', title: 'This page drifted away', motif: 'sigil', mark: false, lede: 'Whatever was here has moved, or was never here at all. The way back is always open.' })}
<p class="band center"><a class="btn" href="${url('/drift/')}">Return home</a> <a class="btn btn-ghost" href="${url('/')}">Back to the threshold</a> ${ext(hub.url, 'Looking for the FX Mic Hub?', 'btn btn-ghost')}</p>`,
  };
}

// ═════════════════════════════════════════════════════════════
// THE TIMELINE — /timeline/: every dispatch, newest first
// ═════════════════════════════════════════════════════════════
function timelinePage() {
  const last = dispatches.map((d) => d.updatedAt || d.publishedAt).sort().pop();
  return {
    path: TIMELINE_PATH,
    sources: ['src/data/dispatches.json', 'src/data/dispatches.mjs', 'src/dispatches-render.mjs'],
    lastmod: last ? last.slice(0, 10) : undefined,
    title: 'The Timeline · Dispatches from the Drift',
    ogTitle: timelineIntro.title,
    crumb: timelineIntro.title,
    description: 'Dispatches from the Drift: every little transmission from Nola Drift, the Static Oracle. Thoughts, moments, photographs, and things worth leaving behind, newest first.',
    jsonld: [timelineLD(dispatches)].filter(Boolean),
    dataLayer: { content_group: 'dispatches' },
    bodyClass: 'timeline-page',
    threads: false,
    scripts: `<script src="${url('/js/dispatches.js')}?v=${ver('/js/dispatches.js')}" defer></script>`,
    body: `
${pageHero({ eyebrow: 'dispatches from the drift', title: esc(timelineIntro.title), lede: esc(timelineIntro.text), path: TIMELINE_PATH })}
${timelineBody(dispatches)}
<p class="band center"><a class="btn" href="${url('/')}">Back to the threshold</a> <a class="btn btn-ghost" href="${url('/drift/')}">Enter the Drift</a></p>`,
  };
}

export function legacyStubs() {
  return LEGACY_PAGES.filter((f) => f !== 'index.html').map((f) => {
    const to = hub.url + f;
    return {
      path: '/' + f,
      file: f,
      noSitemap: true,
      wrap: (p) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved to the FX Mic Hub</title><link rel="canonical" href="${esc(to)}"><meta http-equiv="refresh" content="0; url=${esc(to)}"><script>location.replace(${JSON.stringify(to)}+location.search+location.hash)</script></head><body style="background:#09080c;color:#c9c6d1;font-family:system-ui;padding:2rem"><p>The FX Mic Hub has moved: <a style="color:#ff7a45" href="${esc(to)}">${esc(to)}</a></p></body></html>`,
    };
  });
}

export function allPages() {
  const made = [gateway(), home(), artistPage(), lowWay(), fieldGuidePage(), sound(), altar(), discography(), demosPage(), ...releases.map(releasePage), workshop(), scriptoriumPage(), tarot(), ...dailyPages(), updatesPage(), timelinePage(), ...journalPages(), ...shrinePages(), archive(), ...decoderPages(), contactPage(), privacyPage(), pressKit(), notFound()];
  // rooms and pages made in the House Builder (src/house.mjs)
  return [...made, ...housePages(made)].map((p) => ({ wrap: layout, ...p }));
}
