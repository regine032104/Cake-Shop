import { useCallback, useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../lib/api";

/** Minimal data-fetching hook with loading / error / reload. Pass null as url to skip. */
export function useFetch(url, { params, initial = null, deps = [] } = {}) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const key = url ? url + JSON.stringify(params || {}) : null;
  const latest = useRef(0);

  const load = useCallback(async () => {
    if (!url) return;
    const id = ++latest.current;
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const res = await api.get(url, { params });
      if (id === latest.current) setData(res.data);
    } catch (e) {
      if (id === latest.current) {
        setError(errorMessage(e));
        setStatus(e.response?.status || 0);
      }
    } finally {
      if (id === latest.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, setData, loading, error, status, reload: load };
}
