"use client";

import { useState } from "react";
import { api, localDateTime } from "../../../lib/api";
import { inr } from "../../../lib/format";
import { useAccounts } from "../../../lib/useAccounts";
import { useCustomer } from "../../../components/Providers";
import { Alert, Button, Card, Field } from "../../../components/ui";

export default function AccountsPage() {
  const { customerId, setCustomerId } = useCustomer();
  const { accounts, loading, error: loadError, reload } = useAccounts(customerId);
  const [ownerName, setOwnerName] = useState("");
  const [accountType, setAccountType] = useState("Savings");
  const [currentBalance, setCurrentBalance] = useState("5000");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function createAccount(event) {
    event.preventDefault();
    if (!customerId) return;
    setBusy(true);
    setError("");
    setMessage("");
    const body = {
      customerId,
      currentBalance: Number(currentBalance),
      accountType,
      openingDate: localDateTime(),
      ownerName: ownerName.trim(),
    };
    try {
      const result = await api(`/account/createAccount/${encodeURIComponent(customerId)}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setMessage(result?.message ? `Account ${result.accountId}: ${result.message}` : "Account created.");
      setOwnerName("");
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteAccounts() {
    if (!customerId) return;
    if (!window.confirm(`Delete every account for ${customerId}? The customer record stays.`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api(`/account/deleteCustomer/${encodeURIComponent(customerId)}`, { method: "DELETE" });
      setMessage(typeof result === "string" ? result : "Accounts deleted.");
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Accounts</h1>
        <p className="lede">
          New numbers are assigned by the API, starting at 1000000003. The delete action removes every account for this customer id.
        </p>
      </div>
      <Alert kind="ok">{message}</Alert>
      <Alert>{error || loadError}</Alert>
      <div className="grid-2">
        <Card
          title={loading ? "Loading accounts…" : `Accounts for ${customerId || "—"}`}
          action={
            <Button type="button" variant="ghost" onClick={reload} disabled={!customerId || loading}>
              Refresh
            </Button>
          }
        >
          <Field label="Customer id">
            <input value={customerId} onChange={(event) => setCustomerId(event.target.value)} />
          </Field>
          <div style={{ height: 14 }} />
          {accounts.length ? (
            <table>
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Type</th>
                  <th>Owner</th>
                  <th className="num">Balance</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.accountId}>
                    <td>{account.accountId}</td>
                    <td>{account.accountType}</td>
                    <td>{account.ownerName}</td>
                    <td className="num">{inr(account.currentBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty">{customerId ? "No accounts for this id." : "Choose a customer id."}</div>
          )}
          <div className="actions">
            <Button type="button" variant="danger" disabled={busy || !accounts.length} onClick={deleteAccounts}>
              Delete all accounts
            </Button>
          </div>
        </Card>

        <Card title="Open an account">
          <form onSubmit={createAccount}>
            <div className="stack">
              <Field label="Owner name" hint="Up to 20 characters. Often the customer name.">
                <input required maxLength={20} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
              </Field>
              <Field label="Type">
                <select value={accountType} onChange={(e) => setAccountType(e.target.value)}>
                  <option>Savings</option>
                  <option>Current</option>
                </select>
              </Field>
              <Field label="Opening balance">
                <input required type="number" min="0" step="0.01" value={currentBalance} onChange={(e) => setCurrentBalance(e.target.value)} />
              </Field>
              <Button type="submit" disabled={busy || !customerId}>
                {busy ? "Opening…" : "Open account"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
