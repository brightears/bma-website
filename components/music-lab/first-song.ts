import { SITE } from '@/lib/constants';
import { changeover, occasions, type Occasion } from '@/lib/music-lab';
import waves from './waves.json';

// All interpolations come from the trusted event catalogue or site configuration.
// Keeping the marketing document server-rendered gives link previews the right edition.
export function renderFirstSong(event: Occasion | null) {
  const title = event ? 'The first song' : 'The first song of 2027';
  const description = event
    ? 'Try three openings by ear, compare two start cues and save a handover for your event.'
    : 'Rehearse midnight at your venue. Hear three openings, try the toast and save a cue sheet for New Year’s Eve.';
  const alt = event
    ? 'A microphone and a champagne glass meet in a toast.'
    : 'A silver mirror ball with a cherry stem splashes into a coupe.';
  const url = SITE.url + '/en/first-song/';
  const image = SITE.url + '/music-lab/' + (event ? 'events' : 'countdown') + '.jpg';
  const data = JSON.stringify({ waves, event, changeover }).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#030b60">
<meta name="referrer" content="no-referrer">
<title>${title} · BMAsia Music Lab</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BMAsia Music">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${alt} AI illustration.">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
<link rel="stylesheet" href="/music-lab/rehearsal.css">
</head>
<body class="${event ? 'event' : 'countdown'}">
<main id="site" data-stage="start">
<header>
 <button id="brand" aria-label="BMAsia Music, back to start"><img alt="BMAsia" src="/music-lab/mark.svg"></button>
 <img hidden id="printLogo" alt="" src="/images/BMAsia_Logo.png">
 <button id="help">How it works <span aria-hidden="true">?</span></button>
</header>
<section id="start" class="page" aria-labelledby="headline">
 <div class="visual"><img id="art" src="/music-lab/${event ? 'toast' : 'cherry'}.webp" alt="${alt}"></div>
 <div class="copy">
  <div class="eyebrow"><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span> ${event ? 'Music Lab' : 'New Year’s Eve'} <span class="dot"></span> Listening test</div>
  <h1 id="headline">${event ? 'The first <br class="desk"><strong>song.</strong>' : 'The first <br class="desk">song <br class="mobile">of <br class="desk"><strong>2027.</strong>'}</h1>
  <p class="intro">${event?.prompt ?? 'The countdown ends. What plays next at your place?'}</p>
  ${event ? `<form action="/en/first-song/" method="get"><label class="picker"><span class="sr">Occasion</span><select id="occasion" name="event">${occasions.map(o => `<option value="${o.key}"${event === o ? ' selected' : ''}>${o.name}</option>`).join('')}</select></label></form>` : ''}
  <button class="main" id="go"><span class="play"></span>${event ? 'Rehearse the cue' : 'Play the countdown'}</button>
  <p class="fine">Try three tracks and save a cue sheet for your team.</p>
 </div>
</section>
<section id="listen" class="page" hidden aria-labelledby="listenTitle">
 <div class="stage">
  <div class="panelhead"><button class="back" id="home">← &nbsp; Start</button><div class="eyebrow">${event?.name ?? 'Midnight rehearsal'}</div></div>
  <h2 id="listenTitle" tabindex="-1">Which one fits<br>your room?</h2>
  <p id="guide">${event?.listen ?? 'Listen for the first beat.'}</p>
  <div class="tracks" role="group" aria-label="Play an opening">
   <button data-song="A"><span>Play</span><b>A</b><small>12 sec</small></button>
   <button data-song="B"><span>Play</span><b>B</b><small>12 sec</small></button>
   <button data-song="C"><span>Play</span><b>C</b><small>12 sec</small></button>
  </div>
  <div class="transport"><button id="toggle" aria-label="Stop audio"><span></span></button><div id="wave" aria-hidden="true"></div><span id="time">0:00</span></div>
  <div class="cue"><span>Start the music</span><div role="group" aria-label="Music cue"><button data-cue="zero" aria-pressed="true">${event ? 'On cue' : 'On zero'}</button><button data-cue="toast" aria-pressed="false">${event ? 'Wait 5 sec' : 'After a toast'}</button></div></div>
  <p id="hint">Choose a letter to hear an opening.</p>
  <button class="main" id="pick" disabled>Choose A <span>↗</span></button>
  <button class="quiet" id="transcript">Read sound descriptions</button>
  <p id="access" hidden></p>
 </div>
 <div class="dialWrap" aria-hidden="true">
  <div class="disc"><div class="ring"></div><div class="label"><div id="number">3</div><div id="state">Countdown</div></div></div>
  <div class="groove">${event ? '<span>Music Lab</span><span>Beat Breeze</span>' : '<span>31 DEC 2026</span><span>01 JAN 2027</span>'}</div>
 </div>
</section>
<section id="result" class="page" hidden aria-labelledby="reveal">
 <div class="stage">
  <div class="panelhead"><button class="back" id="retry">← &nbsp; Listen again</button><div class="eyebrow" id="choice">Opening A</div></div>
  <h2 id="reveal" tabindex="-1"></h2>
  <p id="detail"></p>
  <div class="names">
  <label>Venue or event <span>Optional</span><input type="text" id="place" maxlength="42" placeholder="Your venue" autocomplete="off" dir="auto"></label>
  <label>Who presses play? <span>Optional</span><input type="text" id="operator" maxlength="32" placeholder="Name or role" autocomplete="off" dir="auto"></label>
  </div>
  <div class="cue"><span>Start the music</span><div role="group" aria-label="Cue for the printed sheet"><button data-cue="zero" aria-pressed="true">${event ? 'On cue' : 'On zero'}</button><button data-cue="toast" aria-pressed="false">${event ? 'Wait 5 sec' : 'After a toast'}</button></div></div>
  <div class="actions"><button class="main" id="download">Save cue sheet <span>↓</span></button><button id="print" class="quiet">Print</button></div>
  <p class="fine">Your entries stay on this device.</p>
  <a class="talk" id="talk" href="/en/quotation/" target="_blank" rel="noreferrer">Plan your venue music with BMAsia ↗</a>
 </div>
 <div class="paper"><canvas width="1200" height="1560" id="sheet" aria-label="Personalised music cue sheet"></canvas><div class="sr" id="summary"></div></div>
</section>
<footer><a href="/en/music-lab/">← BMAsia Music Lab</a><button id="credits">Music &amp; artwork</button></footer>
<div id="announcement" role="status" class="sr"></div>
</main>
<dialog id="modal" aria-labelledby="modalTitle">
 <form method="dialog"><button class="x" aria-label="Close">×</button></form>
 <h2 id="modalTitle"></h2><div id="modalText"></div>
</dialog>
<script id="media" type="application/json">${data}</script>
<script src="/music-lab/rehearsal.js"></script>
</body>
</html>
`;
}
