# Banking frontend

Next.js branch console for the retail banking API. It lives in its own folder and does not change the Spring controllers.

## Scripts

```powershell
npm install
npm run dev
```

App: **http://localhost:3000**  
API expected at **http://localhost:8089** (start that from `../banking` first).

`npm run build` then `npm start` serves the production build on the same port.

## Proxy

`next.config.mjs` rewrites `/backend/*` to the API, so the browser stays on port 3000 and the Spring app does not need CORS headers.

```text
/backend/customer/getCustomerDetails/CUSTOMER101
  → http://localhost:8089/customer/getCustomerDetails/CUSTOMER101
```

Override the target with `BACKEND_URL` and restart `next dev`. The value is read when the Next.js server starts.

## Screens

| Route | What you can do |
| --- | --- |
| `/login` | Sign in with `admin` / `admin`. Architecture and Features are separate tabs on that page |
| `/` | Load a customer and see balances plus recent transactions |
| `/customers` | Create, create with a first account, update, delete |
| `/accounts` | List, open, and delete all accounts for the active customer |
| `/payments` | Deposit, withdraw, transfer |
| `/statements` | Statement between two dates |

Sign-in is stored in `sessionStorage` (`rbs.desk`). It is a desk gate, not an API login. Closing the tab clears it. The active customer id is kept in `localStorage` (`rbs.activeCustomerId`) and defaults to `CUSTOMER101`.

The mark is the Lucide landmark icon (`public/landmark.svg`). The API still identifies customers by id and strips `password` from the lookup response.

## Notes tied to the current API

- User id and username: letters and digits only.
- Withdraw and transfer: at least ₹1,000 must remain.
- Transfer sends the same amount on `amount`, `sourceAccount.amount`, and `targetAccount.amount`, because the service uses each field for a different step.
- Statement search does not include the seed transfer. That row is only in the transaction list until you post a new movement.
