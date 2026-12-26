"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isSignedIn, signIn } from "../../lib/auth";
import { Alert, Button, Field } from "../../components/ui";

const TABS = [
  { id: "signin", label: "Sign in" },
  { id: "architecture", label: "Architecture" },
  { id: "features", label: "Features" },
];

const STEPS = [
  { name: "Browser", detail: "The desk you are using now, on port 3000." },
  { name: "Next.js", detail: "Forwards /backend to the API so the browser stays on one origin." },
  { name: "Spring Boot", detail: "The existing customer and account API, on port 8089." },
  { name: "H2", detail: "In-memory database. A restart restores the seed customers." },
];

const FEATURES = [
  { title: "Customer book", text: "Create, update, and look up a customer by id." },
  { title: "Accounts", text: "Open a savings or current account and read the balance." },
  { title: "Payments", text: "Deposit, withdraw, and transfer. A withdrawal must leave at least ₹1,000." },
  { title: "Statements", text: "Dated lines written when money moves through the API." },
];

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isSignedIn()) router.replace("/");
    else setReady(true);
  }, [router]);

  function submit(event) {
    event.preventDefault();
    if (!signIn(username, password)) {
      setError("Those credentials are not recognised.");
      return;
    }
    router.replace("/");
  }

  if (!ready) return <p className="gate">Opening the branch…</p>;

  return (
    <div className="login-stage">
      <div className="card login-shell">
        <div className="login-brand">
          <span className="brand-mark">
            <img src="/landmark.svg" alt="" width="22" height="22" />
          </span>
          <div>
            <strong>Retail Banking</strong>
            <small>Branch desk</small>
          </div>
        </div>

        <div className="login-tabs" role="tablist" aria-label="Desk information">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "signin" ? (
          <form onSubmit={submit}>
            <h1>Sign in</h1>
            <p className="lede">Use admin for both the username and the password.</p>
            <Alert>{error}</Alert>
            <div className="stack">
              <Field label="Username">
                <input
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </Field>
              <Field label="Password">
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </Field>
              <Button type="submit">Open the console</Button>
            </div>
          </form>
        ) : null}

        {tab === "architecture" ? (
          <div>
            <h1>Architecture</h1>
            <p className="lede">Four steps. The banking API itself is unchanged.</p>
            <ol className="step-list">
              {STEPS.map((step, index) => (
                <li key={step.name}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{step.name}</strong>
                    <p>{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {tab === "features" ? (
          <div>
            <h1>Features</h1>
            <p className="lede">Everything after sign-in uses the API that is already running.</p>
            <div className="feature-list">
              {FEATURES.map((feature) => (
                <article key={feature.title}>
                  <h2>{feature.title}</h2>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
            <div className="api-note">
              <p><code>GET /customer/getCustomerDetails/&#123;id&#125;</code> opens a customer.</p>
              <p><code>POST /account/deposit</code> takes accountId and amount.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
