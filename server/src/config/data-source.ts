import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User';
import { Facility } from '../entities/Facility';
import { CarrierCompany } from '../entities/CarrierCompany';
import { DockSlot } from '../entities/DockSlot';
import { Booking } from '../entities/Booking';
import { Review } from '../entities/Review';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/docksync',
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Facility, CarrierCompany, DockSlot, Booking, Review],
  migrations: ['src/migrations/*.ts'],
});

export async function initializeDatabase(): Promise<void> {
  if (AppDataSource.isInitialized) {
    return;
  }
  try {
    await AppDataSource.initialize();
    console.log('Connected to PostgreSQL via TypeORM');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}
