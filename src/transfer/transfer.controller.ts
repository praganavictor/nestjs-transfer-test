import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { TransferService } from './transfer.service';
import { CreateTransferDto, TransferResultDto, TransferWithAccountsDto } from '../dto/transfer.dto';

@Controller('transfer')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async createTransfer(@Body() createTransferDto: CreateTransferDto): Promise<TransferResultDto> {
    return await this.transferService.createTransfer(createTransferDto);
  }

  @Get('transaction/:transactionId')
  async getTransferByTransactionId(@Param('transactionId') transactionId: string): Promise<TransferWithAccountsDto> {
    return await this.transferService.getTransferByTransactionId(transactionId);
  }

  @Get('account/:accountId')
  async getTransfersByAccount(@Param('accountId') accountId: string): Promise<TransferWithAccountsDto[]> {
    return await this.transferService.getTransfersByAccount(accountId);
  }
}
