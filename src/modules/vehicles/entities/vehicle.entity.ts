import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  DeleteDateColumn,
} from 'typeorm';
import { ModelEntity } from '../../models/entities/model.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity({ name: 'vehicles' })
export class VehicleEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 8 })
  license_plate: string;

  @Column({ type: 'varchar', length: 17 })
  chassis: string;

  @Column({ type: 'varchar', length: 11 })
  renavam: string;

  @Column({ type: 'varchar', length: 4 })
  year: string;

  @Column({ type: 'int' })
  model_id: number;

  @Column({ type: 'int' })
  created_by: number;

  @CreateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime2', nullable: true })
  deleted_at: Date;

  @ManyToOne(() => ModelEntity, (model) => model.vehicles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'model_id' })
  model: ModelEntity;

  @ManyToOne(() => UserEntity, (user) => user.vehicles)
  @JoinColumn({ name: 'created_by' })
  user: UserEntity;
}
