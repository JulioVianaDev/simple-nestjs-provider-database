import { Injectable, Logger } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { AsyncLocalStorage } from 'async_hooks';

export interface TransactionContext {
  queryRunner: QueryRunner;
  dataSource: DataSource;
  isManaged: boolean;
}

@Injectable()
export class TransactionManager {
  private readonly logger = new Logger(TransactionManager.name);

  private static asyncLocalStorage =
    new AsyncLocalStorage<TransactionContext>();

  static getCurrentTransactionContext(): TransactionContext | null {
    return this.asyncLocalStorage.getStore() || null;
  }

  static setCurrentTransactionContext(
    context: TransactionContext | null,
  ): void {
    if (context) {
      this.asyncLocalStorage.enterWith(context);
    }
  }

  async runInTransaction<T>(
    dataSource: DataSource,
    work: (queryRunner: QueryRunner) => Promise<T>,
    options: {
      isolationLevel?:
        | 'READ UNCOMMITTED'
        | 'READ COMMITTED'
        | 'REPEATABLE READ'
        | 'SERIALIZABLE';
      timeout?: number;
    } = {},
  ): Promise<T> {
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction(options.isolationLevel as any);

      if (options.timeout) {
        setTimeout(() => {
          if (!queryRunner.isReleased) {
            queryRunner.rollbackTransaction().catch(() => {});
          }
        }, options.timeout);
      }

      const context: TransactionContext = {
        queryRunner,
        dataSource,
        isManaged: true,
      };

      return await TransactionManager.asyncLocalStorage.run(
        context,
        async () => {
          try {
            const result = await work(queryRunner);
            await queryRunner.commitTransaction();
            return result;
          } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
          }
        },
      );
    } catch (error) {
      if (!queryRunner.isReleased) {
        await queryRunner.rollbackTransaction().catch(() => {});
      }
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
