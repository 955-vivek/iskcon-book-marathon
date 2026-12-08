import { supabase, isSupabaseConfigured, STORAGE_BUCKETS } from './supabase.js';

function requireSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error('The website is not connected to its database yet.');
  }
}

// Signs in with email and password using Supabase Auth.
export async function signInAdmin(email, password) {
  requireSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    // Keep the message vague on purpose.
    return { error: new Error('Incorrect email or password.') };
  }
  return { error: null };
}

export async function signOutAdmin() {
  requireSupabase();
  await supabase.auth.signOut();
}

// True only if this user's id is listed in the admin_users table.
// The database policy lets a user read only their OWN row there.
export async function checkIsAdmin(userId) {
  requireSupabase();
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

async function countSponsorships(status) {
  let query = supabase
    .from('sponsorships')
    .select('id', { count: 'exact', head: true });
  if (status) query = query.eq('status', status);

  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

// Real numbers from the database. Nothing is hardcoded.
export async function getDashboardCounts() {
  requireSupabase();
  const [total, pending, verified, rejected] = await Promise.all([
    countSponsorships(null),
    countSponsorships('pending'),
    countSponsorships('verified'),
    countSponsorships('rejected'),
  ]);
  return { total, pending, verified, rejected };
}

// Fetches live counts and the latest 5 non-sensitive sponsorship records for the dashboard.
export async function getDashboardOverview() {
  requireSupabase();
  const [counts, recentResult] = await Promise.all([
    getDashboardCounts(),
    supabase
      .from('sponsorships')
      .select(
        'id, full_name, city, books_quantity, contribution_amount, status, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  if (recentResult.error) throw recentResult.error;

  return {
    counts,
    recent: recentResult.data ?? [],
    fetchedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------
// Part 6B: sponsorship management
// ---------------------------------------------------------------------

export const SPONSORSHIP_STATUSES = ['pending', 'verified', 'rejected'];

// Loads submissions, newest first (up to 500).
// The database only returns rows to admins.
export async function fetchSponsorships() {
  requireSupabase();
  const { data, error } = await supabase
    .from('sponsorships')
    .select(
      'id, full_name, email, phone, city, books_quantity, contribution_amount, message, payment_screenshot_path, status, admin_note, email_status, email_sent_at, email_error, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) {
    // Fallback if 06_verification_emails.sql hasn't been executed in Supabase yet
    if (
      error.code === '42703' ||
      error.code === 'PGRST204' ||
      String(error.message || '').includes('email_status')
    ) {
      const fallback = await supabase
        .from('sponsorships')
        .select(
          'id, full_name, email, phone, city, books_quantity, contribution_amount, message, payment_screenshot_path, status, admin_note, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(500);
      if (fallback.error) throw fallback.error;
      return fallback.data;
    }
    throw error;
  }
  return data;
}

// Creates a private link to a payment screenshot that expires in 5 minutes.
// Only admins are allowed to do this (storage policy from Part 4).
export async function getScreenshotUrl(path) {
  requireSupabase();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKETS.paymentScreenshots)
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    throw error || new Error('Could not create a screenshot link.');
  }
  return data.signedUrl;
}

// Changes ONLY status and admin_note (the only columns admins may update).
export async function updateSponsorship(id, { status, adminNote }) {
  requireSupabase();

  if (!SPONSORSHIP_STATUSES.includes(status)) {
    throw new Error('Invalid status.');
  }

  const note = (adminNote || '').trim();
  if (note.length > 1000) {
    throw new Error('The note must be 1000 characters or fewer.');
  }

  const { data, error } = await supabase
    .from('sponsorships')
    .update({ status, admin_note: note === '' ? null : note })
    .eq('id', id)
    .select('id, status, admin_note');

  if (error) throw error;

  // If the database blocked the change, no row comes back and no error is raised.
  if (!data || data.length === 0) {
    throw new Error('The change was not saved. Please sign in again and retry.');
  }
  return data[0];
}

// Updates donor-submitted details on a sponsorship record (admin only).
export async function updateSponsorshipDetails(
  id,
  { fullName, email, phone, city, booksQuantity, contributionAmount, message }
) {
  requireSupabase();

  const payload = {
    full_name: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    city: city.trim(),
    books_quantity: Number(booksQuantity),
    contribution_amount: Number(contributionAmount),
    message: (message || '').trim() || null,
  };

  const { data, error } = await supabase
    .from('sponsorships')
    .update(payload)
    .eq('id', id)
    .select(
      'id, full_name, email, phone, city, books_quantity, contribution_amount, message'
    );

  if (error) {
    if (error.code === '42501') {
      throw new Error(
        'Permission denied by database. Please run supabase/07_admin_edit_sponsorships.sql in Supabase SQL Editor.'
      );
    }
    throw error;
  }

  if (!data || data.length === 0) {
    throw new Error('The details were not saved. Please sign in again and retry.');
  }
  return data[0];
}

// Triggers the secure Supabase Edge Function to send a confirmation email
// for a verified sponsorship. Idempotent on the server if already sent.
export async function sendVerificationEmail(sponsorshipId) {
  requireSupabase();

  const { data, error } = await supabase.functions.invoke(
    'send-verification-email',
    { body: { sponsorshipId } }
  );

  if (error) {
    return {
      ok: false,
      email_status: 'failed',
      email_sent_at: null,
      email_error: error.message || 'Could not reach email service.',
    };
  }

  return data;
}

// ---------------------------------------------------------------------
// Part 6C: gallery management
// ---------------------------------------------------------------------

export const GALLERY_LIMITS = {
  maxCaption: 300,
  maxLocation: 120,
  maxFileMB: 10,
};

const GALLERY_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const GALLERY_COLUMNS =
  'id, image_path, caption, location, distribution_date, published, created_at';

// Turns empty text into null and checks the length.
function cleanText(value, maxLength, label) {
  const text = (value || '').trim();
  if (text.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }
  return text === '' ? null : text;
}

// Loads ALL photographs (published and hidden). Only admins can read hidden ones.
export async function fetchAllGallery() {
  requireSupabase();
  const { data, error } = await supabase
    .from('gallery')
    .select(GALLERY_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw error;
  return data;
}

// Uploads the image to the gallery bucket, then saves its database row.
export async function uploadGalleryPhoto({
  file,
  caption,
  location,
  distributionDate,
  published,
}) {
  requireSupabase();

  const extension = GALLERY_EXTENSIONS[file?.type];
  if (!extension) {
    throw new Error('Only JPG, PNG or WebP images are allowed.');
  }
  if (file.size > GALLERY_LIMITS.maxFileMB * 1024 * 1024) {
    throw new Error(`The image must be smaller than ${GALLERY_LIMITS.maxFileMB} MB.`);
  }

  const cleanCaption = cleanText(caption, GALLERY_LIMITS.maxCaption, 'The caption');
  const cleanLocation = cleanText(location, GALLERY_LIMITS.maxLocation, 'The location');

  // Random name: the original file name is never stored or shown.
  const imagePath = `${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKETS.gallery)
    .upload(imagePath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Gallery upload failed:', uploadError);
    throw new Error('The image could not be uploaded. Please try again.');
  }

  const { data, error: insertError } = await supabase
    .from('gallery')
    .insert({
      image_path: imagePath,
      caption: cleanCaption,
      location: cleanLocation,
      distribution_date: distributionDate || null,
      published: Boolean(published),
    })
    .select(GALLERY_COLUMNS);

  if (insertError || !data || data.length === 0) {
    console.error('Saving gallery row failed:', insertError);
    // Remove the image we just uploaded so no orphan file is left behind.
    await supabase.storage.from(STORAGE_BUCKETS.gallery).remove([imagePath]);
    throw new Error('The photo could not be saved. Please try again.');
  }

  return data[0];
}

// Updates any of: caption, location, distributionDate, published.
export async function updateGalleryPhoto(id, fields) {
  requireSupabase();

  const payload = {};
  if ('caption' in fields) {
    payload.caption = cleanText(fields.caption, GALLERY_LIMITS.maxCaption, 'The caption');
  }
  if ('location' in fields) {
    payload.location = cleanText(fields.location, GALLERY_LIMITS.maxLocation, 'The location');
  }
  if ('distributionDate' in fields) {
    payload.distribution_date = fields.distributionDate || null;
  }
  if ('published' in fields) {
    payload.published = Boolean(fields.published);
  }

  const { data, error } = await supabase
    .from('gallery')
    .update(payload)
    .eq('id', id)
    .select(GALLERY_COLUMNS);

  if (error) throw error;

  // No row back and no error means the database blocked the change.
  if (!data || data.length === 0) {
    throw new Error('The change was not saved. Please sign in again and retry.');
  }
  return data[0];
}

// Deletes the database row first, then the image file.
export async function deleteGalleryPhoto(id, imagePath) {
  requireSupabase();

  const { data, error } = await supabase
    .from('gallery')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error('The photo was not deleted. Please sign in again and retry.');
  }

  const { error: removeError } = await supabase.storage
    .from(STORAGE_BUCKETS.gallery)
    .remove([imagePath]);

  if (removeError) {
    // The photo is already gone from the website. Only the file is left.
    console.warn('Photo row deleted, but the image file could not be removed:', removeError);
  }
}