import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://fbjypubjmdrkxhzotzxi.supabase.co";
const supabaseAnonKey = "sb_publishable_W4XpzFybiTT5n1aQLHec7A_c4TAwlMf";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
