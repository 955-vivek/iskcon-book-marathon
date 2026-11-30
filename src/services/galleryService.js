import { supabase, isSupabaseConfigured, STORAGE_BUCKETS } from './supabase.js';

// Builds the public web address of a file in the "gallery" bucket.
export function getGalleryImageUrl(imagePath) {
  const { data } = supabase.storage
    .from(STORAGE_BUCKETS.gallery)
    .getPublicUrl(imagePath);
  return data.publicUrl;
}

// Loads published photographs for the public gallery.
// Admin-only functions (upload, delete, publish) are added in Part 6.
export async function fetchPublishedGallery() {
  if (!isSupabaseConfigured) {
    throw new Error('The gallery is not connected to its database yet.');
  }

  const { data, error } = await supabase
    .from('gallery')
    .select('id, image_path, caption, location, distribution_date, created_at')
    .eq('published', true)
    .order('distribution_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(60);

  if (error) {
    console.error('Loading gallery failed:', error);
    throw new Error('We could not load the gallery. Please try again.');
  }

  return data.map((row) => ({
    id: row.id,
    caption: row.caption,
    location: row.location,
    distributionDate: row.distribution_date,
    imageUrl: getGalleryImageUrl(row.image_path),
  }));
}