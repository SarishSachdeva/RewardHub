"use client";

import { useCallback, useEffect, useState } from "react";

// Small fetch wrapper: prefixes /api, sends JSON, and throws the server's
// message on error so pages can show it directly.
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

// Hook for GET pages. Passing null as the path skips fetching (e.g. while
// waiting for the user to load). Returns { data, error, loading, reload }.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    // State is only set from the promise callbacks, never straight from the
    // effect body, so renders stay predictable.
    api(path)
      .then((data) => {
        if (active) setState({ data, error: null });
      })
      .catch((err) => {
        if (active) setState({ data: null, error: err.message });
      });
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => {
    setState({ data: null, error: null });
    setVersion((v) => v + 1);
  }, []);

  // Loading is derived instead of stored: no data and no error yet means the
  // request is still in flight.
  const loading = Boolean(path) && state.data === null && state.error === null;

  return { data: state.data, error: state.error, loading, reload };
}
