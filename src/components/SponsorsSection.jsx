import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchVerifiedSponsors } from '../services/sponsorshipService.js';
import SponsorCard from './SponsorCard.jsx';
import styles from './SponsorsSection.module.css';

function GoldenLotus() {
  return (
    <svg
      width="32"
      height="24"
      viewBox="0 0 36 26"
      fill="none"
      stroke="#C9A66B"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 3C15.2 8.5 14.5 14 18 20C21.5 14 20.8 8.5 18 3Z" fill="rgba(201, 166, 107, 0.22)" />
      <path d="M10.5 6.5C9.5 12.2 11.8 17.2 17.5 20.2C15.5 14.2 13.8 10 10.5 6.5Z" fill="rgba(201, 166, 107, 0.16)" />
      <path d="M25.5 6.5C26.5 12.2 24.2 17.2 18.5 20.2C20.5 14.2 22.2 10 25.5 6.5Z" fill="rgba(201, 166, 107, 0.16)" />
      <path d="M4.5 12.5C6.5 17.5 11.2 20.5 18 21.5C13.5 18 9.2 15 4.5 12.5Z" />
      <path d="M31.5 12.5C29.5 17.5 24.8 20.5 18 21.5C22.5 18 26.8 15 31.5 12.5Z" />
    </svg>
  );
}

function GroupIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
    </svg>
  );
}

function OpenBookIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5A2.5 2.5 0 0 1 22 22V5.5z" />
      <line x1="6" y1="8" x2="9" y2="8" />
      <line x1="6" y1="12" x2="9" y2="12" />
      <line x1="15" y1="8" x2="18" y2="8" />
      <line x1="15" y1="12" x2="18" y2="12" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TempleSilhouette({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 160"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M120 10l3 12h-6l3-12zm0 15c-9 16-24 28-24 52v18h48V77c0-24-15-36-24-52zm-34 74h68v16H86V99zm-44-28l2 10h-4l2-10zm0 13c-6 11-16 20-16 37v14h32v-14c0-17-10-26-16-37zm156-13l2 10h-4l2-10zm0 13c-6 11-16 20-16 37v14h32v-14c0-17-10-26-16-37zM14 126h212v34H14v-34z" />
    </svg>
  );
}

export default function SponsorsSection() {
  const [sponsors, setSponsors] = useState([]);
  const [loaded, setLoaded] = useState(false);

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

  if (!loaded) {
    return null;
  }

  const topSponsors = sponsors.slice(0, 3);
  const publicSponsorCount = sponsors.length;
  const totalGitasSponsored = sponsors.reduce(
    (sum, item) => sum + (Number(item.booksQuantity) || 0),
    0
  );

  return (
    <section id="sponsors" className={styles.section}>
      <TempleSilhouette className={`${styles.templeBg} ${styles.templeLeft}`} />
      <TempleSilhouette className={`${styles.templeBg} ${styles.templeRight}`} />

      <div className={`container ${styles.inner}`}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.lotusRule} aria-hidden="true">
            <span className={styles.ruleLine} />
            <GoldenLotus />
            <span className={styles.ruleLine} />
          </div>
          <span className={styles.eyebrow}>With Gratitude</span>
          <h2 className={styles.heading}>Our Sponsors</h2>
          <p className={styles.subtitle}>
            Together, making the wisdom of Bhagavad Gita accessible to more
            people.
          </p>
        </header>

        {/* Dynamic Statistics Pill */}
        <div className={styles.statsPill} aria-label="Sponsorship statistics">
          <div className={styles.statItem}>
            <span className={styles.statIcon}>
              <GroupIcon />
            </span>
            <div>
              <strong className={styles.statNumber}>
                {publicSponsorCount.toLocaleString('en-IN')}
              </strong>
              <span className={styles.statLabel}>Public Sponsors</span>
            </div>
          </div>

          <span className={styles.statDivider} aria-hidden="true" />

          <div className={styles.statItem}>
            <span className={styles.statIcon}>
              <OpenBookIcon />
            </span>
            <div>
              <strong className={styles.statNumber}>
                {totalGitasSponsored.toLocaleString('en-IN')}
              </strong>
              <span className={styles.statLabel}>Gitas Sponsored</span>
            </div>
          </div>

          <span className={styles.statDivider} aria-hidden="true" />

          <div className={styles.statItem}>
            <span className={styles.statIcon}>
              <TargetIcon />
            </span>
            <div>
              <strong className={styles.statNumber}>1,000</strong>
              <span className={styles.statLabel}>Target Gitas</span>
            </div>
          </div>
        </div>

        {/* Three Sponsor Cards */}
        {topSponsors.length === 0 ? (
          <div className={styles.empty}>
            <p>
              Verified sponsors who opt in for public acknowledgment will appear
              here with gratitude.
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {topSponsors.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
        )}

        {/* View All Sponsors Button */}
        <div className={styles.actions}>
          <Link to="/sponsors" className={styles.viewAllBtn}>
            <span>View All Sponsors</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Decorative Footer */}
        <div className={styles.footerNote}>
          <span className={styles.footerLine} aria-hidden="true" />
          <p>Grateful for your kind support!</p>
          <span className={styles.footerLine} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
