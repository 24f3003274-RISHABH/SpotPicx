import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { createApp } from './server/src/app';
import { dbConnection } from './server/src/config/db';
import { ENV } from './server/src/config/env';
import { errorHandler } from './server/src/middleware/errorHandler';
import { SitemapService } from './server/src/services/sitemap.service';

async function startServer() {
  // Initialize Express with security, CORS, Morgan, and /api/v1 routes
  const app = createApp();
  const PORT = ENV.PORT || 3000;

  // Root level sitemap & robots.txt for standard search crawler requests
  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = process.env.SITE_URL || 'https://spotpicx.me';
    const xml = await SitemapService.generateSitemapXml(baseUrl);
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.SITE_URL || 'https://spotpicx.me';
    const txt = SitemapService.generateRobotsTxt(baseUrl);
    res.setHeader('Content-Type', 'text/plain');
    res.send(txt);
  });

  // Initialize MongoDB connection asynchronously (keeps HTTP server responsive for health checks)
  dbConnection.connect().then(async (isConnected) => {
    if (!isConnected) {
      const status = dbConnection.getStatus();
      console.error(
        `❌ [Startup] MongoDB Atlas is NOT connected (readyState=${status.readyState}, state=${status.state}): ${status.message || 'Unknown error'}`
      );
      if (ENV.NODE_ENV === 'production') {
        console.error(
          '❌ [Startup] Refusing to report in-memory seed data as MongoDB Atlas or start background schedulers while disconnected.'
        );
      }
      return;
    }

    // Automatically populate missing MongoDB Atlas collections (non-destructive)
    try {
      const { SeedService } = await import('./server/src/services/seed.service');

      console.log('🔄 Checking and populating missing MongoDB Atlas collections...');
      const seedResult = await SeedService.seedDatabase();
      if (seedResult.success && seedResult.mode === 'MONGODB') {
        console.log(
          `✅ MongoDB Atlas Collections Ready: ${seedResult.counts.businesses} businesses, ${seedResult.counts.categories} categories, ${seedResult.counts.locations} locations.`
        );
      } else {
        console.error(
          `❌ [Startup] MongoDB Atlas seed verification failed (mode=${seedResult.mode}): ${seedResult.error || 'Database did not confirm writes'}`
        );
        return;
      }
    } catch (seedErr: any) {
      console.error('❌ [Startup] MongoDB initial seed failed:', seedErr?.message || seedErr);
      return;
    }

    // Start Ingestion Scheduler Service only after verified MongoDB connection
    try {
      const { IngestionSchedulerService } = await import('./server/src/services/scheduler.service');
      IngestionSchedulerService.start();
    } catch (schedErr: any) {
      console.warn('Ingestion scheduler startup notice:', schedErr?.message || schedErr);
    }
  }).catch((err) => {
    console.error('❌ [Startup] MongoDB initialization error:', err?.message || err);
  });


  // Attach Vite middleware in development or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Error handling middleware
  app.use(errorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✨ [SpotPicks] Full-stack application ready at http://0.0.0.0:${PORT}`);
    console.log(`🔌 [API Health] http://0.0.0.0:${PORT}/api/v1/health`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SpotPicks server:', err);
  process.exit(1);
});
