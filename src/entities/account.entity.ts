import { Decimal } from '@prisma/client/runtime/library';

export class Account {
  id: string;
  name: string;
  email: string;
  balance: Decimal;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Account>) {
    Object.assign(this, partial);
  }
}
