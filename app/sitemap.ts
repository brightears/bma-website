import { MetadataRoute } from 'next';
import { locales, defaultLocale, Locale } from '@/lib/i18n-config';

const BASE_URL = 'https://bmasiamusic.com';

// Define all pages with their metadata
const pages = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1.0 },
  { path: '/soundtrack-your-brand', changeFrequency: 'monthly' as const, priority: 0.95 },
  { path: '/soundtrack-trial', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/beat-breeze', changeFrequency: 'monthly' as const, priority: 0.95 },
  { path: '/how-it-works', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/licensing', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/about', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/quotation', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/book-demo', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/privacy', changeFrequency: 'yearly' as const, priority: 0.3 },
  { path: '/cookies', changeFrequency: 'yearly' as const, priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly' as const, priority: 0.3 },
  { path: '/solutions/hotels', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/solutions/restaurants', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/solutions/retail', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/solutions/bars', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/spas', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/cafes', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/malls', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/gyms', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/medical', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/offices', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/showrooms', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/solutions/events', changeFrequency: 'monthly' as const, priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  // Generate sitemap entries for all pages in all locales
  const sitemapEntries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    for (const locale of locales) {
      // Build the URL for this locale
      const url = `${BASE_URL}/${locale}${page.path}/`;

      // Build alternates object with hreflang for all locales
      const languages: Record<string, string> = {};
      for (const altLocale of locales) {
        languages[altLocale] = `${BASE_URL}/${altLocale}${page.path}/`;
      }
      // Add x-default pointing to English version
      languages['x-default'] = `${BASE_URL}/${defaultLocale}${page.path}/`;

      sitemapEntries.push({
        url,
        lastModified,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages,
        },
      });
    }
  }

  for (const slug of ['music-lab', 'first-song']) {
    sitemapEntries.push({ url: BASE_URL + '/en/' + slug + '/', lastModified, changeFrequency: 'monthly', priority: 0.7 });
  }
  return sitemapEntries;
}
