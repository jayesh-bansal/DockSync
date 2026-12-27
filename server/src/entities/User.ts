import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { UserRole } from '../types/enums';
import { Facility } from './Facility';
import { CarrierCompany } from './CarrierCompany';
import { DockSlot } from './DockSlot';
import { Booking } from './Booking';
import { Review } from './Review';

@Entity('users')
@Check(
  `"role" = 'ADMIN' AND "facilityId" IS NULL AND "carrierCompanyId" IS NULL OR "role" = 'DOCK_MANAGER' AND "facilityId" IS NOT NULL AND "carrierCompanyId" IS NULL OR "role" = 'CARRIER_REP' AND "carrierCompanyId" IS NOT NULL AND "facilityId" IS NULL`,
)
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 150 })
  fullName!: string;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ type: 'uuid', nullable: true })
  facilityId!: string | null;

  @ManyToOne(() => Facility, (facility) => facility.managers, { nullable: true })
  @JoinColumn({ name: 'facilityId' })
  facility!: Facility | null;

  @Column({ type: 'uuid', nullable: true })
  carrierCompanyId!: string | null;

  @ManyToOne(() => CarrierCompany, (company) => company.representatives, {
    nullable: true,
  })
  @JoinColumn({ name: 'carrierCompanyId' })
  carrierCompany!: CarrierCompany | null;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @OneToMany(() => DockSlot, (slot) => slot.publishedBy)
  publishedSlots!: DockSlot[];

  @OneToMany(() => Booking, (booking) => booking.requestedBy)
  requestedBookings!: Booking[];

  @OneToMany(() => Review, (review) => review.author)
  reviews!: Review[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
