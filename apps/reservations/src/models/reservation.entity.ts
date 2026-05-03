import { AbstractEntity } from '@app/common/database/abstract.entity';
import { Column, Entity } from 'typeorm';

@Entity()
export class Reservation extends AbstractEntity<Reservation> {
  constructor(partial?: Partial<Reservation>) {
    super();
    if (partial) {
      Object.assign(this, partial);
    }
  }

  @Column({ type: 'timestamp', nullable: false })
  timestamp!: Date;

  @Column({ type: 'timestamp', nullable: false })
  startDate!: Date;

  @Column({ type: 'timestamp', nullable: false })
  endDate!: Date;

  @Column({ type: 'int', nullable: false })
  userId!: number;

  @Column({ type: 'varchar', nullable: false })
  invoiceId!: string;
}
