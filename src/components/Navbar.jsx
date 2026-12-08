import { useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import useSectionNav from '../hooks/useSectionNav.js';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const goToSection = useSectionNav();

  function handleNavClick(sectionId) {
    setMenuOpen(false);
    goToSection(sectionId);
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <button
          type="button"
          className={styles.brand}
          onClick={() => handleNavClick('home')}
          aria-label={`${siteConfig.name} home`}
        >
          <img
            src={assetUrl(siteConfig.logoPath)}
            alt={`${siteConfig.name} logo`}
            className={styles.logo}
            width="48"
            height="48"
          />
          <span className={styles.brandText}>{siteConfig.name}</span>
        </button>

        <nav
          id="main-navigation"
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
          aria-label="Main navigation"
        >
          <ul className={styles.links}>
            {siteConfig.navLinks.map((link) => (
              <li key={link.id} className={styles.linkItem}>
                <button
                  type="button"
                  className={styles.link}
                  onClick={() => handleNavClick(link.id)}
                >
                  {link.label}
                </button>
              </li>
            ))}
            <li className={styles.linkItem}>
              <Link
                to="/admin"
                className={styles.link}
                onClick={() => setMenuOpen(false)}
              >
                Admin Login
              </Link>
            </li>
          </ul>

          <button
            type="button"
            className={`btn ${styles.cta}`}
            onClick={() => handleNavClick('sponsor')}
          >
            <span>Sponsor Now</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </nav>

        <button
          type="button"
          className={styles.toggle}
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <span className={`${styles.bar} ${menuOpen ? styles.barTop : ''}`} />
          <span className={`${styles.bar} ${menuOpen ? styles.barMid : ''}`} />
          <span className={`${styles.bar} ${menuOpen ? styles.barBot : ''}`} />
        </button>
      </div>
    </header>
  );
}
