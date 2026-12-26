# API reference

Base URL when the API is running locally: `http://localhost:8089`.

The Next.js app calls the same paths under `/backend` (for example `/backend/customer/getCustomerDetails/CUSTOMER101`).

Controllers:

- `CustomerController` — `/customer`
- `AccountController` — `/account`

There is no authentication header. JSON bodies use the Java field names below.

Dates:

| Field | Java type | Shape to send |
| --- | --- | --- |
| `dateOfBirth` | `java.sql.Date` | `yyyy-MM-dd` |
| `openingDate`, transaction and statement timestamps | `LocalDateTime` | `yyyy-MM-ddTHH:mm:ss` (no `Z`) |
| Statement path dates | parsed as `yyyy-MM-dd` | path segments, inclusive of the whole end day |

Validation failures are HTTP 400. Several business failures use **406** with a plain string body. Withdrawals and transfers that break the balance rule surface as **500** (`MinimumBalanceException` is not mapped to a status).

---

## Customers

### Create a customer and optional accounts

`POST /customer/createCustomerWithAccount`

`accounts` is required to be a list. An empty list creates the customer only, but `POST /customer/createCustomer` is the dedicated path for that. Each account is passed to account creation, then the customer row is saved.

```json
{
  "userid": "CUSTOMER103",
  "username": "Asha",
  "password": "cust",
  "dateOfBirth": "1992-04-11",
  "pan": "ABCDE1234F",
  "address": "Pune",
  "accounts": [
    {
      "customerId": "CUSTOMER103",
      "currentBalance": 5000,
      "accountType": "Savings",
      "openingDate": "2026-12-26T10:00:00",
      "ownerName": "Asha"
    }
  ]
}
```

| Status | Body |
| --- | --- |
| 201 | Saved `CustomerEntity` |
| 406 | `"Customer Creation is UNSUCCESSFUL"` |

`userid` max 15, `username` max 20, `pan` length 10. `username`, `password`, `pan`, and `address` must be non-blank. `userid` and `username` must match `^[A-Za-z0-9]*$` because an `AppUser` row is saved with role `CUSTOMER`.

### Create a customer without an account

`POST /customer/createCustomer`

Same body as above. Send `"accounts": []` or omit accounts. Status codes match the previous call.

### Update a customer

`POST /customer/updateCustomer`

Sends the full customer object. The id must already exist. Password is `@NotBlank`, and the GET endpoint clears it, so a client must send the password again. Account list on this call is not applied to the account table.

| Status | Body |
| --- | --- |
| 200 | The customer object you sent |
| 406 | `"Customer Update is UNSUCCESSFUL, Customer does not exist."` |

### Get a customer

`GET /customer/getCustomerDetails/{id}`

Loads the customer and attaches `accounts` (each account includes its transactions). `password` is set to `null` before the response.

| Status | Body |
| --- | --- |
| 200 | `CustomerEntity` |
| 406 | `"Customer Userid {id} DOES NOT EXISTS"` |

### Delete a customer

`DELETE /customer/deleteCustomer/{id}`

Deletes the customer row only. Accounts are left in place unless you also call the account delete endpoint.

| Status | Body |
| --- | --- |
| 200 | `"CUSTOMER DELETED"` |
| 406 | `"Customer Userid {id} DOES NOT EXISTS"` |

---

## Accounts

### Get one account

`GET /account/getAccount/{accountId}`

Returns the account, or an empty 200 body when the id does not exist. Transactions are not filled on this call.

### List accounts for a customer

`GET /account/getAccounts/{customerId}`

Always 200. Unknown customers return `[]`. Each account includes `transactions` where the account is source or target, ordered by initiation date.

### Open an account

`POST /account/createAccount/{customerId}`

```json
{
  "customerId": "CUSTOMER101",
  "currentBalance": 5000,
  "accountType": "Savings",
  "openingDate": "2026-12-26T10:00:00",
  "ownerName": "Kamil"
}
```

`accountType` is a free string. The console offers Savings and Current, which matches the seed data. Leave `accountId` out so the sequence assigns the next number (starts at `1000000003`).

| Status | Body |
| --- | --- |
| 201 | `{ "accountId": 1000000003, "message": "Sucessfully Created" }` |
| 406 | `"Customer Creation Unsuccessful"` when the service returns null |

`ownerName` max 20. `customerId`, `currentBalance`, `accountType`, `openingDate`, and `ownerName` are required by bean validation.

### Deposit

`POST /account/deposit`

```json
{ "accountId": 1000000001, "amount": 500 }
```

Writes a transaction with reference `deposit`, adds `amount` to the balance, and writes a statement with reference `Deposited`. Response is the updated `Account`, including its transactions.

### Withdraw

`POST /account/withdraw`

Same body as deposit. Succeeds only when `currentBalance - amount >= 1000`. On success the transaction reference is `withdrawl` and the statement reference is `Withdrawn`.

### Check balance

`POST /account/checkBalance`

`AccountInput` requires both `accountId` and `amount`, but only `accountId` is read. Send `"amount": 0`. Response is the account without a freshly loaded transaction list.

### Delete every account for a customer

`DELETE /account/deleteCustomer/{id}`

The path says customer, and the implementation deletes **all accounts** whose `customerId` matches `id`. It does not delete the customer row.

| Status | Body |
| --- | --- |
| 200 | `"Account Deleted successfully"` |

### Account statement

`GET /account/getAccountStatement/{accountId}/{from}/{to}`

`from` and `to` are `yyyy-MM-dd`. `to` is expanded through `23:59:59`. Rows come from the `STATEMENT` table where the account is `sourceId` or `targetId`.

```json
{
  "transactionId": 150001,
  "sourceId": 1000000001,
  "targetId": 1000000001,
  "amount": 500,
  "sourceBalance": 80500,
  "targetBalance": 80500,
  "date": "2026-12-26T10:15:00",
  "reference": "Deposited"
}
```

Deposit and withdrawal statements use the same id for source and target. Transfers use the two different account ids. The reference on a transfer statement is `Transferred`.

### Transfer

`POST /account/transfer`

```json
{
  "sourceAccount": { "accountId": 1000000001, "amount": 500 },
  "targetAccount": { "accountId": 1000000002, "amount": 500 },
  "amount": 500,
  "reference": "rent"
}
```

Three amount fields are all live:

| Field | Used for |
| --- | --- |
| `amount` | Minimum-balance check, the “funds available” check, and the statement amount |
| `sourceAccount.amount` | Amount subtracted from the source balance |
| `targetAccount.amount` | Amount added to the target balance |

Send the same number in all three. The service stores the transaction reference as `transfer` and ignores the `reference` string on the body. The statement reference is always `Transferred`.

| Status | Body |
| --- | --- |
| 200 | `"Transaction Successfully Done.."` |
| 501 | `"Transaction Failed"` when either account is missing or the extra availability check fails |
| 500 | Minimum balance of 1,000 would be broken, or the source balance is 0 |

The availability check is `(balance - amount) > 0`, which is slightly stricter than the 1,000 rule for very small balances that already sit at or above 1,000.

---

## Worked calls

Lookup the seed customer:

```powershell
curl http://localhost:8089/customer/getCustomerDetails/CUSTOMER101
```

Deposit 250 into the savings account:

```powershell
curl -X POST http://localhost:8089/account/deposit `
  -H "Content-Type: application/json" `
  -d "{\"accountId\":1000000001,\"amount\":250}"
```

Statement for December 2026:

```powershell
curl http://localhost:8089/account/getAccountStatement/1000000001/2026-12-01/2026-12-31
```
