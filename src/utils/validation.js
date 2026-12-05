import { siteConfig } from '../config/siteConfig.js';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp'];

export function validateOptionalImage(file, maxMB = 5) {
  if (!file) return '';
  const ext = file.name?.split('.').pop()?.toLowerCase() || '';
  const validType = file.type
    ? ALLOWED_IMAGE_TYPES.includes(file.type)
    : ALLOWED_IMAGE_EXTS.includes(ext);

  if (!validType || (ext && !ALLOWED_IMAGE_EXTS.includes(ext))) {
    return 'Only JPG, JPEG, PNG or WEBP images are allowed.';
  }
  if (file.size > maxMB * 1024 * 1024) {
    return `Photo must be ${maxMB} MB or smaller.`;
  }
  return '';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Whole rupees, or up to 2 decimals. Checked on the typed text, not on a
// calculated number, so values like 1.15 are accepted correctly.
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

// Removes spaces, dashes and brackets from a phone number.
export function cleanPhone(value) {
  return String(value).replace(/[\s\-()]/g, '');
}

// Returns an object like { email: 'Enter a valid email.' }.
// An empty object means everything is valid.
// The order of keys below is the order of the form fields on screen.
export function validateSponsorship(values, screenshotFile, sponsorPhotoFile = null) {
  const { maxBooks, maxAmount, maxMessageLength, maxScreenshotMB } = siteConfig.form;
  const errors = {};

  const fullName = values.fullName.trim();
  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Name must be 100 characters or fewer.';
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  const phone = cleanPhone(values.phone);
  if (!phone) {
    errors.phone = 'Please enter your WhatsApp or phone number.';
  } else if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = 'Enter 10 to 15 digits. A leading + is allowed.';
  }

  const city = values.city.trim();
  if (city.length < 2) {
    errors.city = 'Please enter your city.';
  } else if (city.length > 60) {
    errors.city = 'City must be 60 characters or fewer.';
  }

  const books = Number(values.books);
  if (values.books === '' || !Number.isInteger(books) || books < 1) {
    errors.books = 'Enter a whole number of 1 or more.';
  } else if (books > maxBooks) {
    errors.books = `Please enter ${maxBooks.toLocaleString('en-IN')} or fewer.`;
  }

  const amountText = String(values.amount).trim();
  const amount = Number(amountText);
  if (amountText === '') {
    errors.amount = 'Enter the amount you paid, greater than 0.';
  } else if (!AMOUNT_PATTERN.test(amountText)) {
    errors.amount = 'Enter a plain number with at most 2 decimal places.';
  } else if (amount <= 0) {
    errors.amount = 'Enter the amount you paid, greater than 0.';
  } else if (amount > maxAmount) {
    errors.amount = `Please enter ${maxAmount.toLocaleString('en-IN')} or less.`;
  }

  if (values.message.length > maxMessageLength) {
    errors.message = `Message must be ${maxMessageLength} characters or fewer.`;
  }

  if (!screenshotFile) {
    errors.screenshot = 'Please upload your payment screenshot.';
  } else if (!ALLOWED_IMAGE_TYPES.includes(screenshotFile.type)) {
    errors.screenshot = 'Only JPG, PNG or WebP images are allowed.';
  } else if (screenshotFile.size > maxScreenshotMB * 1024 * 1024) {
    errors.screenshot = `Image must be smaller than ${maxScreenshotMB} MB.`;
  }

  const photoError = validateOptionalImage(sponsorPhotoFile, maxScreenshotMB);
  if (photoError) {
    errors.sponsorPhoto = photoError;
  }

  if (!values.consent) {
    errors.consent = 'Please accept the privacy terms to continue.';
  }

  return errors;
}