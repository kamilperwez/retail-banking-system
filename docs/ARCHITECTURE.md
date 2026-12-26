# Architecture

The repository is two processes that share one HTTP contract. The Spring Boot service owns the data. The Next.js app is a branch console in `banking-frontend` and does not embed banking rules of its own beyond explaining the ones the API already applies.

## Backend (`banking`)

Spring Boot 3.2, Java 17, packaged as a WAR that also runs with `spring-boot:run`. Server port **8089**.

| Package | Role |
| --- | --- |
| `controller` | `CustomerController`, `AccountController` |
| `service` / `serviceImpl` | Customer, account, transaction, and balance rules |
| `repository` | Spring Data JPA for customers, accounts, transactions, statements, and `AppUser` |
| `model` | JPA entities and the request bodies `AccountInput`, `TransactionInput`, `RulesInput` |

Persistence is H2 in memory (`jdbc:h2:mem:testdb`). `data.sql` runs on startup (`spring.sql.init.mode=always` and `spring.jpa.defer-datasource-initialization=true`). Nothing here is written to disk, so a restart restores the two seed customers.

`RulesServiceImpl` is not exposed over HTTP. Withdraw and transfer call it. The rule is: balance must be non-zero, and `balance - amount` must be at least 1,000.

Account numbers and transaction ids are database sequences. Statement ids start at 150001.

Creating a customer also inserts an `AppUser` with role `CUSTOMER` when that userid is new. No controller reads `AppUser` back, and no request is authenticated.

## Frontend (`banking-frontend`)

Next.js App Router. The login page at `/login` is the public entry. Signing in with `admin` / `admin` stores a browser session and opens the console. That check is not sent to Spring Boot. Console pages redirect back to `/login` when the session is missing.

Pages inside the console are client components because every screen is a form or a live reading of the API.

`next.config.mjs` rewrites `/backend/:path*` to `${BACKEND_URL}/:path*` (default `http://localhost:8089`). That keeps the browser on one origin. The API controllers are unchanged and do not send CORS headers.

The active customer id is stored in `localStorage` under `rbs.activeCustomerId` so Accounts, Payments, and Statements open on the person you last loaded. That value is not a session on the server.

| Screen | API it uses |
| --- | --- |
| Overview | `GET /customer/getCustomerDetails/{id}` |
| Customers | create, create-with-account, update, delete |
| Accounts | list, create, delete-all-for-customer |
| Payments | deposit, withdraw, transfer |
| Statements | `GET /account/getAccountStatement/{accountId}/{from}/{to}` |

## What stays on the server

Balance checks, id generation, statement rows, and the exact response strings live in the Java services. The console sends the JSON those methods already accept and shows the body that comes back.
