import { useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import { validateSponsorship, cleanPhone } from '../utils/validation.js';
import { submitSponsorship } from '../services/sponsorshipService.js';
import ScreenshotUpload from './ScreenshotUpload.jsx';
import styles from './SponsorshipForm.module.css';

const EMPTY_VALUES = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  books: '',
  amount: '',
  message: '',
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

export default function SponsorshipForm() {
  const { pricePerBook } = siteConfig.sponsorship;
  const { maxBooks, maxMessageLength } = siteConfig.form;
  const priceKnown = pricePerBook !== null && pricePerBook !== undefined;

  const [values, setValues] = useState(EMPTY_VALUES);
  const [screenshot, setScreenshot] = useState(null);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [amountEdited, setAmountEdited] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting | success
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState(null);

  const submitting = status === 'submitting';

  // After the first submit attempt, re-check as the person fixes things.
  function recheck(nextValues, nextFile) {
    if (attempted) setErrors(validateSponsorship(nextValues, nextFile));
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    let nextValues = { ...values, [name]: type === 'checkbox' ? checked : value };

    if (name === 'amount') setAmountEdited(true);

    // If a price is configured, suggest the amount until the person edits it.
    if (name === 'books' && priceKnown && !amountEdited) {
      const qty = Number(value);
      nextValues.amount =
        Number.isInteger(qty) && qty > 0 ? String(qty * pricePerBook) : '';
    }

    setValues(nextValues);
    recheck(nextValues, screenshot);
  }

  function handleScreenshotChange(file) {
    setScreenshot(file);
    recheck(values, file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    setAttempted(true);

    const found = validateSponsorship(values, screenshot);
    setErrors(found);

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    setStatus('submitting');
    try {
      const response = await submitSponsorship({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: cleanPhone(values.phone),
        city: values.city.trim(),
        books: Number(values.books),
        amount: Number(values.amount),
        message: values.message.trim(),
        website: values.website,
        screenshot,
      });
      setResult(response);
      setStatus('success');
    } catch (error) {
      setServerError(
        error?.message || 'Something went wrong. Please try again in a moment.'
      );
      setStatus('idle');
    }
  }

  function handleReset() {
    setValues(EMPTY_VALUES);
    setScreenshot(null);
    setErrors({});
    setAttempted(false);
    setAmountEdited(false);
    setServerError('');
    setResult(null);
    setStatus('idle');
  }

  if (status === 'success') {
    return (
      <div className={`card ${styles.success}`} role="status">
        <span className={styles.tick} aria-hidden="true">
          &#10003;
        </span>
        <h3>Thank you for your submission</h3>
        {result?.simulated ? (
          <p className={styles.testNote}>
            <strong>Test mode:</strong> the backend is not connected yet, so
            nothing was saved. This message only confirms the form works.
          </p>
        ) : (
          <p>
            Your sponsorship details and payment screenshot have been received.
            Our team will review your payment manually and may contact you if
            anything needs clarification.
          </p>
        )}
        <button type="button" className="btn btn-outline" onClick={handleReset}>
          Submit another sponsorship
        </button>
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
        label="Message"
        optional
        hint={`${values.message.length}/${maxMessageLength} characters`}
        error={errors.message}
      >
        <textarea
          id="field-message"
          name="message"
          rows="3"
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
        {submitting ? 'Submitting...' : 'Submit sponsorship'}
      </button>

      <p className={styles.footnote}>
        Submitting this form does not confirm your sponsorship. Payments are
        verified manually by our team.
      </p>
    </form>
  );
}