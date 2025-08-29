import { NotFoundError } from '@/common/errors';
import { DATABASE_TOKEN } from '@/modules/database/tokens/database-token';
import { TransactionManager } from '@/modules/database/transaction/transaction-manager';
import { Inject } from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { EntityBase } from '../../entity.base';
import {
  InsertResult,
  RepositoryBaseProtocol,
} from '../protocols/repository.protocol';

export abstract class TypeOrmRepositoryBase<Entity extends EntityBase>
  implements RepositoryBaseProtocol<Entity>
{
  constructor(
    @Inject(DATABASE_TOKEN)
    protected readonly dataSource: DataSource,
    protected readonly entity: new () => Entity,
  ) {}

  protected getEntityManager(): EntityManager {
    const transactionContext =
      TransactionManager.getCurrentTransactionContext();

    if (transactionContext && transactionContext.queryRunner.manager) {
      return transactionContext.queryRunner.manager;
    }

    return this.dataSource.manager;
  }

  protected getRepository(): Repository<Entity> {
    const manager = this.getEntityManager();
    return manager.getRepository(this.entity);
  }

  findOneById(id: string): Promise<Entity | null> {
    return this._findOneById(id);
  }

  findAll(): Promise<Entity[]> {
    return this.getRepository().find();
  }

  create(data: Partial<Entity>): Entity {
    return this.getRepository().create(data as Entity);
  }

  save(data: Entity): Promise<Entity> {
    return this.getRepository().save(data);
  }

  async insert(data: Entity | Entity[]): Promise<InsertResult> {
    const result = await this.getRepository().insert(data as never);
    return { identifiers: result.identifiers as EntityBase[] };
  }

  async update(id: string, data: Partial<Entity>): Promise<void> {
    const exist = await this._findOneById(id);
    if (!exist) throw new NotFoundError('Entity not found');
    await this.getRepository().update(id, data as never);
  }

  async delete(id: string): Promise<void> {
    const exist = await this._findOneById(id);
    if (!exist) throw new NotFoundError('Entity not found');
    await this.getRepository().delete(id);
  }

  private async _findOneById(id: string): Promise<Entity | null> {
    return await this.getRepository().findOne({ where: { id } as never });
  }

  protected async executeInCurrentTransaction<T>(
    work: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    const manager = this.getEntityManager();
    return work(manager);
  }

  protected createQueryBuilder(alias?: string) {
    const manager = this.getEntityManager();
    return manager.createQueryBuilder(this.entity, alias || 'entity');
  }
}
