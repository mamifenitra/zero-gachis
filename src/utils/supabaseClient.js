import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[Zéro Gâchis] Variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY manquantes.')
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '')
