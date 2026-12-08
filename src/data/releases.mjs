// ─────────────────────────────────────────────────────────────
// DISCOGRAPHY
// To add a release: copy the object below, change the values, and
// add it to the TOP of the list (newest first). A page is created
// automatically at /discography/<slug>/.
//
//   bandcampId  → the number from Bandcamp's Share/Embed → "album=NUMBER"
//   cover       → '/images/name' with name.webp + name.jpg in public/images/ (700×700)
//   audio       → an MP3 in public/audio/ — tracks with audio get the site player
//   description → set `placeholder: true` while waiting for the artist
// ─────────────────────────────────────────────────────────────

export const releases = [
  {
    slug: 'two-mirrors-facing',
    title: 'Two Mirrors Facing',
    type: 'Album',
    date: '2026-10-05',
    featured: true,
    cover: '/images/two-mirrors-facing',
    coverAlt: 'Two Mirrors Facing cover: a dark-haired figure in a forest between two ornate silver mirrors, each reflecting a pale face in black tears and gothic makeup, titled in white blackletter',
    bandcampId: '650682149',
    tags: ['witch house', 'dark ambient', 'experimental electronic'],
    summary: 'Six tracks of haunted comfort: reflections, cathedrals, fields and the quiet that follows.',
    // Album introduction, shown beneath the title and metadata. "> " = highlighted line.
    intro: [
      'Two Mirrors Facing is a record about reflection, distance, memory, and the strange things we discover when we finally stop looking away.',
      'There are six pieces here, each occupying its own little corner of a world that feels both familiar and somewhere else entirely.',
      'I wanted this record to feel like wandering through a place you recognize in a dream. Somewhere between forgotten cathedrals, quiet fields, distorted memories, and rooms that seem to hold onto the people who once occupied them.',
      'It’s witch house, dark ambient, and experimental electronic music, but more than anything, it’s an attempt to give certain feelings somewhere to exist.',
      'Not everything needs an explanation. Not every wound needs to be opened again. Sometimes we just need to sit with something long enough to understand that it’s there.',
      '> Two mirrors facing one another. An endless reflection. And somewhere in between, the person we’re still becoming.',
    ],
    // The artist statement, in her own words.
    statementTitle: 'A Note From Nola',
    statement: [
      'Two Mirrors Facing is a collection of feelings, experiments, and little pieces of myself that found their way into music.',
      'I don’t think I approached this record with the intention of telling one straightforward story. Instead, I wanted to create an atmosphere that someone could enter and interpret in their own way.',
      'I’ve always been drawn to the darker corners of art. Not because I think darkness is inherently beautiful, but because I think there’s an incredible amount of beauty to be found in the things we don’t always know how to talk about.',
      '> Grief. Reflection. Loneliness. Tenderness. Transformation. The strange comfort of being somewhere unfamiliar.',
      'These are things that have shaped me, and I think they naturally find their way into the music I make.',
      'A lot of my creative process is experimental. I work with small hardware instruments, samples, strange textures, and sounds that sometimes come from simply following an idea without knowing where it’s going. I enjoy the accidents as much as the intentions.',
      'I don’t want to make music that tells people exactly what to feel. I’d rather make something that gives them room to feel whatever they brought with them.',
      'If one person listens to this record and finds a little comfort in it, or feels understood by something they can’t quite put into words, then I’m happy I made it.',
      'There’s a phrase that follows much of my creative work: haunted comfort music.',
      'I think that’s what I was trying to make here.',
      'Something a little unsettling, something a little beautiful, and something that doesn’t ask you to hide the parts of yourself that are still figuring things out.',
      'Thank you for spending some time inside this little world of mine.',
      '> Be gentle with yourselves.',
    ],
    statementSign: '— Nola Drift',
    // Closing quotation at the end of the page.
    closing: {
      text: [
        'Sometimes we look into the past to find ourselves. Sometimes we look into the future to imagine who we might become.',
        'And sometimes we simply have to stop looking long enough to realize we’re already here.',
      ],
      by: 'Nola Drift',
    },
    links: {
      bandcamp: 'https://noladrift.bandcamp.com/album/two-mirrors-facing',
      hyperfollow: 'https://distrokid.com/hyperfollow/noladrift/two-mirrors-facing/',
      // Release pages, as listed on the DistroKid HyperFollow page above.
      spotify: 'https://open.spotify.com/album/67fnOCKfUtxuVGWBhMCbSs',
      apple: 'https://music.apple.com/us/album/two-mirrors-facing-ep/6802043617',
    },
    // `note` = the story behind each track, in the artist's words ("> " = highlighted line).
    // `subtitle` = the short line shown on the story's toggle.
    tracks: [
      {
        n: 1, title: 'Two Mirrors Facing', audio: '/audio/two-mirrors-facing.mp3', time: '4:12',
        subtitle: 'The opening reflection',
        note: [
          'The title track is the doorway into the record.',
          'I’ve always been fascinated by the idea of two mirrors facing one another. That endless repetition, the strange feeling of looking into something that never quite reaches an ending.',
          'I think there’s something in that image that resembles being human. We spend so much time looking at ourselves through memories, other people, expectations, and the versions of ourselves we’ve carried around for years.',
          'Sometimes it’s difficult to tell which reflection is actually yours.',
          'I wanted this piece to introduce that feeling. Not necessarily sadness, not necessarily fear, but that quiet, unsettling curiosity of looking inward and realizing there’s still so much left to discover.',
          '> Welcome to the reflection.',
        ],
      },
      {
        n: 2, title: 'Cathedral Sleepwalker', audio: '/audio/cathedral-sleepwalker.mp3', time: '3:04',
        subtitle: 'A place between waking and dreaming',
        note: [
          'I’ve always loved the atmosphere of old cathedrals. There’s something about their scale, their silence, and the feeling that they’ve witnessed more than any one person could ever understand.',
          'Cathedral Sleepwalker came from that kind of imagery.',
          'I imagine someone wandering through an enormous forgotten building without really knowing how they arrived there. The walls remember things. The air feels heavy. Somewhere in the distance, something is still singing.',
          'There’s a strange comfort in places like that. They can feel intimidating, but they can also make you feel very small in a way that’s surprisingly peaceful.',
          '> This track is meant to feel like moving through a dream you don’t particularly want to wake up from.',
        ],
      },
      {
        n: 3, title: 'Echoes from the Field', audio: '/audio/echoes-from-the-field.mp3', time: '3:44',
        subtitle: 'Something still calling from a distance',
        note: [
          'This one has always felt like a memory of somewhere quiet.',
          'I was interested in the sounds of the natural world and how easily they can become something unfamiliar when you place them inside an electronic composition.',
          'There is a little transformation in this piece that I particularly love: a sound that begins with a whistle eventually gives way to something more like crickets.',
          'I like that transition because it feels like the environment is slowly taking over. Something human becomes something natural. Something recognizable becomes part of the landscape.',
          'I imagine standing in a field at dusk, hearing something in the distance that you can’t quite identify.',
          'Maybe it’s just the wind. Maybe it’s a memory.',
          '> Either way, it stays with you.',
        ],
      },
      {
        n: 4, title: 'Holding Without Fixing', audio: '/audio/holding-without-fixing.mp3', time: '5:38',
        subtitle: 'The heart of the record',
        note: [
          'This is probably one of the most personal pieces on the record.',
          'There’s something I’ve had to learn over time: not everything that hurts needs to be fixed immediately. Sometimes people don’t need solutions. Sometimes they need someone willing to sit beside them without trying to turn their feelings into a problem that needs solving.',
          'I wanted this track to carry that sentiment.',
          'The Latin vocal passage gives it an almost ceremonial feeling, while the electronic elements move around it like something breathing. I wanted the percussion and textures to feel less like a traditional song arrangement and more like a small emotional ritual.',
          'Holding Without Fixing is about presence. About allowing something to exist without demanding that it become something else.',
          'It’s about tenderness without possession, compassion without control, and learning that sometimes the most loving thing you can do is simply stay.',
          '> You don’t always have to save someone.',
          '> Sometimes you just have to hold space for them.',
        ],
      },
      {
        n: 5, title: 'The Mirror Goes Dark', audio: '/audio/the-mirror-goes-dark.mp3', time: '4:51',
        subtitle: 'When the reflection disappears',
        note: [
          'What happens when you look into a mirror and nothing looks back?',
          'I wanted this piece to explore that unsettling moment when something familiar disappears. The reflection you’ve relied on, the memories you’ve attached to it, or the version of yourself you thought you understood.',
          'There’s a certain loneliness in that experience, but I don’t necessarily think it’s a hopeless one.',
          'Sometimes the old reflection has to disappear before you can see something new.',
          'I think this track sits somewhere between loss and transformation. It’s the uncomfortable quiet that follows when you stop recognizing an old version of yourself but haven’t quite met the next one yet.',
          'Not every ending is a tragedy.',
          '> Sometimes the mirror going dark is simply the beginning of learning to see differently.',
        ],
      },
      {
        n: 6, title: 'A Mirror Without a Face', audio: '/audio/a-mirror-without-a-face.mp3', time: '3:40',
        subtitle: 'The final reflection',
        note: [
          'I wanted the record to end with a question rather than an answer.',
          'A mirror without a face is an interesting contradiction. We expect reflections to tell us something about ourselves, but what happens when there’s nothing there to recognize?',
          'Maybe it’s emptiness. Maybe it’s freedom. Maybe it’s the possibility of becoming someone you haven’t met yet.',
          'I like the idea that the final piece doesn’t resolve everything that came before it. Instead, it leaves the listener somewhere quiet, with a little room to think.',
          'By this point, we’ve wandered through reflections, forgotten architecture, distant fields, tenderness, and disappearance.',
          'And now we’re left with something that doesn’t tell us who we are.',
          'Perhaps that’s okay.',
          'Perhaps we don’t always need to know.',
          '> The record ends here, but the reflection continues.',
        ],
      },
    ],
    related: ['breath-you-forgot-to-take'],
  },
  {
    slug: 'breath-you-forgot-to-take',
    title: 'Breath You Forgot to Take',
    type: 'Single',
    // Spotify and Apple Music both list 25 June 2026 (Bandcamp shows 15 June 2026).
    date: '2026-06-25',
    cover: '/images/breath-you-forgot-to-take',
    coverAlt: 'Breath You Forgot to Take cover: the words Nola Drift in black distressed typewriter letters on white',
    bandcampId: null,
    tags: ['witch house'],
    summary: 'A single. Stay a little longer: the hum is getting warmer.',
    // Gives this page its own quieter, warmer presentation (see .mood-breath in site.css).
    mood: 'breath',
    // The artist statement, in her own words. "> " = highlighted line.
    statementTitle: 'A Note From Nola',
    statement: [
      'I think one of the strangest things about growing through difficult chapters of your life is realizing how much of yourself you learned to put on pause just to get through them.',
      'You become good at surviving. You learn how to keep moving, how to adapt, how to make it through another day. Eventually, you can almost forget that there’s supposed to be more to living than simply making it to tomorrow.',
      'I’ve spent a lot of time learning that lesson.',
      'I’ve had to rediscover myself, rebuild things I thought were permanent, and learn that being gentle with myself isn’t something I need to apologize for.',
      'I wanted Breath You Forgot to Take to hold a little piece of that realization.',
      'Not as a grand declaration of healing. Not as some inspirational promise that everything gets better if you just try hard enough.',
      'Just a reminder.',
      'You are allowed to be tired. You are allowed to have difficult days. You are allowed to put something down without knowing exactly when you’ll pick it back up.',
      '> And you are still worthy of tenderness in the middle of all of it.',
      'I don’t think music always needs to offer answers. Sometimes I think it just needs to make someone feel a little less alone in a feeling they couldn’t quite explain.',
      'If this little song gives someone permission to stop, unclench their shoulders, and take one honest breath, then it has done something meaningful.',
      'Thank you for listening.',
      '> Be gentle with yourselves.',
    ],
    statementSign: '— Nola Drift',
    // Closing quotation at the end of the page.
    closing: {
      text: [
        'You don’t have to spend every moment proving how much you can survive.',
        'You’re allowed to live, too.',
        'Take the breath. You haven’t missed your chance.',
      ],
      by: 'Nola Drift',
    },
    links: {
      bandcamp: 'https://noladrift.bandcamp.com/track/breath-you-forgot-to-take-single',
      hyperfollow: 'https://distrokid.com/hyperfollow/noladrift/breath-you-forgot-to-take/',
      // Release pages, as listed on the DistroKid HyperFollow page above.
      spotify: 'https://open.spotify.com/album/3ig6TWiVHE2xvC76GXR91P',
      apple: 'https://music.apple.com/us/album/breath-you-forgot-to-take-single/6782262929',
    },
    tracks: [
      {
        n: 1, title: 'Breath You Forgot to Take', audio: '/audio/breath-you-forgot-to-take.mp3', time: '2:52',
        // On a single the story is shown open, under its own heading, rather than folded in the player.
        storyTitle: 'The Breath You Forgot to Take',
        noteSign: '— Nola Drift',
        note: [
          'There are moments when life gets so loud that you stop noticing how quietly you’re falling apart.',
          'You keep moving. You keep answering messages, showing up, doing what needs to be done, and telling everyone you’re okay because sometimes that’s easier than explaining everything happening underneath the surface.',
          '> And somewhere in all that surviving, you forget to breathe.',
          'This track is about that feeling.',
          'It’s about the weight we carry without realizing how heavy it’s become. The things we swallow instead of saying. The tears we postpone. The exhaustion we learn to call normal.',
          'But it’s also about something gentler.',
          'The possibility that you don’t have to keep holding everything together every second of every day. That you are allowed to pause. That you are allowed to be tired. That you don’t have to earn the right to rest by reaching some imaginary breaking point first.',
          '> Sometimes the most important thing you can do is take a breath you didn’t realize you’d been holding.',
          'I wanted this song to feel like that moment. A little distant, a little haunted, but somehow warm. Like finding a quiet room in the middle of a storm.',
          'If you’ve been carrying too much lately, let this one sit with you for a while.',
          'You don’t have to figure everything out tonight.',
          '> Just breathe.',
        ],
      },
    ],
    related: ['two-mirrors-facing'],
  },
];

export const linkLabels = {
  bandcamp: 'Bandcamp',
  hyperfollow: 'All platforms',
  spotify: 'Spotify',
  apple: 'Apple Music',
  youtube: 'YouTube',
  tidal: 'Tidal',
  amazon: 'Amazon Music',
  deezer: 'Deezer',
  soundcloud: 'SoundCloud',
};
