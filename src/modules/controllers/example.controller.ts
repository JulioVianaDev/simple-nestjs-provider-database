import { Body, Controller, Post } from '@nestjs/common';
import { ExampleAddFundsUseCase } from '../usecases/example-add-funds.usecase';
import { ExampleDeductFundUseCase } from '../usecases/example-deduct-funds.usecase';
import { ExampleAddFundsDTO, ExampleDeductFundsDTO } from '../dtos/example.dto';
import { Transactional, TransactionPropagation } from '../database/transaction';

@Controller('example')
export class ExampleController {
  constructor(
    private readonly exampleAddFundsUseCase: ExampleAddFundsUseCase,
    private readonly exampleDeductFundUseCase: ExampleDeductFundUseCase,
  ) {}

  @Post('add-funds')
  async createExample(@Body() data: ExampleAddFundsDTO) {
    return await this.exampleAddFundsUseCase.execute(data);
  }

  @Post('deduct-funds')
  async deductExample(@Body() data: ExampleDeductFundsDTO) {
    return await this.exampleDeductFundUseCase.execute(data);
  }
}
