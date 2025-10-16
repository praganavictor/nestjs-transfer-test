# Entidades e DTOs - Sistema de Transferências

Este documento demonstra como usar as entidades e DTOs criados para o sistema de transferências.

## Entidades

### Account Entity
```typescript
import { Account } from './entities/account.entity';

const account = new Account({
  id: 'clx123456789',
  name: 'João Silva',
  email: 'joao@email.com',
  balance: new Decimal('1000.50'),
  createdAt: new Date(),
  updatedAt: new Date()
});
```

### Transfer Entity
```typescript
import { Transfer, TransferStatus } from './entities/transfer.entity';

const transfer = new Transfer({
  id: 'clx987654321',
  transactionId: 'tx_123456789',
  fromAccountId: 'clx123456789',
  toAccountId: 'clx555666777',
  amount: new Decimal('100.50'),
  description: 'Transferência de exemplo',
  status: TransferStatus.COMPLETED,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

## DTOs

### CreateTransferDto
```typescript
import { CreateTransferDto } from './dto/transfer.dto';

const createTransferDto: CreateTransferDto = {
  transactionId: 'tx_123456789',
  fromAccountId: 'clx123456789',
  toAccountId: 'clx555666777',
  amount: 100.50,
  description: 'Transferência de exemplo'
};
```

### TransferResponseDto
```typescript
import { TransferResponseDto } from './dto/transfer.dto';

// Criado automaticamente a partir de uma entidade Transfer
const transferResponse = new TransferResponseDto(transfer);

console.log(transferResponse);
// {
//   id: 'clx987654321',
//   transactionId: 'tx_123456789',
//   fromAccountId: 'clx123456789',
//   toAccountId: 'clx555666777',
//   amount: 100.50,
//   description: 'Transferência de exemplo',
//   status: 'COMPLETED',
//   createdAt: '2024-01-01T10:00:00.000Z',
//   updatedAt: '2024-01-01T10:00:00.000Z'
// }
```

### TransferWithAccountsDto
```typescript
import { TransferWithAccountsDto } from './dto/transfer.dto';

// Inclui informações das contas relacionadas
const transferWithAccounts = new TransferWithAccountsDto(transferWithRelations);

console.log(transferWithAccounts);
// {
//   id: 'clx987654321',
//   transactionId: 'tx_123456789',
//   fromAccountId: 'clx123456789',
//   toAccountId: 'clx555666777',
//   amount: 100.50,
//   description: 'Transferência de exemplo',
//   status: 'COMPLETED',
//   createdAt: '2024-01-01T10:00:00.000Z',
//   updatedAt: '2024-01-01T10:00:00.000Z',
//   fromAccount: {
//     id: 'clx123456789',
//     name: 'João Silva',
//     email: 'joao@email.com'
//   },
//   toAccount: {
//     id: 'clx555666777',
//     name: 'Maria Santos',
//     email: 'maria@email.com'
//   }
// }
```

### TransferResultDto
```typescript
import { TransferResultDto } from './dto/transfer.dto';

// Retornado pelos endpoints de criação de transferência
const result = new TransferResultDto(transfer, 'Transferência realizada com sucesso', false);

console.log(result);
// {
//   success: true,
//   data: { ... TransferResponseDto ... },
//   message: 'Transferência realizada com sucesso',
//   isDuplicate: false
// }
```

### AccountSummaryDto
```typescript
import { AccountSummaryDto } from './dto/transfer.dto';

const accountSummary = new AccountSummaryDto(account);

console.log(accountSummary);
// {
//   id: 'clx123456789',
//   name: 'João Silva',
//   email: 'joao@email.com'
// }
```

## Validações dos DTOs

### CreateTransferDto
- `transactionId`: Obrigatório, string
- `fromAccountId`: Obrigatório, string, UUID válido
- `toAccountId`: Obrigatório, string, UUID válido, diferente de `fromAccountId`
- `amount`: Obrigatório, número, positivo, entre R$ 0,01 e R$ 999.999,99
- `description`: Opcional, string (será trimado automaticamente)

## Exemplo de Uso no Controller

```typescript
@Post()
async createTransfer(@Body() createTransferDto: CreateTransferDto): Promise<TransferResultDto> {
  // O ValidationPipe já validou automaticamente os dados
  return await this.transferService.createTransfer(createTransferDto);
}
```

## Exemplo de Uso no Service

```typescript
async createTransfer(createTransferDto: CreateTransferDto): Promise<TransferResultDto> {
  // Buscar dados do banco
  const transferData = await this.prisma.transfer.findUnique({...});
  
  // Converter para entidade
  const transfer = new Transfer(transferData);
  
  // Converter para DTO de resposta
  return new TransferResultDto(transfer, 'Sucesso', false);
}
```

## Benefícios das Entidades e DTOs

1. **Type Safety**: TypeScript garante que os tipos estejam corretos
2. **Validação Automática**: class-validator valida automaticamente os dados de entrada
3. **Transformação de Dados**: class-transformer converte tipos automaticamente
4. **Consistência**: Estrutura padronizada para todas as operações
5. **Documentação**: Os tipos servem como documentação viva da API
6. **Manutenibilidade**: Mudanças nos tipos são propagadas automaticamente

## Estrutura de Arquivos

```
src/
├── entities/
│   ├── index.ts
│   ├── account.entity.ts
│   └── transfer.entity.ts
├── dto/
│   ├── index.ts
│   └── transfer.dto.ts
├── transfer/
│   ├── transfer.controller.ts
│   ├── transfer.service.ts
│   └── transfer.module.ts
└── prisma/
    └── prisma.service.ts
```
