import { Provider, Type } from '@nestjs/common';
import { TransactionalProxyService } from '../transaction/transactional-proxy.service';
import { TRANSACTIONAL_KEY } from '@/common/decorators/transactional.decorator';

/**
 * Cria um provider que automaticamente aplica proxy transacional se necessário
 * Detecta métodos @Transactional automaticamente
 */
export function createAutoTransactionalProvider<T extends object>(
  ClassConstructor: Type<T>,
  dependencies: any[] = [],
): Provider<T> {
  return {
    provide: ClassConstructor,
    useFactory: (
      transactionalProxyService: TransactionalProxyService,
      ...deps: any[]
    ): T => {
      const instance = new ClassConstructor(...deps);

      // Verifica se a classe tem métodos com @Transactional
      if (hasTransactionalMethods(ClassConstructor.prototype)) {
        console.log(
          `🔧 Auto-proxifying ${ClassConstructor.name} for @Transactional methods`,
        );
        return transactionalProxyService.createProxy(instance) as T;
      }

      return instance;
    },
    inject: [TransactionalProxyService, ...dependencies],
  };
}

/**
 * Verifica se uma classe tem métodos decorados com @Transactional
 */
function hasTransactionalMethods(prototype: any): boolean {
  const methodNames = Object.getOwnPropertyNames(prototype);

  for (const methodName of methodNames) {
    if (methodName === 'constructor') continue;

    const descriptor = Object.getOwnPropertyDescriptor(prototype, methodName);
    if (descriptor && typeof descriptor.value === 'function') {
      // Tentar diferentes formas de buscar metadata
      let transactionalOptions = Reflect.getMetadata(
        TRANSACTIONAL_KEY,
        prototype,
        methodName,
      );

      if (!transactionalOptions) {
        transactionalOptions = Reflect.getMetadata(
          TRANSACTIONAL_KEY,
          prototype.constructor,
          methodName,
        );
      }

      if (!transactionalOptions) {
        transactionalOptions = Reflect.getMetadata(
          TRANSACTIONAL_KEY,
          descriptor.value,
        );
      }

      if (transactionalOptions) {
        return true;
      }
    }
  }

  return false;
}
