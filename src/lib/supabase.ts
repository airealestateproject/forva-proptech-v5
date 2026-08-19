import { createClient } from '@supabase/supabase-js';

// VITE_ values are public browser configuration. Environment variables can override
// these defaults in Bolt/Netlify, while the checked-in fallback keeps V4 immediately
// runnable after a GitHub import. Never place a service-role key here.
const DEFAULT_SUPABASE_URL = 'https://enwmqgjkheegiubmurjl.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVud21xZ2praGVlZ2l1Ym11cmpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1NjAyNzAsImV4cCI6MjEwMjEzNjI3MH0.c9hEFaKynxJNSdTfHGcSGUuHM_5F9td7th3Lxm1fb-c';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY).trim();

const projectRef = new URL(supabaseUrl).hostname.split('.')[0];
let keyProjectRef = '';
try {
  const payload = JSON.parse(atob(supabaseAnonKey.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  keyProjectRef = payload.ref || '';
} catch {
  throw new Error('Invalid Supabase anon key format.');
}

if (projectRef !== keyProjectRef) {
  throw new Error('Supabase URL and anon key belong to different projects.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'forva-proptech-auth',
  },
});
