import { siteConfig } from '../config/siteConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import useSectionNav from '../hooks/useSectionNav.js';
import styles from './Hero.module.css';

export default function Hero() {
  const goToSection = useSectionNav();
  const { hero } = siteConfig;

  return (
    <section id="home" className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={`${styles.content} fade-up`}>
          <span className="eyebrow">{siteConfig.name}</span>
          <h1 className={styles.headline}>{hero.headline}</h1>
          <p className={styles.text}>{hero.text}</p>

          <div className={styles.actions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => goToSection('sponsor')}
            >
              {hero.primaryCta}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => goToSection('mission')}
            >
              {hero.secondaryCta}
            </button>
          </div>

          <ul className={styles.chips}>
            <li>Sponsor</li>
            <li>Pay by UPI</li>
            <li>See the distribution</li>
          </ul>
        </div>

        <div className={styles.visual}>
          <div className={styles.glow} />
          <div className={styles.ring} />

          <div className={styles.book}>
            <div className={styles.spine} />
            <img
              src={assetUrl(siteConfig.gitaCoverPath)}
              alt="Bhagavad Gita cover"
              className={styles.cover}
              width="300"
              height="420"
            />
            <div className={styles.pages} />
          </div>

          <p className={styles.caption}>Bhagavad Gita As It Is</p>
        </div>
      </div>
    </section>
  );
}
