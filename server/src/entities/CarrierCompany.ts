import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CarrierApprovalStatus } from '../types/enums';
import { User } from './User';
import { Booking } from './Booking';

@Entity('carrier_companies')
export class CarrierCompany {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
  registrationNumber!: string | null;

  @Column({
    type: 'enum',
    enum: CarrierApprovalStatus,
    default: CarrierApprovalStatus.PENDING,
  })
  approvalStatus!: CarrierApprovalStatus;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  reliabilityScore!: string | null;

  @OneToMany(() => User, (user) => user.carrierCompany)
  representatives!: User[];

  @OneToMany(() => Booking, (booking) => booking.carrierCompany)
  bookings!: Booking[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
