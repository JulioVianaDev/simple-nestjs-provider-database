import { Global, Module } from '@nestjs/common';
import { TransactionManager } from './transaction-manager';
import { TransactionalProxyService } from './transactional-proxy.service';

@Global()
@Module({
  providers: [TransactionManager, TransactionalProxyService],
  exports: [TransactionManager, TransactionalProxyService],
})
export class TransactionModule {}
