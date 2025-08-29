import { Global, Module } from '@nestjs/common';

import { databaseProviders } from './database.providers';
import { DATABASE_TOKEN } from './tokens/database-token';
import { REPOSITORY_TOKENS } from './tokens/repository-tokens';
import { TransactionModule } from './transaction';
import { UserTypeOrmRepository } from './repositories/typeorm/user.repository';
import { WalletTypeOrmRepository } from './repositories/typeorm/wallet.repository';

@Global()
@Module({
  imports: [TransactionModule],
  providers: [
    ...databaseProviders,
    UserTypeOrmRepository,
    WalletTypeOrmRepository,
    {
      provide: REPOSITORY_TOKENS.USER_REPOSITORY,
      useExisting: UserTypeOrmRepository,
    },
    {
      provide: REPOSITORY_TOKENS.WALLET_REPOSITORY,
      useExisting: WalletTypeOrmRepository,
    },
  ],
  exports: [
    ...databaseProviders,
    DATABASE_TOKEN,
    REPOSITORY_TOKENS.USER_REPOSITORY,
    REPOSITORY_TOKENS.WALLET_REPOSITORY,
  ],
})
export class DatabaseModule {}
