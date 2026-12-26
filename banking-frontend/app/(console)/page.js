"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { day, inr, when } from "../../lib/format";
import { useCustomer } from "../../components/Providers";
import { Alert, Button, Card, Field } from "../../components/ui";

const SAMPLES = ["CUSTOMER101", "CUSTOMER102"];

export default function OverviewPage() {
  const { customerId, setCustomerId, ready } = useCustomer();
  const [draft, setDraft] = useState("");
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready) setDraft(customerId);
  }, [ready, customerId]);

  useEffect(() => {
    if (!ready || !customerId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    api(`/customer/getCustomerDetails/${encodeURIComponent(customerId)}`)
      .then((data) => {
        if (!cancelled) setCustomer(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setCustomer(null);
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, customerId]);

  const transactions = useMemo(() => {
    const rows = [];
    for (const account of customer?.accounts || []) {
      for (const txn of account.transactions || []) {
        rows.push({ ...txn, accountId: account.accountId });
      }
    }
    const seen = new Set();
    return rows
      .filter((txn) => {
        if (seen.has(txn.id)) return false;
        seen.add(txn.id);
        return true;
      })
      .sort((a, b) => String(b.initiationDate).localeCompare(String(a.initiationDate)));
  }, [customer]);

  const total = (customer?.accounts || []).reduce((sum, account) => sum + Number(account.currentBalance || 0), 0);

  function load(event) {
    event.preventDefault();
    setCustomerId(draft);
  }

  return (
    <>
      <div className="page-head">
        <h1>Good day at the branch.</h1>
        <p className="lede">
          Look up a customer by the id the API already uses. Seed books are open for Kamil and Tabish.
        </p>
      </div>

      <div className="stack">
        <Card title="Find a customer">
          <form className="lookup" onSubmit={load}>
            <Field label="Customer id">
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="CUSTOMER101" />
            </Field>
            <Button type="submit" disabled={loading || !draft.trim()}>
              {loading ? "Loading…" : "Open book"}
            </Button>
          </form>
          <div className="chips">
            {SAMPLES.map((id) => (
              <button key={id} type="button" className="chip" onClick={() => setCustomerId(id)}>
                {id}
              </button>
            ))}
          </div>
        </Card>

        <Alert>{error}</Alert>

        {customer ? (
          <div className="grid-2">
            <Card title={customer.username || customer.userid}>
              <dl className="profile">
                <div>
                  <dt>Customer id</dt>
                  <dd>{customer.userid}</dd>
                </div>
                <div>
                  <dt>Date of birth</dt>
                  <dd>{day(customer.dateOfBirth)}</dd>
                </div>
                <div>
                  <dt>PAN</dt>
                  <dd>{customer.pan}</dd>
                </div>
                <div>
                  <dt>Address</dt>
                  <dd>{customer.address}</dd>
                </div>
              </dl>
            </Card>
            <Card title="Held with us">
              <span className="muted">Across {customer.accounts?.length || 0} account(s)</span>
              <div className="stat">{inr(total)}</div>
            </Card>
          </div>
        ) : null}

        {customer ? (
          <div className="grid-2">
            <Card title="Accounts">
              {customer.accounts?.length ? (
                <div className="account-list">
                  {customer.accounts.map((account) => (
                    <div className="account-row" key={account.accountId}>
                      <div>
                        <strong>{account.accountType}</strong>
                        <span>#{account.accountId} · {account.ownerName}</span>
                      </div>
                      <div className="balance">
                        <b>{inr(account.currentBalance)}</b>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">This customer has no accounts yet. Open one from Accounts.</div>
              )}
            </Card>
            <Card title="Recent movements">
              {transactions.length ? (
                <div className="account-list">
                  {transactions.slice(0, 6).map((txn) => (
                    <div className="account-row" key={txn.id}>
                      <div>
                        <strong>{txn.reference || "movement"}</strong>
                        <span>
                          {txn.sourceAccountId} → {txn.targetAccountId}
                          <br />
                          {when(txn.initiationDate)}
                        </span>
                      </div>
                      <div className="balance">
                        <b>{inr(txn.amount)}</b>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">No transactions on these accounts yet.</div>
              )}
            </Card>
          </div>
        ) : null}
      </div>
    </>
  );
}
