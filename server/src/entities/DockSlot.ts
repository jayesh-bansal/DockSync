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
import { DockType, DockSlotStatus } from '../types/enums';
import { Facility } from './Facility';
import { User } from './User';
import { Booking } from './Booking';

@Entity('dock_slots')
@Index(['facilityId', 'slotStart'])
@Index(['status', 'slotStart'])
@Check(`"slotEnd" > "slotStart"`)
@Check(`"capacity" > 0`)
@Check(`"bookedCount" <= "capacity"`)
export class DockSlot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'timestamptz' })
  slotStart!: Date;

  @Column({ type: 'timestamptz' })
  slotEnd!: Date;

  @Index()
  @Column({ type: 'enum', enum: DockType })
  dockType!: DockType;

  @Column({ type: 'integer' })
  capacity!: number;

  @Column({ type: 'integer', default: 0 })
  bookedCount!: number;

  @Column({
    type: 'enum',
    enum: DockSlotStatus,
    default: DockSlotStatus.DRAFT,
  })
  status!: DockSlotStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  photoUrl!: string | null;

  @Column({ type: 'uuid' })
  facilityId!: string;

  @ManyToOne(() => Facility, (facility) => facility.dockSlots, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'facilityId' })
  facility!: Facility;

  @Column({ type: 'uuid' })
  publishedById!: string;

  @ManyToOne(() => User, (user) => user.publishedSlots)
  @JoinColumn({ name: 'publishedById' })
  publishedBy!: User;

  @OneToMany(() => Booking, (booking) => booking.dockSlot)
  bookings!: Booking[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
