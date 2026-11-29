// Builds the digital business cards served at https://bmasiamusic.com/card/<slug>.html
//
// Usage:  node scripts/contact-cards/build.mjs
//
// Edit people.json, run this script, and commit the files it writes to public/card/.
// For each person it writes:
//   public/card/<slug>.html             the card page (show it, send the link, add it to the home screen)
//   public/card/<slug>.vcf              the contact file behind the "Save contact" button
//   public/card/<slug>-signature-qr.png small QR that opens the card page, for Gmail signatures
// The QR code on the card page holds the whole contact (vCard), so scanning it saves
// the contact straight away, with no internet needed on the other phone.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const qrcode = require('./vendor/qrcode.cjs');
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

const SITE = 'https://bmasiamusic.com';
const here = path.dirname(new URL(import.meta.url).pathname);
const outDir = path.resolve(here, '../../public/card');
const people = JSON.parse(fs.readFileSync(path.join(here, 'people.json'), 'utf8'));

// ---------- helpers ----------

const html = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const vEsc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
const telDigits = (s) => String(s).replace(/[^\d+]/g, '');

function fullName(p) {
  return [p.firstName, p.lastName].filter(Boolean).join(' ');
}

function initials(p) {
  return ((p.nickname || p.firstName)[0] + (p.lastName || '')[0]).toUpperCase();
}

function cardUrl(p) {
  return `${SITE}/card/${p.slug}.html`;
}

function vcard(p) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${vEsc(p.lastName)};${vEsc(p.firstName)};;;`,
    `FN:${vEsc(fullName(p))}`,
  ];
  if (p.nickname) lines.push(`NICKNAME:${vEsc(p.nickname)}`);
  if (p.company) lines.push(`ORG:${vEsc(p.company)}`);
  if (p.title) lines.push(`TITLE:${vEsc(p.title)}`);
  if (p.mobile) lines.push(`TEL;TYPE=CELL:${telDigits(p.mobile)}`);
  if (p.office) lines.push(`TEL;TYPE=WORK,VOICE:${telDigits(p.office)}`);
  if (p.email) lines.push(`EMAIL;TYPE=INTERNET,WORK:${p.email}`);
  if (p.website) lines.push(`URL;TYPE=WORK:${p.website}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

function makeQr(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text, 'Byte');
  qr.make();
  return qr;
}

function qrSvg(qr, { quiet = 4, label = 'QR code' } = {}) {
  const n = qr.getModuleCount();
  const size = n + quiet * 2;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.isDark(r, c)) continue;
      let run = 1;
      while (c + run < n && qr.isDark(r, c + run)) run++;
      d += `M${c + quiet} ${r + quiet}h${run}v1h-${run}z`;
      c += run - 1;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="${html(label)}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}

