import { useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import useSectionNav from '../hooks/useSectionNav.js';
import styles from './SponsorshipSection.module.css';

// Example: 50200 becomes "₹50,200"
function formatRupees(amount) {
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

function StepIcon({ index }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3v3h-3zM17 17h4v4h-4zM14 20h3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
  }
}

const STEP_LABELS = [
  {
    title: 'Choose Edition and Quantity',
    text: 'Pick Hindi or English and choose a package or custom number of Bhagavad Gitas.',
  },
  {
    title: 'Fill the Form',
    text: 'Enter your contact details and upload your payment screenshot securely.',
  },
  {
    title: 'Pay by UPI',
    text: 'Scan the QR code or use the UPI ID to send your exact contribution.',
  },
  {
    title: 'Team Verification',
    text: 'Our team reviews each payment manually. Verification is not automatic.',
  },
];

export default function SponsorshipSection({
  editionKey = 'hindi',
  onSelectEdition,
  quantity = 25,
  onSelectQuantity,
}) {
  const goToSection = useSectionNav();
  const { pricing, quantities } = siteConfig.sponsorship;
  const { maxBooks } = siteConfig.form;

  const editions = [
    { key: 'hindi', ...pricing.hindi, subtitle: 'Devanagari & Hindi commentary' },
    { key: 'english', ...pricing.english, subtitle: 'Bhagavad Gita As It Is' },
  ];

  // Display packages in descending order: 251, 108, 51, 25
  const sortedPackages = [...quantities].sort((a, b) => b - a);
  const activeEdition = pricing[editionKey] || pricing.hindi;
  const isPresetPackage = sortedPackages.includes(quantity);

  const [customInput, setCustomInput] = useState(
    !isPresetPackage && quantity > 0 ? String(quantity) : ''
  );

  const validQuantity = Number.isInteger(quantity) && quantity > 0 ? quantity : 0;
  const totalAmount = validQuantity * activeEdition.price;

  function handleCustomChange(event) {
    const raw = event.target.value;
    setCustomInput(raw);
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= maxBooks) {
      onSelectQuantity?.(parsed);
    }
  }

  function handlePackageClick(pkgQty) {
    setCustomInput('');
    onSelectQuantity?.(pkgQty);
  }

  return (
    <div className={styles.wrapper}>
      {/* 1. Page Heading */}
      <header className={styles.header}>
        <span className="eyebrow">Sponsor a Gita</span>
        <h2 className={styles.heading}>Sponsor Bhagavad Gitas</h2>
        <div className={styles.goldDivider} aria-hidden="true">
          <span className={styles.dividerLine} />
          <span className={styles.dividerDiamond} />
          <span className={styles.dividerLine} />
        </div>
        <p className={styles.lead}>
          Every sponsored Bhagavad Gita places timeless spiritual wisdom into the
          hands of students, families, and seekers. Select an edition and
          quantity below to begin your offering.
        </p>
      </header>

      {/* 2. Four-Step Instruction Cards */}
      <ol className={styles.steps}>
        {STEP_LABELS.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <div className={styles.stepTop}>
              <span className={styles.stepBadge}>0{index + 1}</span>
              <span className={styles.stepIcon}>
                <StepIcon index={index} />
              </span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>

      {/* 3. Edition Selection Cards */}
      <div className={styles.block}>
        <div className={styles.blockHeader}>
          <span className={styles.stepTag}>Step 1</span>
          <h3 className={styles.blockTitle}>Select Book Edition</h3>
        </div>

        <div className={styles.editions} role="radiogroup" aria-label="Select Bhagavad Gita edition">
          {editions.map((edition) => {
            const selected = editionKey === edition.key;
            return (
              <button
                key={edition.key}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`${styles.editionCard} ${selected ? styles.editionSelected : ''}`}
                onClick={() => onSelectEdition?.(edition.key)}
              >
                <div className={styles.editionThumbWrap}>
                  <img
                    src={assetUrl(edition.coverPath || siteConfig.gitaCoverPath)}
                    alt={`${edition.label} cover`}
                    className={styles.editionThumb}
                    width="88"
                    height="124"
                  />
                </div>
                <div className={styles.editionInfo}>
                  <div className={styles.editionTitleRow}>
                    <span className={styles.editionName}>{edition.label}</span>
                    {selected && (
                      <span className={styles.selectedPill}>Selected</span>
                    )}
                  </div>
                  <p className={styles.editionSub}>{edition.subtitle}</p>
                  <div className={styles.editionPriceRow}>
                    <span className={styles.editionPrice}>
                      {formatRupees(edition.price)}
                    </span>
                    <span className={styles.editionUnit}>per Bhagavad Gita</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Sponsorship Packages + Custom Quantity */}
      <div className={styles.block}>
        <div className={styles.blockHeader}>
          <span className={styles.stepTag}>Step 2</span>
          <h3 className={styles.blockTitle}>
            Choose Sponsorship Package ({activeEdition.label})
          </h3>
        </div>

        <div className={styles.packages} role="radiogroup" aria-label="Select sponsorship package">
          {sortedPackages.map((pkgQty) => {
            const pkgAmount = pkgQty * activeEdition.price;
            const selected = quantity === pkgQty && customInput === '';
            return (
              <button
                key={pkgQty}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`${styles.packageCard} ${selected ? styles.packageSelected : ''}`}
                onClick={() => handlePackageClick(pkgQty)}
              >
                <span className={styles.packageBooks}>
                  {pkgQty} <span className={styles.packageBooksLabel}>Books</span>
                </span>
                <span className={styles.packageAmount}>
                  {formatRupees(pkgAmount)}
                </span>
                <span className={styles.packageRate}>
                  {formatRupees(activeEdition.price)} &times; {pkgQty}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.customBox}>
          <label htmlFor="custom-gita-qty" className={styles.customLabel}>
            Or enter a custom number of Bhagavad Gitas
          </label>
          <div className={styles.customControls}>
            <input
              id="custom-gita-qty"
              type="number"
              inputMode="numeric"
              min="1"
              max={maxBooks}
              step="1"
              placeholder="e.g. 11"
              value={customInput}
              onChange={handleCustomChange}
              className={styles.customInput}
            />
            <span className={styles.customCalc}>
              {customInput && Number(customInput) > 0
                ? `= ${formatRupees(Number(customInput) * activeEdition.price)}`
                : `at ${formatRupees(activeEdition.price)} per book`}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Sponsorship Summary */}
      <div className={styles.summaryCard} aria-live="polite">
        <div className={styles.summaryDetails}>
          <div>
            <span className={styles.summaryEyebrow}>Selected Edition</span>
            <p className={styles.summaryValue}>{activeEdition.label}</p>
          </div>
          <div>
            <span className={styles.summaryEyebrow}>Bhagavad Gitas</span>
            <p className={styles.summaryValue}>
              {validQuantity > 0 ? `${validQuantity} Books` : '—'}
            </p>
          </div>
          <div>
            <span className={styles.summaryEyebrow}>Price per Book</span>
            <p className={styles.summaryValue}>
              {formatRupees(activeEdition.price)}
            </p>
          </div>
        </div>

        <div className={styles.summaryTotalWrap}>
          <div>
            <span className={styles.summaryEyebrow}>Total Contribution</span>
            <p className={styles.summaryTotal}>
              {totalAmount > 0 ? `${formatRupees(totalAmount)}/-` : '—'}
            </p>
          </div>
          <button
            type="button"
            className={`btn ${styles.summaryCta}`}
            onClick={() => goToSection('sponsor-form')}
          >
            <span>Proceed to Payment &amp; Form</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  );
}
