import { TypeOrmRepositoryBase } from '@/common/bases/repository/typeorm/repository.base';
import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { DATABASE_TOKEN } from '../../tokens/database-token';
import { WalletRepositoryProtocol } from '../protocols/wallet.protocol';
import { WalletEntity } from '@/common/entities/wallet.entity';

@Injectable()
export class WalletTypeOrmRepository
  extends TypeOrmRepositoryBase<WalletEntity>
  implements WalletRepositoryProtocol
{
  constructor(
    @Inject(DATABASE_TOKEN)
    protected readonly connection: DataSource,
  ) {
    super(connection, WalletEntity);
  }
  async addFunds(walletId: string, amount: number): Promise<void> {
    await this.getRepository().update(
      { id: walletId },
      { balance: () => `balance + ${amount}` },
    );
  }
  async deductFunds(walletId: string, amount: number): Promise<void> {
    await this.getRepository().update(
      { id: walletId },
      { balance: () => `balance - ${amount}` },
    );
  }

  async getBalance(walletId: string): Promise<number> {
    const wallet = await this.getRepository().findOne({
      where: { id: walletId },
      select: ['balance'],
    });
    return wallet ? wallet.balance : 0;
  }
}
