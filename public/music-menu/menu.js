(() => {
  const { list, types, parts } = window.MUSIC_MENU;
  const $ = id => document.getElementById(id);
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  const art = s => new URL(`${base}art/${s}.jpg`, location.href).href;
  const el = { type: $('type'), name: $('name'), open: $('open'), close: $('close'), goal: $('goal') };
  let menu = [], current = 0;

  const clock = m => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const option = (v, t) => Object.assign(document.createElement('option'), { value: v, textContent: t });
  for (const [k, t] of Object.entries(types)) el.type.append(option(k, t.label));
  for (let m = 0; m < 1440; m += 30) { el.open.append(option(m, clock(m))); el.close.append(option(m, clock(m))); }

  // Two stacked images make a crossfade. The newest request wins if loads finish out of order.
  function fader(a, b) {
    let front = a, back = b, wanted = a.src;
    return src => {
      if (src === wanted) return;
      wanted = src;
      const img = new Image();
      img.onload = () => {
        if (src !== wanted) return;
        back.src = src; back.classList.add('on'); front.classList.remove('on');
        [front, back] = [back, front];
      };
      img.src = src;
    };
  }
  const hero = fader($('heroA'), $('heroB')), plate = fader($('plateA'), $('plateB'));

  function setType(k) {
    const t = types[k];
    document.body.dataset.type = k;
    el.goal.replaceChildren(option('talk', t.talk), option('lift', t.lift));
    el.open.value = t.hours[0] * 60; el.close.value = t.hours[1] * 60 % 1440;
    $('head').textContent = t.head;
    hero(art(t.art));
    fit();
  }
  // Browsers without field-sizing keep a select as wide as its longest option.
  function fit() {
    if (CSS.supports('field-sizing', 'content')) return;
    const c = document.createElement('canvas').getContext('2d');
    for (const f of Object.values(el)) {
      const s = getComputedStyle(f); c.font = `${s.fontWeight} ${s.fontSize} Geist`;
      const text = f.tagName === 'SELECT' ? f.selectedOptions[0].text : f.value || f.placeholder;
      f.style.width = `${c.measureText(text).width + parseFloat(s.fontSize) * (f.tagName === 'SELECT' ? .8 : .3)}px`;
    }
  }

  /** Split the opening hours at the usual turns of the day. Under an hour joins its neighbour. */
  function split(open, close) {
    if (close <= open) close += 1440;
    const cuts = [];
    for (let d = 0; d <= 1440; d += 1440) for (const p of parts) cuts.push({ at: p.from + d, key: p.key });
    let key = cuts.filter(c => c.at <= open).pop()?.key || 'late';
    const out = [{ from: open, key }];
    for (const c of cuts) if (c.at > open && c.at < close && c.key !== out.at(-1).key) out.push({ from: c.at, key: c.key });
    out.forEach((s, i) => s.to = out[i + 1]?.from ?? close);
    // Open round the clock: the day ends in the part it started in, so let the one before run on.
    if (close - open === 1440 && out.length > 1 && out.at(-1).key === key) { out.pop(); out.at(-1).to = close; }
    for (let i = 0; i < out.length && out.length > 1;) {
      if (out[i].to - out[i].from >= 60) { i++; continue; }
      if (i === 0) out[1].from = out[0].from; else out[i - 1].to = out[i].to;
      out.splice(i, 1); i = 0;
    }
    return out;
  }

  function write() {
    const k = el.type.value, t = types[k], used = new Set();
    menu = split(+el.open.value, +el.close.value).map(s => {
      const options = t.menu[s.key][el.goal.value];
      const pick = Math.max(0, options.findIndex(o => !used.has(o)));
      used.add(options[pick]);
      return { ...s, options, pick, label: t.names[s.key], note: t.notes[s.key] };
    });
  }

  const audio = new Audio(); audio.preload = 'none';
  let playing = -1;
  const slug = i => menu[i].options[menu[i].pick];
  function paint() {
    document.querySelectorAll('.course').forEach((c, i) => {
      const on = i === playing;
      c.classList.toggle('on', on);
      c.querySelector('.play').setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${list[slug(i)].name}`);
      if (!on) c.querySelector('.play').style.setProperty('--p', 0);
    });
    const on = playing === current;
    $('platePlay').classList.toggle('on', on);
    $('plateLabel').textContent = list[slug(current)].name;
    $('platePlay').setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${list[slug(current)].name}`);
  }
  function show(i) { current = i; plate(art(slug(i))); $('plateTime').textContent = clock(menu[i].from); paint(); }
  function stop() { audio.pause(); playing = -1; if (menu.length) paint(); }
  function toggle(i) {
    if (playing === i) return stop();
    playing = i; show(i);
    audio.src = `${base}audio/${slug(i)}.mp3`;
    audio.play().catch(e => { if (e.name !== 'AbortError') { stop(); $('live').textContent = 'That excerpt did not load. Try again.'; } });
  }
  audio.addEventListener('timeupdate', () => {
    if (playing >= 0 && audio.duration) document.querySelectorAll('.play')[playing].style.setProperty('--p', audio.currentTime / audio.duration * 100);
  });
  audio.addEventListener('ended', stop);

  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  function course(i) {
    const c = menu[i], p = list[slug(i)], li = make('li', 'course');
    const when = make('p', 'when', clock(c.from)); when.append(make('small', '', c.label));
    const dish = make('div', 'dish');
    dish.append(make('h3', '', p.name), make('p', 'taste', p.taste), make('p', 'note', c.note));
    const tools = make('div', 'tools'), back = make('button', '', 'Send it back'), more = make('a', '', 'Hear the playlist');
    back.type = 'button'; back.setAttribute('aria-label', `Send ${p.name} back and try another`);
    back.onclick = () => {
      if (playing === i) stop();
      const others = new Set(menu.map((_, j) => j === i ? '' : slug(j)));
      let n = c.pick;
      do n = (n + 1) % c.options.length; while (others.has(c.options[n]) && n !== c.pick);
      c.pick = n;
      const fresh = course(i); fresh.classList.add('swap');
      li.replaceWith(fresh); show(i);
      fresh.querySelector('.tools button').focus({ preventScroll: true });
      $('live').textContent = `${list[slug(i)].name} instead.`;
    };
    more.href = `https://beatbreeze.io/music/${slug(i)}`; more.target = '_blank'; more.rel = 'noopener';
    more.setAttribute('aria-label', `Hear ${p.name} on Beat Breeze, opens in a new tab`);
    tools.append(back, more); dish.append(tools);
    const play = make('button', 'play'); play.type = 'button'; play.append(make('i')); play.onclick = () => toggle(i);
    li.append(when, dish, play);
    return li;
  }

  const venue = () => el.name.value.trim() || 'Our venue';
  const hours = () => el.open.value === el.close.value ? 'open all day and night' : `${clock(+el.open.value)} to ${clock(+el.close.value)}`;
  function serve() {
    stop(); write();
    $('venue').textContent = venue();
    $('sub').textContent = `The music menu, ${hours()}`;
    $('courses').replaceChildren(...menu.map((_, i) => course(i)));
    $('result').hidden = false;
    show(0);
    $('result').scrollIntoView();
    $('venue').focus({ preventScroll: true });
  }

  // The shareable card. Drawn here so the venue's name never leaves the browser.
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function fitText(x, text, max, size, weight, min) {
    do x.font = `${weight} ${size}px Geist`; while (x.measureText(text).width > max && (size -= 2) > min);
    return size;
  }
  async function card() {
    await Promise.all(['600 80px Geist', '500 30px Geist', '400 30px Geist'].map(f => document.fonts.load(f)));
    const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
    const css = getComputedStyle(document.body), v = n => css.getPropertyValue(n).trim();
    const [logo, ...pics] = await Promise.all([load(`${base}logo.png`), ...menu.map((_, i) => load(art(slug(i))))]);
    x.fillStyle = v('--paper'); x.fillRect(0, 0, W, H);
    const strip = 300, w = W / pics.length;
    pics.forEach((p, i) => {
      const s = Math.max(w / p.width, strip / p.height), sw = w / s, sh = strip / s;
      x.drawImage(p, (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, Math.round(i * w), 0, Math.ceil(w), strip);
    });
    x.textBaseline = 'alphabetic'; x.fillStyle = v('--hot'); x.letterSpacing = '-5px';
    const size = fitText(x, venue(), W - 128, 136, 600, 54);
    let y = strip + 44 + size * .8; x.fillText(venue(), 60, y);
    x.letterSpacing = '0px'; x.fillStyle = v('--ink'); x.font = '400 28px Geist';
    y += 54; x.fillText(`The music menu, ${hours()}`, 64, y);
    const top = y + 40, row = Math.min(170, (H - 132 - top) / menu.length);
    menu.forEach((m, i) => {
      const p = list[slug(i)], t = top + i * row;
      x.fillStyle = v('--ink'); x.fillRect(64, t, W - 128, 3);
      const mid = t + row / 2;
      x.font = '600 28px Geist'; x.fillText(clock(m.from), 64, mid - 4);
      x.fillStyle = v('--soft'); x.font = '400 23px Geist'; x.fillText(m.label, 64, mid + 30);
      x.fillStyle = v('--ink'); x.letterSpacing = '-2px';
      fitText(x, p.name, W - 128 - 236, 52, 600, 30); x.fillText(p.name, 300, mid + 2);
      x.letterSpacing = '0px'; fitText(x, p.taste, W - 128 - 236, 25, 400, 18); x.fillText(p.taste, 302, mid + 38);
    });
    x.fillRect(64, top + menu.length * row, W - 128, 3);
    x.drawImage(logo, 58, H - 92, 158, 64);
    x.font = '500 24px Geist'; x.textAlign = 'right'; x.fillText('Write yours at bmasiamusic.com/music-menu', W - 64, H - 50);
    return c;
  }
  Object.assign(window.MUSIC_MENU, { card, split });
  $('save').onclick = async () => {
    try {
      const blob = await new Promise(async ok => (await card()).toBlob(ok, 'image/png'));
      const name = `music-menu-${venue().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'venue'}.png`;
      const file = new File([blob], name, { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
        try { return await navigator.share({ files: [file] }); }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = make('a'); a.href = URL.createObjectURL(blob); a.download = name;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      $('live').textContent = 'Menu saved as an image.';
    } catch { $('live').textContent = 'The image did not save. Try printing the menu.'; }
  };
  $('print').onclick = () => window.print();
  $('again').onclick = () => { stop(); $('order').scrollIntoView(); el.type.focus({ preventScroll: true }); };
  $('platePlay').onclick = () => toggle(current);
  el.type.onchange = () => setType(el.type.value);
  for (const f of Object.values(el)) f.addEventListener('input', () => { fit(); stop(); $('result').hidden = true; });
  $('form').onsubmit = e => { e.preventDefault(); serve(); };
  document.fonts.ready.then(fit);
  setType('restaurant');
})();
