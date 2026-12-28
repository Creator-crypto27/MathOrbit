
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://ezxmwkgvkfovlxiomkxz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_uxNzlLW4lhSlcl4FnNpdXA_rH8Kam-Z";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
