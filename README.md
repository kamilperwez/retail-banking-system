# Retail Banking System

A small retail-banking backend (Spring Boot) with a separate branch console (Next.js). Customers, accounts, deposits, withdrawals, transfers, and dated statements all go through the existing REST API. The frontend does not replace or reshape those endpoints.

The database is an in-memory H2 instance. Restarting the API clears anything you created in the UI and reloads the seed customers.

## Layout

```text
retail-banking-system/
├── banking/             Spring Boot API (port 8089)
├── banking-frontend/    Next.js branch console (port 3000)
└── docs/                API contract and architecture notes
```

```mermaid
flowchart LR
  Browser["Browser"] --> Next["banking-frontend :3000"]
  Next -->|"/backend/* rewritten to the API"| API["Spring Boot :8089"]
  API --> H2["H2 in-memory database"]
```

The browser only talks to Next.js. Next.js forwards `/backend/...` to `http://localhost:8089/...`, so the API did not need a CORS change.

## Prerequisites

- Java 17
- Node.js 18 or newer
- Maven is bundled as `banking/mvnw.cmd` (Windows) and `banking/mvnw`

## Run the API

From `banking`:

```powershell
.\mvnw.cmd spring-boot:run
```

The API listens on **http://localhost:8089**.

H2 console: **http://localhost:8089/h2-console**

| Field | Value |
| --- | --- |
| JDBC URL | `jdbc:h2:mem:testdb` |
| User | `sa` |
| Password | `sapassword` |

Springdoc is on the classpath. If the UI is enabled by default for this build, it is at **http://localhost:8089/swagger-ui/index.html**. The written contract is [`docs/API.md`](docs/API.md).

## Run the branch console

In a second terminal, from `banking-frontend`:

```powershell
npm install
npm run dev
```

Open **http://localhost:3000**.

To point the proxy at another host, set `BACKEND_URL` before starting Next.js (for example `http://localhost:8089`). Restart the frontend after changing it.

## Seed data

Loaded from `banking/src/main/resources/data.sql` on every startup.

| Customer id | Name | Password stored | City | Account | Type | Balance |
| --- | --- | --- | --- | --- | --- | --- |
| `CUSTOMER101` | Kamil | `cust` | Bangalore | `1000000001` | Savings | 80,000 |
| `CUSTOMER102` | Tabish | `cust` | Delhi | `1000000002` | Current | 2,000 |

The desk sign-in is `admin` / `admin`. That check lives in the browser and is not a banking API. After sign-in, the console looks a customer up by id. `GET /customer/getCustomerDetails/{id}` returns the profile with `password` set to null, so the UI never displays it.

An employee row exists only as seed data (`EMPLOYEE101` / `employee`). Nothing in the API checks that role.

## Rules the API already enforces

- Withdrawals and transfers must leave **at least 1,000** in the source account. A zero balance is rejected outright.
- A failed rule check is returned as a server error, not a 400. The console explains that as the minimum-balance rule.
- New account numbers come from a sequence that starts at `1000000003`. The two seed accounts sit just below that.
- Customer `userid` and `username` are also saved on `AppUser`, which only accepts letters and digits.
- Statements are written when you deposit, withdraw, or transfer through the API. The seed transfer is a transaction row only, so it shows on the account but not in the statement search until you post a new movement.

## Further reading

- [API reference](docs/API.md) — paths, bodies, and status codes as implemented
- [Architecture](docs/ARCHITECTURE.md) — modules and request flow
- [Frontend notes](banking-frontend/README.md) — proxy, scripts, and screens
