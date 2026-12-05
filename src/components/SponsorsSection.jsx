import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchVerifiedSponsors } from '../services/sponsorshipService.js';
import SponsorCard from './SponsorCard.jsx';
import styles from './SponsorsSection.module.css';

export default function SponsorsSection() {
  const [sponsors, setSponsors] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetchVerifiedSponsors()
      .then((rows) => {
        if (!cancelled) {
          setSponsors(rows);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const topSponsors = sponsors.slice(0, 3);

  function handleTrackScroll() {
    const track = trackRef.current;
    if (!track || topSponsors.length === 0) return;
    const step = track.scrollWidth / topSponsors.length;
    if (step <= 0) return;
    const nextIdx = Math.min(
      topSponsors.length - 1,
      Math.max(0, Math.round(track.scrollLeft / step))
    );
    setActiveIndex(nextIdx);
  }

  function scrollToCard(index) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[index];
    if (card) {
      card.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }

  if (!loaded) {
    return null;
  }

  return (
    <section id="sponsors" className="section section-alt">
      <div className="container">
        <header className={styles.header}>
          <span className="eyebrow">With Gratitude</span>
          <h2 className={styles.heading}>Our Sponsors</h2>
          <p className={styles.subtitle}>
            With gratitude to everyone helping share the timeless wisdom of
            Bhagavad Gita.
          </p>
        </header>

        {topSponsors.length === 0 ? (
          <div className={styles.empty}>
            <p>
              Verified sponsors will be acknowledged here once their
              contributions are confirmed.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={trackRef}
              className={styles.carousel}
              onScroll={handleTrackScroll}
            >
              {topSponsors.map((sponsor) => (
                <SponsorCard
                  key={sponsor.id}
                  sponsor={sponsor}
                  className={styles.carouselCard}
                />
              ))}
            </div>

            {topSponsors.length > 1 && (
              <div
                className={styles.dots}
                role="tablist"
                aria-label="Sponsor cards"
              >
                {topSponsors.map((sponsor, idx) => (
                  <button
                    key={sponsor.id}
                    type="button"
                    role="tab"
                    aria-selected={activeIndex === idx}
                    aria-label={`View ${sponsor.fullName}`}
                    className={`${styles.dot} ${
                      activeIndex === idx ? styles.dotActive : ''
                    }`}
                    onClick={() => scrollToCard(idx)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        <div className={styles.actions}>
          <Link to="/sponsors" className={`btn btn-outline ${styles.viewAllBtn}`}>
            <span>View All Sponsors</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
