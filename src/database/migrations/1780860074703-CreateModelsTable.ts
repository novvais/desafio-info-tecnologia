import {
  MigrationInterface,
  TableForeignKey,
  QueryRunner,
  Table,
  TableIndex,
} from 'typeorm';

export class CreateModelsTable1780860074703 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'models',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'brand_id',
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

    await queryRunner.createIndex(
      'models',
      new TableIndex({
        name: 'IDX_MODELS_NAME',
        columnNames: ['name'],
      }),
    );

    await queryRunner.createForeignKeys('models', [
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['brand_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'brands',
        onDelete: 'CASCADE',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('models', true);
  }
}