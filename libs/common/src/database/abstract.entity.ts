import { PrimaryGeneratedColumn } from 'typeorm';

export abstract class AbstractEntity<T = any> {
  @PrimaryGeneratedColumn()
  id!: number;

  constructor(partial?: Partial<T>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}
