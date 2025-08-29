import { TypeOrmRepositoryBase } from '@/common/bases/repository/typeorm/repository.base';
import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';

import { UserEntity } from '../../../../common/entities/user.entity';
import { DATABASE_TOKEN } from '../../tokens/database-token';
import { UserRepositoryProtocol } from '../protocols/user.protocol';

@Injectable()
export class UserTypeOrmRepository
  extends TypeOrmRepositoryBase<UserEntity>
  implements UserRepositoryProtocol
{
  constructor(
    @Inject(DATABASE_TOKEN)
    protected readonly connection: DataSource,
  ) {
    super(connection, UserEntity);
  }
}
