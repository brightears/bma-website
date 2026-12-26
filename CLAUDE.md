# BMAsia Website Project

## Project Overview
Modern website rebuild for BMAsia (bmasiamusic.com) - a B2B background music solutions provider founded in 2002. Migrated from WordPress/Elementor to Next.js, deployed on Render.

**Status**: Live at https://bmasiamusic.com (production)

**Goal**: Create a premium, animated website that outshines competitors with modern design and smooth interactions.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **i18n**: next-intl (8 languages)
- **Forms**: React Hook Form + API routes + Prisma + Email notifications
- **Database**: PostgreSQL (via Prisma ORM)
- **Icons**: Lucide React
- **Deployment**: Render
- **Repository**: https://github.com/brightears/bma-website.git

## Brand Guidelines

### Colors
```
Primary Orange:  #EFA634
Dark Background: #0f0f0f
Navy:            #1a1a2e
White:           #ffffff
```

### Typography
- Font: Inter or Plus Jakarta Sans
- Headings: Bold, large (text-4xl to text-6xl)
- Body: Regular (text-base to text-lg)

### Tagline
"Wherever Music Matters"

### Headline
"Craft the Perfect Atmosphere"

### Product Taglines
- **Soundtrack Your Brand**: "Premium Music Solution"
- **Beat Breeze**: "Essential Solution"

### Copywriting Standards
- Use contractions naturally ("we'll" not "we will")
- Avoid overusing "atmosphere" - alternate with "ambiance", "environment", "space"
- No ampersands in body copy (use "and")
- Positive framing ("Enhancing" not "Embellishing")
- Professional but approachable tone
- Treat underlying generative-music engines as private implementation details; use "BMAsia music creation module" in public copy

## Common Commands
```bash
npm run dev                      # Start development server
NODE_ENV=production npm run build # Build for production (outputs to /out)
npm run lint                     # Run ESLint
npm run start                    # Start production server (if not static)
```

**Note**: Use `NODE_ENV=production` prefix for builds to avoid Next.js 16 global-error prerender issue.

## Project Structure
```
bma_website/
├── app/
│   ├── layout.tsx          # Minimal root layout
│   ├── [locale]/           # Locale-based routing
│   │   ├── layout.tsx      # Main layout (header/footer/i18n provider)
│   │   ├── page.tsx        # Landing page (/en/, /th/, etc.)
│   │   ├── how-it-works/   # /[locale]/how-it-works
│   │   ├── licensing/      # /[locale]/licensing
│   │   └── quotation/      # /[locale]/quotation
│   └── api/                # API routes (forms)
├── components/
│   ├── layout/             # Header, Footer, LanguageSwitcher
│   ├── sections/           # Page sections (Hero, Products, etc.)
│   ├── chat/               # AI Chat interface (HeroChat, ChatInput, etc.)
│   ├── forms/              # InquiryForm, QuotationForm
│   └── ui/                 # Reusable UI (Button, Card, Input)
├── lib/
│   ├── constants.ts        # Colors, URLs, form IDs
│   └── i18n-config.ts      # Locale configuration
├── messages/               # Translation files
│   ├── en.json             # English (default)
│   ├── th.json             # Thai
│   ├── vi.json             # Vietnamese
│   └── ...                 # Other languages
├── middleware.ts           # Language detection middleware
├── i18n.ts                 # next-intl configuration
└── public/
    └── images/             # Static assets
```

## Pages Overview

| Route | Page | Key Sections |
|-------|------|--------------|
| `/[locale]/` | Landing | Hero, The Problem, Two Solutions, Industries grid, Final CTA |
| `/[locale]/soundtrack-your-brand` | Product | SYB features, AI integrations, licensing, devices, trial, support, FAQ |
| `/[locale]/beat-breeze` | Product | BB all-inclusive licensing, features, platforms, white-label, FAQ |
| `/[locale]/how-it-works` | Process | 4-step methodology, stats, Benefits, CTA |
| `/[locale]/licensing` | Education | 3 license types, Streaming warning, SYB vs BB comparison |
| `/[locale]/quotation` | Form | Quotation request form |
| `/[locale]/music-design` | Tool | Iframe → bmasia_music_brief Render app (separate repo at ~/bmasia_music_brief) |
| `/[locale]/solutions/[industry]` | Industry | 12 pages (hotels, restaurants, retail, bars, spas, cafes, malls, gyms, medical, offices, showrooms, events) via IndustryPageTemplate + industryData translations |

## Topic files

These load by themselves when you open a matching file. For a question or a plan, read the file first.

| Topic | File |
|---|---|
| Any visible text: 8 languages, all of it in `messages/*.json` | `.claude/rules/translations.md` |
| Images and client logos | `.claude/rules/images-and-logos.md` |
| Website chat | `.claude/rules/website-chat.md` |
| Google, AI search, sitemap, structured data | `.claude/rules/search-and-ai-visibility.md` |
| What changed up to August 2026 | `docs/site-history.md` |

New or changed text goes into all 8 languages. Product names and "BMAsia" stay in English.

