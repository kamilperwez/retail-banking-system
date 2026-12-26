"use client";

import { useState } from "react";
import { api, balanceRuleMessage } from "../../../lib/api";
import { inr } from "../../../lib/format";
import { useAccounts } from "../../../lib/useAccounts";
import { useCustomer } from "../../../components/Providers";
import { Alert, Button, Card, Field } from "../../../components/ui";

export default function PaymentsPage() {
  const { customerId } = useCustomer();
  const { accounts, reload, error: loadError } = useAccounts(customerId);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("500");
  const [targetAccountId, setTargetAccountId] = useState("");
  const [note, setNote] = useState("branch transfer");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = accountId || (accounts[0] ? String(accounts[0].accountId) : "");

  async function run(kind) {
    setBusy(true);
    setError("");
    setMessage("");
    const id = Number(selected);
    const value = Number(amount);
    try {
      if (kind === "transfer") {
        const payload = {
          sourceAccount: { accountId: id, amount: value },
          targetAccount: { accountId: Number(targetAccountId), amount: value },
          amount: value,
          reference: note || "transfer",
        };
        const result = await api("/account/transfer", { method: "POST", body: JSON.stringify(payload) });
        setMessage(typeof result === "string" ? result : "Transfer completed.");
      } else {
        const result = await api(kind === "deposit" ? "/account/deposit" : "/account/withdraw", {
          method: "POST",
          body: JSON.stringify({ accountId: id, amount: value }),
        });
        setMessage(
          `${kind === "deposit" ? "Deposited" : "Withdrawn"} ${inr(value)}. Balance is now ${inr(result?.currentBalance)}.`
        );
      }
      await reload();
    } catch (err) {
      setError(kind === "deposit" ? err.message : balanceRuleMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Payments</h1>
        <p className="lede">
          Deposits post straight away. Withdrawals and transfers must leave at least ₹1,000 in the source account.
          {customerId ? ` Working from ${customerId}.` : ""}
        </p>
      </div>
      <Alert kind="ok">{message}</Alert>
      <Alert>{error || loadError}</Alert>
      <div className="grid-2">
        <Card title="Cash at the counter">
          <div className="stack">
            <Field label="Account">
              <select value={selected} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.length === 0 ? <option value="">No accounts loaded</option> : null}
                {accounts.map((account) => (
                  <option key={account.accountId} value={account.accountId}>
                    {account.accountId} · {account.accountType} · {inr(account.currentBalance)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount (INR)">
              <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <div className="actions">
              <Button type="button" disabled={busy || !selected} onClick={() => run("deposit")}>
                Deposit
              </Button>
              <Button type="button" variant="ghost" disabled={busy || !selected} onClick={() => run("withdraw")}>
                Withdraw
              </Button>
            </div>
          </div>
        </Card>
        <Card title="Transfer">
          <div className="stack">
            <Alert kind="warn">
              The API debits sourceAccount.amount, credits targetAccount.amount, and records the top-level amount.
              This screen sends the same figure in all three places.
            </Alert>
            <Field label="To account number">
              <input
                inputMode="numeric"
                placeholder="1000000002"
                value={targetAccountId}
                onChange={(e) => setTargetAccountId(e.target.value)}
              />
            </Field>
            <Field label="Note" hint="Stored only as the word transfer. The statement says Transferred.">
              <input value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
            <Button
              type="button"
              disabled={busy || !selected || !targetAccountId}
              onClick={() => run("transfer")}
            >
              {busy ? "Posting…" : "Send transfer"}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
