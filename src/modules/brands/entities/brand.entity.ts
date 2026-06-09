import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  DeleteDateColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { ModelEntity } from '../../models/entities/model.entity';

@Entity({ name: 'brands' })
export class BrandEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @CreateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime2', nullable: true })
  deleted_at: Date;

  @Column({ type: 'int' })
  created_by: number;

  @ManyToOne(() => UserEntity, (user) => user.brands)
  @JoinColumn({ name: 'created_by' })
  user: UserEntity;

  @OneToMany(() => ModelEntity, (model) => model.brand)
  models: ModelEntity[];
}
