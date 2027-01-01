'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Check, Play } from 'lucide-react';

const points = ['suppliers', 'approval', 'price'] as const;

/** In-Store Ads, right under the hero: what a store plays, drawn as one queue.
 *  The song stops, the approved ad plays, the same song goes on. The film
 *  takes the queue's place on request, so nothing of it loads before. */
export function InStoreAdsPromo() {
  const locale = useLocale();
  const t = useTranslations('homePage.inStoreAds');
  const [film, setFilm] = useState<'wide' | 'upright' | null>(null);

  return (
    <section id="in-store-ads" aria-labelledby="in-store-ads-title" className="scroll-mt-20 border-y border-white/[0.08] bg-[#0b1423] px-6 py-20 sm:px-10 md:py-28 lg:px-16">
      <div className="mx-auto max-w-[1320px]">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
          <div>
            <p className="bma-kicker">{t('name')}</p>
            <h2 id="in-store-ads-title" className="bma-section-title mt-5 text-balance text-white">{t('title')}</h2>
            <p className="bma-lede mt-6 max-w-xl text-pretty">{t('body')}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={`/${locale}/book-demo?source=in-store-ads`} className="bma-button-primary px-7">{t('demo')}</Link>
              <a href="/presentations/in-store-ads.html" target="_blank" rel="noopener" className="bma-text-link min-h-12">
                {t('presentation')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {film ? (
            <video
              // The button that had the focus is gone: the film takes it over.
              ref={(video) => video?.focus({ preventScroll: true })}
              src={`/presentations/in-store-ads-${film}.mp4`}
              className={`w-full bg-black ${film === 'upright' ? 'aspect-[9/16]' : 'aspect-video'}`}
              aria-label={t('film')}
              controls
              autoPlay
              playsInline
            />
          ) : (
            <div>
              <ol>
                <Song title={t('queue.music')} text={t('queue.pauses')} />
                <li className="grid grid-cols-[5.5rem_1fr] bg-[#064a50] text-white sm:grid-cols-[8rem_1fr]">
                  <span className="grid place-items-center bg-[#6fe9dc] text-2xl font-semibold tabular-nums tracking-tight text-[#06343a] sm:text-3xl">0:16</span>
                  <div className="px-5 py-6 sm:px-8 sm:py-8">
                    <p className="bma-subsection-title">{t('queue.ad')}</p>
                    <p className="mt-2 text-white/80">{t('queue.adFrom')}</p>
                    <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#6fe9dc] px-4 py-2 text-sm font-semibold text-[#06343a]">
                      <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                      {t('queue.approved')}
                    </p>
                  </div>
                </li>
                <Song title={t('queue.music')} text={t('queue.continues')} />
              </ol>
              <button
                type="button"
                onClick={() => setFilm(window.matchMedia('(max-width: 639px)').matches ? 'upright' : 'wide')}
                className="bma-button-secondary mt-5"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" /> {t('film')}
              </button>
            </div>
          )}
        </div>

        <ul className="mt-14 grid gap-x-12 gap-y-8 md:grid-cols-3 lg:mt-20">
          {points.map((key) => (
            <li key={key}>
              <h3 className="text-lg font-semibold text-white">{t(`points.${key}.title`)}</h3>
              <p className="mt-2 text-pretty leading-7 text-white/60">{t(`points.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Song({ title, text }: { title: string; text: string }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr] items-center bg-white/[0.07] sm:grid-cols-[8rem_1fr]">
      <span className="relative block aspect-square">
        <Image src="/images/covers/cafe-jazz-singers.webp" alt="" fill sizes="128px" className="object-cover" />
      </span>
      <div className="px-5 py-3 sm:px-8">
        <p className="text-xl font-semibold text-white">{title}</p>
        <p className="mt-1 text-white/60">{text}</p>
      </div>
    </li>
  );
}
