import { EntityBase } from '../../entity.base';

export type InsertResult = {
  identifiers: EntityBase[];
};

export interface RepositoryBaseProtocol<Entity extends EntityBase> {
  findOneById(id: string): Promise<Entity | null>;

  findAll(): Promise<Entity[]>;

  create(data: Partial<Entity>): Entity;

  save(data: Entity): Promise<Entity>;

  insert(data: Entity | Entity[]): Promise<InsertResult>;

  update(id: string, data: Partial<Entity>): Promise<void>;

  delete(id: string): Promise<void>;
}
