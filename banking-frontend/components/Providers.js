"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CustomerContext = createContext(null);
const STORAGE_KEY = "rbs.activeCustomerId";

export function Providers({ children }) {
  const [customerId, setCustomerIdState] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    setCustomerIdState(stored || "CUSTOMER101");
    setReady(true);
  }, []);

  function setCustomerId(id) {
    const next = (id || "").trim();
    setCustomerIdState(next);
    if (next) window.localStorage.setItem(STORAGE_KEY, next);
    else window.localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <CustomerContext.Provider value={{ customerId, setCustomerId, ready }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const value = useContext(CustomerContext);
  if (!value) throw new Error("useCustomer must be used inside Providers");
  return value;
}
