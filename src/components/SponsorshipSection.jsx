import { siteConfig } from '../config/siteConfig.js';
import useSectionNav from '../hooks/useSectionNav.js';
import styles from './SponsorshipSection.module.css';

// Returns e.g. "₹1,250" when a price is configured, otherwise null.
function formatAmount(quantity, pricePerBook) {
  if (pricePerBook === null || pricePerBook === undefined) return null;
  return `\u20B9${(quantity * pricePerBook).toLocaleString('en-IN')}`;
}

export default function SponsorshipSection() {
  const goToSection = useSectionNav();
  const { tiers, steps, pricePerBook } = siteConfig.sponsorship;
  const priceKnown = pricePerBook !== null && pricePerBook !== undefined;

  return (
    <div>
      <div className="section-heading">
        <span className="eyebrow">Sponsor a Gita</span>
        <h2>Sponsor Bhagavad Gitas</h2>
        <p>
          Your sponsorship supports the distribution of Bhagavad Gitas. Choose a
          suggested quantity below, or enter any number in the form.
        </p>
      </div>

      {/* How it works */}
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.stepNumber}>{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>

      {/* Suggested quantities */}
      <div className={styles.tiers}>
        {tiers.map((tier) => {
          const amount = formatAmount(tier.quantity, pricePerBook);
          return (
            <article key={tier.id} className={`card ${styles.tier}`}>
              <span className={styles.tierLabel}>{tier.label}</span>
              <p className={styles.quantity}>
                {tier.quantity}
                <span> {tier.quantity === 1 ? 'Gita' : 'Gitas'}</span>
              </p>
              <p className={amount ? styles.amount : styles.amountPending}>
                {amount ? amount : 'Amount to be confirmed'}
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => goToSection('sponsor-form')}
              >
                Sponsor this
              </button>
            </article>
          );
        })}
      </div>

      <p className={styles.note}>
        {priceKnown
          ? 'Amounts are calculated from the configured price per book.'
          : 'Suggested quantities are editable placeholders. Contribution amounts will be shown once the cost per book is confirmed.'}
      </p>
    </div>
  );
}