import { Injectable, Logger, Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransactionManager } from './transaction-manager';
import {
  TRANSACTIONAL_KEY,
  TransactionalOptions,
} from '@/common/decorators/transactional.decorator';
import { DATABASE_TOKEN } from '../tokens/database-token';

@Injectable()
export class TransactionalProxyService {
  private readonly logger = new Logger(TransactionalProxyService.name);

  constructor(
    private readonly transactionManager: TransactionManager,
    @Inject(DATABASE_TOKEN)
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Cria um proxy para uma instância que intercepta chamadas de métodos
   * decorados com @Transactional
   */
  createProxy<T extends object>(target: T): T {
    const self = this;

    return new Proxy(target, {
      get(target: any, propertyKey: string | symbol) {
        const originalValue = target[propertyKey];

        // Se não é uma função, retorna o valor original
        if (typeof originalValue !== 'function') {
          return originalValue;
        }

        // Verifica se o método tem o decorator @Transactional
        let transactionalOptions: TransactionalOptions = Reflect.getMetadata(
          TRANSACTIONAL_KEY,
          target.constructor.prototype,
          propertyKey,
        );

        if (!transactionalOptions) {
          transactionalOptions = Reflect.getMetadata(
            TRANSACTIONAL_KEY,
            target,
            propertyKey,
          );
        }

        if (!transactionalOptions) {
          transactionalOptions = Reflect.getMetadata(
            TRANSACTIONAL_KEY,
            target.constructor,
            propertyKey,
          );
        }

        // Se não tem decorator, retorna função original
        if (!transactionalOptions) {
          return originalValue.bind(target);
        }

        // Retorna função interceptada que executa dentro de transação
        return async function (...args: any[]) {
          const methodName = `${target.constructor.name}.${String(propertyKey)}`;

          return self.executeInTransaction(
            transactionalOptions,
            () => originalValue.apply(target, args),
            methodName,
          );
        };
      },
    });
  }

  private async executeInTransaction<T>(
    options: TransactionalOptions,
    work: () => Promise<T>,
    methodName: string,
  ): Promise<T> {
    const existingContext = TransactionManager.getCurrentTransactionContext();

    // Verificar propagação
    if (existingContext && options.propagation === 'SUPPORTS') {
      return work();
    }

    if (existingContext && options.propagation === 'REQUIRED') {
      return work();
    }

    if (options.propagation === 'NOT_SUPPORTED') {
      return work();
    }

    // Criar nova transação
    return this.transactionManager.runInTransaction(this.dataSource, work, {
      isolationLevel: options.isolationLevel,
      timeout: options.timeout,
    });
  }
}
