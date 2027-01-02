// Builds the translated Beat Breeze presentations from the English page.
//   node scripts/presentations/beat-breeze-tour/build.mjs            write beat-breeze-<locale>.html
//   node scripts/presentations/beat-breeze-tour/build.mjs --words    list every English text that needs a translation
// <locale>.slides.json maps each English text to its translation. A missing or unused entry stops the build.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), deck = path.resolve(here, '../../../public/presentations');
const page = fs.readFileSync(path.join(deck, 'beat-breeze.html'), 'utf8');
// Names stay as they are: playlists, apps, prices and the language menu.
const keep = new Set(['Beat Breeze', 'Thai Spa Light', 'Mediterranean Slow Days', 'Piano in the Sun', 'Japanese Café Songs', 'Bossa for Lunch', 'Café Jazz Singers', 'Chinese Jazz Club', 'Mia', 'English', '$15', '$260', '2:41', '3:08', '↑', '↓']);
const has = (t) => /\p{L}/u.test(t) && !keep.has(t);
const text = />([^<>]+)</g;
const technical = (tag, t) => /<meta (charset|name="(viewport|twitter:card)"|property="og:(type|url|image)[^"]*")/.test(tag) || /^https?:/.test(t);
const split = (t) => { const [, a, core, b] = t.match(/^(\s*)([\s\S]*?)(\s*)$/); return [a, core, b]; };

function translate(say) {
  const body = page.replace(/<a lang="[^"]+"[^>]*>[^<]*<\/a>/g, (m) => m.replace(/>([^<]*)</, '>\u0000$1<'));
  let out = body.replace(text, (m, t) => { const [a, core, b] = split(t); return core.startsWith('\u0000') || !has(core) ? m : `>${a}${say(core)}${b}<`; });
  // A tag can hold several texts, so repeat until each attribute has been visited.
  out = out.replace(/<[^>]+>/g, (tag) => tag.replace(/(\s(?:alt|aria-label|data-play|data-pause|data-again|data-error|content)=")([^"]+)(")/g, (m, a, t, b) => (technical(tag, t) || !has(t) ? m : a + say(t) + b)));
  return out.replaceAll('\u0000', '');
}

const words = new Set(); translate((t) => (words.add(t), t));
if (process.argv.includes('--words')) { console.log(JSON.stringify([...words], null, 1)); process.exit(); }
let bad = false;
for (const file of fs.readdirSync(here).filter((f) => f.endsWith('.slides.json')).sort()) {
  const locale = file.split('.')[0], map = JSON.parse(fs.readFileSync(path.join(here, file), 'utf8'));
  const missing = [...words].filter((w) => !map[w]), unused = Object.keys(map).filter((k) => !words.has(k));
  if (missing.length || unused.length) { bad = true; console.error(locale, {missing, unused}); continue; }
  // Browsers break these words in the middle; U+2060 keeps them whole.
  const split = { th: /เอเจน(?=ต์)|เพลย์ลิ(?=สต์)|สถาน(?=ที่)/g, zh: /播(?=放)/g }[locale];
  const whole = (t) => (split ? t.replace(split, '$&\u2060') : t).replace(/Wi-(?=Fi)/g, 'Wi-\u2060');
  let html = translate((t) => whole(map[t]))
    .replace('<html lang="en">', `<html lang="${locale}"${locale === 'ar' ? ' dir="rtl"' : ''}>`)
    .replace('/presentations/beat-breeze.html"', `/presentations/beat-breeze-${locale}.html"`);
  // Pictures of the app in the same language, where there are any.
  html = html.replace(/src="beat-breeze\/([a-z-]+\.webp)"/g, (m, f) => (fs.existsSync(path.join(deck, 'beat-breeze/app', locale, f)) ? `src="beat-breeze/app/${locale}/${f}"` : m));
  if (locale === 'ar') html = html.replace('<div class="mia"', '<div class="mia" dir="ltr" lang="en"');
  if (locale !== 'ar') html = html.replaceAll('href="/en/', `href="/${locale}/`); // the website has no Arabic
  fs.writeFileSync(path.join(deck, `beat-breeze-${locale}.html`), html);
  console.log(`${locale}: ${words.size} texts`);
}
if (bad) process.exitCode = 1;
