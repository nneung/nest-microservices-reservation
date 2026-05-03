import { AbstractEntity } from '@app/common/database/abstract.entity';
import { Entity, JoinTable, ManyToMany } from 'typeorm';
import { Column } from 'typeorm';
import { Role } from './role.entity';

@Entity()
export class User extends AbstractEntity<User> {
  constructor(partial?: Partial<User>) {
    super();
    if (partial) {
      Object.assign(this, partial);
    }
  }

  @Column({ nullable: false })
  email!: string;

  @Column({ nullable: false })
  password!: string;

  @ManyToMany(() => Role, { eager: true, cascade: true })
  @JoinTable()
  roles?: Role[];
}
