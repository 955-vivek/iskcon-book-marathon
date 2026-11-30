import { supabase } from './supabase.js';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getScreenshotExtension(file) {
  if (file?.type && MIME_TO_EXT[file.type]) {
    return MIME_TO_EXT[file.type];
  }
  const ext = file?.name?.split('.').pop()?.toLowerCase();
  if (ext === 'jpeg' || ext === 'jpg') return 'jpg';
  if (ext === 'png' || ext === 'webp') return ext;
  throw new Error('Please upload a JPG, PNG, or WebP payment screenshot.');
}

/**
 * Uploads the payment screenshot to Supabase Storage and inserts the
 * sponsorship record into `public.sponsorships`.
 */
export async function submitSponsorship(data) {
  // Honeypot: quietly ignore bot submissions without writing to the database.
  if (data.website) {
    return { simulated: false };
  }

  const id = crypto.randomUUID();
  const ext = getScreenshotExtension(data.screenshot);
  const screenshotPath = `${id}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-screenshots')
    .upload(screenshotPath, data.screenshot, {
      contentType: data.screenshot.type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message || 'Could not upload payment screenshot. Please try again.'
    );
  }

  const { error: insertError } = await supabase.from('sponsorships').insert({
    id,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    city: data.city,
    books_quantity: data.books,
    contribution_amount: data.amount,
    message: data.message || null,
    payment_screenshot_path: screenshotPath,
  });

  if (insertError) {
    throw new Error(
      insertError.message || 'Could not save sponsorship details. Please try again.'
    );
  }

  return { id };
}
