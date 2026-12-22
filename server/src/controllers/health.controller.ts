import { Request, Response } from 'express';
import { HealthService } from '../services/health.service';

export const getHealth = (req: Request, res: Response) => {
  const healthData = HealthService.getHealth();
  const isDbHealthy = healthData.database.isConnected;

  return res.status(200).json({
    success: isDbHealthy || process.env.NODE_ENV !== 'production',
    message: isDbHealthy
      ? 'SpotPicx API is running'
      : 'SpotPicx API is running (database disconnected)',
    data: healthData,
  });
};
