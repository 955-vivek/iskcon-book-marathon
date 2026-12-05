import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchVerifiedSponsors } from '../services/sponsorshipService.js';
import SponsorCard from '../components/SponsorCard.jsx';
import Loader from '../components/Loader.jsx';
import styles from './SponsorsPage.module.css';

export default function SponsorsPage() {
  const [sponsors, setSponsors] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchVerifiedSponsors()
      .then((rows) => {
        if (!cancelled) {
          setSponsors(rows);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="section section-alt">
      <div className="container">
        <div className={styles.topNav}>
          <Link to="/" className="btn btn-outline">
            &larr; Back to Home
          </Link>
        </div>

        <header className={styles.header}>
          <span className="eyebrow">Supporters Directory</span>
          <h1 className={styles.heading}>Our Sponsors</h1>
          <p className={styles.subtitle}>
            Every contribution helps bring the wisdom of Bhagavad Gita to more
            people.
          </p>
        </header>

        {status === 'loading' && <Loader label="Loading sponsors..." />}

        {status === 'error' && (
          <div className={styles.message} role="alert">
            We could not load the sponsors directory right now. Please try again
            shortly.
          </div>
        )}

        {status === 'ready' && sponsors.length === 0 && (
          <div className={styles.empty}>
            <h3>Verified sponsors will appear here</h3>
            <p>
              Once sponsorships are verified by our team, supporters will be
              acknowledged here with gratitude.
            </p>
          </div>
        )}

        {status === 'ready' && sponsors.length > 0 && (
          <div className={styles.grid}>
            {sponsors.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
