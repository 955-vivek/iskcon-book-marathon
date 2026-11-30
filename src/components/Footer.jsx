import { siteConfig } from '../config/siteConfig.js';
import useSectionNav from '../hooks/useSectionNav.js';
import styles from './Footer.module.css';

export default function Footer() {
  const goToSection = useSectionNav();
  const { email, whatsapp, instagram } = siteConfig.contact;
  const hasAnyContact = Boolean(email || whatsapp || instagram);
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div>
          <h3 className={styles.title}>{siteConfig.name}</h3>
          <p className={styles.muted}>{siteConfig.disclaimer}</p>
        </div>

        <div>
          <h4 className={styles.heading}>Navigate</h4>
          <ul className={styles.list}>
            {siteConfig.navLinks.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => goToSection(link.id)}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={styles.heading}>Contact</h4>
          {hasAnyContact ? (
            <ul className={styles.list}>
              {email && (
                <li>
                  <a href={`mailto:${email}`}>Email</a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              {instagram && (
                <li>
                  <a href={instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          ) : (
            <p className={styles.muted}>Contact details will be added soon.</p>
          )}
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p className={styles.privacy}>
          <strong>Privacy notice:</strong> {siteConfig.privacyNotice}
        </p>
        <p className={styles.copy}>
          &copy; {year} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}