"use client";

import { useState } from "react";
import { api } from "../../../lib/api";
import { daysAgoInput, inr, todayInput, when } from "../../../lib/format";
import { useAccounts } from "../../../lib/useAccounts";
import { useCustomer } from "../../../components/Providers";
import { Alert, Button, Card, Field } from "../../../components/ui";

export default function StatementsPage() {
  const { customerId } = useCustomer();
  const { accounts } = useAccounts(customerId);
  const [accountId, setAccountId] = useState("");
  const [from, setFrom] = useState(() => daysAgoInput(30));
  const [to, setTo] = useState(() => todayInput());
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = accountId || (accounts[0] ? String(accounts[0].accountId) : "");

  async function search(event) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const data = await api(
        `/account/getAccountStatement/${encodeURIComponent(selected)}/${from}/${to}`
      );
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      setRows(null);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Statements</h1>
        <p className="lede">
          Dates are inclusive. Only movements posted through deposit, withdraw, or transfer appear here.
          The seed transfer from 2024 is a transaction, not a statement row.
        </p>
      </div>
      <Card title="Search">
        <form onSubmit={search}>
          <div className="form-grid">
            <Field label="Account">
              <select value={selected} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.length === 0 ? <option value="">Load a customer on Overview first</option> : null}
                {accounts.map((account) => (
                  <option key={account.accountId} value={account.accountId}>
                    {account.accountId} · {account.ownerName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Or type an account number">
              <input value={selected} onChange={(e) => setAccountId(e.target.value)} />
            </Field>
            <Field label="From">
              <input type="date" required value={from} onChange={(e) => setFrom(e.target.value)} />
            </Field>
            <Field label="To">
              <input type="date" required value={to} onChange={(e) => setTo(e.target.value)} />
            </Field>
          </div>
          <div className="actions">
            <Button type="submit" disabled={busy || !selected}>
              {busy ? "Searching…" : "Get statement"}
            </Button>
          </div>
        </form>
      </Card>
      <div style={{ height: 18 }} />
      <Alert>{error}</Alert>
      {rows ? (
        <Card title={`${rows.length} line${rows.length === 1 ? "" : "s"}`}>
          {rows.length === 0 ? (
            <div className="empty">No statement lines between those dates.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Reference</th>
                  <th>From</th>
                  <th>To</th>
                  <th className="num">Amount</th>
                  <th className="num">Source bal.</th>
                  <th className="num">Target bal.</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.transactionId}>
                    <td>{when(row.date)}</td>
                    <td>{row.reference}</td>
                    <td>{row.sourceId}</td>
                    <td>{row.targetId}</td>
                    <td className="num">{inr(row.amount)}</td>
                    <td className="num">{inr(row.sourceBalance)}</td>
                    <td className="num">{inr(row.targetBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      ) : null}
    </>
  );
}
