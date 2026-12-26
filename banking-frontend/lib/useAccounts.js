"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export function useAccounts(customerId) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!customerId) {
      setAccounts([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await api(`/account/getAccounts/${encodeURIComponent(customerId)}`);
      setAccounts(Array.isArray(data) ? data : []);
    } catch (err) {
      setAccounts([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { accounts, loading, error, reload };
}
