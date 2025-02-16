import { checkDatabaseConnection } from '../db/healthCheck';

export const healthRoutes = {
  'GET /health': async () => {
    const dbHealth = await checkDatabaseConnection();
    
    return {
      status: dbHealth.status,
      data: {
        service: 'Evolv Backend API',
        status: dbHealth.healthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        database: dbHealth
      }
    };
  }
}; 