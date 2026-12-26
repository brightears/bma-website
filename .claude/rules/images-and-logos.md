---
paths:
  - "public/images/**"
  - "components/sections/ClientLogos.tsx"
---

## Client Logos Section

### Overview
Subtle "Trusted by industry leaders" section displaying monochrome client logos on the landing page. Located between SmartFeatures and Calendly sections.

### Component
`components/sections/ClientLogos.tsx`

### Current Logos (10 total, 2 rows of 5)
| Logo | File | Industry |
|------|------|----------|
| Accor | accor-seeklogo.png | Hospitality |
| The North Face | The-North-Face-Logo.png | Retail |
| Tim Hortons | tim-hortons-seeklogo.png | F&B |
| DBS | dbs-logo.svg | Finance |
| TUI | TUI_Logo_2016.svg.png | Travel |
| Hyatt | hyatt-seeklogo.png | Hospitality |
| JLL | JLL_logo.svg | Real Estate |
| Hilton | hilton-hotels-seeklogo.png | Hospitality |
| Centara | centara-hotels-resorts-seeklogo.png | Hospitality |
| Minor Hotels | minor-hotels-seeklogo.png | Hospitality |

### Technical Implementation
- **Monochrome Filter**: `filter: 'grayscale(100%) brightness(0) invert(1)'` converts any logo to white
- **Opacity**: 0.5 for subtle appearance
- **Grid**: 5 columns desktop, 3 tablet, 2 mobile
- **Logo Requirements**: MUST have transparent background (solid backgrounds become gray boxes with the invert filter)

### Adding/Replacing Logos
1. Download transparent PNG/SVG from SeekLogo, Wikipedia, or brand press kits
2. Save to `public/images/logos/`
3. Update `CLIENTS` array in `ClientLogos.tsx`
4. Build with `NODE_ENV=production npm run build` (required to avoid Next.js 16 global-error issue)

### Special Case: DBS Logo
The DBS logo has a white star cutout that becomes invisible with the monochrome filter. A custom SVG (`dbs-logo.svg`) was created with the white background polygon removed, so the star appears as a transparent cutout showing the page background.

## Hero & Section Images

### Overview
AI-generated images (Google Gemini) used throughout the site for visual impact. All images optimized to WebP format for performance.

### Image Files (`public/images/`)
| File | Size | Used On | Description |
|------|------|---------|-------------|
| `hero-lounge.webp` | 142 KB | Homepage | Dark hotel lounge with orange ceiling glow |
| `hero-restaurant.webp` | 189 KB | How It Works | Restaurant with amber pendant lights |
| `hero-abstract.webp` | 162 KB | Licensing | Abstract orange soundwave on dark navy |
| `hero-spa.webp` | ~150 KB | Quotation | Luxury spa setting with relaxing atmosphere |
| `about-studio.webp` | 34 KB | Homepage (About) | Music studio control room |
| `product-soundtrack.webp` | 41 KB | Homepage (Products) | Tablet with music interface in restaurant |
| `product-beatbreeze.webp` | 49 KB | Homepage (Products) | Speaker in cafe setting |
| `og-image.jpg` | ~200 KB | Social sharing | Hotel lounge with logo and tagline (1200x630) |

### Implementation Pattern
```tsx
// Hero background with gradient overlay
<Image
  src="/images/hero-lounge.webp"
  alt=""
  fill
  priority
  className="object-cover opacity-60"
  sizes="100vw"
/>
<div className="absolute inset-0 bg-gradient-to-b from-brand-dark/60 via-brand-navy/40 to-brand-dark/80" />
```

### Image Optimization Workflow
1. Generate images via Google Gemini (or other AI tools)
2. Save PNG to `public/images/`
3. Resize with `sips -Z [width] [filename].png` (1920px for hero, 800px for sections)
4. Convert to WebP: `cwebp -q 85 [filename].png -o [filename].webp`
5. Use WebP version in code, keep PNG as backup

### Opacity & Overlay Guidelines
- **Hero images**: 50-60% opacity + gradient overlay for text readability
- **Section images**: Use `aspect-[16/9]` for wide shots, `aspect-[4/3]` for taller
- **Product cards**: Include gradient fade at bottom (`bg-gradient-to-t from-black/60`)

### Hero Image Alt Text
All hero images include descriptive alt text for accessibility:
- Homepage: "Elegant hotel lounge with warm ambient lighting"
- How It Works: "Modern restaurant interior with sophisticated ambiance"
- Licensing: "Abstract sound wave visualization representing music licensing"
- Quotation: "Luxury spa setting with relaxing atmosphere"
