import { isSupabaseConfigured, STORAGE_BUCKETS, supabase } from './supabase.js';
import { validateOptionalImage } from '../utils/validation.js';
import { siteConfig } from '../config/siteConfig.js';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getImageExtension(file, label = 'image') {
  if (file?.type && MIME_TO_EXT[file.type]) {
    return MIME_TO_EXT[file.type];
  }
  const ext = file?.name?.split('.').pop()?.toLowerCase();
  if (ext === 'jpeg' || ext === 'jpg') return 'jpg';
  if (ext === 'png' || ext === 'webp') return ext;
  throw new Error(`Please upload a JPG, JPEG, PNG, or WebP ${label}.`);
}

/**
 * Uploads the payment screenshot (and optional sponsor photo) to Supabase Storage
 * and inserts the sponsorship record into `public.sponsorships`.
 */
export async function submitSponsorship(data, onProgress) {
  // Honeypot: quietly ignore bot submissions without writing to the database.
  if (data.website) {
    return { simulated: false };
  }

  if (!isSupabaseConfigured || !supabase) {
    throw new Error('The backend is not connected yet.');
  }

  const maxMB = siteConfig.form?.maxScreenshotMB ?? 5;
  if (data.sponsorPhoto) {
    const photoError = validateOptionalImage(data.sponsorPhoto, maxMB);
    if (photoError) {
      throw new Error(photoError);
    }
  }

  const id = crypto.randomUUID();
  const screenshotExt = getImageExtension(data.screenshot, 'payment screenshot');
  const screenshotPath = `${id}.${screenshotExt}`;

  onProgress?.('Uploading payment screenshot...');
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKETS.paymentScreenshots)
    .upload(screenshotPath, data.screenshot, {
      contentType:
        data.screenshot.type ||
        `image/${screenshotExt === 'jpg' ? 'jpeg' : screenshotExt}`,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message || 'Could not upload payment screenshot. Please try again.'
    );
  }

  let sponsorPhotoPath = null;
  const publicConsent = Boolean(data.publicDisplayConsent);

  if (data.sponsorPhoto) {
    onProgress?.('Uploading your photo...');
    const photoExt = getImageExtension(data.sponsorPhoto, 'photo');
    sponsorPhotoPath = `${id}.${photoExt}`;
    const targetBucket = publicConsent
      ? STORAGE_BUCKETS.publicSponsors
      : STORAGE_BUCKETS.sponsorPhotos;

    const { error: photoUploadError } = await supabase.storage
      .from(targetBucket)
      .upload(sponsorPhotoPath, data.sponsorPhoto, {
        contentType:
          data.sponsorPhoto.type ||
          `image/${photoExt === 'jpg' ? 'jpeg' : photoExt}`,
        upsert: false,
      });

    if (photoUploadError) {
      throw new Error(
        photoUploadError.message || 'Could not upload your photo. Please try again.'
      );
    }
  }

  onProgress?.('Saving sponsorship details...');
  const row = {
    id,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    city: data.city,
    books_quantity: data.books,
    contribution_amount: data.amount,
    message: data.message || null,
    payment_screenshot_path: screenshotPath,
    sponsor_photo_path: sponsorPhotoPath,
    public_display_consent: publicConsent,
  };

  const { error: insertError } = await supabase.from('sponsorships').insert(row);

  if (insertError) {
    throw new Error(
      insertError.message || 'Could not save sponsorship details. Please try again.'
    );
  }

  return { id };
}

/**
 * Fetches verified sponsors aggregated per supporter, sorted by
 * booksQuantity DESC, then totalContribution DESC.
 * Exposes photos only when public_display_consent = true.
 */
export async function fetchVerifiedSponsors() {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase.rpc('get_verified_sponsors');
  if (error || !Array.isArray(data)) {
    return [];
  }

  const mapped = data.map((row) => {
    let photoUrl = '';
    if (row.sponsor_photo_path) {
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKETS.publicSponsors)
        .getPublicUrl(row.sponsor_photo_path);
      photoUrl = urlData?.publicUrl || '';
    }

    return {
      id: row.id,
      fullName: row.full_name,
      booksQuantity: Number(row.books_quantity) || 0,
      totalContribution: Number(row.total_contribution) || 0,
      photoUrl,
      message: row.message || '',
      isPinned: Boolean(row.is_pinned),
    };
  });

  // Pinned sponsors appear first (preserving SQL pinned_at order),
  // followed by highest Gita quantity, then highest verified contribution.
  return mapped.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (a.isPinned && b.isPinned) return 0;
    return (
      b.booksQuantity - a.booksQuantity ||
      b.totalContribution - a.totalContribution
    );
  });
}

export const fetchPublicSponsors = fetchVerifiedSponsors;
