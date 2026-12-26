---
paths:
  - "app/sitemap.ts"
  - "app/llms.txt/**"
  - "public/robots.txt"
  - "app/**/layout.tsx"
  - "lib/industry-metadata.tsx"
  - "components/sections/FaqSection.tsx"
---

## SEO Status (Updated Jan 2, 2025)
- **Score**: 82/100 (Dec 2024 audit)
- **Pages indexed**: 32 (8 locales × 4 pages)
- **Canonical URL**: Set per locale (`/en/`, `/th/`, etc.)
- **hreflang**: All pages have alternates pointing to all 8 language versions
- **Meta titles/descriptions**: Translated per locale
- **OG tags**: Translated per locale with proper locale codes (en_US, zh_CN, ja_JP, etc.)
- **OG Image**: `og-image.jpg` (1200x630) - hotel lounge with logo/tagline
- **Structured data**:
  - Organization schema (JSON-LD) on all pages (translated descriptions)
  - BreadcrumbList schema on subpages (translated labels)
- **Sitemap**: Dynamic `/sitemap.xml` with 32 URLs and hreflang alternates
- **Google Search Console**: Sitemap resubmitted Dec 31, 2024 - 32 pages discovered
- **Image SEO**: All hero images have descriptive alt text

### Social Sharing Preview Testing
- **Facebook**: https://developers.facebook.com/tools/debug/
- **Twitter**: https://cards-dev.twitter.com/validator
- **LinkedIn**: https://www.linkedin.com/post-inspector/

## AI / Answer-Engine Readiness (Aug 11, 2026)

Playbook adapted from the Beat Breeze agent-web work (see `research/agent-web-readiness-202608.md` in the ACE Music Player repo — fact-checked findings: AI crawlers don't execute JS, comparison content + structured data + SSR-parseable facts feed AI answers; llms.txt is cheap insurance; pay-per-crawl/x402 not actionable).

- **Serving** (DNS-verified Aug 12, 2026): bmasiamusic.com is **not on a customer Cloudflare zone**. Nameservers are registrar DNS (domaincontrol.com) pointing straight to Render; the `server: cloudflare` response header comes from **Render's built-in Cloudflare CDN**, which Render manages. There is no Cloudflare dashboard or AI Crawl Control for this domain (Norbert's only Cloudflare zone is beatbreeze.io), and Cloudflare's AI-crawler default changes do not apply here. The effective crawler policy is the repo's `public/robots.txt`. All major AI crawlers (GPTBot, ClaudeBot, PerplexityBot, CCBot, Google-Extended, Bytespider) receive HTTP 200.
- **robots.txt** (`public/robots.txt`): permissive, with `Content-Signal: search=yes, ai-input=yes, ai-train=yes` (contentsignals.org), Disallow on `/api/`, `/admin`, `/login` (proxied back-office app).
- **llms.txt** (`app/llms.txt/route.ts`): force-static route composed from `messages/en.json` + `lib/constants.ts` so it can't drift from site copy. English-only by design (AI engines cite English pages; +122% ChatGPT citations for /en/ sites). Format follows llmstxt.org: free markdown (product comparison, buyer Q&A) before the first H2; H2 sections are strict link lists.
- **JSON-LD**: Organization (@id `/#organization`, enriched with brand → Beat Breeze, knowsAbout, slogan, availableLanguage) + WebSite in one @graph on every page (`app/[locale]/layout.tsx`); Service + BreadcrumbList on `/soundtrack-your-brand` and `/beat-breeze` layouts; BreadcrumbList on `/licensing`; Service + BreadcrumbList on all 12 solutions pages (pre-existing, `lib/industry-metadata.tsx`).
- **Visible FAQ + FAQPage schema**: `/soundtrack-your-brand`, `/beat-breeze` and `/licensing` each carry a visible FAQ accordion (`components/sections/FaqSection.tsx`, translation namespaces `soundtrackPage.redesign.faq`, `beatBreezePage.redesign.faq`, `licensingPage.faq`) plus FAQPage JSON-LD emitted in the page layout from the same keys. Answers stay mounted in the server-rendered HTML (CSS-only collapse) so non-JS AI crawlers read them; FAQPage schema must always mirror visible on-page Q&A (Google policy) — never add it to a page without a visible FAQ.
- **Known gaps (deliberate/pending)**: no public pricing in HTML (quotation-based business model — AI engines cannot cite prices); `/music-design` is a retired page that redirects to `/quotation` (correctly absent from sitemap).
- **AI crawlers do not render JavaScript** (Gemini via Googlebot is the only exception): any fact AI should know must be in server-rendered HTML, never behind client-only toggles/accordions.