// Minimal greyscale PNG encoder (no dependencies).
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function qrPng(qr, { scale = 6, quiet = 3 } = {}) {
  const n = qr.getModuleCount();
  const px = (n + quiet * 2) * scale;
  const raw = Buffer.alloc((px + 1) * px, 255);
  for (let y = 0; y < px; y++) {
    raw[y * (px + 1)] = 0; // filter: none
    const r = Math.floor(y / scale) - quiet;
    for (let x = 0; x < px; x++) {
      const c = Math.floor(x / scale) - quiet;
      if (r >= 0 && c >= 0 && r < n && c < n && qr.isDark(r, c)) raw[y * (px + 1) + 1 + x] = 17;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(px, 0);
  ihdr.writeUInt32BE(px, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // greyscale
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Icons: paths from Lucide (https://lucide.dev, ISC licence).
const icon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  phone: icon('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  chat: icon('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  mail: icon('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
  globe: icon('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
  building: icon('<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>'),
  save: icon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>'),
  qr: icon('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'),
  share: icon('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>'),
  arrow: icon('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'),
  close: icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
};

// ---------- page ----------
// Visual language follows bmasiamusic.com and beatbreeze.io: deep #06111a ground with
// amber and teal glows, Geist headlines with the orange-to-cyan gradient, Space Grotesk
// kickers, pill buttons and thin-bordered dark panels with orange icon tiles.

function page(p, qrMarkup) {
  const first = p.nickname || p.firstName;
  const url = cardUrl(p);
  const wa = p.whatsapp && p.mobile ? `https://wa.me/${telDigits(p.mobile).replace('+', '')}` : null;
  const role = [p.title, p.company].filter(Boolean).join(', ');
  const knownAs = p.nickname && p.nickname !== p.firstName ? p.nickname : null;

  const actions = [
    p.mobile && { href: `tel:${telDigits(p.mobile)}`, label: 'Call', icon: ICONS.phone },
    wa && { href: wa, label: 'WhatsApp', icon: ICONS.chat, ext: true },
    p.email && { href: `mailto:${p.email}`, label: 'Email', icon: ICONS.mail },
    p.website && { href: p.website, label: 'Website', icon: ICONS.globe, ext: true },
  ].filter(Boolean);

  const rows = [
    p.mobile && { k: 'Mobile', v: p.mobile, href: `tel:${telDigits(p.mobile)}`, icon: ICONS.phone },
    p.office && { k: 'Office', v: p.office, href: `tel:${telDigits(p.office)}`, icon: ICONS.building },
    p.email && { k: 'Email', v: p.email, href: `mailto:${p.email}`, icon: ICONS.mail },
    p.website && { k: 'Website', v: p.website.replace(/^https?:\/\//, ''), href: p.website, icon: ICONS.globe, ext: true },
  ].filter(Boolean);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${html(fullName(p))} · ${html(p.company)}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${html(role)}. Save my contact details.">
<meta property="og:type" content="profile">
<meta property="og:title" content="${html(fullName(p))} · ${html(p.company)}">
<meta property="og:description" content="${html(p.title)}. Tap to save my contact details.">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/images/og-image.jpg">
<meta name="theme-color" content="#06111a">
<meta name="color-scheme" content="dark">
<link rel="icon" href="/images/bmasia-circle-logo.png">
<link rel="apple-touch-icon" href="/images/bmasia-circle-logo.png">
<meta name="apple-mobile-web-app-title" content="${html(first)} · BMAsia">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Space+Grotesk:wght@500;600&display=swap">
<style>
  :root {
    --ground:#06111a; --panel:rgba(255,255,255,.035); --panel-hi:rgba(255,255,255,.06);
    --line:rgba(255,255,255,.10); --line-hi:rgba(255,255,255,.18);
    --text:#f4f6f8; --soft:rgba(226,232,240,.72); --dim:rgba(226,232,240,.5);
    --orange:#EFA634; --amber:#fcd34d; --cyan:#22d3ee; --ink:#101417;
    --head:"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    --label:"Space Grotesk", "Geist", -apple-system, BlinkMacSystemFont, sans-serif;
  }
  * { box-sizing:border-box; }
  html { -webkit-text-size-adjust:100%; background:var(--ground); }
  body {
    margin:0; min-height:100vh; min-height:100dvh; color:var(--text); background:var(--ground);
    font:16px/1.5 var(--head); -webkit-font-smoothing:antialiased; text-rendering:optimizeLegibility;
    position:relative; overflow-x:hidden;
  }
  /* Ambient glows, grid and grain, as on the main site */
  body::before {
    content:""; position:fixed; inset:-20vh -30vw; z-index:-2; pointer-events:none;
    background:
      radial-gradient(46% 32% at 10% 6%, rgba(239,166,52,.30), transparent 70%),
      radial-gradient(52% 38% at 100% 58%, rgba(8,145,178,.36), transparent 70%),
      radial-gradient(40% 30% at 0% 100%, rgba(239,166,52,.10), transparent 70%);
  }
  body::after {
    content:""; position:fixed; inset:0; z-index:-1; pointer-events:none;
    background-image:
      linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
    background-size:56px 56px;
    -webkit-mask-image:radial-gradient(70% 45% at 50% 0%, #000 20%, transparent 80%);
            mask-image:radial-gradient(70% 45% at 50% 0%, #000 20%, transparent 80%);
  }
  a { color:inherit; }
  .wrap { max-width:460px; margin:0 auto; padding:calc(18px + env(safe-area-inset-top)) 20px calc(32px + env(safe-area-inset-bottom)); }

  .bar { display:flex; align-items:center; justify-content:space-between; height:44px; }
  .bar img { height:26px; width:auto; display:block; }
  .chip {
    font:600 10.5px/1 var(--label); letter-spacing:.2em; text-transform:uppercase; color:var(--soft);
    border:1px solid var(--line); background:var(--panel); border-radius:999px; padding:8px 12px;
  }
  .chip i { display:inline-block; width:6px; height:6px; border-radius:50%; background:#34d399; margin-right:8px; box-shadow:0 0 10px #34d399; vertical-align:1px; }

  .hero { padding:40px 0 6px; }
  .mono {
    width:64px; height:64px; border-radius:20px; display:grid; place-items:center;
    border:1px solid var(--line-hi); background:linear-gradient(160deg, rgba(255,255,255,.08), rgba(255,255,255,.02));
    box-shadow:0 18px 40px -18px rgba(239,166,52,.55), inset 0 1px 0 rgba(255,255,255,.08);
    font:600 24px/1 var(--head); letter-spacing:-.02em;
  }
  .kicker { margin:26px 0 0; font:600 11px/1.4 var(--label); letter-spacing:.24em; text-transform:uppercase; color:var(--orange); }
  h1 {
    margin:12px 0 0; font:500 clamp(46px, 14vw, 60px)/.98 var(--head); letter-spacing:-.055em;
    text-wrap:balance; overflow-wrap:anywhere;
  }
  h1 span { display:block; width:fit-content; max-width:100%; }
  .grad, .mono b {
    background:linear-gradient(90deg, var(--orange) 0%, var(--amber) 45%, var(--cyan) 100%);
    -webkit-background-clip:text; background-clip:text; color:transparent;
  }
  .role { margin:16px 0 0; font-size:18px; color:var(--soft); text-wrap:pretty; }
  .aka { display:inline-flex; margin-top:12px; font:500 13px/1 var(--label); color:var(--soft); border:1px solid var(--line); border-radius:999px; padding:7px 12px; background:var(--panel); }
  .aka strong { color:var(--text); font-weight:600; margin-left:5px; }

  .ctas { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:28px; }
  .btn {
    display:inline-flex; align-items:center; justify-content:center; gap:9px; min-height:52px; padding:0 18px;
    border-radius:999px; font:600 15px/1 var(--label); text-decoration:none; cursor:pointer;
    border:1px solid transparent; -webkit-tap-highlight-color:transparent; transition:transform .2s, background .2s, border-color .2s;
  }
  .btn svg { width:18px; height:18px; flex:none; }
  .btn:active { transform:translateY(1px); }
  .btn-primary { background:var(--orange); color:var(--ink); box-shadow:0 14px 34px -14px rgba(239,166,52,.75); }
  .btn-primary:hover { background:#ffc164; }
  .btn-ghost { background:var(--panel); color:var(--text); border-color:rgba(255,255,255,.15); }
  .btn-ghost:hover { background:var(--panel-hi); border-color:rgba(255,255,255,.3); }
  .btn-wide { grid-column:1 / -1; }

  .actions { display:grid; grid-template-columns:repeat(${actions.length}, 1fr); gap:8px; margin-top:12px; }
  .act {
    display:flex; flex-direction:column; align-items:center; gap:8px; padding:14px 4px 12px; border-radius:18px;
    background:var(--panel); border:1px solid var(--line); text-decoration:none;
    font:500 12px/1 var(--label); letter-spacing:.02em; color:var(--soft); transition:background .2s, border-color .2s;
  }
  .act:hover, .act:active { background:var(--panel-hi); border-color:var(--line-hi); color:var(--text); }
  .tile {
    width:38px; height:38px; border-radius:12px; display:grid; place-items:center;
    background:rgba(239,166,52,.10); border:1px solid rgba(239,166,52,.22); color:var(--orange);
  }
  .tile svg { width:18px; height:18px; }

  .panel { margin-top:22px; border:1px solid var(--line); background:linear-gradient(180deg, rgba(255,255,255,.045), rgba(255,255,255,.02)); border-radius:24px; overflow:hidden; }
  .panel-head { display:flex; justify-content:space-between; align-items:center; padding:16px 18px; border-bottom:1px solid var(--line); }
  .panel-head .kicker { margin:0; font-size:10.5px; color:var(--soft); }
  .panel-head small { font:500 11px/1 var(--label); color:var(--dim); }
  .row { display:flex; align-items:center; gap:14px; padding:14px 18px; text-decoration:none; border-bottom:1px solid rgba(255,255,255,.06); transition:background .2s; }
  .row:last-child { border-bottom:0; }
  .row:hover, .row:active { background:rgba(255,255,255,.03); }
  .row .meta { min-width:0; flex:1; }
  .row .k { display:block; font:600 10px/1 var(--label); letter-spacing:.2em; text-transform:uppercase; color:var(--orange); }
  .row .v { display:block; margin-top:6px; font-size:16px; color:var(--text); overflow-wrap:anywhere; }
  .row .go { width:16px; height:16px; color:var(--dim); flex:none; }

  .qr { padding:20px 18px 18px; display:grid; grid-template-columns:132px 1fr; gap:18px; align-items:center; }
  .qr button { all:unset; cursor:zoom-in; display:block; background:#fff; border-radius:16px; padding:8px; box-shadow:0 0 0 1px rgba(255,255,255,.2), 0 18px 40px -20px rgba(34,211,238,.6); }
  .qr button:focus-visible { outline:2px solid var(--orange); outline-offset:3px; }
  .qr svg { display:block; width:100%; height:auto; }
  .qr h2 { margin:0; font:500 20px/1.15 var(--head); letter-spacing:-.03em; }
  .qr p { margin:8px 0 0; font-size:14px; color:var(--soft); }
  .rule { height:1px; margin:0 18px; background:linear-gradient(90deg, transparent, rgba(239,166,52,.7), rgba(34,211,238,.7), transparent); }

  footer { margin-top:28px; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; }
  footer .kicker { margin:0; font-size:10px; color:var(--dim); letter-spacing:.28em; }
  footer a { font:500 13px/1 var(--label); color:var(--soft); text-decoration:none; border-bottom:1px solid var(--line-hi); padding-bottom:3px; }

  .toast { position:fixed; left:50%; bottom:calc(24px + env(safe-area-inset-bottom)); transform:translate(-50%, 20px); opacity:0; transition:.25s; background:#0e1d2a; border:1px solid var(--line-hi); color:var(--text); padding:11px 18px; border-radius:999px; font:500 14px/1 var(--label); pointer-events:none; }
  .toast.on { opacity:1; transform:translate(-50%, 0); }

  /* Full screen QR: white ground so any phone camera locks on quickly */
  .show { position:fixed; inset:0; z-index:10; background:#fff; color:#0b1520; display:none; flex-direction:column; align-items:center; justify-content:center; padding:calc(24px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom)); text-align:center; }
  .show.on { display:flex; }
  .show .x { position:absolute; top:calc(16px + env(safe-area-inset-top)); right:16px; width:44px; height:44px; border-radius:50%; border:1px solid #e3e7ec; background:#fff; display:grid; place-items:center; color:#0b1520; }
  .show .x svg { width:20px; height:20px; }
  .show .kicker { margin:0 0 18px; color:#c27a12; }
  .show svg.code { width:min(84vw, 64vh, 520px); height:auto; }
  .show svg.code { display:block; }
  .show h2 { margin:22px 0 4px; font:500 26px/1.1 var(--head); letter-spacing:-.04em; }
  .show p { margin:0; color:#5b6673; }

  @keyframes rise { from { transform:translateY(12px); } to { transform:none; } }
  .r { animation:rise .7s cubic-bezier(.2,.7,.2,1) both; }
  .r2 { animation-delay:.06s; } .r3 { animation-delay:.12s; } .r4 { animation-delay:.18s; } .r5 { animation-delay:.24s; }
  @media (prefers-reduced-motion: reduce) { .r { animation:none; } .btn, .act, .row { transition:none; } }
</style>
</head>
<body>
<main class="wrap">
  <header class="bar r">
    <a href="${SITE}" aria-label="BMAsia home"><img src="/images/BMAsia_Logo.png" alt="BMAsia" width="64" height="26"></a>
    <span class="chip">Contact card</span>
  </header>

  <section class="hero">
    <div class="mono r r2" aria-hidden="true"><b>${html(initials(p))}</b></div>
    <p class="kicker r r2">BMAsia · Wherever Music Matters</p>
    <h1 class="r r3"><span>${html(p.firstName)}</span><span class="grad">${html(p.lastName)}</span></h1>
    <p class="role r r3">${html(role)}</p>
    ${knownAs ? `<span class="aka r r3">Known as<strong>${html(knownAs)}</strong></span>` : ''}

    <div class="ctas r r4">
      <a class="btn btn-primary" href="/card/${p.slug}.vcf" download="${html(fullName(p).replace(/\s+/g, '-'))}.vcf">${ICONS.save}Save contact</a>
      <button class="btn btn-ghost" type="button" data-show-qr>${ICONS.qr}Show QR</button>
    </div>

    <nav class="actions r r4" aria-label="Contact ${html(first)}">
      ${actions.map((a) => `<a class="act" href="${html(a.href)}"${a.ext ? ' target="_blank" rel="noopener"' : ''}><span class="tile">${a.icon}</span>${a.label}</a>`).join('\n      ')}
    </nav>
  </section>

  <section class="panel r r5" aria-label="Contact details">
    <div class="panel-head"><p class="kicker">Contact details</p><small>Tap to use</small></div>
    ${rows.map((r) => `<a class="row" href="${html(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ''}><span class="tile">${r.icon}</span><span class="meta"><span class="k">${r.k}</span><span class="v">${html(r.v)}</span></span><span class="go">${ICONS.arrow}</span></a>`).join('\n    ')}
  </section>

  <section class="panel r r5" aria-label="QR code">
    <div class="qr">
      <button type="button" data-show-qr aria-label="Show QR code full screen">${qrMarkup}</button>
      <div>
        <h2>Scan to save</h2>
        <p>Point a phone camera here. My details open as a new contact, ready to save.</p>
      </div>
    </div>
    <div class="rule" aria-hidden="true"></div>
    <div style="padding:14px 18px 18px">
      <button class="btn btn-ghost btn-wide" style="width:100%" type="button" id="share">${ICONS.share}Share this card</button>
    </div>
  </section>

  <footer>
    <p class="kicker">Music design since 2002</p>
    <a href="${SITE}">bmasiamusic.com</a>
  </footer>
</main>

<div class="show" id="show" role="dialog" aria-modal="true" aria-label="QR code">
  <span class="x" aria-hidden="true">${ICONS.close}</span>
  <p class="kicker">Scan to save my contact</p>
  ${qrMarkup.replace('<svg ', '<svg class="code" ')}
  <h2>${html(fullName(p))}</h2>
  <p>${html(role)}</p>
</div>
<div class="toast" id="toast" role="status"></div>

<script>
(function () {
  var show = document.getElementById('show');
  var toast = document.getElementById('toast');
  function open() { show.classList.add('on'); }
  function close() { show.classList.remove('on'); if (location.hash === '#qr') history.replaceState(null, '', location.pathname); }
  document.querySelectorAll('[data-show-qr]').forEach(function (b) { b.addEventListener('click', open); });
  show.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  if (location.hash === '#qr') open();

  function say(t) { toast.textContent = t; toast.classList.add('on'); setTimeout(function () { toast.classList.remove('on'); }, 1800); }
  document.getElementById('share').addEventListener('click', function () {
    var data = { title: ${JSON.stringify(`${fullName(p)} · ${p.company}`)}, text: ${JSON.stringify(`${fullName(p)}, ${role}`)}, url: ${JSON.stringify(url)} };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) { navigator.clipboard.writeText(data.url).then(function () { say('Link copied'); }); return; }
    window.prompt('Copy this link', data.url);
  });
})();
</script>
</body>
</html>
`;
}

// ---------- Gmail signature snippet (local helper, not deployed) ----------

function signatureSnippet(p) {
  const url = cardUrl(p);
  const img = `${SITE}/card/${p.slug}-signature-qr.png`;
  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin-top:8px;font-family:Arial,Helvetica,sans-serif;">
  <tr>
    <td style="padding:0 10px 0 0;vertical-align:middle;">
      <a href="${url}"><img src="${img}" width="64" height="64" alt="QR code for my contact card" style="display:block;border:0;"></a>
    </td>
    <td style="vertical-align:middle;font-size:12px;line-height:1.4;color:#555;">
      <a href="${url}" style="color:#1a1a2e;font-weight:bold;text-decoration:none;">Save my contact</a><br>
      Scan or tap to add me to your phone
    </td>
  </tr>
</table>`;
}

// ---------- write ----------

fs.mkdirSync(outDir, { recursive: true });
const signatureDir = path.resolve(here, '../../tmp/contact-card-signatures');
fs.mkdirSync(signatureDir, { recursive: true });

for (const p of people) {
  const card = vcard(p);
  const qr = makeQr(card);
  const linkQr = makeQr(cardUrl(p));

  fs.writeFileSync(path.join(outDir, `${p.slug}.vcf`), card + '\r\n');
  fs.writeFileSync(path.join(outDir, `${p.slug}.html`), page(p, qrSvg(qr, { label: `QR code with ${fullName(p)}'s contact details` })));
  fs.writeFileSync(path.join(outDir, `${p.slug}-signature-qr.png`), qrPng(linkQr, { scale: 6, quiet: 3 }));

  const snippet = signatureSnippet(p);
  fs.writeFileSync(
    path.join(signatureDir, `${p.slug}.html`),
    `<!doctype html><meta charset="utf-8"><title>Signature add-on: ${html(fullName(p))}</title>
<body style="font-family:-apple-system,Arial,sans-serif;max-width:640px;margin:40px auto;padding:0 20px;color:#222">
<h2>Gmail signature add-on for ${html(fullName(p))}</h2>
<ol>
  <li>Select everything inside the dashed box and copy it.</li>
  <li>In Gmail, open Settings, See all settings, General, Signature.</li>
  <li>Click at the end of the current signature and paste. Then Save Changes at the bottom.</li>
</ol>
<div style="border:2px dashed #ccc;padding:16px;margin-top:20px">${snippet}</div>
</body>`,
  );

  console.log(`${p.slug}: vCard QR ${qr.getModuleCount()}x${qr.getModuleCount()}, link QR ${linkQr.getModuleCount()}x${linkQr.getModuleCount()} -> ${cardUrl(p)}`);
}
