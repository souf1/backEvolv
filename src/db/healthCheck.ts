import { supabase } from './supabase';

export const checkDatabaseConnection = async () => {
  try {
    // Try to fetch the current timestamp from the database
    const { data, error } = await supabase
      .from('users')
      .select('count(*)', { count: 'exact', head: true });

    if (error) {
      console.error('Database health check failed:', error);
      return {
        status: 503,
        healthy: false,
        error: error.message,
        details: {
          code: error.code,
          hint: error.hint,
          details: error.details
        }
      };
    }

    return {
      status: 200,
      healthy: true,
      timestamp: new Date().toISOString(),
      details: {
        connection: 'successful',
        supabaseUrl: process.env.SUPABASE_URL
      }
    };
  } catch (error) {
    console.error('Health check error:', error);
    return {
      status: 503,
      healthy: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}; 