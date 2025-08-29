import { RepositoryBaseProtocol } from '@/common/bases/repository/protocols/repository.protocol';
import { UserEntity } from '@/common/entities/user.entity';

export interface UserRepositoryProtocol
  extends RepositoryBaseProtocol<UserEntity> {}
