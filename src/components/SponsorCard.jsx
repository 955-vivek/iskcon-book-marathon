import styles from './SponsorCard.module.css';

function DefaultAvatarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.2" r="3.8" />
      <path d="M4.5 20.2c.6-3.7 3.7-6.2 7.5-6.2s6.9 2.5 7.5 6.2H4.5z" />
    </svg>
  );
}

function LotusBackdrop() {
  return (
    <svg
      className={styles.lotusBackdrop}
      viewBox="0 0 180 95"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M90 8C80 28 76 48 90 72C104 48 100 28 90 8Z" />
      <path d="M58 22C54 44 62 64 86 76C78 52 72 34 58 22Z" opacity="0.82" />
      <path d="M122 22C126 44 118 64 94 76C102 52 108 34 122 22Z" opacity="0.82" />
      <path d="M24 44C32 66 52 78 82 82C62 66 44 54 24 44Z" opacity="0.6" />
      <path d="M156 44C148 66 128 78 98 82C118 66 136 54 156 44Z" opacity="0.6" />
    </svg>
  );
}

function SmallLotusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 3c-2.3 3.5-3 6.8 0 10.5 3-3.7 2.3-7 0-10.5zm-5.8 3.2c-.6 3.5.9 6.6 5.2 8.2-1.1-3.5-2.6-6-5.2-8.2zm11.6 0c-2.6 2.2-4.1 4.7-5.2 8.2 4.3-1.6 5.8-4.7 5.2-8.2zM3 12.2c1.4 3 4.3 4.8 8.3 5-2.7-2.2-5.3-3.7-8.3-5zm18 0c-3 1.3-5.6 2.8-8.3 5 4-.2 6.9-2 8.3-5z" />
    </svg>
  );
}

export default function SponsorCard({ sponsor, className = '' }) {
  const { fullName, booksQuantity, photoUrl, message } = sponsor;

  return (
    <article className={`${styles.card} ${className}`}>
      <div className={styles.photoArea}>
        <LotusBackdrop />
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
      </div>

      <span className={styles.badge}>
        <SmallLotusIcon />
        <span>Gita Supporter</span>
      </span>

      <h3 className={styles.name}>{fullName}</h3>

      <p className={styles.books}>
        {booksQuantity} {booksQuantity === 1 ? 'Bhagavad Gita' : 'Bhagavad Gitas'}
      </p>

      <div className={styles.cardDivider} aria-hidden="true">
        <span className={styles.cardDividerLine} />
        <span className={styles.cardDividerLotus}>
          <SmallLotusIcon />
        </span>
        <span className={styles.cardDividerLine} />
      </div>

      {message ? (
        <p className={styles.message}>{message}</p>
      ) : (
        <p className={styles.messagePlaceholder}>
          Supporting Bhagavad Gita distribution
        </p>
      )}
    </article>
  );
}
