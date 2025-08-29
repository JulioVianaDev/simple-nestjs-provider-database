import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { ExampleController } from './modules/controllers/example.controller';
import { DatabaseModule } from './modules/database/database.module';
import { ExampleAddFundsUseCase } from './modules/usecases/example-add-funds.usecase';
import { ExampleDeductFundUseCase } from './modules/usecases/example-deduct-funds.usecase';
import { createAutoTransactionalProvider } from './modules/database/transaction';
import { REPOSITORY_TOKENS } from './modules/database/tokens/repository-tokens';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
  controllers: [ExampleController],
  providers: [
    createAutoTransactionalProvider(ExampleAddFundsUseCase, [
      REPOSITORY_TOKENS.USER_REPOSITORY,
      REPOSITORY_TOKENS.WALLET_REPOSITORY,
    ]),
    createAutoTransactionalProvider(ExampleDeductFundUseCase, [
      REPOSITORY_TOKENS.USER_REPOSITORY,
      REPOSITORY_TOKENS.WALLET_REPOSITORY,
    ]),
  ],
})
export class AppModule {}
