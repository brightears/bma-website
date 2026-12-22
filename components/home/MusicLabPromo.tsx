'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { changeover, isCountdown, firstSongUrl } from '@/lib/music-lab';
import styles from './MusicLabPromo.module.css';

function subscribe(update: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const sync = () => {
    clearTimeout(timer);
    update();
    const remaining = changeover - Date.now();
    if (remaining > 0) timer = setTimeout(sync, Math.min(remaining, 60_000));
  };
  sync();
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('pageshow', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}

// Do not embed an expiring offer in the static homepage or its cache.
export function MusicLabPromo() {
  const visible = useSyncExternalStore(subscribe, () => isCountdown(Date.now()), () => false);
  useEffect(() => {
    if (visible && location.hash === '#first-song') {
      document.getElementById('first-song')?.scrollIntoView({ behavior: 'instant' });
    }
  }, [visible]);
  if (!visible) return null;

  return (
    <section id="first-song" aria-labelledby="first-song-title" className={styles.promo}>
      <div className={styles.inner}>
        <Image src="/music-lab/cherry.webp" alt="" className={styles.art} width={900} height={1125} unoptimized />
        <div className={styles.text}>
          <Link href="/en/music-lab/" className="bma-label">BMAsia Music Lab ↗</Link>
          <h2 className="bma-section-title" id="first-song-title">The first song<br />of <em>2027.</em></h2>
          <p className="bma-lede">The countdown ends. What plays next at your place?</p>
          <a className={styles.cta} href={firstSongUrl}>Rehearse midnight <ArrowRight size={19} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
