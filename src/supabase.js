import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
export const NETWORKS = [
  { id: 'Vodacom', color: '#e60000', tag: 'Mtandao wa Vodacom' },
  { id: 'Yas', color: '#ffd400', tag: 'Mtandao wa Yas' },
  { id: 'Airtel', color: '#ff2a3d', tag: 'Mtandao wa Airtel' },
  { id: 'Halotel', color: '#ff7a00', tag: 'Mtandao wa Halotel' },
]
