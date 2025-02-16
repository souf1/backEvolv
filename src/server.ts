import { userRoutes } from './routes/userRoutes';
import { healthRoutes } from './routes/healthRoutes';
import { config } from 'dotenv';

// Load environment variables
config();

// Verify environment variables
const requiredEnvVars = ['DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

console.log('Starting server with configuration:');
console.log(`Port: ${process.env.PORT || 3000}`);
console.log(`Database URL: ${process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@')}`);
console.log(`Supabase URL: ${process.env.SUPABASE_URL}`);

const server = Bun.serve({
  port: process.env.PORT || 3000,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;
    const route = `${method} ${path}`;

    console.log(`${new Date().toISOString()} - ${method} ${path}`);

    // CORS headers
    const headers = new Headers({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    });

    // Handle OPTIONS request for CORS
    if (method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    // Combine all routes
    const routes = {
      ...userRoutes,
      ...healthRoutes
    };

    // Route handling
    const handler = routes[route as keyof typeof routes];
    if (handler) {
      try {
        const result = await handler(req);
        console.log(`Response for ${route}:`, result);
        return new Response(JSON.stringify(result.data), {
          status: result.status,
          headers,
        });
      } catch (error) {
        console.error(`Error handling ${route}:`, error);
        return new Response(
          JSON.stringify({ 
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
          }),
          { status: 500, headers }
        );
      }
    }

    // 404 Not Found
    return new Response(
      JSON.stringify({ error: 'Not Found', path, method }),
      { status: 404, headers }
    );
  },
});

console.log(`Server running at http://localhost:${server.port}`); 