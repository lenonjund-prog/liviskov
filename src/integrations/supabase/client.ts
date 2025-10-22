import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://thgmfnszpoglippvmljv.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRoZ21mbnN6cG9nbGlwcHZtbGp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwNzQ5MDIsImV4cCI6MjA3NjY1MDkwMn0.lU05QWcKiGZn5pqAu3lNtAP3QBPOegnrfthHGQ47WX4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);