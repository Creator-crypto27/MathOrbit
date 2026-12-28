
import { supabase } from "./supabase.js";

console.log("MathOrbit Supabase client initialized.");

async function checkSupabase() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("Supabase error:", error.message);
    return;
  }

  console.log("Supabase client is working.", data);
}

checkSupabase();
