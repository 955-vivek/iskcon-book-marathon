import { useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import styles from './PaymentSection.module.css';

export default function PaymentSection() {
  const { qrPath, upiId, payeeName, instructions } = siteConfig.payment;
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyUpiId() {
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
      <span className="eyebrow">Step 1</span>
      <h3 id="payment-heading">Pay by UPI</h3>

      <div className={styles.qrBox}>
        {qrFailed ? (
          <p className={styles.qrMissing}>
            QR image not found. Check <code>qrPath</code> in{' '}
            <code>siteConfig.js</code> and the file in <code>public/images</code>.
          </p>
        ) : (
          <img
            src={assetUrl(qrPath)}
            alt="UPI payment QR code"
            className={styles.qr}
            width="260"
            height="260"
            onError={() => setQrFailed(true)}
          />
        )}
      </div>

      <dl className={styles.details}>
        <div>
          <dt>UPI ID</dt>
          <dd>
            {upiId ? (
              <>
                <span className={styles.value}>{upiId}</span>
                <button type="button" className={styles.copy} onClick={copyUpiId}>
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </>
            ) : (
              <mark className={`${styles.pending} edit-highlight`}>
                [UPI ID to be added]
              </mark>
            )}
          </dd>
        </div>
        <div>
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