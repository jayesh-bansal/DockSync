import 'reflect-metadata';
import dotenv from 'dotenv';
import { createApp } from './app';
import { initializeDatabase } from './config/data-source';
import { getRedisClient } from './config/redis';

dotenv.config();

const PORT = Number(process.env.PORT) || 5001;

async function bootstrap(): Promise<void> {
  try {
    await initializeDatabase();
    await getRedisClient();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`DockSync API listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start DockSync API:', error);
    process.exit(1);
  }
}

bootstrap();
