import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { Event } from '../event/event.entity';
import { Booking } from 'src/booking/booking.entity';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn()
  ticketId: number;

  @ManyToOne(() => Event, event => event.id, { nullable: false })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'int' })
  availableCount: number;

  @Column({ type: 'enum', enum: ['VIP', 'Regular', 'Free'], default: 'Regular' })
  type: 'VIP' | 'Regular' | 'Free';

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @OneToMany(() => Booking, (booking) => booking.ticket)
  bookings: Booking[];
}