## Forms

Both forms use API routes with Prisma (database) + email notifications. Honeypot spam protection and rate limiting included.

### Music Inquiry Form (Contact Section)
- **Fields**: Name, Company, Email, Message
- **API Route**: `app/api/inquiry/route.ts`
- **Component**: `components/forms/InquiryForm.tsx`

### Quotation Request Form (/quotation page)
- **Fields**: First Name, Last Name, Email, Country, Company Name, Company Address, Preferred Solution (dropdown), Number of Zones
- **API Route**: `app/api/quotation/route.ts`
- **Component**: `components/forms/QuotationForm.tsx`

## Design Patterns

### Section Container
```tsx
<section className="py-16 md:py-24 px-4 md:px-8 lg:px-16">
  <div className="max-w-7xl mx-auto">
    {/* Content */}
  </div>
</section>
```

### Scroll Reveal Animation
```tsx
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-100px" }}
  transition={{ duration: 0.6, ease: "easeOut" }}
>
  {children}
</motion.div>
```

### Orange Button
```tsx
<button className="bg-[#EFA634] hover:bg-[#d99530] text-white px-6 py-3 rounded-lg font-semibold transition-colors">
  {children}
</button>
```

### Header Behavior
- **Not scrolled**: Subtle gradient (`from-brand-dark/70 to-transparent`) for logo visibility
- **Scrolled**: Solid dark background with blur (`bg-brand-dark/95 backdrop-blur-md`)

### Mobile Full-Screen Modals / Drawers (CRITICAL — iOS Safari safe pattern)
**NEVER** render a `position: fixed` full-screen modal inside another `position: fixed` parent (e.g. inside the Header) if a child uses `transform` (e.g. framer-motion animations). iOS Safari has well-documented bugs where the background paint drops on the inner fixed element under this nesting. Symptom: panel renders transparent, page content bleeds through during the animation.

**Correct pattern: React Portal to `document.body`**
```tsx
import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';

const [isMounted, setIsMounted] = useState(false);
useEffect(() => { setIsMounted(true); }, []); // SSR-safe gate

return (
  <header>
    {/* nav bar */}
    {isMounted && createPortal(
      <AnimatePresence>
        {isOpen && <motion.div className="fixed ...">{/* modal */}</motion.div>}
      </AnimatePresence>,
      document.body
    )}
  </header>
);
```

Applied to mobile nav menu in `components/layout/Header.tsx` (commit c903037, 11.04.2026). Same pattern required for any future drawer/modal/overlay in the site. Full details in the BMAsia-Emails memory file `reference_ios_safari_fixed_bugs.md`.
- Transition: 300ms smooth animation between states

## How a change goes live

1. Work on a branch in its own worktree and open a pull request against `main`.
2. This repository has no automatic checks yet. Before asking for a merge, run `npm run lint` and
   `NODE_ENV=production npm run build` once, so a broken build shows before the merge.
3. Norbert approves each merge. **Merging to `main` puts the site live**, so never push to `main`.
4. After the deploy, check the page on https://bmasiamusic.com, on a phone size too.

This repository is public: no passwords, keys or customer data in files, commits or pull requests.

### DNS Configuration
- **Domain**: bmasiamusic.com (managed at GoDaddy)
- **A Record**: `@` → `216.24.57.1` (Render)
- **CNAME**: `www` → `bmasia-website.onrender.com`
- **Email**: Stays on GoDaddy (Google Workspace)

## Environment Variables
Production environment variables are configured on Render dashboard.

## Sub-Agents Available
- **component-builder**: Create React components with TypeScript/Tailwind/Framer Motion
- **code-reviewer**: Review code for quality, accessibility, performance
- **seo-auditor**: Audit pages for SEO, performance, accessibility
- **test-writer**: Generate comprehensive tests for components, API routes, forms (Vitest/Jest + Testing Library)
- **performance-auditor**: Analyze bundle size, Core Web Vitals, image optimization, render performance

## Key Integrations
- **ElevenLabs Conversational AI**: AI chat in Hero section
  - Agent ID: `agent_8501kesasj5fe8b8rm6nnxcvn4kb`
  - Component: `components/chat/HeroChat.tsx`
  - Same agent handles both website and WhatsApp
  - Escalation flows to Google Chat (via bma_messenger_hub)
- **Calendly**: Popup widget (not inline embed) - works on mobile/incognito
  - URL: `https://calendly.com/bmasia/sound-innovations`
  - Component: `components/sections/CalendlyEmbed.tsx`
- **Google Tag Manager**: GT-WRDQZP6W
- **Apollo.io**: Website visitor tracking for lead identification
  - AppId: `691d948496127f0021ef7728`
  - Location: `app/[locale]/layout.tsx` (inline script in `<head>`)
  - Dashboard: https://app.apollo.io
- **Google Search Console**: Sitemap submitted, 32 pages discovered (8 locales × 4 pages)
- **Database**: PostgreSQL on Render (form submissions stored via Prisma)
- **Email**: Notifications sent via configured email service
