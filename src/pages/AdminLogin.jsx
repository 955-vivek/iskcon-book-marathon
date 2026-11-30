import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig.js';
import { isSupabaseConfigured } from '../services/supabase.js';
import { useAdminAuth } from '../hooks/useAdminAuth.jsx';
import Loader from '../components/Loader.jsx';
import styles from './AdminLogin.module.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { status, user, signIn, signOut } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already an admin? Go straight to the dashboard.
  useEffect(() => {
    if (status === 'admin') navigate('/admin/dashboard', { replace: true });
  }, [status, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error.message);
      setPassword('');
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className={styles.page}>
        <div className={`card ${styles.card}`}>
          <h1>Admin login</h1>
          <p className={styles.error} role="alert">
            The website is not connected to Supabase. Check your .env file and
            restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'loading' && !submitting) {
    return (
      <div className={styles.page}>
        <Loader label="Checking access..." />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={`card ${styles.card}`}>
        <span className="eyebrow">{siteConfig.shortName}</span>
        <h1 className={styles.title}>Admin login</h1>
        <p className={styles.intro}>For authorized team members only.</p>

        {status === 'not-admin' && (
          <div className={styles.notice} role="alert">
            <p>
              <strong>{user?.email}</strong> is signed in but does not have admin
              access.
            </p>
            <button type="button" className={styles.linkButton} onClick={signOut}>
              Sign out
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className={styles.notice} role="alert">
            <p>We could not verify your access. Please try again.</p>
            <button type="button" className={styles.linkButton} onClick={signOut}>
              Sign out and retry
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="admin-email" className={styles.label}>
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              className={styles.input}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="admin-password" className={styles.label}>
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              className={styles.input}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={submitting}
            />
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className={`btn btn-primary ${styles.submit}`}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className={styles.footnote}>
          <a href="#/">&larr; Back to website</a>
        </p>
      </div>
    </div>
  );
}