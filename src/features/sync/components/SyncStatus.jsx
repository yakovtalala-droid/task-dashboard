import React from 'react';
import { useSyncStatus } from '../hooks/useSyncStatus';

const LABELS = {
  loading: { text: 'Checking Priority sync…', dot: 'bg-neutral-400' },
  connected: { text: 'Priority connected', dot: 'bg-green-500' },
  stale: { text: 'Priority not syncing', dot: 'bg-amber-500' },
  offline: { text: 'Sync service offline', dot: 'bg-red-500' },
};

function SyncStatus({ baseUrl = import.meta.env.VITE_SYNC_URL, intervalMs }) {
  const { status, lastSuccessAt, count, error } = useSyncStatus(baseUrl, intervalMs);
  if (!baseUrl) return null;

  const { text, dot } = LABELS[status];
  const last = lastSuccessAt ? new Date(lastSuccessAt).toLocaleTimeString() : null;

  return (
    <div className="flex items-center gap-2 text-sm text-neutral-600" role="status" aria-live="polite" data-testid="sync-status">
      <span className={`inline-block h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden="true" />
      <span data-testid="sync-status-text">{text}</span>
      {last && <span data-testid="sync-status-last">· last sync {last}</span>}
      {count !== null && <span data-testid="sync-status-count">· {count} records</span>}
      {status !== 'connected' && error && <span className="text-red-600" data-testid="sync-status-error">· {error}</span>}
    </div>
  );
}

export default SyncStatus;
