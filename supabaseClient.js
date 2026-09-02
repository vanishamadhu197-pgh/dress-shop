// Initialize Supabase Client
const SUPABASE_URL = 'https://zhholsgkkkgcscowyxwr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_wOA5lUzzjUaznsB6AI31xA_ulD4hwZb';

// The supabase client library is loaded via CDN in the HTML files before this script
const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper function to check if a user is logged in
async function getCurrentUser() {
  const { data: { user }, error } = await sbClient.auth.getUser();
  if (error) {
    console.error("Auth error:", error.message);
    return null;
  }
  return user;
}
