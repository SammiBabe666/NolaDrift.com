// "Live on Twitch", directly beneath "Now playing in the drift" on the threshold (/), and nowhere else.
// The card is the Facebook invitation's own (.fbi-* in site.css), so the two stay a matching pair:
// change its shape there and both follow. The purple and the video are .tw-*.
import { esc, ext } from './render-core.mjs';
import { COUNTER } from './viewing.mjs';

export const twitch = {
  title: 'LIVE ON TWITCH',
  button: 'FOLLOW NOLA DRIFT ON TWITCH!',
  url: 'https://twitch.tv/noladrift666', // her channel
  // false: only the card and its follow button show. true brings the video back beneath them.
  showVideo: false,
  // The video is chosen in the admin (What's New → Live on Twitch) and put into this player by
  // public/js/twitch.js. This one, the number at the end of twitch.tv/videos/…, only plays when that can't be asked.
  video: '2970004184',
  videoTitle: 'A broadcast by Nola Drift, on Twitch',
  from: (process.env.VIEWING_ROOM_URL || COUNTER).replace(/\/note$/, '/twitch'),
  // Twitch only plays on addresses named here, exactly as they appear in the address bar.
  parents: ['noladrift.com', 'www.noladrift.com'],
};

const mark = `<svg class="fbi-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="currentColor"/><path fill="#fff" transform="translate(5.4 5.2) scale(.57)" d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></svg>`;

// autoplay=false: Twitch's player would otherwise start by itself.
const playerSrc = (t) => `https://player.twitch.tv/?video=v${t.video}&${t.parents.map((p) => `parent=${p}`).join('&')}&autoplay=false`;

export const twitchSection = (t = twitch) => {
  const watch = `https://www.twitch.tv/videos/${t.video}`;
  const film = t.showVideo ? `  <div class="tw-film">
    <div class="video"><p class="tw-wait mono" aria-hidden="true">the broadcast is coming through the static…</p><iframe src="${esc(playerSrc(t))}" title="${esc(t.videoTitle)}" loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
    <p class="tw-else">Video not playing? ${ext(watch, 'Watch it on Twitch ↗')}</p>
  </div>
` : '';
  return `<section class="tw-live" aria-labelledby="tw-h">
  <div class="fbi-card">
    ${mark}
    <div class="fbi-words"><h2 class="fbi-t" id="tw-h">${esc(t.title)}</h2></div>
    <a class="fbi-btn" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${esc(t.button)}<span class="vh"> (opens in a new tab)</span></a>
  </div>
${film}</section>`;
};
