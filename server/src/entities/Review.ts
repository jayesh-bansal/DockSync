import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { ReviewDirection } from '../types/enums';
import { Booking } from './Booking';
import { User } from './User';

@Entity('reviews')
@Index(['bookingId', 'direction'], { unique: true })
@Check(`"rating" BETWEEN 1 AND 5`)
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  bookingId!: string;

  @ManyToOne(() => Booking, (booking) => booking.reviews)
  @JoinColumn({ name: 'bookingId' })
  booking!: Booking;

  @Column({ type: 'uuid' })
  authorId!: string;

  @ManyToOne(() => User, (user) => user.reviews)
  @JoinColumn({ name: 'authorId' })
  author!: User;

  @Column({ type: 'enum', enum: ReviewDirection })
  direction!: ReviewDirection;

  @Column({ type: 'smallint' })
  rating!: number;

  @Column({ type: 'text', nullable: true })
  comment!: string | null;

  @Column({ type: 'boolean', default: false })
  isReported!: boolean;

  @Column({ type: 'uuid', nullable: true })
  reportedById!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  reportedAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
