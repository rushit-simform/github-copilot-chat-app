// Centralized Supabase client creation using environment variables.
// Define VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in a .env (not committed).
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("[supabaseClient] Missing Supabase environment variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const typingChannel = supabase.channel("typing");
