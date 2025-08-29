import { Column, Entity } from 'typeorm';

import { EntityBase } from '../bases/entity.base';

@Entity('wallet')
export class WalletEntity extends EntityBase {
  @Column()
  balance: number;
}
