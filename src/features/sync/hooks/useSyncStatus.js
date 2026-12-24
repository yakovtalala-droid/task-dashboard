import { useEffect, useState } from 'react';

// Polls the priority-sync service /health and /data endpoints.
// status: 'loading' | 'connected' | 'stale' | 'offline'
export function useSyncStatus(baseUrl, intervalMs = 30000) {
  const [state, setState] = useState({ status: 'loading', lastSuccessAt: null, count: null, error: null });

  useEffect(() => {
    if (!baseUrl) return undefined;
    let cancelled = false;
    const root = baseUrl.replace(/\/+$/, '');

    const check = async () => {
      try {
        const res = await fetch(`${root}/health`, { cache: 'no-store' });
        const health = await res.json();
        let count = null;
        if (health.healthy) {
          try {
            const data = await (await fetch(`${root}/data`, { cache: 'no-store' })).json();
            count = typeof data.count === 'number' ? data.count : null;
          } catch {
            /* count stays unknown */
          }
        }
        if (!cancelled) {
          setState({
            status: health.healthy ? 'connected' : 'stale',
            lastSuccessAt: health.lastSuccessAt,
            count,
            error: health.lastError ? health.lastError.message : null,
          });
        }
      } catch (e) {
        if (!cancelled) setState((s) => ({ ...s, status: 'offline', error: e.message }));
      }
    };

    check();
    const id = setInterval(check, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [baseUrl, intervalMs]);

  return state;
}
