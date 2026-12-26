---
paths:
  - "messages/**"
  - "i18n.ts"
  - "lib/i18n-config.ts"
  - "middleware.ts"
  - "components/layout/LanguageSwitcher.tsx"
---

## Internationalization (i18n)

### Supported Languages
| Code | Language | Region |
|------|----------|--------|
| `en` | English | Default (all other countries) |
| `th` | Thai | Thailand |
| `vi` | Vietnamese | Vietnam |
| `ms` | Malay | Malaysia |
| `id` | Indonesian | Indonesia |
| `ko` | Korean | South Korea |
| `ja` | Japanese | Japan |
| `zh` | Simplified Chinese | China, Singapore |

### URL Structure
All pages use locale prefix: `/en/`, `/th/`, `/vi/`, etc.
- Homepage: `bmasiamusic.com/en/`
- Subpages: `bmasiamusic.com/th/how-it-works/`

### Language Detection
1. URL locale prefix (explicit user choice)
2. Cookie preference (returning visitors)
3. Accept-Language header (browser preference)
4. Default to English

### Key Files
- `lib/i18n-config.ts` - Locale configuration and language mapping
- `i18n.ts` - next-intl request configuration
- `middleware.ts` - Language detection and routing
- `messages/*.json` - Translation files (~200 strings each)
- `components/layout/LanguageSwitcher.tsx` - Language dropdown

### Adding Translations
1. Create/edit `messages/[locale].json`
2. Use same structure as `messages/en.json`
3. Product names stay in English (Soundtrack Your Brand, Beat Breeze)

### Using Translations in Components
```tsx
'use client';
import { useTranslations } from 'next-intl';

export function MyComponent() {
  const t = useTranslations('sectionName');
  return <h1>{t('title')}</h1>;
}
```

### Status (Updated Apr 11, 2026)
- **Infrastructure**: Complete (next-intl v4.6.1)
- **All 8 languages**: Complete (~900 leaf keys per locale file — grew from ~200 after Apr 10-11 translation wave)
- **Component integration**: Complete — all pages use `useTranslations()`
- **Page translation coverage**: Homepage, Licensing, How It Works, Quotation, Soundtrack Your Brand, Beat Breeze, Footer, all 12 solutions/industry pages via IndustryPageTemplate
- **Form translations**: Complete (InquiryForm, QuotationForm)
- **SEO metadata**: Translated titles, descriptions, OG tags per locale
- **Sitemap**: Dynamic with hreflang alternates (includes SYB + BB pages)
- **Mobile language switcher**: Dropdown opens upward on mobile; rendered via Portal
- **Translation pattern**: Each major page has its own top-level namespace (e.g. `homePage`, `licensingPage`, `soundtrackPage`, `beatBreezePage`, `howItWorksPage`, `quotationPage`, `industryData`, `industryTemplate`). Brand names (Soundtrack Your Brand, Beat Breeze, BMAsia), research author names, and technical acronyms always kept in English.

### Translator workflow
When adding new translated content:
1. Add the English keys to `messages/en.json` under a namespace
2. Export just the new block to `/tmp/translation_source_<name>.json`
3. Launch 7 parallel Opus 4.6 subagents (one per locale: th, vi, ms, id, ko, ja, zh) with strict rules about preserving structure, protecting brand names, and handling concatenated sentence fragments (`title` + `titleHighlight` etc.)
4. Validate structure parity via Python, then merge into `messages/{locale}.json` files
5. Refactor the page component to use `useTranslations('namespace')`
