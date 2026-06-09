import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BrandEntity } from '../../brands/entities/brand.entity';
import { ModelEntity } from '../../models/entities/model.entity';
import { VehicleEntity } from '../../vehicles/entities/vehicle.entity';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({
    type: 'varchar',
    length: 50,
  })
  nickname: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  password: string;

  @Column({
    type: 'varchar',
    length: 50,
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 80,
  })
  email: string;

  @CreateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime2', nullable: true })
  deleted_at: Date;

  @Column({
    type: 'int',
    nullable: true,
  })
  created_by: number;

  @OneToMany(() => BrandEntity, (brand) => brand.user)
  brands: BrandEntity[];

  @OneToMany(() => ModelEntity, (model) => model.user)
  models: ModelEntity[];

  @OneToMany(() => VehicleEntity, (vehicle) => vehicle.user)
  vehicles: VehicleEntity[];
}
