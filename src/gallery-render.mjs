// ─────────────────────────────────────────────────────────────
// THE GALLERY OF THE DRIFT — templates for the gallery section on /drift/.
//
// Like journal-render.mjs this needs only data, never files: the build also publishes it at
// /_admin/gallery-render.mjs so the Gallery Manager in the music admin can preview a photograph
// with exactly these templates before it goes live. Keep it free of node: imports.
//
// Every photograph has two sizes (made by the admin, never cropped):
//   <image>-sm.jpg / -sm.webp   at most 800 px wide: what the gallery shows
//   <image>.jpg / .webp         at most 2000 px on the long side: what opens when it is pressed
// `width` and `height` are the large size; the small size is worked out the same way the admin
// makes it (smallSize below), so the space for each photo is kept before it loads.
// The lightbox is public/js/gallery.js; without it, pressing a photo opens the large JPG.
// Styles: "Gallery of the Drift" in site.css.
// ─────────────────────────────────────────────────────────────
import { esc, url, abs, heading, voice, placeholder } from './render-core.mjs';

export const galleryIntro = {
  eyebrow: 'x · the gallery',
  title: 'Gallery of the Drift',
  text: ['A collection of moments, curiosities, memories, and little pieces of the world I’ve been creating. Some are artistic, some are personal, and some are simply things I love. Every image holds a little piece of the Drift.'],
};

export const SMALL_WIDTH = 800;
// The size of the small version: the same arithmetic as the admin uses to make it.
export const smallSize = (p) => (p.width <= SMALL_WIDTH ? { w: p.width, h: p.height } : { w: SMALL_WIDTH, h: Math.round((p.height * SMALL_WIDTH) / p.width) });

// A caption keeps her line breaks: a blank line starts a new paragraph, a single one breaks the line.
export const captionHtml = (text) =>
  String(text || '').trim().split(/\n\s*\n/).map((para) => `<p>${para.split('\n').map((l) => esc(l.trim())).join('<br>')}</p>`).join('');

// What describes the picture to someone who can't see it: her description, else her caption.
export const altOf = (p) => (p.alt || String(p.caption || '').replace(/\s+/g, ' ').trim());
export const photoAnchor = (p) => 'photo-' + String(p.id).toLowerCase();

export function galleryItem(p, i) {
  const s = smallSize(p);
  const ratio = (p.width / p.height).toFixed(4);
  const set = (ext) => (p.width > SMALL_WIDTH ? `${url(p.image + '-sm' + ext)} ${s.w}w, ${url(p.image + ext)} ${p.width}w` : `${url(p.image + ext)} ${p.width}w`);
  const sizes = `(min-width: 60rem) ${Math.round(Math.min(26 * +ratio, 46))}rem, (min-width: 36rem) 45vw, 90vw`;
  return `<li class="gal-item" id="${photoAnchor(p)}" style="--r:${ratio}">
  <figure>
    <a class="gal-open" href="${url(p.image + '.jpg')}" data-webp="${url(p.image + '.webp')}" data-w="${p.width}" data-h="${p.height}" data-i="${i}">
      <picture><source type="image/webp" srcset="${set('.webp')}" sizes="${sizes}"><img src="${url(p.image + (p.width > SMALL_WIDTH ? '-sm' : '') + '.jpg')}" srcset="${set('.jpg')}" sizes="${sizes}" alt="${esc(altOf(p))}" width="${s.w}" height="${s.h}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></picture>
      <span class="vh">(open larger)</span>
    </a>
    <figcaption class="gal-caption">${captionHtml(p.caption)}</figcaption>
  </figure>
</li>`;
}

// The whole section. `photos`: the published photographs, in the order she set (first first).
export const gallerySection = (photos) => `<section class="band chapter chapter-gallery" id="gallery" aria-labelledby="gallery-h">
  <div class="chapter-head">
    ${heading({ eyebrow: galleryIntro.eyebrow, title: esc(galleryIntro.title), id: 'gallery-h' })}
  </div>
  ${voice(galleryIntro.text)}
  <div class="chapter-after">${photos.length
    ? `<ul class="drift-gallery" aria-label="Photographs in the Gallery of the Drift">${photos.map(galleryItem).join('\n')}</ul>`
    : placeholder('Photographs coming soon.')}</div>
</section>`;

// Structured data for search engines: the gallery and each photograph with its caption.
export const galleryLD = (photos) => (photos.length ? {
  '@context': 'https://schema.org',
  '@type': 'ImageGallery',
  name: galleryIntro.title,
  description: galleryIntro.text[0],
  url: abs('/drift/#gallery'),
  author: { '@type': 'MusicGroup', '@id': abs('/') + '#nola-drift', name: 'Nola Drift' },
  image: photos.map((p) => ({
    '@type': 'ImageObject',
    contentUrl: abs(p.image + '.jpg'),
    thumbnailUrl: abs(p.image + (p.width > SMALL_WIDTH ? '-sm' : '') + '.jpg'),
    width: p.width, height: p.height,
    caption: String(p.caption || '').replace(/\s+/g, ' ').trim(),
    description: altOf(p),
    ...(p.date ? { datePublished: p.date } : {}),
  })),
} : null);
