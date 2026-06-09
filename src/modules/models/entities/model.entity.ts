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
import { BrandEntity } from '../../brands/entities/brand.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { VehicleEntity } from '../../vehicles/entities/vehicle.entity';

@Entity({ name: 'models' })
export class ModelEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({ type: 'int' })
  brand_id: number;

  @CreateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime2', nullable: true })
  deleted_at?: Date;

  @Column({ type: 'int' })
  created_by: number;

  @ManyToOne(() => BrandEntity, (brand) => brand.models, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'brand_id' })
  brand: BrandEntity;

  @ManyToOne(() => UserEntity, (user) => user.models)
  @JoinColumn({ name: 'created_by' })
  user: UserEntity;

  @OneToMany(() => VehicleEntity, (vehicle) => vehicle.model)
  vehicles: VehicleEntity[];
}
