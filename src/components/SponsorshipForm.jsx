import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig.js';
import { validateSponsorship, cleanPhone } from '../utils/validation.js';
import { submitSponsorship } from '../services/sponsorshipService.js';
import useSectionNav from '../hooks/useSectionNav.js';
import ScreenshotUpload from './ScreenshotUpload.jsx';
import SponsorPhotoUpload from './SponsorPhotoUpload.jsx';
import styles from './SponsorshipForm.module.css';

const EMPTY_VALUES = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  books: '',
  amount: '',
  message: '',
  publicDisplayConsent: false,
  consent: false,
  website: '', // honeypot: real people never see or fill this
};

// Small wrapper that renders a label, the input and its error message.
function Field({ id, label, optional, hint, error, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {optional && <span className={styles.optional}> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function SponsorshipForm({
  selectedEdition,
  selectedQuantity,
  onQuantityChange,
  onAmountOverride,
}) {
  const { pricePerBook } = siteConfig.sponsorship;
  const { maxBooks, maxMessageLength } = siteConfig.form;
  const activeBookPrice = selectedEdition?.price ?? pricePerBook;
  const priceKnown = activeBookPrice !== null && activeBookPrice !== undefined;

  const [values, setValues] = useState(() => ({
    ...EMPTY_VALUES,
    books: selectedQuantity > 0 ? String(selectedQuantity) : '',
    amount:
      selectedQuantity > 0 && activeBookPrice
        ? String(selectedQuantity * activeBookPrice)
        : '',
  }));
  const [screenshot, setScreenshot] = useState(null);
  const [sponsorPhoto, setSponsorPhoto] = useState(null);
  const [uploadProgress, setUploadProgress] = useState('');
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [amountEdited, setAmountEdited] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting | success
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState(null);
  const confirmationCardRef = useRef(null);
  const confirmationHeadingRef = useRef(null);
  const goToSection = useSectionNav();

  const submitting = status === 'submitting';

  // Smoothly scroll the confirmation card into view and focus its heading on success.
  useEffect(() => {
    if (status !== 'success') return;
    confirmationCardRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
    confirmationHeadingRef.current?.focus({ preventScroll: true });
  }, [status]);

  // Sync form quantity and amount when edition or package changes above.
  useEffect(() => {
    if (!selectedQuantity || selectedQuantity <= 0 || !activeBookPrice) return;
    setAmountEdited(false);
    setValues((prev) => ({
      ...prev,
      books: String(selectedQuantity),
      amount: String(selectedQuantity * activeBookPrice),
    }));
  }, [selectedEdition?.key, selectedEdition?.price, selectedQuantity, activeBookPrice]);

  // After the first submit attempt, re-check as the person fixes things.
  function recheck(nextValues, nextFile, nextPhoto = sponsorPhoto) {
    if (attempted) {
      setErrors(validateSponsorship(nextValues, nextFile, nextPhoto));
    }
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    let nextValues = { ...values, [name]: type === 'checkbox' ? checked : value };

    if (name === 'amount') {
      setAmountEdited(true);
      const parsedAmount = Number(value);
      onAmountOverride?.(parsedAmount > 0 ? parsedAmount : null);
    }

    // If a price is configured, suggest the amount until the person edits it.
    if (name === 'books') {
      const qty = Number(value);
      if (Number.isInteger(qty) && qty > 0) {
        onQuantityChange?.(qty);
      }
      if (priceKnown && !amountEdited) {
        nextValues.amount =
          Number.isInteger(qty) && qty > 0 ? String(qty * activeBookPrice) : '';
      }
    }

    setValues(nextValues);
    recheck(nextValues, screenshot);
  }

  function handleScreenshotChange(file) {
    setScreenshot(file);
    recheck(values, file, sponsorPhoto);
  }

  function handleSponsorPhotoChange(file, photoError) {
    setSponsorPhoto(file);
    if (photoError) {
      setErrors((prev) => ({ ...prev, sponsorPhoto: photoError }));
    } else {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.sponsorPhoto;
        return next;
      });
    }
    recheck(values, screenshot, file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setServerError('');
    setUploadProgress('');
    setAttempted(true);

    const found = validateSponsorship(values, screenshot, sponsorPhoto);
    setErrors(found);

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      const targetId =
        firstInvalid === 'sponsorPhoto'
          ? 'field-sponsor-photo'
          : `field-${firstInvalid}`;
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.focus({ preventScroll: true });
      }
      return;
    }

    const submittedBooks = Number(values.books);
    const submittedEdition = selectedEdition?.label || '';

    setStatus('submitting');
    try {
      const response = await submitSponsorship(
        {
          fullName: values.fullName.trim(),
          email: values.email.trim().toLowerCase(),
          phone: cleanPhone(values.phone),
          city: values.city.trim(),
          books: submittedBooks,
          amount: Number(values.amount),
          message: values.message.trim(),
          website: values.website,
          screenshot,
          sponsorPhoto,
          publicDisplayConsent: Boolean(values.publicDisplayConsent),
        },
        (progressMsg) => setUploadProgress(progressMsg)
      );
      setResult({
        id: response?.id || '',
        books: submittedBooks,
        editionLabel: submittedEdition,
        simulated: Boolean(response?.simulated),
      });
      setUploadProgress('');
      setStatus('success');
    } catch (error) {
      setUploadProgress('');
      setServerError(
        error?.message || 'Something went wrong. Please try again in a moment.'
      );
      setStatus('idle');
    }
  }

  function handleSponsorMore() {
    setValues({
      ...EMPTY_VALUES,
      books: selectedQuantity > 0 ? String(selectedQuantity) : '',
      amount:
        selectedQuantity > 0 && activeBookPrice
          ? String(selectedQuantity * activeBookPrice)
          : '',
    });
    setScreenshot(null);
    setSponsorPhoto(null);
    setUploadProgress('');
    setErrors({});
    setAttempted(false);
    setAmountEdited(false);
    setServerError('');
    setResult(null);
    setStatus('idle');
  }

  if (status === 'success') {
    return (
      <div
        ref={confirmationCardRef}
        className={`card ${styles.success}`}
        role="status"
        aria-live="polite"
      >
        <span className={styles.tick} aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </span>

        <h3
          ref={confirmationHeadingRef}
          tabIndex={-1}
          className={styles.successTitle}
        >
          Thank You for Your Sponsorship!
        </h3>

        {result?.simulated ? (
          <p className={styles.testNote}>
            <strong>Test mode:</strong> the backend is not connected yet, so
            nothing was saved. This message only confirms the form works.
          </p>
        ) : (
          <p className={styles.successMessage}>
            Your sponsorship details have been submitted successfully. Our team
            will review your payment screenshot and verify your contribution.
          </p>
        )}

        <dl className={styles.summaryList}>
          {result?.id && (
            <div className={styles.summaryRow}>
              <dt>Sponsorship Reference ID</dt>
              <dd className={styles.refCode}>{result.id}</dd>
            </div>
          )}
          {result?.books > 0 && (
            <div className={styles.summaryRow}>
              <dt>Bhagavad Gitas Sponsored</dt>
              <dd>
                {result.books} {result.books === 1 ? 'Gita' : 'Gitas'}
              </dd>
            </div>
          )}
          {result?.editionLabel && (
            <div className={styles.summaryRow}>
              <dt>Edition Selected</dt>
              <dd>{result.editionLabel}</dd>
            </div>
          )}
          <div className={styles.summaryRow}>
            <dt>Payment Verification Status</dt>
            <dd>
              <span className={styles.awaitingBadge}>
                Awaiting Manual Verification
              </span>
            </dd>
          </div>
        </dl>

        <p className={styles.importantNotice}>
          Your sponsorship will be confirmed once our team has verified your
          payment.
        </p>

        <div className={styles.successActions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSponsorMore}
          >
            Sponsor More
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => goToSection('home')}
          >
            Return to Home
          </button>
          <Link to="/gallery" className="btn btn-outline">
            View Distribution Gallery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <span className="eyebrow">Step 2</span>
      <h3>Your sponsorship details</h3>
      <p className={styles.intro}>
        Please pay first using the QR code, then complete this form and upload
        your payment screenshot.
      </p>

      {/* Honeypot: hidden from people, visible to simple bots */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="field-website">Website</label>
        <input
          id="field-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={handleChange}
        />
      </div>

      <div className={styles.grid}>
        <Field id="field-fullName" label="Full name" error={errors.fullName}>
          <input
            id="field-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            className={styles.input}
            value={values.fullName}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.fullName)}
          />
        </Field>

        <Field id="field-email" label="Email address" error={errors.email}>
          <input
            id="field-email"
            name="email"
            type="email"
            autoComplete="email"
            className={styles.input}
            value={values.email}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>

        <Field
          id="field-phone"
          label="WhatsApp / phone number"
          hint="Include country code if outside India, e.g. +91..."
          error={errors.phone}
        >
          <input
            id="field-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className={styles.input}
            value={values.phone}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.phone)}
          />
        </Field>

        <Field id="field-city" label="City" error={errors.city}>
          <input
            id="field-city"
            name="city"
            type="text"
            autoComplete="address-level2"
            className={styles.input}
            value={values.city}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.city)}
          />
        </Field>

        <Field
          id="field-books"
          label="Number of Bhagavad Gitas sponsored"
          hint={`Whole number, up to ${maxBooks.toLocaleString('en-IN')}.`}
          error={errors.books}
        >
          <input
            id="field-books"
            name="books"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            className={styles.input}
            value={values.books}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.books)}
          />
        </Field>

        <Field
          id="field-amount"
          label={'Contribution amount paid (\u20B9)'}
          hint={
            priceKnown
              ? 'Suggested from the quantity. Edit it if you paid a different amount.'
              : 'Enter the exact amount you paid.'
          }
          error={errors.amount}
        >
          <input
            id="field-amount"
            name="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            className={styles.input}
            value={values.amount}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.amount)}
          />
        </Field>
      </div>

      <Field
        id="field-message"
        label="A Message for Readers"
        optional
        hint={`This message may be displayed publicly on your sponsor card and shared with readers receiving Bhagavad Gitas. (${values.message.length}/${maxMessageLength} characters)`}
        error={errors.message}
      >
        <textarea
          id="field-message"
          name="message"
          rows="3"
          placeholder="Write a dedication, blessing, or a few encouraging words for the readers..."
          className={`${styles.input} ${styles.textarea}`}
          value={values.message}
          onChange={handleChange}
          disabled={submitting}
          aria-invalid={Boolean(errors.message)}
        />
      </Field>

      <div className={styles.field}>
        <span className={styles.label}>Payment screenshot</span>
        <ScreenshotUpload
          file={screenshot}
          error={errors.screenshot}
          onChange={handleScreenshotChange}
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>Your Photo (Optional)</span>
        <p className={styles.hint} style={{ marginTop: 0, marginBottom: '0.55rem' }}>
          Upload your photo to be featured among the supporters of the Bhagavad
          Gita distribution initiative.
        </p>
        <SponsorPhotoUpload
          file={sponsorPhoto}
          error={errors.sponsorPhoto}
          onChange={handleSponsorPhotoChange}
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.consent}>
          <input
            id="field-public-display-consent"
            name="publicDisplayConsent"
            type="checkbox"
            checked={values.publicDisplayConsent}
            onChange={handleChange}
            disabled={submitting}
          />
          <span>
            I give permission to display my photo and name in the Sponsors
            section of this website.{' '}
            <span className={styles.optional}>
              (Optional — your photo remains private unless checked, and you can
              request removal anytime.)
            </span>
          </span>
        </label>
      </div>

      <div className={styles.field}>
        <label className={styles.consent}>
          <input
            id="field-consent"
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.consent)}
          />
          <span>
            I agree that my details and payment screenshot may be used by the
            organizing team to manage and verify my sponsorship. {siteConfig.privacyNotice}
          </span>
        </label>
        {errors.consent && (
          <p className={styles.error} role="alert">
            {errors.consent}
          </p>
        )}
      </div>

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}

      {attempted && Object.keys(errors).length > 0 && (
        <p className={styles.serverError} role="alert">
          Please fix the highlighted fields above and try again.
        </p>
      )}

      <button
        type="submit"
        className={`btn btn-primary ${styles.submit}`}
        disabled={submitting}
      >
        {submitting ? uploadProgress || 'Submitting...' : 'Submit sponsorship'}
      </button>

      <p className={styles.footnote}>
        Submitting this form does not confirm your sponsorship. Payments are
        verified manually by our team.
      </p>
    </form>
  );
}