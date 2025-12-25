
import { createClient } from '@supabase/supabase-js';

/**
 * SUNLITE.GG Supabase Konfiguratsiyasi
 */
const SUPABASE_URL: string = 'https://wkehzoueixczadffhttm.supabase.co';
const SUPABASE_ANON_KEY: string = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrZWh6b3VlaXhjemFkZmZodHRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2Nzg0MzIsImV4cCI6MjA4MjI1NDQzMn0.Y_labT2DaFT_EiGGs9S-Ttqm_qXRaua9XR-ljOc2PP8';

export const isSupabaseConfigured = 
  SUPABASE_URL.includes('supabase.co') && 
  SUPABASE_ANON_KEY.length > 20;

if (isSupabaseConfigured) {
  console.log("🚀 SUNLITE.GG: Supabase ulanishi faollashtirildi.");
} else {
  console.warn("⚠️ SUNLITE.GG: Supabase ulanmagan, Mock Mode ishlamoqda.");
}

const fallbackUrl = 'https://placeholder.supabase.co';
const fallbackKey = 'placeholder';

export const supabase = createClient(
  isSupabaseConfigured ? SUPABASE_URL : fallbackUrl,
  isSupabaseConfigured ? SUPABASE_ANON_KEY : fallbackKey
);
