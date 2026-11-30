import dotenv from 'dotenv';

dotenv.config();

const mongoUri =
  process.env.DATABASE_URL ||
  '';

if (!mongoUri) {
  throw new Error(
    'Database connection string is missing. Set DATABASE_URL in .env'
  );
}

const jwtSecret = process.env.JWT_SECRET || '';
if (!jwtSecret) {
  throw new Error('JWT_SECRET is missing. Set JWT_SECRET in .env');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
} as const;
