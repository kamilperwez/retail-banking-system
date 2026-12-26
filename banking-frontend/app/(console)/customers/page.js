"use client";

import { useState } from "react";
import { api, localDateTime } from "../../../lib/api";
import { useCustomer } from "../../../components/Providers";
import { Alert, Button, Card, Field } from "../../../components/ui";

const EMPTY = {
  userid: "",
  username: "",
  password: "",
  dateOfBirth: "",
  pan: "",
  address: "",
};

export default function CustomersPage() {
  const { setCustomerId } = useCustomer();
  const [mode, setMode] = useState("plain");
  const [form, setForm] = useState(EMPTY);
  const [opening, setOpening] = useState({ currentBalance: "5000", accountType: "Savings" });
  const [updateForm, setUpdateForm] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function setField(setter, key, value) {
    setter((current) => ({ ...current, [key]: value }));
  }

  async function create(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const customer = {
      ...form,
      userid: form.userid.trim(),
      username: form.username.trim(),
      accounts: [],
    };
    try {
      if (mode === "with-account") {
        customer.accounts = [
          {
            customerId: customer.userid,
            currentBalance: Number(opening.currentBalance),
            accountType: opening.accountType,
            openingDate: localDateTime(),
            ownerName: customer.username.slice(0, 20),
          },
        ];
        await api("/customer/createCustomerWithAccount", {
          method: "POST",
          body: JSON.stringify(customer),
        });
      } else {
        await api("/customer/createCustomer", {
          method: "POST",
          body: JSON.stringify(customer),
        });
      }
      setCustomerId(customer.userid);
      setMessage(`${customer.userid} is on the books. Overview will load that customer.`);
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function update(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api("/customer/updateCustomer", {
        method: "POST",
        body: JSON.stringify({ ...updateForm, userid: updateForm.userid.trim(), accounts: [] }),
      });
      setCustomerId(updateForm.userid.trim());
      setMessage("Customer details were saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeCustomer() {
    const id = updateForm.userid.trim();
    if (!id) return;
    if (!window.confirm(`Delete customer ${id}? Their accounts stay until you remove them on Accounts.`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api(`/customer/deleteCustomer/${encodeURIComponent(id)}`, { method: "DELETE" });
      setMessage(typeof result === "string" ? result : "Customer deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Customers</h1>
        <p className="lede">
          User id and username can only contain letters and digits. PAN is 10 characters. The API stores the password and never returns it.
        </p>
      </div>
      <Alert kind="ok">{message}</Alert>
      <Alert>{error}</Alert>
      <div className="grid-2">
        <Card title="Open a customer">
          <div className="tabs">
            <button type="button" className={mode === "plain" ? "chip" : "chip"} onClick={() => setMode("plain")} style={mode === "plain" ? { borderColor: "#0c6b4d", color: "#084936" } : undefined}>
              Customer only
            </button>
            <button type="button" className="chip" onClick={() => setMode("with-account")} style={mode === "with-account" ? { borderColor: "#0c6b4d", color: "#084936" } : undefined}>
              Customer and first account
            </button>
          </div>
          <form onSubmit={create}>
            <div className="form-grid">
              <Field label="User id" hint="Up to 15 letters or digits">
                <input required maxLength={15} pattern="[A-Za-z0-9]+" value={form.userid} onChange={(e) => setField(setForm, "userid", e.target.value)} />
              </Field>
              <Field label="Username">
                <input required maxLength={20} pattern="[A-Za-z0-9]+" value={form.username} onChange={(e) => setField(setForm, "username", e.target.value)} />
              </Field>
              <Field label="Password">
                <input required type="password" value={form.password} onChange={(e) => setField(setForm, "password", e.target.value)} />
              </Field>
              <Field label="Date of birth">
                <input required type="date" value={form.dateOfBirth} onChange={(e) => setField(setForm, "dateOfBirth", e.target.value)} />
              </Field>
              <Field label="PAN">
                <input required minLength={10} maxLength={10} value={form.pan} onChange={(e) => setField(setForm, "pan", e.target.value.toUpperCase())} />
              </Field>
              <Field label="Address">
                <input required value={form.address} onChange={(e) => setField(setForm, "address", e.target.value)} />
              </Field>
              {mode === "with-account" ? (
                <>
                  <Field label="Opening balance">
                    <input required type="number" min="0" step="0.01" value={opening.currentBalance} onChange={(e) => setOpening((c) => ({ ...c, currentBalance: e.target.value }))} />
                  </Field>
                  <Field label="Account type">
                    <select value={opening.accountType} onChange={(e) => setOpening((c) => ({ ...c, accountType: e.target.value }))}>
                      <option>Savings</option>
                      <option>Current</option>
                    </select>
                  </Field>
                </>
              ) : null}
            </div>
            <div className="actions">
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Create customer"}</Button>
            </div>
          </form>
        </Card>

        <Card title="Update or delete">
          <form onSubmit={update}>
            <div className="form-grid">
              <Field label="Existing user id" hint="Password must be sent again. GET clears it.">
                <input required maxLength={15} value={updateForm.userid} onChange={(e) => setField(setUpdateForm, "userid", e.target.value)} />
              </Field>
              <Field label="Username">
                <input required maxLength={20} pattern="[A-Za-z0-9]+" value={updateForm.username} onChange={(e) => setField(setUpdateForm, "username", e.target.value)} />
              </Field>
              <Field label="Password">
                <input required type="password" value={updateForm.password} onChange={(e) => setField(setUpdateForm, "password", e.target.value)} />
              </Field>
              <Field label="Date of birth">
                <input required type="date" value={updateForm.dateOfBirth} onChange={(e) => setField(setUpdateForm, "dateOfBirth", e.target.value)} />
              </Field>
              <Field label="PAN">
                <input required minLength={10} maxLength={10} value={updateForm.pan} onChange={(e) => setField(setUpdateForm, "pan", e.target.value.toUpperCase())} />
              </Field>
              <Field label="Address" className="span-2">
                <input required value={updateForm.address} onChange={(e) => setField(setUpdateForm, "address", e.target.value)} />
              </Field>
            </div>
            <div className="actions">
              <Button type="submit" disabled={busy}>Save changes</Button>
              <Button type="button" variant="danger" disabled={busy || !updateForm.userid.trim()} onClick={removeCustomer}>
                Delete customer
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
