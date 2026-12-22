import { createApp } from './app';
import { dbConnection } from './config/db';
import { ENV } from './config/env';
import { notFoundHandler } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';

export const startStandaloneServer = async () => {
  const app = createApp();

  // Attempt database connection
  const isConnected = await dbConnection.connect();
  if (isConnected) {
    try {
      const { SeedService } = await import('./services/seed.service');
      const seedResult = await SeedService.seedDatabase();
      if (seedResult.success && seedResult.mode === 'MONGODB') {
        console.log(
          `✅ MongoDB Atlas Collections Ready: ${seedResult.counts.businesses} businesses, ${seedResult.counts.categories} categories, ${seedResult.counts.locations} locations.`
        );
      } else {
        console.error(
          `❌ Standalone seed verification failed (mode=${seedResult.mode}): ${seedResult.error || 'Database did not confirm writes'}`
        );
      }
    } catch (e: any) {
      console.error('Standalone server seed error:', e.message);
    }
  } else {
    const status = dbConnection.getStatus();
    console.error(
      `❌ [Standalone] MongoDB Atlas is NOT connected (readyState=${status.readyState}, state=${status.state}): ${status.message || 'Unknown error'}`
    );
  }

  // 404 & Error handlers for standalone backend mode
  app.use(notFoundHandler);
  app.use(errorHandler);

  const server = app.listen(ENV.PORT, '0.0.0.0', () => {
    console.log(`🚀 [SpotPicks Server] Running on http://0.0.0.0:${ENV.PORT}`);
    console.log(`📡 [Health Endpoint] http://0.0.0.0:${ENV.PORT}${ENV.API_PREFIX}/health`);
  });


  return server;
};

// If run directly
if (process.env.RUN_STANDALONE === 'true') {
  startStandaloneServer();
}
