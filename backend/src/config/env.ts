import dotenv from 'dotenv';

dotenv.config();

const mongoUri =
  process.env.DATABASE_URL ||
  process.env.DATABSE_URL ||
  process.env.MONGO_URI ||
  '';

if (!mongoUri) {
  throw new Error(
    'Database connection string is missing. Set DATABASE_URL in .env'
  );
}

const jwtAccessSecret =
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || '';
if (!jwtAccessSecret) {
  throw new Error(
    'JWT_ACCESS_SECRET is missing. Set JWT_ACCESS_SECRET in .env'
  );
}

const jwtRefreshSecret =
  process.env.JWT_REFRESH_SECRET || `${jwtAccessSecret}_refresh`;

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  jwtAccessSecret,
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshSecret,
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
} as const;
