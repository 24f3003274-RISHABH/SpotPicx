import { DbService } from './db.service';
import { ENV } from '../config/env';

export interface HealthCheckResult {
  status: 'healthy' | 'degraded';
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  database: {
    isConnected: boolean;
    readyState: number;
    state: string;
    name?: string;
    mode: string;
    message?: string;
    host?: string;
  };
  version: string;
}

export class HealthService {
  public static getHealth(): HealthCheckResult {
    const dbStatus = DbService.getDatabaseStatus();
    const isProduction = ENV.NODE_ENV === 'production';

    return {
      status: dbStatus.isConnected ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: ENV.NODE_ENV,
      database: {
        isConnected: dbStatus.isConnected,
        readyState: dbStatus.readyState,
        state: dbStatus.state,
        name: dbStatus.name,
        mode: dbStatus.mode,
        message: dbStatus.message,
        ...(isProduction ? {} : { host: dbStatus.host }),
      },
      version: '1.0.0-phase1',
    };
  }
}
