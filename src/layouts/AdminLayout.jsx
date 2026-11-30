import { Navigate, NavLink, Outlet } from 'react-router-dom';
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

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <div className={styles.brand}>
            <strong>{siteConfig.shortName}</strong>
            <span>Admin</span>
          </div>

          <nav className={styles.nav} aria-label="Admin navigation">
            {ADMIN_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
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
      </header>

      <main className={`container ${styles.main}`}>
        <Outlet />
      </main>
    </div>
  );
}