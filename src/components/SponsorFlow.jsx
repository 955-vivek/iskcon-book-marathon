import PaymentSection from './PaymentSection.jsx';
import SponsorshipForm from './SponsorshipForm.jsx';
import styles from './SponsorFlow.module.css';

export default function SponsorFlow({
  selectedEdition,
  selectedQuantity,
  displayAmount,
  onQuantityChange,
  onAmountOverride,
}) {
  return (
    <div id="sponsor-form" className={styles.wrapper}>
      <div className="section-heading">
        <span className="eyebrow">Complete your sponsorship</span>
        <h2>Pay, then tell us about it</h2>
        <p>
          Pay using the QR code or UPI ID, then submit the form with your
          payment screenshot. Your contact details are visible only to
          authorized team members.
        </p>
      </div>

      <div className={styles.layout}>
        <div className={styles.payment}>
          <PaymentSection
            selectedEdition={selectedEdition}
            selectedQuantity={selectedQuantity}
            displayAmount={displayAmount}
          />
        </div>
        <div className={styles.form}>
          <SponsorshipForm
            selectedEdition={selectedEdition}
            selectedQuantity={selectedQuantity}
            onQuantityChange={onQuantityChange}
            onAmountOverride={onAmountOverride}
          />
        </div>
      </div>
    </div>
  );
}
