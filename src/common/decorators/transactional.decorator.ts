export const TRANSACTIONAL_KEY = 'TRANSACTIONAL';

// Tipos de propagação de transação
export enum TransactionPropagation {
  REQUIRED = 'REQUIRED', // Usa transação existente ou cria nova
  REQUIRES_NEW = 'REQUIRES_NEW', // Sempre cria nova transação
  SUPPORTS = 'SUPPORTS', // Usa transação existente se houver
  NOT_SUPPORTED = 'NOT_SUPPORTED', // Executa fora de transação
}

export interface TransactionalOptions {
  propagation?: TransactionPropagation;
  isolationLevel?:
    | 'READ UNCOMMITTED'
    | 'READ COMMITTED'
    | 'REPEATABLE READ'
    | 'SERIALIZABLE';
  timeout?: number; // em milissegundos
  readOnly?: boolean;
}

export function Transactional(
  options: TransactionalOptions = {},
): MethodDecorator {
  const defaultOptions: Required<TransactionalOptions> = {
    propagation: TransactionPropagation.REQUIRED,
    isolationLevel: 'READ COMMITTED',
    timeout: 30000, // 30 segundos
    readOnly: false,
    ...options,
  };

  return (
    target: any,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor,
  ) => {
    Reflect.defineMetadata(
      TRANSACTIONAL_KEY,
      defaultOptions,
      target,
      propertyKey,
    );
    return descriptor;
  };
}
