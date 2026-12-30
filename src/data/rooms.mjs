// ─────────────────────────────────────────────────────────────
// THE ROOMS OF THE HOUSE, AND THE THREADS BETWEEN THEM
//
// One list of every room. It feeds:
//   · "The rooms of the house" on the threshold
//   · "Wander the house" at the foot of /drift/
//   · "Threads from this room": the three or four related rooms
//     shown at the foot of each room (layout() adds them)
//
// `threads` names other rooms by key, each with one short line saying
// why it is connected. Keep every line true to what is already on the
// site: never claim which instrument made which track, never mention
// unreleased or future work.
// ─────────────────────────────────────────────────────────────

import { dailyDrift, hub } from './site.mjs';

export const rooms = {
  artist: { path: '/artist/', name: 'The Artist', mark: 'i', sigil: 'radiant', note: 'not a character' },
  lowWay: { path: '/the-low-way/', name: 'The Low Way', mark: 'ii', sigil: 'descent', note: 'the philosophy' },
  sound: { path: '/sound/', name: 'The Sound', mark: 'iii', sigil: 'vessel', note: 'haunted comfort' },
  altar: { path: '/altar/', name: 'The Altar', mark: 'iv', sigil: 'watcher', note: 'the instruments' },
  discography: { path: '/discography/', name: 'Discography', mark: 'v', sigil: 'radiant', note: 'every release' },
  demos: { path: '/demos/', name: 'Demos from the Drift', mark: '∿', sigil: 'vessel', note: 'straight off the desk' },
  workshop: { path: '/workshop/', name: 'The Workshop', mark: 'vi', sigil: 'descent', note: 'what she builds' },
  tarot: { path: '/tarot/', name: 'The Tarot Room', mark: 'vii', sigil: 'watcher', note: 'draw three cards' },
  archive: { path: '/archive/', name: 'The Archive', mark: 'viii', sigil: 'radiant', note: 'everything left behind' },
  fieldGuide: { path: '/field-guide/', name: 'The Field Guide', mark: '✦', sigil: 'descent', note: 'the reference manual' },
  observatory: { path: '/observatory/', name: 'The Observatory', mark: '☉', sigil: 'radiant', note: 'the living map' },
  decoder: { path: '/decoder/', name: 'The Drift Decoder', mark: '᛭', sigil: 'vessel', note: 'the written language' },
  daily: { path: '/daily/', href: dailyDrift.url, name: 'The Daily Drift', mark: '☾', sigil: 'watcher', note: 'an omen a day' },
  journal: { path: '/journal/', name: 'The Journal', mark: '❦', sigil: 'vessel', note: 'a living book' },
  gallery: { path: '/drift/#gallery', name: 'The Gallery of the Drift', mark: 'x', sigil: 'watcher', note: 'moments and curiosities' },
  shrine: { path: '/shrine/', name: 'The Shrine of the Old Ones', mark: '✷', sigil: 'descent', note: 'prayers and offerings' },
  contact: { path: '/contact/', name: 'Contact', mark: 'ix', sigil: 'vessel', note: 'an invitation' },
  hub: { path: '/workshop/#fx-hub', href: hub.url, name: 'The FX Mic Hub', mark: 'ii', sigil: 'descent', note: 'the machines' },
};

// The order rooms are listed in on the threshold and at the foot of /drift/.
export const roomOrder = ['artist', 'lowWay', 'fieldGuide', 'observatory', 'sound', 'altar', 'discography', 'demos', 'workshop', 'tarot', 'shrine', 'daily', 'journal', 'gallery', 'archive', 'decoder', 'contact'];

// Threads: from a room (by path) to the rooms it opens onto.
const t = (room, why) => ({ room, why });
export const threads = {
  '/artist/': [t('lowWay', 'the philosophy she lives by'), t('sound', 'why she makes music'), t('discography', 'the music itself'), t('archive', 'a record of becoming')],
  '/the-low-way/': [t('tarot', 'symbols for reflection, not prediction'), t('daily', 'one omen and one experiment, every day'), t('fieldGuide', 'the shorter Low Way, among nine other chapters'), t('decoder', 'learn the glyphs of Part XVI')],
  '/field-guide/': [t('lowWay', 'the full Low Way and its Oath'), t('observatory', 'the living map of the Drift'), t('altar', 'the instruments, in her words'), t('tarot', 'draw three cards')],
  '/sound/': [t('discography', 'every release and its stories'), t('demos', 'rough recordings, caught as they happened'), t('altar', 'the small machines behind the sound')],
  '/altar/': [t('demos', 'hear the desk at work'), t('workshop', 'what she builds for these machines'), t('observatory', 'each instrument as a star on the map'), t('sound', 'what the machines are for')],
  '/discography/': [t('demos', 'the sketches between releases'), t('altar', 'the instruments on the desk'), t('sound', 'haunted comfort, in her words')],
  '/demos/': [t('altar', 'the machines these came from'), t('discography', 'the finished releases'), t('archive', 'videos, experiments, writing')],
  '/workshop/': [t('hub', 'free FX collections, the Forge and the Academy'), t('altar', 'the instruments these are built for'), t('tarot', 'the Tarot Oracle, as a room'), t('observatory', 'experiments and their connections')],
  '/scriptorium/': [t('workshop', 'GRAVEDRIFT, and what else she builds'), t('altar', 'the instruments on the desk'), t('demos', 'what the desk sounds like')],
  '/tarot/': [t('daily', 'a daily tarot beside the omen'), t('lowWay', 'a way of moving through the world'), t('shrine', 'prayers to the Old Ones'), t('fieldGuide', 'the Tarot Room chapter'), t('observatory', 'the Tarot Oracle on the map')],
  '/archive/': [t('demos', 'unpolished, unmastered'), t('discography', 'the releases'), t('observatory', 'where everything connects')],
  '/decoder/': [t('lowWay', 'Part XVI: the written language'), t('fieldGuide', 'the Language chapter'), t('observatory', 'the living map')],
  '/decoder/northern/': [t('decoder', 'the first script of the Drift'), t('lowWay', 'Part XVI: the written language'), t('observatory', 'the living map')],
  '/contact/': [t('artist', 'who you are writing to'), t('workshop', 'projects open to collaboration'), t('discography', 'the music')],
  '/journal/': [t('lowWay', 'the philosophy underneath the writing'), t('artist', 'who is writing'), t('shrine', 'prayers, invocations and offerings'), t('demos', 'what the desk sounds like'), t('daily', 'one omen and one experiment, every day')],
  '/shrine/': [t('lowWay', 'the philosophy underneath'), t('tarot', 'three cards, for reflection'), t('journal', 'the living book'), t('daily', 'one omen and one experiment, every day')],
  '/updates/': [t('observatory', 'the living map'), t('daily', 'today’s omen and experiment'), t('discography', 'the music')],
};
// Every release page shares one set.
export const releaseThreads = [t('altar', 'the instruments on the desk'), t('demos', 'sketches from the same desk'), t('sound', 'why she makes music'), t('lowWay', 'the philosophy underneath')];
