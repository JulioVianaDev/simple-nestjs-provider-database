import { Field, ObjectType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import { CreateDateColumn, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { v7 as uuid } from 'uuid';

type EntityBaseProps = {
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@ObjectType()
export class EntityBase {
  static readonly UUID_VERSION = '7';

  @Field(() => String, { description: 'Identificador único da entidade' })
  @ApiProperty({
    type: 'string',
    description: 'Identificador único da entidade',
  })
  @PrimaryColumn('uuid', { unique: true })
  id: string;

  @Field(() => String, { description: 'Data de criação da entidade' })
  @ApiProperty({ type: Date, description: 'Data de criação da entidade' })
  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: string | Date;

  @Field(() => String, { description: 'Data de atualização da entidade' })
  @ApiProperty({ type: Date, description: 'Data de atualização da entidade' })
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: string | Date;

  constructor(private readonly props?: EntityBaseProps) {
    this.id = props?.id || uuid();
    this.createdAt = props?.createdAt || new Date();
    this.updatedAt = props?.updatedAt || new Date();
  }
}
