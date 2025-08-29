import { RepositoryBaseProtocol } from '@/common/bases/repository/protocols/repository.protocol';
import { WalletEntity } from '@/common/entities/wallet.entity';

export interface WalletRepositoryProtocol
  extends RepositoryBaseProtocol<WalletEntity> {
  addFunds(walletId: string, amount: number): Promise<void>;
  deductFunds(walletId: string, amount: number): Promise<void>;
  getBalance(walletId: string): Promise<number>;
}
