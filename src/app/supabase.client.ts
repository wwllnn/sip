import { createClient } from '@supabase/supabase-js';
import { environment } from '../environments/environment';

// Create the client once, globally.
export const supabase = createClient(environment.supabaseUrl, environment.supabaseKey);