import { Decimal } from '@prisma/client/runtime/library';
import { Account } from './account.entity';

export enum TransferStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export class Transfer {
  id: string;
  transactionId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: Decimal;
  description?: string | null;
  status: TransferStatus | string;
  createdAt: Date;
  updatedAt: Date;

  // Relacionamentos opcionais para quando incluídos na query
  fromAccount?: Partial<Account>;
  toAccount?: Partial<Account>;

  constructor(partial: Partial<Transfer>) {
    Object.assign(this, partial);
  }
}
