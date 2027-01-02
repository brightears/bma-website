// The Beat Breeze presentation: slides, music samples, language menu and the spoken tour.
const s = [...document.querySelectorAll("section")], $ = (i) => document.getElementById(i), lang = document.documentElement.lang;
const nav = document.querySelector("nav"), words = nav.dataset, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const at = () => s.reduce((b, e, i) => (e.getBoundingClientRect().top <= innerHeight / 2 ? i : b), 0);
const go = (i, behavior) => s[Math.max(0, Math.min(s.length - 1, i))].scrollIntoView({ behavior: behavior || (calm ? "instant" : "smooth") });
let now = -1;

// Languages: the same menu on the first slide and beside the slide numbers; it keeps your place.
const menu = document.querySelector(".langs");
menu.querySelectorAll("a").forEach((a) => a.lang === lang && a.setAttribute("aria-current", "true"));
const small = menu.cloneNode(true);
small.querySelector("summary").textContent = menu.querySelector("[aria-current]")?.textContent || "English";
$("up").before(small);
const menus = [menu, small];
const keepPlace = () => menus.forEach((m) => m.querySelectorAll("a").forEach((a) => (a.href = a.href.split("#")[0] + "#" + (now + 1))));

// Music samples
let sample = null, button = null;
const stopSample = () => { if (sample) sample.pause(); if (button) button.setAttribute("aria-pressed", "false"); sample = button = null; };

// The spoken tour: one clip per slide. It moves on by itself and waits while a music sample plays.
const voice = new Audio(), first = $("tour"), control = $("voice"), bar = control.querySelector("u");
voice.preload = "none";
let on = false, clip = -1, next = 0, held = false, asleep = false, done = false;
const clipAt = (i) => `beat-breeze/voice/${lang}/${String(i + 1).padStart(2, "0")}.mp3?v=1`;
const paint = (word) => {
  const text = word || (on ? words.pause : done ? words.again : words.play);
  control.querySelector("span").textContent = text; control.classList.toggle("talking", on); first.classList.toggle("talking", on);
  control.setAttribute("aria-label", text);
};
const fail = () => { on = false; clip = -1; paint(words.error); };
const speak = (i) => {
  clearTimeout(next); held = false; done = false;
  if (clip !== i) { clip = i; voice.src = clipAt(i); }
  voice.play().catch((e) => { if (e.name !== "AbortError") fail(); });
};
const hush = () => { clearTimeout(next); voice.pause(); };
const toggle = () => {
  if (on) { on = false; hush(); return paint(); }
  stopSample(); on = true;
  if (done) { done = false; clip = -1; if (now !== 0) { go(0, "instant"); show(); } }
  if (clip === now && voice.ended) voice.currentTime = 0;
  speak(now); paint();
};
const moveOn = (ms) => { clearTimeout(next); next = setTimeout(() => on && !held && go(now + 1), ms); };
voice.onended = () => {
  bar.style.transform = "scaleX(0)";
  if (now >= s.length - 1) { on = false; done = true; return paint(); }
  moveOn(s[now].querySelector(".play") ? 5000 : 700);
};
voice.ontimeupdate = () => { bar.style.transform = `scaleX(${voice.duration ? voice.currentTime / voice.duration : 0})`; };
voice.onerror = () => { if (clip >= 0) fail(); };
first.onclick = control.onclick = toggle;
addEventListener("visibilitychange", () => {
  if (document.hidden && on && !voice.paused) { asleep = true; voice.pause(); }
  else if (!document.hidden && asleep) { asleep = false; if (on && !held) voice.play().catch(fail); }
});

document.querySelectorAll(".play").forEach((b) => (b.onclick = () => {
  const same = b === button, back = () => { stopSample(); if (!held) return; held = false; if (!on) return; if (voice.ended) moveOn(1200); else voice.play().catch(fail); };
  if (same) return back();
  stopSample(); if (on) { held = true; hush(); }
  button = b; sample = new Audio("beat-breeze/" + b.dataset.src + ".mp3"); sample.onended = back; sample.onerror = back;
  b.setAttribute("aria-pressed", "true"); sample.play().catch(back);
}));

const show = () => {
  const i = at(); if (i === now) return;
  if (button && !s[i].contains(button)) stopSample();
  now = i; $("n").textContent = i + 1 + " / " + s.length; history.replaceState(null, "", "#" + (i + 1)); keepPlace();
  document.body.classList.toggle("first", i === 0);
  bar.style.transform = "scaleX(0)";
  if (!on) { if (done) { done = false; paint(); } return; }
  hush(); held = false; next = setTimeout(() => on && speak(now), 350);
};
const jump = () => { const m = location.hash.match(/^#(?:slide-)?(\d+)$/); if (m && s[m[1] - 1] && m[1] - 1 !== now) go(m[1] - 1, "instant"); };
jump(); addEventListener("load", jump); addEventListener("hashchange", jump);
addEventListener("scroll", show, { passive: true }); show(); paint();
$("up").onclick = () => go(at() - 1); $("dn").onclick = () => go(at() + 1);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const c = e.target.matches("a,button,summary"), k = e.key;
  if (k === "Escape") menus.forEach((m) => (m.open = false));
  if (k.toLowerCase() === "m") toggle();
  if (["ArrowDown", "ArrowRight", "PageDown"].includes(k) || (k === " " && !c && !e.shiftKey)) { e.preventDefault(); go(at() + 1); }
  if (["ArrowUp", "ArrowLeft", "PageUp"].includes(k) || (k === " " && !c && e.shiftKey)) { e.preventDefault(); go(at() - 1); }
  if (k === "Home") { e.preventDefault(); go(0); }
  if (k === "End") { e.preventDefault(); go(s.length - 1); }
});
addEventListener("click", (e) => menus.forEach((m) => { if (!m.contains(e.target)) m.open = false; }));

document.querySelectorAll(".wave").forEach((w, k) => (w.innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="height:${Math.round(22 + 68 * Math.abs(Math.sin(i * (0.53 + k * 0.21)) * Math.cos(i * 0.19 + k)))}%"></i>`).join("")));
const parts = [...document.querySelectorAll(".part")]; let p = 0;
if (!calm) setInterval(() => { if (now !== 0 || document.hidden) return; parts[p].classList.remove("on"); p = (p + 1) % parts.length; parts[p].classList.add("on"); }, 3600);
