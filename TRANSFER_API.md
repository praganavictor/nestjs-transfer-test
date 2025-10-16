# API de Transferências

Este documento descreve como usar a API de transferências seguras implementada no NestJS.

## Endpoints Disponíveis

### 1. POST /transfer
Realiza uma transferência entre contas.

**Request Body:**
```json
{
  "transactionId": "tx_123456789",
  "fromAccountId": "account_from_id",
  "toAccountId": "account_to_id", 
  "amount": 100.50,
  "description": "Transferência de exemplo"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "transfer_id",
    "transactionId": "tx_123456789",
    "fromAccountId": "account_from_id",
    "toAccountId": "account_to_id",
    "amount": 100.50,
    "description": "Transferência de exemplo",
    "status": "COMPLETED",
    "createdAt": "2024-01-01T10:00:00.000Z",
    "updatedAt": "2024-01-01T10:00:00.000Z"
  },
  "message": "Transferência realizada com sucesso",
  "isDuplicate": false
}
```

### 2. GET /transfer/transaction/:transactionId
Busca uma transferência pelo ID da transação.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "transfer_id",
    "transactionId": "tx_123456789",
    "fromAccountId": "account_from_id",
    "toAccountId": "account_to_id",
    "amount": 100.50,
    "description": "Transferência de exemplo",
    "status": "COMPLETED",
    "createdAt": "2024-01-01T10:00:00.000Z",
    "updatedAt": "2024-01-01T10:00:00.000Z",
    "fromAccount": {
      "id": "account_from_id",
      "name": "João Silva",
      "email": "joao@email.com"
    },
    "toAccount": {
      "id": "account_to_id", 
      "name": "Maria Santos",
      "email": "maria@email.com"
    }
  }
}
```

### 3. GET /transfer/account/:accountId
Lista todas as transferências de uma conta (enviadas e recebidas).

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "transfer_id",
      "transactionId": "tx_123456789",
      "fromAccountId": "account_from_id",
      "toAccountId": "account_to_id",
      "amount": 100.50,
      "description": "Transferência de exemplo",
      "status": "COMPLETED",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z",
      "fromAccount": {
        "id": "account_from_id",
        "name": "João Silva", 
        "email": "joao@email.com"
      },
      "toAccount": {
        "id": "account_to_id",
        "name": "Maria Santos",
        "email": "maria@email.com"
      }
    }
  ]
}
```

## Validações Implementadas

### Validação de Saldo
- Verifica se a conta de origem possui saldo suficiente
- Retorna erro 400 se saldo insuficiente

### Validação de Contas Distintas
- Impede transferências para a mesma conta
- Retorna erro 400 se contas forem iguais

### Controle de Idempotência
- Utiliza `transactionId` único para evitar duplicações
- Se o mesmo `transactionId` for usado, retorna a transferência existente
- Garante que operações duplicadas não afetem o saldo

### Validações de Entrada
- `transactionId`: obrigatório, string única
- `fromAccountId`: obrigatório, string
- `toAccountId`: obrigatório, string diferente de `fromAccountId`
- `amount`: obrigatório, número positivo entre R$ 0,01 e R$ 999.999,99
- `description`: opcional, string

## Tratamento de Erros

### Erro 400 - Bad Request
- Contas iguais
- Saldo insuficiente
- Valores inválidos
- Erro na transação

### Erro 404 - Not Found
- Conta de origem não encontrada
- Conta de destino não encontrada
- Transferência não encontrada

## Exemplo de Uso com cURL

```bash
# Realizar transferência
curl -X POST http://localhost:3000/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "tx_123456789",
    "fromAccountId": "account_from_id",
    "toAccountId": "account_to_id",
    "amount": 100.50,
    "description": "Transferência de exemplo"
  }'

# Buscar transferência por transactionId
curl http://localhost:3000/transfer/transaction/tx_123456789

# Listar transferências de uma conta
curl http://localhost:3000/transfer/account/account_from_id
```

## Segurança e Transações

- Todas as operações de transferência são executadas em transações atômicas
- Se qualquer parte da operação falhar, toda a transação é revertida
- O status da transferência é atualizado para "FAILED" em caso de erro
- Os saldos das contas são atualizados atomicamente junto com o registro da transferência
