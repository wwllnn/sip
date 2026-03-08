import { createClient } from '@supabase/supabase-js';
import { environment } from '../environments/environment';
import { Database } from './types/database.types';

// Create the client once, globally.
export const supabase = createClient<Database>(environment.supabaseUrl, environment.supabaseKey);