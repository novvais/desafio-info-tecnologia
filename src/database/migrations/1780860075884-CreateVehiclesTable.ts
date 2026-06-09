import {
  MigrationInterface,
  TableForeignKey,
  QueryRunner,
  Table,
  TableIndex,
} from 'typeorm';

export class CreateVehiclesTable1780860075884 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'vehicles',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'license_plate',
            type: 'varchar',
            length: '8', // Padrão Mercosul, mas aceita o padrão atigo que aceita 7
          },
          {
            name: 'chassis',
            type: 'varchar',
            length: '17',
          },
          {
            name: 'renavam',
            type: 'varchar',
            length: '11',
          },
          {
            name: 'year',
            type: 'varchar',
            length: '4',
          },
          {
            name: 'model_id',
            type: 'int',
          },
          {
            name: 'created_at',
            type: 'datetime2',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'datetime2',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'deleted_at',
            type: 'datetime2',
            isNullable: true,
          },
          {
            name: 'created_by',
            type: 'int',
          },
        ],
      }),
    );

    await queryRunner.createIndices('vehicles', [
      new TableIndex({
        name: 'IDX_VEHICLES_PLATE',
        columnNames: ['license_plate'],
      }),
      new TableIndex({
        name: 'IDX_VEHICLES_RENAVAM',
        columnNames: ['renavam'],
      }),
      new TableIndex({
        name: 'IDX_VEHICLES_CHASSIS',
        columnNames: ['chassis']
      })
    ]);

    await queryRunner.createForeignKeys('vehicles', [
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['model_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'models',
        onDelete: 'CASCADE',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('vehicles', true);
  }
}
