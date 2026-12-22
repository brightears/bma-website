import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import { ArrowUpRight, Play } from 'lucide-react';
import { SITE } from '@/lib/constants';
import { occasions, isCountdown, firstSongUrl } from '@/lib/music-lab';
import styles from './lab.module.css';

export const dynamic = 'force-dynamic';

const title = 'Music Lab';
const description = 'Try three openings by ear and make a cue sheet for the person who presses play at your next event.';
const url = SITE.url + '/en/music-lab/';
const images = [SITE.url + '/music-lab/events.jpg'];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title: 'BMAsia Music Lab', description, url, images },
  twitter: { card: 'summary_large_image', title, description, images },
};

export default async function MusicLab({ params }: { params: Promise<{ locale: string }> }) {
  if ((await params).locale !== 'en') redirect('/en/music-lab/');
  const countdown = isCountdown(Date.now());
  return (
    <article className={styles.lab}>
      <section className={styles.hero}>
        <Image priority unoptimized width={900} height={1125} className={styles.photo} src="/music-lab/toast.webp" alt="A microphone meets a champagne glass in a toast. AI illustration." />
        <div className={styles.copy}>
          <p className="bma-label">BMAsia Music</p>
          <h1 className="bma-page-title">Music Lab<span>.</span></h1>
          <p className="bma-lede">A host puts down the microphone. Someone presses play. How long would you leave between the two?</p>
          <a href={firstSongUrl} className={styles.cta}><Play size={16} fill="currentColor" aria-hidden />Try The First Song</a>
          <p className="bma-body-small">Three Beat Breeze tracks. One cue sheet for your team.</p>
        </div>
      </section>
      <section className={styles.programme} aria-labelledby="occasions">
        <div>
          <h2 className="bma-section-title" id="occasions">What’s on<br />at your venue?</h2>
          <p className="bma-body">Pick a moment to rehearse. Try the same three openings straight on the cue and again after a pause. Save the one you’d use.</p>
        </div>
        <div>
          {countdown && <a href={firstSongUrl} className={styles.season}><span>New Year’s Eve<small>Rehearse the countdown to 2027</small></span><ArrowUpRight aria-hidden /></a>}
          {occasions.map(({ key, name, prompt }) => (
            <a key={key} href={firstSongUrl + '?event=' + key}>
              <span>{name}<small>{prompt}</small></span><ArrowUpRight aria-hidden />
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
