import styles from './SponsorCard.module.css';

function DefaultAvatarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export default function SponsorCard({ sponsor, className = '' }) {
  const { fullName, booksQuantity, totalContribution, photoUrl } = sponsor;
  const formattedAmount = `\u20B9${Number(totalContribution || 0).toLocaleString('en-IN')}`;

  return (
    <article className={`${styles.card} ${className}`}>
      <div className={styles.avatarWrap}>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={fullName}
            className={styles.avatar}
            loading="lazy"
          />
        ) : (
          <span className={styles.avatarFallback} aria-hidden="true">
            <DefaultAvatarIcon />
          </span>
        )}
      </div>

      <h3 className={styles.name}>{fullName}</h3>

      <p className={styles.books}>
        {booksQuantity} {booksQuantity === 1 ? 'Bhagavad Gita' : 'Bhagavad Gitas'}
      </p>

      <p className={styles.contribution}>{formattedAmount} contributed</p>
    </article>
  );
}
