import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { REPOSITORY_TOKENS } from '../database/tokens/repository-tokens';
import { UserRepositoryProtocol } from '../database/repositories/protocols/user.protocol';
import { WalletRepositoryProtocol } from '../database/repositories/protocols/wallet.protocol';
import { ExampleDeductFundsDTO } from '../dtos/example.dto';
import { Transactional, TransactionPropagation } from '../database/transaction';

@Injectable()
export class ExampleDeductFundUseCase {
  constructor(
    @Inject(REPOSITORY_TOKENS.USER_REPOSITORY)
    private readonly userRepository: UserRepositoryProtocol,
    @Inject(REPOSITORY_TOKENS.WALLET_REPOSITORY)
    private readonly walletRepository: WalletRepositoryProtocol,
  ) {
    // this.load();
  }

  // async load() {
  //   const walletCreate = await this.walletRepository.create({ balance: 5000 });
  //   const newWallet = await this.walletRepository.save(walletCreate);
  //   const userCreate = await this.userRepository.create({
  //     email: 'johnDoe3@gmail.com',
  //     password: 'dsadas',
  //     walletId: newWallet.id,
  //   });
  //   const response = await this.userRepository.save(userCreate);

  //   console.log('User created:', response);
  // }

  @Transactional({
    propagation: TransactionPropagation.REQUIRED,
    isolationLevel: 'READ COMMITTED',
  })
  async execute(data: ExampleDeductFundsDTO) {
    const user = await this.userRepository.findOneById(data.userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    await this.walletRepository.deductFunds(user.walletId, data.amount);
    const walletBalance = await this.walletRepository.getBalance(user.walletId);
    if (data.isError)
      throw new BadRequestException('Simulated error for testing');
    return walletBalance;
  }
}
