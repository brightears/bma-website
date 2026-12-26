# Site history

Moved out of `CLAUDE.md` on 26 Dec 2026. Newer changes are in Git.

## Recent Changes

### Aug 11, 2026
- **Visible FAQ sections + FAQPage JSON-LD** on `/soundtrack-your-brand` (8 Q&A), `/beat-breeze` (8) and `/licensing` (7). New shared `components/sections/FaqSection.tsx` accordion (accent-themeable per page, answers always in SSR HTML, CSS grid-rows collapse, WAI-ARIA accordion semantics). Content grounded in existing site copy and the llms.txt buyer Q&A; translated to all 8 locales via 7 parallel Opus translator subagents; FAQPage schema emitted in each page layout from the same translation keys.

### Apr 10–11, 2026
- **Massive i18n expansion — ~900 leaf keys × 8 locales** (~7,200 translated strings total). Added `homePage`, `licensingPage`, `howItWorksPage`, `quotationPage`, `soundtrackPage`, `beatBreezePage`, `industryData`, `industryTemplate` namespaces. Refactored all page components to use `useTranslations()`. Delivered via parallel Opus 4.6 translator subagents (7 per page, validated for structure parity before merge). Commits: `d24314b`, `e249ecf`, `7e67fde`, `e1ec23e`.
- **New product pages**: `/[locale]/soundtrack-your-brand` and `/[locale]/beat-breeze`. Full editorial pages with hero, value props, features, integrations, licensing clarity, devices, trial, support, FAQ, final CTA.
- **Homepage rewire**: "Explore Soundtrack" / "Explore Beat Breeze" buttons now link to the new product pages (commit `d5d8a53`). Added both to `sitemap.ts` with 0.95 priority.
- **Full solutions/industry system**: `IndustryPageTemplate` now takes a typed `IndustryConfig` prop and reads all content from `industryData.<slug>` translations. `lib/industry-data.ts` simplified to a config map of non-translatable bits (images, counts). 12 pages (hotels, restaurants, retail, bars, spas, cafes, malls, gyms, medical, offices, showrooms, events).
- **Mobile nav React Portal fix** (commit `c903037`): Root cause was `position:fixed` nav panel inside `position:fixed` header with framer-motion transforms — iOS Safari dropped the background paint. Fixed by rendering the panel via `createPortal(menu, document.body)` with an SSR-safe `isMounted` gate. See "Mobile Full-Screen Modals / Drawers" section above for the pattern.
- **Footer i18n**: Privacy Policy, Cookie Policy, Terms of Service, "All rights reserved" translated across all 8 locales.

### Jan 24, 2025
- **Added progressive profiling / lead capture**: Website chat now detects when AI collects customer email (e.g., "Got it, I've noted john@example.com") and sends lead notification to `bma_messenger_hub`. Patterns handle curly/straight apostrophes. Files: `ChatContext.tsx`, `app/api/chat-lead-capture/route.ts`.
- **Added WhatsApp escalation acknowledgment**: When WhatsApp customer is escalated, they immediately receive a message setting time expectations (different for business hours vs after hours). Prevents customers waiting in silence. File: `bma_messenger_hub/src/index-simple.js`.
- **ElevenLabs agent prompt v2.9**: Multiple fixes - clearer pricing table, "soundtrack" recognition, one-question rule with forbidden patterns, fixed double escalation message.
- **Replaced redundant quick action topics**: Changed "Get pricing" → "Compare solutions" (Layers icon) and "Book a demo" → "How licensing works" (FileText icon). These educational topics complement rather than duplicate the main CTA buttons ("Get a Quote" / "Book Free Demo"). Updated all 8 translation files.

### Jan 23, 2025
- **Added AI Chat Interface (HeroChat)**: Prominent AI chat powered by ElevenLabs in Hero section. Features text input, expandable message panel, and multilingual support. Uses same agent as WhatsApp (`agent_8501kesasj5fe8b8rm6nnxcvn4kb`). Components: `components/chat/` (HeroChat, ChatInput, ChatMessages, QuickActions). Translations added to all 8 language files.
- **UX Refinement - Quick Actions Inside Chat Panel**: Moved quick action buttons from hero section into chat panel to eliminate redundancy with main CTAs ("Get a Quote" / "Book Free Demo"). Quick actions now appear as welcome message when user focuses on chat input. Matches industry patterns (Intercom/Drift/HubSpot).
- **Added Render MCP Server**: Configured Render API access via MCP for deployment monitoring. Command: `claude mcp add --transport http render https://mcp.render.com/mcp --header "Authorization: Bearer <API_KEY>"`

### Jan 10, 2025
- **Added Apollo.io website tracker**: Integrated Apollo.io visitor tracking script for lead identification. Script added to `app/[locale]/layout.tsx` with preconnect hint for faster loading.

### Jan 3, 2025
- **Fixed Beat Breeze platform availability**: Removed iOS from Beat Breeze platforms in `ProductCards.tsx`. Beat Breeze is only available on Android and Windows. Soundtrack Your Brand remains on iOS, Android, and Windows.

### Jan 2, 2025
- **Fixed mobile language switcher**: Dropdown was cut off on iPhone when opened at bottom of mobile menu. Added `openDirection` prop to `LanguageSwitcher.tsx` - desktop opens downward (default), mobile opens upward. All 8 languages now visible on mobile.
