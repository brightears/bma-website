// The full page. Styles, data, artwork and excerpts live in public/music-menu.
export const musicMenuDocument = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Music Menu · BMAsia</title>
<meta name="description" content="You wrote a menu for the food. Write one for the music. Tell us your opening hours and get a playlist for each part of the day.">
<link rel="canonical" href="https://bmasiamusic.com/en/music-menu/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://bmasiamusic.com/en/music-menu/">
<meta property="og:title" content="You wrote a menu for the food. Now write one for the music.">
<meta property="og:description" content="Tell us your opening hours and get a playlist for each part of the day.">
<meta property="og:image" content="https://bmasiamusic.com/music-menu/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.png">
<link rel="preload" href="/music-menu/type/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/music-menu/menu.css">
</head>
<body data-type="restaurant">
<header class="bar">
  <a href="https://bmasiamusic.com/en/" class="logo"><img src="/music-menu/logo.png" width="512" height="208" alt="BMAsia"></a>
  <p>The Music Menu</p>
</header>

<main>
<section class="order" id="order" aria-labelledby="head">
  <div class="order-art" aria-hidden="true"><img id="heroA" class="on" src="/music-menu/art/french-cafe-songs.jpg" alt="" fetchpriority="high"><img id="heroB" alt=""></div>
  <div class="order-copy">
    <h1 id="head">You wrote a menu for the food. Now&nbsp;write one for the&nbsp;music.</h1>
    <form id="form" autocomplete="off">
      <p class="sentence">
        <span>We’re <label class="sr" for="type">Kind of venue</label><select id="type"></select></span>
        <span>called <label class="sr" for="name">Venue name</label><input id="name" type="text" maxlength="28" placeholder="your venue" spellcheck="false" enterkeyhint="done"></span><span>, open <label class="sr" for="open">Opening time</label><select id="open"></select></span>
        <span>to <label class="sr" for="close">Closing time</label><select id="close"></select>.</span>
        <span>Guests come to <label class="sr" for="goal">What guests come for</label><select id="goal"></select>.</span>
      </p>
      <button type="submit" class="go">Write our menu</button>
    </form>
  </div>
</section>

<section class="result" id="result" hidden aria-labelledby="venue">
  <div class="paper">
    <header class="menu-head">
      <h2 id="venue" tabindex="-1"></h2>
      <p id="sub"></p>
    </header>
    <ol id="courses"></ol>
    <div class="after">
      <div class="actions">
        <button type="button" id="save" class="solid">Save as image</button>
        <button type="button" id="print">Print it</button>
        <button type="button" id="again">Change order</button>
      </div>
      <div class="next">
        <h3>Play it in your venue</h3>
        <p>Every playlist on this menu is on Beat Breeze, our music platform for venues. You can also ask us to plan the music room by room.</p>
        <p class="links"><a href="https://beatbreeze.io/sign-up">Start a Beat Breeze trial</a><a href="https://bmasiamusic.com/en/quotation/">Talk to BMAsia</a></p>
      </div>
      <p class="small">These are suggestions based on your answers. Your venue’s name stays in this browser. The cover art was created with AI.</p>
    </div>
  </div>
  <aside class="plate" aria-label="Now on the plate">
    <img id="plateA" alt=""><img id="plateB" alt="">
    <div class="plate-foot">
      <p id="plateTime"></p>
      <button type="button" id="platePlay"><span class="ico" aria-hidden="true"></span><span id="plateLabel"></span></button>
    </div>
  </aside>
</section>
</main>
<p class="sr" role="status" aria-live="polite" id="live"></p>
<script src="/music-menu/data.js"></script>
<script src="/music-menu/menu.js"></script>
</body>
</html>
`;
