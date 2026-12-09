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

// Fetches live counts, pinned sponsors, and the latest 5 non-sensitive sponsorship records for the dashboard.
export async function getDashboardOverview() {
  requireSupabase();
  const [counts, recentResult, pinnedResult] = await Promise.all([
    getDashboardCounts(),
    supabase
      .from('sponsorships')
      .select(
        'id, full_name, city, books_quantity, contribution_amount, status, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('sponsorships')
      .select(
        'id, full_name, city, books_quantity, contribution_amount, status, public_display_consent, pinned_at'
      )
      .eq('is_pinned', true)
      .order('pinned_at', { ascending: true })
      .limit(3),
  ]);

  if (recentResult.error) throw recentResult.error;

  // Gracefully ignore missing is_pinned column if 08_pinned_sponsors.sql isn't run yet
  const pinned = pinnedResult.error ? [] : pinnedResult.data ?? [];

  return {
    counts,
    recent: recentResult.data ?? [],
    pinned,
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
      'id, full_name, email, phone, city, books_quantity, contribution_amount, message, message_public, payment_screenshot_path, public_display_consent, status, admin_note, email_status, email_sent_at, email_error, is_pinned, pinned_at, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) {
    // Fallback if optional migration SQL files (06/08/09) haven't been executed yet
    if (
      error.code === '42703' ||
      error.code === 'PGRST204' ||
      String(error.message || '').includes('email_status') ||
      String(error.message || '').includes('is_pinned') ||
      String(error.message || '').includes('message_public')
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
  {
    fullName,
    email,
    phone,
    city,
    booksQuantity,
    contributionAmount,
    message,
    messagePublic,
  }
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
    message_public: Boolean(messagePublic),
  };

  const { data, error } = await supabase
    .from('sponsorships')
    .update(payload)
    .eq('id', id)
    .select(
      'id, full_name, email, phone, city, books_quantity, contribution_amount, message, message_public'
    );

  if (error) {
    if (error.code === '42703' || error.code === 'PGRST204') {
      throw new Error(
        'Message visibility is not enabled in the database yet. Please run supabase/09_message_visibility.sql in Supabase SQL Editor.'
      );
    }
    if (error.code === '42501') {
      throw new Error(
        'Permission denied by database. Please run supabase/07_admin_edit_sponsorships.sql and supabase/09_message_visibility.sql in Supabase SQL Editor.'
      );
    }
    throw error;
  }

  if (!data || data.length === 0) {
    throw new Error('The details were not saved. Please sign in again and retry.');
  }
  return data[0];
}

// Toggles whether a sponsor's message is shown publicly (admin only).
export async function setSponsorMessagePublic(id, isPublic) {
  requireSupabase();

  const { data, error } = await supabase
    .from('sponsorships')
    .update({ message_public: Boolean(isPublic) })
    .eq('id', id)
    .select('id, message_public');

  if (error) {
    if (
      error.code === '42703' ||
      error.code === 'PGRST204' ||
      error.code === '42501' ||
      String(error.message || '').includes('message_public')
    ) {
      throw new Error(
        'Message visibility is not enabled in the database yet. Please run supabase/09_message_visibility.sql in Supabase SQL Editor.'
      );
    }
    throw error;
  }

  if (!data || data.length === 0) {
    throw new Error('Could not update message visibility. Please sign in again and retry.');
  }
  return data[0];
}

// Fetches the live pin status for a single sponsorship directly from Supabase.
export async function getSponsorPinStatus(id) {
  requireSupabase();
  const { data, error } = await supabase
    .from('sponsorships')
    .select('id, is_pinned, pinned_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    if (
      error.code === '42703' ||
      error.code === 'PGRST204' ||
      String(error.message || '').includes('is_pinned')
    ) {
      return null;
    }
    throw error;
  }
  return data;
}

// Pins or unpins a verified sponsor card (maximum 3 pinned sponsors at a time).
export async function setSponsorPinned(id, pinned) {
  requireSupabase();

  if (pinned) {
    const { data: pinnedRows, error: countError } = await supabase
      .from('sponsorships')
      .select('id')
      .eq('is_pinned', true)
      .neq('id', id)
      .limit(3);

    if (countError) {
      if (
        countError.code === '42703' ||
        countError.code === 'PGRST204' ||
        String(countError.message || '').includes('is_pinned')
      ) {
        throw new Error(
          'Pinning is not enabled in the database yet. Please run supabase/08_pinned_sponsors.sql in Supabase SQL Editor.'
        );
      }
      throw new Error(
        countError.message || 'Could not check pinned sponsors in database.'
      );
    }

    if ((pinnedRows?.length ?? 0) >= 3) {
      throw new Error('Maximum 3 sponsors can be pinned. Unpin one first.');
    }
  }

  const nextPinned = Boolean(pinned);
  const { data, error } = await supabase
    .from('sponsorships')
    .update({
      is_pinned: nextPinned,
      pinned_at: nextPinned ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select('id, is_pinned, pinned_at');

  if (error) {
    if (error.code === '42703' || error.code === 'PGRST204' || error.code === '42501') {
      throw new Error(
        'Pinning is not enabled in the database yet. Please run supabase/08_pinned_sponsors.sql in Supabase SQL Editor.'
      );
    }
    throw error;
  }

  if (!data || data.length === 0) {
    throw new Error('Could not update pin state. Please sign in again and retry.');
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

// Returns how many gallery photos were uploaded after the current admin last viewed Gallery.
export async function getUnreadGalleryCount() {
  requireSupabase();
  const { data, error } = await supabase.rpc('get_unread_gallery_count');
  if (error) {
    // Graceful fallback if 10_gallery_notifications.sql hasn't been run yet
    return 0;
  }
  return Number(data) || 0;
}

// Marks gallery photos up to seenAt as read for the current admin only.
export async function markGallerySeen(seenAt) {
  requireSupabase();
  const { error } = await supabase.rpc('mark_gallery_seen', {
    seen_at: seenAt || new Date().toISOString(),
  });
  if (error) {
    // Graceful fallback if 10_gallery_notifications.sql hasn't been run yet
    return;
  }
}