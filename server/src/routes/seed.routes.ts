import { Router, Request, Response } from 'express';
import { SeedService } from '../services/seed.service';
import { dbConnection } from '../config/db';
import { ENV } from '../config/env';

const router = Router();

// POST /api/v1/seed - Trigger database / in-memory seed
router.post('/', async (req: Request, res: Response) => {
  try {
    const result = await SeedService.seedDatabase();
    if (!result.success || result.mode === 'ERROR') {
      res.status(503).json({
        success: false,
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: result.error || 'MongoDB Atlas is not connected',
        },
        data: result,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message:
        result.mode === 'MONGODB'
          ? 'SpotPicx MongoDB Atlas database seeded successfully'
          : 'SpotPicx in-memory development store seeded',
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SEEDING_FAILED',
        message: error.message || 'Failed to seed database',
      },
    });
  }
});

// GET /api/v1/seed/status - Get current seed counts
router.get('/status', (req: Request, res: Response) => {
  const dbStatus = dbConnection.getStatus();
  if (ENV.NODE_ENV !== 'production') {
    SeedService.initializeInMemoryStore();
  }

  res.status(200).json({
    success: true,
    data: {
      databaseConnected: dbStatus.isConnected,
      databaseReadyState: dbStatus.readyState,
      databaseMode: dbStatus.mode,
      categoriesCount: SeedService.inMemoryCategories.size,
      locationsCount: SeedService.inMemoryLocations.size,
      businessesCount: SeedService.inMemoryBusinesses.size,
      isSeeded: SeedService.isSeeded,
    },
  });
});

export default router;
