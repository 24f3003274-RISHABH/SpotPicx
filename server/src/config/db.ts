import mongoose from 'mongoose';
import { ENV } from './env';

const DEFAULT_DB_NAME = 'spotpicx';

// Enable command buffering only outside production so failed prod connections fail fast
mongoose.set('bufferCommands', ENV.NODE_ENV !== 'production');

interface DBStatus {
  isConnected: boolean;
  readyState: number;
  state: string;
  host?: string;
  name?: string;
  mode: 'atlas_connected' | 'offline_dev_mode' | 'connecting' | 'error';
  message?: string;
}

const stateMap: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export const sanitizeMongoError = (err: unknown): string => {
  const raw = err instanceof Error ? err.message : String(err || 'Unknown database error');
  return raw
    .replace(/mongodb(?:\+srv)?:\/\/[^\s'"]+/gi, 'mongodb://[REDACTED]')
    .replace(/\/\/[^:@\s]+:[^@\s]+@/g, '//[REDACTED]@')
    .trim();
};

class DatabaseConnection {
  private static instance: DatabaseConnection;
  private isConnecting: boolean = false;
  private connectionAttempted: boolean = false;
  private lastError: string | null = null;
  private listenersAttached: boolean = false;

  private constructor() {}

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  private sanitizeMongoUri(uri: string): string {
    let sanitized = uri.trim();

    // Safely normalize credentials when special characters or unencoded '@' are present
    const schemeMatch = sanitized.match(/^(mongodb(?:\+srv)?:\/\/)(.*)$/);
    if (schemeMatch) {
      const scheme = schemeMatch[1];
      const rest = schemeMatch[2];

      // Find the last '@' which separates credentials from host/query
      const lastAtIndex = rest.lastIndexOf('@');
      if (lastAtIndex !== -1) {
        const creds = rest.substring(0, lastAtIndex);
        const hostAndRest = rest.substring(lastAtIndex + 1);

        // Split creds by the first ':' to get username and password
        const colonIndex = creds.indexOf(':');
        if (colonIndex !== -1) {
          const username = safeDecode(creds.substring(0, colonIndex));
          const rawPassword = safeDecode(creds.substring(colonIndex + 1));

          const encodedUser = encodeURIComponent(username);
          const encodedPass = encodeURIComponent(rawPassword);

          sanitized = `${scheme}${encodedUser}:${encodedPass}@${hostAndRest}`;
        }
      }
    }

    // Ensure a default database name (spotpicx) exists when URI omits one
    if (sanitized.includes('.mongodb.net/?') || sanitized.endsWith('.mongodb.net/')) {
      sanitized = sanitized
        .replace('.mongodb.net/?', `.mongodb.net/${DEFAULT_DB_NAME}?`)
        .replace(/\.mongodb\.net\/$/, `.mongodb.net/${DEFAULT_DB_NAME}`);
    } else if (sanitized.endsWith('.mongodb.net')) {
      sanitized = `${sanitized}/${DEFAULT_DB_NAME}`;
    }

    return sanitized;
  }

  private extractDatabaseName(uri: string): string {
    const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/);
    return match?.[1] ? safeDecode(match[1]) : DEFAULT_DB_NAME;
  }

  private isValidMongoUri(uri: string): boolean {
    if (!uri || typeof uri !== 'string') return false;
    const trimmed = uri.trim();
    if (trimmed.length === 0) return false;
    if (trimmed.includes('<username>') || trimmed.includes('<password>') || trimmed.includes('CLUSTER_NAME')) return false;
    return trimmed.startsWith('mongodb://') || trimmed.startsWith('mongodb+srv://');
  }

  private attachEventListeners(): void {
    if (this.listenersAttached) return;
    this.listenersAttached = true;

    mongoose.connection.on('connected', () => {
      const dbName = mongoose.connection.name || DEFAULT_DB_NAME;
      console.log(
        `✅ [MongoDB] Connection successful (readyState=${mongoose.connection.readyState}, database=${dbName}).`
      );
      this.lastError = null;
    });

    mongoose.connection.on('error', (err) => {
      const safeMsg = sanitizeMongoError(err);
      this.lastError = safeMsg;
      console.error(
        `❌ [MongoDB] Runtime connection error (readyState=${mongoose.connection.readyState}, database=${mongoose.connection.name || DEFAULT_DB_NAME}): ${safeMsg}`
      );
    });

    mongoose.connection.on('disconnected', () => {
      console.warn(
        `🔌 [MongoDB] Connection disconnected (readyState=${mongoose.connection.readyState}, database=${mongoose.connection.name || DEFAULT_DB_NAME}).`
      );
    });
  }

  public async connect(): Promise<boolean> {
    const uri = ENV.MONGODB_URI?.trim();
    this.attachEventListeners();

    if (!this.isValidMongoUri(uri)) {
      this.lastError = 'MONGODB_URI is not configured with a valid mongodb:// or mongodb+srv:// connection string';
      if (ENV.NODE_ENV === 'production') {
        console.error(
          `❌ [MongoDB] Connection failed (readyState=${mongoose.connection.readyState}, database=${DEFAULT_DB_NAME}): ${this.lastError}`
        );
      } else {
        console.log('ℹ️ [MongoDB] MONGODB_URI not configured; using local in-memory mode for development.');
      }
      return false;
    }

    if (mongoose.connection.readyState === 1) {
      return true;
    }

    if (this.isConnecting) {
      return false;
    }

    let targetDb = DEFAULT_DB_NAME;
    try {
      this.isConnecting = true;
      this.connectionAttempted = true;
      const processedUri = this.sanitizeMongoUri(uri);
      targetDb = this.extractDatabaseName(processedUri);
      console.log(`⏳ [MongoDB] Connecting to MongoDB Atlas (database=${targetDb})...`);

      const conn = await mongoose.connect(processedUri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
        minPoolSize: 2,
        autoIndex: ENV.NODE_ENV !== 'production',
      });

      this.isConnecting = false;
      this.lastError = null;
      console.log(
        `✅ [MongoDB] Connection successful (readyState=${conn.connection.readyState}, database=${conn.connection.name || targetDb}).`
      );
      return true;
    } catch (err: unknown) {
      this.isConnecting = false;
      const safeMsg = sanitizeMongoError(err);
      this.lastError = safeMsg;
      console.error(
        `❌ [MongoDB] Connection failed (readyState=${mongoose.connection.readyState}, database=${targetDb}): ${safeMsg}`
      );
      return false;
    }
  }

  public async disconnect(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('🛑 [MongoDB] Disconnected.');
    }
  }

  public getStatus(): DBStatus {
    const readyState = mongoose.connection.readyState;
    const isConnected = readyState === 1;
    const isProduction = ENV.NODE_ENV === 'production';

    let mode: DBStatus['mode'] = isProduction ? 'error' : 'offline_dev_mode';
    if (isConnected) {
      mode = 'atlas_connected';
    } else if (this.isConnecting) {
      mode = 'connecting';
    } else if (this.lastError) {
      mode = 'error';
    }

    let message = 'Connected to MongoDB Atlas';
    if (!isConnected) {
      if (this.lastError) {
        message = this.lastError;
      } else if (isProduction) {
        message = 'MongoDB Atlas is not connected';
      } else {
        message = 'Operating in offline development mode';
      }
    }

    return {
      isConnected,
      readyState,
      state: stateMap[readyState] || 'disconnected',
      host: mongoose.connection.host || undefined,
      name: mongoose.connection.name || undefined,
      mode,
      message,
    };
  }
}

export const dbConnection = DatabaseConnection.getInstance();

