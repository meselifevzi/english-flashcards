import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.REACT_APP_SUPABASE_URL || 'https://mwwzfwetdkmcroywlocm.supabase.co';
const supabaseAnonKey =
  process.env.REACT_APP_SUPABASE_ANON_KEY ||
  'sb_publishable_UYPf16O0Mr-o2pNNBbF8lg_vvLXNHSy';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

