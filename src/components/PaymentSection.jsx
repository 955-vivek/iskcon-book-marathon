import { useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import styles from './PaymentSection.module.css';

function CopyIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function PaymentSection({
  selectedEdition,
  selectedQuantity,
  displayAmount,
}) {
  const { qrPath, upiId, payeeName, instructions } = siteConfig.payment;
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyUpiId() {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <aside className={`card ${styles.panel}`} aria-labelledby="payment-heading">
      {/* TOP: Bank badge, heading, subtitle & exact sponsorship amount */}
      <div className={styles.topHeader}>
        <div className={styles.bankBadge}>
          <span className={styles.bankTick} aria-hidden="true">
            &#10003;
          </span>
          <span>YES BANK</span>
        </div>
        <h3 id="payment-heading" className={styles.heading}>
          Scan &amp; Pay using any UPI App
        </h3>
        <p className={styles.subtitle}>Secure and convenient UPI payment</p>
        <p className={styles.gatewaySoon}>
          Online Payment Gateway (Cards &amp; NetBanking) Coming Soon
        </p>
      </div>

      {displayAmount > 0 && (
        <div className={styles.amountBanner} aria-live="polite">
          <span className={styles.amountLabel}>Exact Sponsorship Amount</span>
          <strong className={styles.amountValue}>
            &#8377;{Number(displayAmount).toLocaleString('en-IN')}/-
          </strong>
          {selectedEdition && selectedQuantity > 0 && (
            <span className={styles.amountMeta}>
              {selectedQuantity} &times; {selectedEdition.label}
            </span>
          )}
        </div>
      )}

      {/* MIDDLE: Square QR Code in clean white container */}
      <div className={styles.qrBox}>
        {qrFailed ? (
          <p className={styles.qrMissing}>
            QR image not found. Check <code>qrPath</code> in{' '}
            <code>siteConfig.js</code> and the file in <code>public/images</code>.
          </p>
        ) : (
          <div className={styles.qrFrame}>
            <img
              src={assetUrl(qrPath)}
              alt="UPI payment QR code for ISKCON Book Distribution Marathon"
              className={styles.qr}
              width="230"
              height="230"
              onError={() => setQrFailed(true)}
            />
          </div>
        )}
      </div>

      {/* BELOW QR: UPI ID + Copy button & Payee Name */}
      <dl className={styles.details}>
        <div className={styles.detailCard}>
          <dt>UPI ID</dt>
          <dd className={styles.upiRow}>
            {upiId ? (
              <>
                <span className={styles.value}>{upiId}</span>
                <button
                  type="button"
                  className={`${styles.copy} ${copied ? styles.copied : ''}`}
                  onClick={copyUpiId}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  <span>{copied ? 'Copied!' : 'Copy UPI ID'}</span>
                </button>
              </>
            ) : (
              <mark className={`${styles.pending} edit-highlight`}>
                [UPI ID to be added]
              </mark>
            )}
          </dd>
        </div>

        <div className={styles.detailCard}>
          <dt>Payee name</dt>
          <dd>
            {payeeName ? (
              <span className={styles.value}>{payeeName}</span>
            ) : (
              <mark className={`${styles.pending} edit-highlight`}>
                [Payee name to be added]
              </mark>
            )}
          </dd>
        </div>
      </dl>

      {/* BOTTOM: BHIM / UPI marks, steps & manual verification notice */}
      <div className={styles.networkRow} aria-label="Supported UPI networks">
        <span className={styles.networkPill}>BHIM</span>
        <span className={styles.networkSep} aria-hidden="true" />
        <span className={styles.networkPill}>UPI</span>
      </div>

      <h4 className={styles.subheading}>How to pay</h4>
      <ol className={styles.instructions}>
        {instructions.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>

      <p className={styles.notice}>
        Payments are reviewed manually by our team. Your sponsorship is
        confirmed only after a team member verifies your payment.
      </p>
    </aside>
  );
}
