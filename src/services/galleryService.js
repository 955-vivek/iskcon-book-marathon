import { supabase, isSupabaseConfigured, STORAGE_BUCKETS } from './supabase.js';
import { validateOptionalImage } from '../utils/validation.js';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getGalleryExtension(file) {
  if (file?.type && MIME_TO_EXT[file.type]) {
    return MIME_TO_EXT[file.type];
  }
  const ext = file?.name?.split('.').pop()?.toLowerCase();
  if (ext === 'jpeg' || ext === 'jpg') return 'jpg';
  if (ext === 'png' || ext === 'webp') return ext;
  throw new Error('Only JPG, JPEG, PNG or WEBP images are allowed.');
}

// Builds the public web address of a file in the "gallery" bucket.
export function getGalleryImageUrl(imagePath) {
  const { data } = supabase.storage
    .from(STORAGE_BUCKETS.gallery)
    .getPublicUrl(imagePath);
  return data.publicUrl;
}

// Loads published photographs for the public gallery, newest upload first.
export async function fetchPublishedGallery() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('The gallery is not connected to its database yet.');
  }

  const { data, error } = await supabase
    .from('gallery')
    .select('id, image_path, caption, location, distribution_date, created_at')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(120);

  if (error) {
    console.error('Loading gallery failed:', error);
    throw new Error('We could not load the gallery. Please try again.');
  }

  return data.map((row) => ({
    id: row.id,
    caption: row.caption,
    location: row.location,
    distributionDate: row.distribution_date,
    createdAt: row.created_at,
    imageUrl: getGalleryImageUrl(row.image_path),
  }));
}

// Allows any visitor to submit a photo for admin review (published = false).
export async function submitPublicGalleryPhoto({
  file,
  caption,
  location,
  distributionDate,
}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('The gallery is not connected to its database yet.');
  }
  if (!file) {
    throw new Error('Please choose a photograph to upload.');
  }

  const validationError = validateOptionalImage(file, 10);
  if (validationError) {
    throw new Error(validationError);
  }

  const id = crypto.randomUUID();
  const ext = getGalleryExtension(file);
  const imagePath = `${id}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKETS.gallery)
    .upload(imagePath, file, {
      contentType: file.type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message || 'Could not upload photograph. Please try again.'
    );
  }

  const { error: insertError } = await supabase.from('gallery').insert({
    id,
    image_path: imagePath,
    caption: caption?.trim() || null,
    location: location?.trim() || null,
    distribution_date: distributionDate || null,
  });

  if (insertError) {
    throw new Error(
      insertError.message || 'Could not submit photograph. Please try again.'
    );
  }

  return { id };
}
