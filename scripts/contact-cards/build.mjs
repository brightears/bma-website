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

function displayName(p) {
  return p.nickname && p.nickname !== p.firstName
    ? `${p.firstName} (${p.nickname}) ${p.lastName}`
    : fullName(p);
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
  save: icon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>'),
  qr: icon('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'),
  share: icon('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>'),
};

// ---------- page ----------

function page(p, qrMarkup) {
  const name = displayName(p);
  const first = p.nickname || p.firstName;
  const url = cardUrl(p);
  const wa = p.whatsapp && p.mobile ? `https://wa.me/${telDigits(p.mobile).replace('+', '')}` : null;
  const role = [p.title, p.company].filter(Boolean).join(', ');

  const actions = [
    p.mobile && { href: `tel:${telDigits(p.mobile)}`, label: 'Call', icon: ICONS.phone },
    wa && { href: wa, label: 'WhatsApp', icon: ICONS.chat, ext: true },
    p.email && { href: `mailto:${p.email}`, label: 'Email', icon: ICONS.mail },
    p.website && { href: p.website, label: 'Website', icon: ICONS.globe, ext: true },
  ].filter(Boolean);

  const rows = [
    p.mobile && { k: 'Mobile', v: p.mobile, href: `tel:${telDigits(p.mobile)}` },
    p.office && { k: 'Office', v: p.office, href: `tel:${telDigits(p.office)}` },
    p.email && { k: 'Email', v: p.email, href: `mailto:${p.email}` },
    p.website && { k: 'Web', v: p.website.replace(/^https?:\/\//, ''), href: p.website },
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
<meta name="theme-color" content="#f6f3ec">
<link rel="icon" href="/images/bmasia-circle-logo.png">
<link rel="apple-touch-icon" href="/images/bmasia-circle-logo.png">
<meta name="apple-mobile-web-app-title" content="${html(first)} · BMAsia">
<style>
  :root {
    --orange:#EFA634; --orange-deep:#d9792b; --navy:#1a1a2e; --ink:#1d1d24; --muted:#6c6a66;
    --bg:#f6f3ec; --card:#ffffff; --line:#e8e3d8;
  }
  * { box-sizing:border-box; }
  html { -webkit-text-size-adjust:100%; }
  body {
    margin:0; min-height:100vh; color:var(--ink); background:var(--bg);
    font:16px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing:antialiased;
  }
  .wrap { max-width:440px; margin:0 auto; padding:calc(20px + env(safe-area-inset-top)) 18px calc(28px + env(safe-area-inset-bottom)); }
  .card { background:var(--card); border-radius:26px; box-shadow:0 1px 2px rgba(26,26,46,.06), 0 12px 40px -12px rgba(26,26,46,.18); overflow:hidden; }
  .top { position:relative; padding:26px 24px 0; text-align:center; }
  .top::before {
    content:""; position:absolute; inset:0 0 auto 0; height:112px;
    background:linear-gradient(120deg, var(--navy) 0%, #2a2440 60%, #4a2f2a 100%);
  }
  .top::after {
    content:""; position:absolute; left:0; right:0; top:108px; height:4px;
    background:linear-gradient(90deg, var(--orange), var(--orange-deep));
  }
  .logo { position:relative; z-index:1; display:flex; justify-content:center; }
  .logo span { color:#fff; opacity:.85; font-size:11.5px; letter-spacing:.16em; text-transform:uppercase; font-weight:600; }
  .avatar {
    position:relative; z-index:1; width:96px; height:96px; margin:22px auto 0; border-radius:50%;
    display:grid; place-items:center; background:#fff; padding:5px;
    box-shadow:0 6px 20px -6px rgba(0,0,0,.35);
  }
  .avatar b {
    width:100%; height:100%; border-radius:50%; display:grid; place-items:center;
    background:linear-gradient(140deg, var(--orange) 0%, var(--orange-deep) 100%);
    color:#fff; font-size:32px; font-weight:700; letter-spacing:.02em;
  }
  h1 { margin:16px 0 2px; font-size:26px; line-height:1.2; letter-spacing:-.015em; color:var(--navy); }
  .role { margin:0; color:var(--muted); font-size:15.5px; }
  .brand { display:block; margin:14px auto 0; height:34px; width:auto; }
  .body { padding:22px 22px 24px; }
  .btn {
    display:flex; align-items:center; justify-content:center; gap:10px; width:100%;
    font:inherit; font-weight:650; font-size:16px; text-decoration:none; border-radius:14px; padding:14px 16px;
    cursor:pointer; border:0; -webkit-tap-highlight-color:transparent;
  }
  .btn svg { width:20px; height:20px; }
  .btn-primary { background:var(--navy); color:#fff; }
  .btn-primary:active { background:#2b2b47; }
  .btn-ghost { background:#fff; color:var(--navy); border:1.5px solid var(--line); margin-top:10px; }
  .actions { display:grid; grid-template-columns:repeat(${actions.length}, 1fr); gap:10px; margin-top:18px; }
  .act {
    display:flex; flex-direction:column; align-items:center; gap:6px; padding:12px 4px 10px; border-radius:14px;
    background:#fbf8f2; border:1px solid var(--line); color:var(--navy); text-decoration:none; font-size:12.5px; font-weight:600;
  }
  .act svg { width:22px; height:22px; color:var(--orange-deep); }
  .act:active { background:#f3ede1; }
  dl { margin:22px 0 0; border-top:1px solid var(--line); }
  dl div { display:flex; gap:14px; padding:12px 2px; border-bottom:1px solid var(--line); }
  dt { width:58px; flex:none; color:var(--muted); font-size:13px; padding-top:1px; }
  dd { margin:0; min-width:0; overflow-wrap:anywhere; }
  dd a { color:var(--ink); text-decoration:none; }
  .qr { margin-top:22px; text-align:center; }
  .qr button { all:unset; cursor:zoom-in; display:block; margin:0 auto; width:min(62%, 220px); border-radius:14px; border:1px solid var(--line); padding:10px; background:#fff; }
  .qr svg { display:block; width:100%; height:auto; }
  .qr p { margin:10px 0 0; color:var(--muted); font-size:13px; }
  .share { margin-top:18px; }
  footer { text-align:center; margin-top:18px; font-size:12.5px; color:var(--muted); }
  footer a { color:inherit; }
  .toast { position:fixed; left:50%; bottom:calc(24px + env(safe-area-inset-bottom)); transform:translate(-50%, 20px); opacity:0; transition:.2s; background:var(--navy); color:#fff; padding:10px 16px; border-radius:999px; font-size:14px; pointer-events:none; }
  .toast.on { opacity:1; transform:translate(-50%, 0); }

  /* Full-screen QR for showing the phone to someone */
  .show { position:fixed; inset:0; z-index:10; background:#fff; display:none; flex-direction:column; align-items:center; justify-content:center; padding:24px; text-align:center; }
  .show.on { display:flex; }
  .show svg { width:min(86vw, 70vh, 520px); height:auto; }
  .show h2 { margin:20px 0 2px; font-size:22px; color:var(--navy); }
  .show p { margin:0; color:var(--muted); }
  .show small { margin-top:26px; color:var(--muted); font-size:13px; }
</style>
</head>
<body>
<main class="wrap">
  <article class="card">
    <header class="top">
      <div class="logo"><span>Wherever Music Matters</span></div>
      <div class="avatar"><b aria-hidden="true">${html(initials(p))}</b></div>
      <h1>${html(name)}</h1>
      <p class="role">${html(p.title)}</p>
      <img class="brand" src="/images/BMAsia_Logo.png" alt="BMAsia" width="84" height="34">
    </header>

    <section class="body">
      <a class="btn btn-primary" href="/card/${p.slug}.vcf" download="${html(fullName(p).replace(/\s+/g, '-'))}.vcf">${ICONS.save}Save contact</a>
      <button class="btn btn-ghost" type="button" data-show-qr>${ICONS.qr}Show QR code</button>

      <nav class="actions" aria-label="Contact ${html(first)}">
        ${actions.map((a) => `<a class="act" href="${html(a.href)}"${a.ext ? ' target="_blank" rel="noopener"' : ''}>${a.icon}${a.label}</a>`).join('\n        ')}
      </nav>

      <dl>
        ${rows.map((r) => `<div><dt>${r.k}</dt><dd><a href="${html(r.href)}">${html(r.v)}</a></dd></div>`).join('\n        ')}
      </dl>

      <div class="qr">
        <button type="button" data-show-qr aria-label="Show QR code full screen">${qrMarkup}</button>
        <p>Scan with your phone camera to save my contact.</p>
      </div>

      <button class="btn btn-ghost share" type="button" id="share">${ICONS.share}Share this card</button>
    </section>
  </article>
  <footer><a href="${SITE}">bmasiamusic.com</a></footer>
</main>

<div class="show" id="show" role="dialog" aria-modal="true" aria-label="QR code">
  ${qrMarkup}
  <h2>${html(name)}</h2>
  <p>${html(role)}</p>
  <small>Tap anywhere to close</small>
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
