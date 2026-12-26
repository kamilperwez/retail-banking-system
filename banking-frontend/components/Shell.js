"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "../lib/auth";
import { useCustomer } from "./Providers";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/customers", label: "Customers" },
  { href: "/accounts", label: "Accounts" },
  { href: "/payments", label: "Payments" },
  { href: "/statements", label: "Statements" },
];

export function Shell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customerId } = useCustomer();

  function leave() {
    signOut();
    router.replace("/login");
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <img src="/landmark.svg" alt="" width="22" height="22" />
          </span>
          <span>
            <strong>Retail Banking</strong>
            <small>Branch console</small>
          </span>
        </Link>
        <nav>
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} className={active ? "nav-link active" : "nav-link"}>
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <span>Active customer</span>
          <strong>{customerId || "None selected"}</strong>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <p>In-memory branch. Restarting the API restores the seed customers.</p>
          <button type="button" className="btn btn-ghost" onClick={leave}>
            Sign out
          </button>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
