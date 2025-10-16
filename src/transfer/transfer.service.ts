import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransferDto, TransferResultDto, TransferWithAccountsDto } from '../dto/transfer.dto';
import { Transfer, TransferStatus } from '../entities/transfer.entity';

@Injectable()
export class TransferService {
  constructor(private readonly prisma: PrismaService) {}

  async createTransfer(createTransferDto: CreateTransferDto): Promise<TransferResultDto> {
    const { transactionId, fromAccountId, toAccountId, amount, description } = createTransferDto;

    if (fromAccountId === toAccountId) {
      throw new BadRequestException('Conta de origem e destino devem ser diferentes');
    }

    const existingTransfer = await this.prisma.transfer.findUnique({
      where: { transactionId },
    });

    if (existingTransfer) {
      const transferEntity = new Transfer(existingTransfer);
      return new TransferResultDto(transferEntity, 'Transferência já processada anteriormente', true);
    }

    const [fromAccount, toAccount] = await Promise.all([
      this.prisma.account.findUnique({ where: { id: fromAccountId } }),
      this.prisma.account.findUnique({ where: { id: toAccountId } }),
    ]);

    if (!fromAccount) {
      throw new NotFoundException('Conta de origem não encontrada');
    }

    if (!toAccount) {
      throw new NotFoundException('Conta de destino não encontrada');
    }

    if (fromAccount.balance.toNumber() < amount) {
      throw new BadRequestException('Saldo insuficiente na conta de origem');
    }

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const transfer = await tx.transfer.create({
          data: {
            transactionId,
            fromAccountId,
            toAccountId,
            amount,
            description,
            status: 'PENDING',
          },
        });

        await tx.account.update({
          where: { id: fromAccountId },
          data: { balance: { decrement: amount } },
        });

        await tx.account.update({
          where: { id: toAccountId },
          data: { balance: { increment: amount } },
        });

        const completedTransfer = await tx.transfer.update({
          where: { id: transfer.id },
          data: { status: TransferStatus.COMPLETED },
        });

        return completedTransfer;
      });

      const transferEntity = new Transfer(result);
      return new TransferResultDto(transferEntity, 'Transferência realizada com sucesso', false);
    } catch (error) {
      await this.prisma.transfer.updateMany({
        where: { transactionId },
        data: { status: TransferStatus.FAILED },
      });

      throw new BadRequestException('Erro ao processar transferência: ' + error.message);
    }
  }

  async getTransferByTransactionId(transactionId: string): Promise<TransferWithAccountsDto> {
    const transfer = await this.prisma.transfer.findUnique({
      where: { transactionId },
      include: {
        fromAccount: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toAccount: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!transfer) {
      throw new NotFoundException('Transferência não encontrada');
    }

    const transferEntity = new Transfer(transfer);
    return new TransferWithAccountsDto(transferEntity);
  }

  async getTransfersByAccount(accountId: string): Promise<TransferWithAccountsDto[]> {
    const transfers = await this.prisma.transfer.findMany({
      where: {
        OR: [
          { fromAccountId: accountId },
          { toAccountId: accountId },
        ],
      },
      include: {
        fromAccount: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toAccount: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return transfers.map(transfer => new TransferWithAccountsDto(new Transfer(transfer)));
  }
}
