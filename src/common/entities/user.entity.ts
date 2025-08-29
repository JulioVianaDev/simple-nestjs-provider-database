import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';

import { EntityBase } from '../bases/entity.base';
import { LowerCaseTransformer } from '../helpers/transformers/typeorm/lowercase';
import { WalletEntity } from './wallet.entity';

@Entity('users')
export class UserEntity extends EntityBase {
  @Column({ unique: true, transformer: new LowerCaseTransformer() })
  email: string;

  @Column()
  password: string;

  @Column()
  walletId: string;

  @OneToOne(() => WalletEntity, { eager: true })
  @JoinColumn({ name: 'walletId' })
  wallet: WalletEntity;
}
