// ─────────────────────────────────────────────────────────────
// THE DRIFT — the eight sections of the home page (/drift/),
// in Nola Drift's own words.
//
// Each section is a list of paragraphs. A paragraph that starts
// with "> " is shown as a highlighted standalone line.
// ─────────────────────────────────────────────────────────────

// The Low Way in six lines (the strip under its section on /drift/, and whispers on the threshold).
export const tenets = ['Darkness does not have to make you cruel.', 'Survival can become something beautiful.', 'Grief can teach grace.', 'Rest is not failure.', 'Joy can be an act of resistance.', 'Becoming yourself is an ongoing process.'];

export const drift = {
  artist: {
    eyebrow: 'i · the artist',
    title: 'Not a character. A woman becoming herself.',
    text: [
      'I spent a long time learning how to survive a life I didn’t necessarily recognize as my own. Somewhere along the way, I started learning how to actually live it.',
      'Nola Drift is not a character, a costume, or an escape from reality. She’s an extension of the woman I’ve fought to become. Every sound, every image, every strange little corner of this world carries something I’ve lived through, something I’ve lost, something I’ve loved, or something I’m still trying to understand.',
      'I’m not interested in pretending to have everything figured out. I’m interested in becoming. In finding beauty in strange places. In making something meaningful out of the things that once hurt.',
      '> I’m an artist first. A woman becoming herself, one experiment, one sound, and one little act of creation at a time.',
    ],
  },

  lowWay: {
    eyebrow: 'ii · the low way',
    title: 'Darkness. Beauty. Grace. Becoming.',
    text: [
      'The Low Way came from the realization that surviving isn’t the same thing as living.',
      'I’ve known darkness. I’ve known what it means to lose things you thought would always be there. I’ve had to rebuild parts of myself, learn to love the person looking back at me, and discover that becoming yourself is rarely a clean or comfortable process.',
      'But I don’t believe darkness has to make us bitter. I don’t believe grief has to make us cold. And I don’t believe that being gentle means being weak.',
      'The Low Way is my reminder that we can carry our scars without worshipping our suffering. We can rest without feeling guilty. We can establish boundaries without losing compassion. We can find beauty in strange places and allow ourselves to experience joy without asking permission.',
      'It’s not a religion, a rulebook, or a promise that everything will be okay.',
      'It’s a way of moving through the world.',
      '> A little darkness. A little beauty. A little grace.',
      '> And always, the willingness to keep becoming.',
    ],
  },

  sound: {
    eyebrow: 'iii · the sound',
    title: 'Why I make music.',
    text: [
      '> I make music because sometimes feelings don’t have a language.',
      'I’ve always been drawn to sounds that feel like memories of places I’ve never visited. Haunted rooms, forgotten cathedrals, distant voices, strange machines, and melodies that seem to exist somewhere between sleeping and waking.',
      'My music lives somewhere around witch house, dark ambient, experimental electronic music, and whatever happens when I stop worrying about what something is supposed to sound like.',
      'I work with small machines, unconventional instruments, samples, distorted voices, ritualistic percussion, and happy little accidents.',
      'I don’t always sit down with a song in mind. Sometimes I just want to touch the machines, experiment, get lost, and see what happens.',
      'Not everything needs to become a finished composition. Not every experiment needs an audience.',
      'Sometimes making something strange is enough.',
      '> I call it haunted comfort music because I want my music to feel like a place where the darker parts of yourself are allowed to sit down and rest.',
    ],
  },

  altar: {
    eyebrow: 'iv · the altar',
    title: 'My creative space.',
    text: [
      'I think there’s something beautiful about the little rituals we build around making things.',
      'The machines on my desk aren’t just equipment to me. They’re instruments of discovery. Little boxes full of possibilities, accidents, memories, and sounds I haven’t found yet.',
      'I like the idea that creating something can be its own kind of ritual. Turning on a machine, finding a sound, repeating a strange little pattern, or sitting quietly with an idea until it becomes something else.',
      'This is my altar to the creative process. Not because everything I make is sacred, but because I think the act of making something deserves a little reverence.',
      'You don’t need permission to experiment. You don’t need to justify the things that make you feel alive.',
      '> Make something strange. Make something beautiful. Make something that only makes sense to you.',
    ],
  },

  workshop: {
    eyebrow: 'vi · the workshop',
    title: 'Why I share what I build.',
    text: [
      'I have a particular affection for little machines that can do extraordinary things.',
      'A lot of my creative life revolves around experimenting with hardware, building custom sounds, modifying instruments, developing tools, and finding ways to push small devices into unexpected territory.',
      'But I don’t particularly enjoy keeping discoveries to myself.',
      'The Workshop is where my experiments become something other people can use. Free sound collections, custom effects, synthesizer projects, creative utilities, and strange little tools made out of curiosity.',
      'I’m not here to tell anyone how they should make music. I want to give people more ways to discover what they can do with the instruments they already have.',
      '> Take something. Change it. Break it. Make it yours.',
      'That’s the fun of it.',
    ],
  },

  tarot: {
    eyebrow: 'vii · the tarot room',
    title: 'A little guidance from the unknown.',
    text: [
      'I’ve always been fascinated by the language of symbols.',
      'Tarot gives us a way to look at familiar questions from unfamiliar angles. Not necessarily to predict what will happen, but to consider what we’re carrying, where we find ourselves, and what possibilities might be waiting ahead.',
      'The Tarot Room is a small corner of the Drift dedicated to reflection, symbolism, and interpretation.',
      'I work with the tradition of Arthur Edward Waite, whose imagery has always felt like a doorway into something much older and stranger than the cards themselves.',
      'Take a reading as an invitation, not an instruction.',
      '> The cards don’t get to decide who you become.',
      'That part is still yours.',
    ],
  },

  archive: {
    eyebrow: 'viii · the archive',
    title: 'Things that remain.',
    text: [
      'Not everything deserves to disappear just because time has moved on.',
      'The Archive is a place for the things I’ve made, the experiments I’ve followed, the projects I’ve finished, and the little fragments of creativity that might otherwise get lost along the way.',
      'Some things will be polished. Some will be strange. Some might be unfinished.',
      '> I like keeping a record of becoming.',
      'Because sometimes looking back is the only way to recognize just how far you’ve traveled.',
    ],
  },

  contact: {
    eyebrow: 'ix · contact',
    title: 'An invitation.',
    text: [
      'If something here resonates with you, I’d love to hear from you.',
      'Whether you’re another artist, a curious wanderer, someone interested in collaborating, or simply someone who found a little comfort in something I’ve made, there’s room for a conversation.',
      'I’m always interested in meeting people who are making strange things, asking interesting questions, and finding their own ways through the world.',
      'You don’t have to arrive with a purpose.',
      'Sometimes it’s enough to say hello.',
      '> Welcome to the Drift.',
    ],
  },
};

