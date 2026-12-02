
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL =
    'https://eehvjvwxcsxeldpfdzzj.supabase.co';

const SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_Fvy0lw-jnEpComGViElWHw_aM1N_BJp';

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true
        }
    }
);
