import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BookingStatus, ArrivalOutcome } from '../types/enums';
import { DockSlot } from './DockSlot';
import { CarrierCompany } from './CarrierCompany';
import { User } from './User';
import { Review } from './Review';

@Entity('bookings')
@Index(['carrierCompanyId', 'status'])
@Index(['dockSlotId'])
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  dockSlotId!: string;

  @ManyToOne(() => DockSlot, (slot) => slot.bookings)
  @JoinColumn({ name: 'dockSlotId' })
  dockSlot!: DockSlot;

  @Column({ type: 'uuid' })
  carrierCompanyId!: string;

  @ManyToOne(() => CarrierCompany, (company) => company.bookings)
  @JoinColumn({ name: 'carrierCompanyId' })
  carrierCompany!: CarrierCompany;

  @Column({ type: 'uuid' })
  requestedById!: string;

  @ManyToOne(() => User, (user) => user.requestedBookings)
  @JoinColumn({ name: 'requestedById' })
  requestedBy!: User;

  @Column({ type: 'varchar', length: 100 })
  referenceNumber!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  vehicleRegistration!: string | null;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.REQUESTED,
  })
  status!: BookingStatus;

  @Column({ type: 'enum', enum: ArrivalOutcome, nullable: true })
  arrivalOutcome!: ArrivalOutcome | null;

  @Column({ type: 'timestamptz', nullable: true })
  actualArrivalAt!: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  podDocumentUrl!: string | null;

  @Column({ type: 'uuid', nullable: true })
  decidedById!: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'decidedById' })
  decidedBy!: User | null;

  @Column({ type: 'timestamptz', nullable: true })
  decidedAt!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt!: Date | null;

  @OneToMany(() => Review, (review) => review.booking)
  reviews!: Review[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
