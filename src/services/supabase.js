import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const STORAGE_BUCKETS = {
  paymentScreenshots: 'payment-screenshots',
  gallery: 'gallery',
  sponsorPhotos: 'sponsor-photos',
  publicSponsors: 'public-sponsors',
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
