// ─────────────────────────────────────────────────────────────
// THE ARTIST — biography text
// `about` is Nola Drift's own words (from the FX Mic Hub's About section).
// Anything marked `placeholder: true` is waiting for the artist.
// ─────────────────────────────────────────────────────────────

export const artist = {
  // Short bio for press kit, cards and the home page. Built only from the artist's own sentences.
  shortBio:
    'Nola Drift is the artistic identity of a woman who has learned how to find beauty in the places most people are afraid to look. From Cincinnati, Ohio, she makes haunted comfort music: witch house, dark ambient, experimental electronic music and atmospheric soundscapes, built around small machines, unconventional textures, haunting vocals and ritualistic percussion.',

  // Long bio, in her own voice (first person).
  about: [
    "Nola Drift is the artistic identity of a woman who has learned how to find beauty in the places most people are afraid to look. I'm drawn to darkness, transformation, mythology, grief, and the strange little moments of humanity that make life worth living. My relationship with creativity is deeply personal. I've experienced loss, rebuilt parts of myself, and learned that becoming who you are isn't always a graceful process. Sometimes it's messy, sometimes it's lonely, and sometimes it's a little magical. I'm a goth girl at heart, a curious soul by nature, and someone who believes there is just as much beauty in the shadows as there is in the light.",
    "As an artist, I create haunted comfort music: witch house, dark ambient, experimental electronic music, and atmospheric soundscapes that feel like memories from somewhere you've never been. My work is built around Teenage Engineering instruments, experimentation, unconventional textures, haunting vocals, ritualistic percussion, and the occasional happy accident. I love making instruments feel like extensions of imagination rather than technical obstacles. I'm not interested in chasing trends or proving how much I know. I'm interested in making things that feel something. Each project is another little world, another mirror, another opportunity to turn an emotion I can't quite explain into something someone else might recognize.",
    "Outside of the music, I'm a person who values kindness, curiosity, independence, and genuine human connection. I believe in softness without surrendering your boundaries, finding confidence without losing compassion, and allowing yourself the freedom to keep becoming. My personal philosophy, The Low Way, is rooted in the idea that darkness doesn't have to make us cruel, and that survival can eventually become something beautiful. I'm still learning, still growing, still making mistakes, and still becoming the woman I've always wanted to be. Nola Drift is not a character I play or a mask I wear. It's another way of expressing who I am: a little haunted, a little whimsical, endlessly curious, and determined to leave something beautiful behind.",
  ],

  // The pull quote used across the site.
  notACharacter: "Nola Drift is not a character I play or a mask I wear. It's another way of expressing who I am.",

  // Themes explored on The Artist page. `text` is drawn from the artist's own words;
  // `more` is an open slot for her to expand in her own voice.
  threads: [
    { title: 'Goth at heart', text: "A goth girl at heart, a curious soul by nature: someone who believes there is just as much beauty in the shadows as there is in the light.", more: null },
    { title: 'Becoming', text: "Becoming who you are isn't always a graceful process. Sometimes it's messy, sometimes it's lonely, and sometimes it's a little magical.", more: null },
    { title: 'Making as expression', text: 'Each project is another little world, another mirror: a way to turn an emotion that is hard to explain into something someone else might recognize.', more: null },
    { title: 'Mythology and story', text: 'Drawn to darkness, transformation, mythology, grief, and the strange little moments of humanity that make life worth living.', more: null },
    { title: 'Grief, healing, growth', text: 'Loss, rebuilding, and the freedom to keep becoming. Softness without surrendering boundaries; confidence without losing compassion.', more: null },
    { title: 'Independent', text: 'Self-released music, self-built instruments and tools, everything shared freely with the community that grows around it.', more: null },
    { title: 'The human behind the machines', text: 'Instruments should feel like extensions of imagination rather than technical obstacles. The point is to make things that feel something.', more: null },
  ],

  // "Where I'm Rooted" on The Artist page. The artist's own copy: keep it word for word.
  rooted: {
    heading: 'Where I’m Rooted',
    place: 'Cincinnati, Ohio',
    subtitle: '“Where the atmosphere begins.”',
    text: [
      'Based in Cincinnati, Ohio, Nola Drift creates from a place of curiosity, experimentation, and personal transformation. Rooted in the Midwest but never confined by geography, the work travels through imagined worlds, forgotten memories, shadowy landscapes, and emotions that don’t always have names.',
      'Cincinnati is home, but the music belongs wherever someone finds a little piece of themselves in it.',
    ],
  },
};
