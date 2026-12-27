---
name: verify
description: Check a change to the BMAsia website by building it and looking at the page, first on this computer and after the merge on bmasiamusic.com. Use after changing pages, components, texts, forms or API routes, and before saying that something works.
---

# Verify a website change

No automatic check runs on a pull request here, and a merge puts the site live. So steps 1 and 2 come
before asking Norbert to merge, and step 3 after the deploy. Say in your report which steps you did.

## 1. Checks and build

A fresh worktree needs its packages and the generated database client. Use the Node version from
`engines` in `package.json`. The database address below is a dummy that leads nowhere; without one,
`prisma generate` stops, and without the generated client the build stops.

```bash
npm ci
export DATABASE_URL=postgresql://nobody@127.0.0.1:1/none
npx prisma generate
npm run typecheck && npm run lint && npm run check:locales && npm run check:typography
NODE_ENV=production npm run build
```

For a change to demo booking, also run `npm run check:booking`. It simulates Google and books nothing.

`check:locales` proves that all 8 languages have the same texts, not that they are translated. Look in
`messages/` for new texts that are still English.

## 2. Look at the page

Start the build and open the changed page, for example `/en/quotation/`:

```bash
npm run start -- -p 3177
```

- Look at it at phone width (375) and desktop width, in English, Thai and one long language such as
  Vietnamese. If you changed a text, open it in all 8 languages. Nothing may be cut off, overlap or
  scroll sideways: `document.documentElement.scrollWidth` must not exceed `innerWidth`.
- Use what you changed: open the menu, click the button, send the form empty and read the messages.
- Choose "Necessary only" in the cookie box, so that our visit statistics stay clean.
- Read the browser console. The note about `upgrade-insecure-requests` is always there.

Without a `.env.local`, a form on this copy can't store or send anything: a filled-in form ends in an
error, and that is right. Don't copy real keys into the worktree. With them, forms reach our team.

Stop the server when you are done.

## 3. On the live site, after Norbert merges

1. Wait until the deploy of `bmasia-website` is live in Render. If you can't see Render, look for your
   change on the live page itself; pages aren't cached.
2. Open the page on https://bmasiamusic.com at phone and desktop width, in the languages you changed.
3. For the homepage covers, run `npm run check:hero-covers`. It only reads.

On the live site never send a form, book a demo or write in the chat as a test unless Norbert said so:
each one reaches the team as a real lead. `npm run check:form-delivery` tests storage and mail login
without sending anything, but it runs only in the Render shell.

## Report

What you did, what you saw, and what nobody has checked yet. Add a screenshot for a visible change.
