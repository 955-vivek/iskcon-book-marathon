import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig.js';
import { useAdminAuth } from '../hooks/useAdminAuth.jsx';
import Loader from '../components/Loader.jsx';
import styles from './AdminLayout.module.css';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/sponsorships', label: 'Sponsorships' },
  { to: '/admin/gallery', label: 'Gallery' },
];

export default function AdminLayout() {
  const { status, user, signOut } = useAdminAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (status === 'loading') {
    return (
      <div className={styles.center}>
        <Loader label="Checking access..." />
      </div>
    );
  }

  // Not signed in, not an admin, or the check failed: go to the login page.
  if (status !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.topRow}>
            <Link
              to="/"
              className={styles.backHome}
              onClick={closeMenu}
              aria-label="Back to public homepage"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Back to Home</span>
            </Link>
            <span className={`${styles.badge} ${styles.badgeMobile}`}>
              Admin
            </span>
          </div>

          <span className={styles.divider} aria-hidden="true" />

          <div className={styles.brandRow}>
            <div className={styles.brand}>
              <strong className={styles.brandTitle}>{siteConfig.shortName}</strong>
              <span className={`${styles.badge} ${styles.badgeDesktop}`}>
                Admin
              </span>
            </div>

            <button
              type="button"
              className={styles.toggle}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="admin-navigation"
              aria-label={menuOpen ? 'Close admin menu' : 'Open admin menu'}
            >
              <span className={`${styles.bar} ${menuOpen ? styles.barTop : ''}`} />
              <span className={`${styles.bar} ${menuOpen ? styles.barMid : ''}`} />
              <span className={`${styles.bar} ${menuOpen ? styles.barBot : ''}`} />
            </button>
          </div>

          <div
            id="admin-navigation"
            className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}
          >
            <nav className={styles.nav} aria-label="Admin navigation">
              {ADMIN_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `${styles.link} ${isActive ? styles.active : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className={styles.account}>
              <span className={styles.email} title={user?.email}>
                {user?.email}
              </span>
              <button type="button" className={styles.signOut} onClick={signOut}>
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className={`container ${styles.main}`}>
        <Outlet />
      </main>
    </div>
  );
}
