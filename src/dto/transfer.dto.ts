import { IsNotEmpty, IsString, IsNumber, IsPositive, IsOptional, Min, Max, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import { Transfer, TransferStatus } from '../entities/transfer.entity';
import { Account } from '../entities/account.entity';

export class CreateTransferDto {
  @IsNotEmpty({ message: 'Transaction ID é obrigatório' })
  @IsString({ message: 'Transaction ID deve ser uma string' })
  transactionId: string;

  @IsNotEmpty({ message: 'ID da conta de origem é obrigatório' })
  @IsString({ message: 'ID da conta de origem deve ser uma string' })
  @IsUUID(4, { message: 'ID da conta de origem deve ser um UUID válido' })
  fromAccountId: string;

  @IsNotEmpty({ message: 'ID da conta de destino é obrigatório' })
  @IsString({ message: 'ID da conta de destino deve ser uma string' })
  @IsUUID(4, { message: 'ID da conta de destino deve ser um UUID válido' })
  toAccountId: string;

  @IsNotEmpty({ message: 'Valor é obrigatório' })
  @IsNumber({}, { message: 'Valor deve ser um número' })
  @IsPositive({ message: 'Valor deve ser positivo' })
  @Min(0.01, { message: 'Valor deve ser maior que R$ 0,01' })
  @Max(999999.99, { message: 'Valor não pode exceder R$ 999.999,99' })
  @Transform(({ value }) => parseFloat(value))
  amount: number;

  @IsOptional()
  @IsString({ message: 'Descrição deve ser uma string' })
  @Transform(({ value }) => value?.trim())
  description?: string;
}

export class TransferResponseDto {
  id: string;
  transactionId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description?: string;
  status: TransferStatus;
  createdAt: Date;
  updatedAt: Date;

  constructor(transfer: Transfer) {
    this.id = transfer.id;
    this.transactionId = transfer.transactionId;
    this.fromAccountId = transfer.fromAccountId;
    this.toAccountId = transfer.toAccountId;
    this.amount = Number(transfer.amount);
    this.description = transfer.description || undefined;
    this.status = transfer.status as TransferStatus;
    this.createdAt = transfer.createdAt;
    this.updatedAt = transfer.updatedAt;
  }
}

export class TransferWithAccountsDto extends TransferResponseDto {
  fromAccount?: {
    id: string;
    name: string;
    email: string;
  };
  toAccount?: {
    id: string;
    name: string;
    email: string;
  };

  constructor(transfer: Transfer) {
    super(transfer);
    if (transfer.fromAccount && transfer.fromAccount.id) {
      this.fromAccount = {
        id: transfer.fromAccount.id,
        name: transfer.fromAccount.name || '',
        email: transfer.fromAccount.email || '',
      };
    }
    if (transfer.toAccount && transfer.toAccount.id) {
      this.toAccount = {
        id: transfer.toAccount.id,
        name: transfer.toAccount.name || '',
        email: transfer.toAccount.email || '',
      };
    }
  }
}

export class TransferResultDto {
  success: boolean;
  data: TransferResponseDto;
  message: string;
  isDuplicate: boolean;

  constructor(transfer: Transfer, message: string, isDuplicate: boolean) {
    this.success = true;
    this.data = new TransferResponseDto(transfer);
    this.message = message;
    this.isDuplicate = isDuplicate;
  }
}

export class AccountSummaryDto {
  id: string;
  name: string;
  email: string;

  constructor(account: Account) {
    this.id = account.id;
    this.name = account.name;
    this.email = account.email;
  }
}
