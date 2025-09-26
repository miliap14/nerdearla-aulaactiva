import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://pldbliphkvqpstavopch.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsZGJsaXBoa3ZxcHN0YXZvcGNoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2NDAwNDYsImV4cCI6MjA3NDIxNjA0Nn0.5yYlXufmqEMspPV1KMZKm61IM3cNISTRbLeZKQQK2ZM";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
