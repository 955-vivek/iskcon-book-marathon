import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardOverview } from '../services/adminService.js';
import Loader from '../components/Loader.jsx';
import styles from './AdminDashboard.module.css';

const STAT_CARDS = [
  { key: 'total', label: 'Total Submissions', tone: 'total', to: '/admin/sponsorships' },
  {
    key: 'pending',
    label: 'Pending Review',
    tone: 'pending',
    to: '/admin/sponsorships?status=pending',
  },
  {
    key: 'verified',
    label: 'Verified',
    tone: 'verified',
    to: '/admin/sponsorships?status=verified',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    tone: 'rejected',
    to: '/admin/sponsorships?status=rejected',
  },
];

const STATUS_LABELS = {
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
};

function StatIcon({ type }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (type === 'total') {
    return (
      <svg {...props}>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  if (type === 'pending') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }
  if (type === 'verified') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 12.5l2.5 2.5 4.5-5" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </svg>
  );
}

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatSubmissionDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatAmount(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) return '—';
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    getDashboardOverview()
      .then((result) => {
        if (cancelled) return;
        setOverview(result);
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Loading dashboard failed:', error);
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const counts = overview?.counts;
  const recent = overview?.recent || [];
  const pinned = overview?.pinned || [];
  const totalCount = counts?.total || 0;

  const statusBreakdown = counts
    ? [
        {
          key: 'verified',
          label: 'Verified',
          count: counts.verified,
          pct: totalCount > 0 ? Math.round((counts.verified / totalCount) * 100) : 0,
          barClass: styles.barVerified,
          dotClass: styles.dotVerified,
        },
        {
          key: 'pending',
          label: 'Pending Review',
          count: counts.pending,
          pct: totalCount > 0 ? Math.round((counts.pending / totalCount) * 100) : 0,
          barClass: styles.barPending,
          dotClass: styles.dotPending,
        },
        {
          key: 'rejected',
          label: 'Rejected',
          count: counts.rejected,
          pct: totalCount > 0 ? Math.round((counts.rejected / totalCount) * 100) : 0,
          barClass: styles.barRejected,
          dotClass: styles.dotRejected,
        },
      ]
    : [];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.intro}>
            Monitor sponsorship submissions and manage campaign activity.
          </p>
        </div>

        {status === 'ready' && overview && (
          <div className={styles.meta}>
            <span className={styles.liveBadge}>
              <span className={styles.liveDot} aria-hidden="true" />
              Live database
            </span>
            {overview.fetchedAt && (
              <span className={styles.timestamp}>
                Last updated {formatTimestamp(overview.fetchedAt)}
              </span>
            )}
            <button
              type="button"
              className={styles.refreshBtn}
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Refresh
            </button>
          </div>
        )}
      </header>

      {status === 'loading' && <Loader label="Loading dashboard data..." />}

      {status === 'error' && (
        <div className={styles.error} role="alert">
          <p>We could not load the dashboard data from Supabase.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && counts && (
        <>
          <section aria-label="Sponsorship statistics" className={styles.grid}>
            {STAT_CARDS.map((card) => (
              <Link
                key={card.key}
                to={card.to}
                className={`card ${styles.stat} ${styles[card.tone]} ${styles.statLink}`}
              >
                <div className={styles.statTop}>
                  <span className={styles.label}>{card.label}</span>
                  <span className={styles.iconWrap}>
                    <StatIcon type={card.key} />
                  </span>
                </div>
                <span className={styles.number}>{counts[card.key]}</span>
              </Link>
            ))}
          </section>

          <div className={styles.overviewGrid}>
            <section
              className={`card ${styles.panel}`}
              aria-labelledby="status-overview-heading"
            >
              <div className={styles.panelHeader}>
                <div>
                  <h2 id="status-overview-heading" className={styles.panelTitle}>
                    Sponsorship Status Overview
                  </h2>
                  <p className={styles.panelSubtitle}>
                    Proportion of pending, verified and rejected submissions
                  </p>
                </div>
              </div>

              {totalCount === 0 ? (
                <p className={styles.emptyState}>
                  No sponsorship submissions recorded yet. Status proportions will
                  appear once submissions arrive.
                </p>
              ) : (
                <>
                  <div
                    className={styles.progressTrack}
                    role="img"
                    aria-label={`Verified ${counts.verified}, Pending ${counts.pending}, Rejected ${counts.rejected} out of ${totalCount}`}
                  >
                    {statusBreakdown.map(
                      (item) =>
                        item.count > 0 && (
                          <div
                            key={item.key}
                            className={`${styles.progressSegment} ${item.barClass}`}
                            style={{ width: `${(item.count / totalCount) * 100}%` }}
                            title={`${item.label}: ${item.count} (${item.pct}%)`}
                          />
                        )
                    )}
                  </div>

                  <ul className={styles.breakdownList}>
                    {statusBreakdown.map((item) => (
                      <li key={item.key} className={styles.breakdownItem}>
                        <span className={styles.breakdownLabel}>
                          <span
                            className={`${styles.dot} ${item.dotClass}`}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        <span className={styles.breakdownValue}>
                          <strong>{item.count}</strong>
                          <span className={styles.breakdownPct}>({item.pct}%)</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <section
              className={`card ${styles.panel}`}
              aria-labelledby="quick-actions-heading"
            >
              <div className={styles.panelHeader}>
                <div>
                  <h2 id="quick-actions-heading" className={styles.panelTitle}>
                    Quick Actions
                  </h2>
                  <p className={styles.panelSubtitle}>
                    Jump directly to campaign management tasks
                  </p>
                </div>
              </div>

              <div className={styles.quickActions}>
                <Link to="/admin/sponsorships" className={styles.actionCard}>
                  <div>
                    <strong className={styles.actionTitle}>
                      Manage Sponsorships
                    </strong>
                    <span className={styles.actionDesc}>
                      {counts.pending > 0
                        ? `${counts.pending} submission${counts.pending === 1 ? '' : 's'} waiting for manual review`
                        : 'Review, verify or update sponsorship records'}
                    </span>
                  </div>
                  <span className={styles.actionArrow} aria-hidden="true">
                    &rarr;
                  </span>
                </Link>

                <Link to="/admin/gallery" className={styles.actionCard}>
                  <div>
                    <strong className={styles.actionTitle}>Manage Gallery</strong>
                    <span className={styles.actionDesc}>
                      Approve submitted photos or upload new distribution moments
                    </span>
                  </div>
                  <span className={styles.actionArrow} aria-hidden="true">
                    &rarr;
                  </span>
                </Link>

                <Link to="/" className={styles.actionCard}>
                  <div>
                    <strong className={styles.actionTitle}>
                      View Public Website
                    </strong>
                    <span className={styles.actionDesc}>
                      Open the public campaign homepage
                    </span>
                  </div>
                  <span className={styles.actionArrow} aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
              </div>
            </section>
          </div>

          <section
            className={`card ${styles.panel}`}
            aria-labelledby="pinned-sponsors-heading"
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 id="pinned-sponsors-heading" className={styles.panelTitle}>
                  Pinned Sponsors ({pinned.length}/3)
                </h2>
                <p className={styles.panelSubtitle}>
                  Featured first on the public Sponsors section. Click any card
                  to review or unpin.
                </p>
              </div>

              <Link to="/admin/sponsorships" className={styles.viewAllLink}>
                Manage Pins &rarr;
              </Link>
            </div>

            {pinned.length === 0 ? (
              <p className={styles.emptyState}>
                No sponsors are pinned yet. Open any verified sponsorship in{' '}
                <Link to="/admin/sponsorships">Sponsorships</Link> and click{' '}
                <strong>Pin Sponsor</strong> to feature up to 3 cards on top.
              </p>
            ) : (
              <div className={styles.pinnedGrid}>
                {pinned.map((row) => (
                  <Link
                    key={row.id}
                    to={`/admin/sponsorships?review=${row.id}`}
                    className={styles.pinnedCard}
                  >
                    <div className={styles.pinnedTop}>
                      <span className={styles.pinTag}>Pinned</span>
                      <span
                        className={`${styles.statusBadge} ${styles[`status_${row.status}`] || ''}`}
                      >
                        {STATUS_LABELS[row.status] || row.status}
                      </span>
                    </div>
                    <strong className={styles.sponsorName}>
                      {row.full_name}
                    </strong>
                    <span className={styles.sponsorMeta}>
                      {row.city || '—'}
                    </span>
                    <div className={styles.pinnedFoot}>
                      <span className={styles.qtyChip}>
                        {row.books_quantity}{' '}
                        {row.books_quantity === 1 ? 'Gita' : 'Gitas'}
                      </span>
                      <span className={styles.amountText}>
                        {formatAmount(row.contribution_amount)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section
            className={`card ${styles.panel}`}
            aria-labelledby="recent-activity-heading"
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 id="recent-activity-heading" className={styles.panelTitle}>
                  Recent Sponsorship Activity
                </h2>
                <p className={styles.panelSubtitle}>
                  Latest 5 submissions. Click any card to open verification.
                </p>
              </div>

              <Link to="/admin/sponsorships" className={styles.viewAllLink}>
                View All Sponsorships &rarr;
              </Link>
            </div>

            {recent.length === 0 ? (
              <p className={styles.emptyState}>
                No sponsorship submissions yet. New entries will appear here
                automatically.
              </p>
            ) : (
              <div className={styles.recentList}>
                {recent.map((row) => (
                  <Link
                    key={row.id}
                    to={`/admin/sponsorships?review=${row.id}`}
                    className={styles.recentRow}
                  >
                    <div className={styles.recentPrimary}>
                      <strong className={styles.sponsorName}>
                        {row.full_name}
                      </strong>
                      <span className={styles.sponsorMeta}>
                        {row.city ? `${row.city} • ` : ''}
                        {formatSubmissionDate(row.created_at)}
                      </span>
                    </div>

                    <div className={styles.recentDetails}>
                      <span className={styles.qtyChip}>
                        {row.books_quantity}{' '}
                        {row.books_quantity === 1 ? 'Gita' : 'Gitas'}
                      </span>
                      <span className={styles.amountText}>
                        {formatAmount(row.contribution_amount)}
                      </span>
                      <span
                        className={`${styles.statusBadge} ${styles[`status_${row.status}`] || ''}`}
                      >
                        {STATUS_LABELS[row.status] || row.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
