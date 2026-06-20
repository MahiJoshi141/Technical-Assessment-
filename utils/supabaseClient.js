import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://maoupdjxszpqprwqfjce.supabase.co'
const SUPABASE_KEY = 'sb_publishable_mg0zhIdT1CoYvETMbEGHLw__kpz52RK'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// Initialize database tables if they don't exist
export async function initializeDatabase() {
  try {
    // Check if table exists by querying it
    const { data, error } = await supabase
      .from('weather_records')
      .select('count')
      .limit(1)

    if (error && error.code === 'PGRST116') {
      // Table doesn't exist, create it
      console.log('Creating weather_records table...')
      // Note: Table creation should be done via Supabase dashboard
      // or via PostgreSQL admin interface
    }
  } catch (err) {
    console.error('Error initializing database:', err)
  }
}
