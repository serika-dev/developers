"use client";

import { useCallback, useEffect, useState } from "react";

/** Load something when the page opens; `reload` fetches it again. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fetcher] = useState(() => load);
  const reload = useCallback(async () => {
    try {
      setData(await fetcher());
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [fetcher]);
  useEffect(() => {
    let live = true;
    fetcher().then((d) => { if (live) setData(d); }, (err: Error) => { if (live) setError(err.message); });
    return () => { live = false; };
  }, [fetcher]);
  return { data, setData, error, reload };
}