// ─────────────────────────────────────────────────────────────
// DEMOS FROM THE DRIFT — rough recordings, all in one player on /demos/.
// The Drift page links there with a "Demos from the drift" button
// under the "Listen" and "Walk The Low Way" buttons.
// To add one: put the MP3 in public/audio/, the photo in
// public/images/demos/ (name.jpg + name.webp at 700×700, and
// name-wide.jpg + name-wide.webp at 1200×900), then add an entry
// at the TOP of the list below (newest first): it becomes track 01
// of the one player. Demos with a photo (photoAlt set) also show it
// beneath the player. No photo? Leave out photoAlt and point cover
// at '/images/nola-crown'.
// ─────────────────────────────────────────────────────────────

export const demosIntro = {
  eyebrow: 'demos from the drift',
  title: 'Demos from the drift',
  lede: 'Rough recordings, improvisations and sketches straight off the desk: unpolished, unmastered, caught as they happened.',
};

export const demos = [
  {
    slug: 'december-12-session-mix',
    title: 'December 12 session mix',
    date: '2026-12-12',
    audio: '/audio/december-12-session-mix.mp3',
    time: '1:28',
    cover: '/images/demos/december-12-session-mix',
    photoAlt: 'The desk in the dark during the December 12 session: a sampler with medieval keycaps, a K.O. Sidekick stereo mixer with its screen glowing, the OP-XY lit up blue, and a small white pocket unit, with cables piled behind',
  },
  {
    slug: 'dec-11-sound-experiment',
    title: 'Dec 11 sound experiment',
    date: '2026-12-11',
    audio: '/audio/dec-11-sound-experiment.mp3',
    time: '1:57',
    cover: '/images/nola-crown',
  },
  {
    slug: 'dec-11-sound-exploration',
    title: 'Dec 11 sound exploration',
    date: '2026-12-11',
    audio: '/audio/dec-11-sound-exploration.mp3',
    time: '1:46',
    cover: '/images/nola-crown',
  },
  {
    slug: 'december-8th-improv-session',
    title: 'December 8th improv session',
    date: '2026-12-08',
    audio: '/audio/december-8th-improv-session.mp3',
    time: '0:58',
    cover: '/images/demos/december-8th-improv-session',
    photoAlt: 'The desk mid-session: a Roland P-6 glowing red, two K.O. Sidekick mixers either side of the EP-2350 Medieval edition, an OP-XY and OP-1 on a stand, and a tangle of cables',
  },
];
