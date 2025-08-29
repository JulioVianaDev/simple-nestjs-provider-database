import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { REPOSITORY_TOKENS } from '../database/tokens/repository-tokens';
import { UserRepositoryProtocol } from '../database/repositories/protocols/user.protocol';
import { WalletRepositoryProtocol } from '../database/repositories/protocols/wallet.protocol';
import { Transactional, TransactionPropagation } from '../database/transaction';
import { ExampleAddFundsDTO } from '../dtos/example.dto';
import { ExampleDeductFundUseCase } from './example-deduct-funds.usecase';

@Injectable()
export class ExampleAddFundsUseCase {
  constructor(
    @Inject(REPOSITORY_TOKENS.USER_REPOSITORY)
    private readonly userRepository: UserRepositoryProtocol,
    @Inject(REPOSITORY_TOKENS.WALLET_REPOSITORY)
    private readonly walletRepository: WalletRepositoryProtocol,
    // private readonly exampleDeductFundUseCase: ExampleDeductFundUseCase,
  ) {}

  @Transactional({
    propagation: TransactionPropagation.REQUIRED,
    isolationLevel: 'READ COMMITTED',
  })
  async execute(data: ExampleAddFundsDTO) {
    const user = await this.userRepository.findOneById(data.userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    await this.walletRepository.addFunds(user.walletId, data.amount);
    const walletBalance = await this.walletRepository.getBalance(user.walletId);
    if (data.isError)
      throw new BadRequestException('Simulated error for testing');
    return walletBalance;
  }
}
