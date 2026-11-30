import { siteConfig } from '../config/siteConfig.js';
import styles from './Mission.module.css';

function renderWithEditHighlight(text) {
  const parts = text.split(/(\[Edit[^\]]*\])/gi);
  return parts.map((part, i) =>
    /^\[Edit[^\]]*\]$/i.test(part) ? (
      <mark key={i} className="edit-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function Mission() {
  const { mission } = siteConfig;

  return (
    <section id="mission" className="section section-alt">
      <div className={`container ${styles.layout}`}>
        <div className={styles.intro}>
          <span className="eyebrow">Our Mission</span>
          <h2>{mission.heading}</h2>
          {mission.paragraphs.map((paragraph, index) => (
            <p key={index} className={styles.paragraph}>
              {renderWithEditHighlight(paragraph)}
            </p>
          ))}
        </div>

        <div className={styles.cards}>
          {mission.pillars.map((pillar, index) => (
            <article key={pillar.title} className={`card ${styles.card}`}>
              <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
              <h3>{pillar.title}</h3>
              <p>{renderWithEditHighlight(pillar.text)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}