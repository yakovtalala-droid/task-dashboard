import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { vi, beforeEach, afterEach, test, expect } from 'vitest';
import SyncStatus from './SyncStatus';

const json = (body) => Promise.resolve({ json: () => Promise.resolve(body) });

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => {
  vi.unstubAllGlobals();
});

test('renders nothing without a service URL', () => {
  const { container } = render(<SyncStatus baseUrl="" />);
  expect(container).toBeEmptyDOMElement();
});

test('shows connected with last sync time and record count', async () => {
  fetch.mockImplementation((url) =>
    url.endsWith('/health')
      ? json({ healthy: true, lastSuccessAt: '2026-12-24T10:00:00.000Z', lastError: null })
      : json({ count: 42 }),
  );
  render(<SyncStatus baseUrl="http://sync.test/" />);
  await waitFor(() => expect(screen.getByTestId('sync-status-text')).toHaveTextContent('Priority connected'));
  expect(screen.getByTestId('sync-status-count')).toHaveTextContent('42 records');
  expect(screen.getByTestId('sync-status-last')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith('http://sync.test/health', { cache: 'no-store' });
});

test('shows not syncing with the last error when the service reports unhealthy', async () => {
  fetch.mockImplementation(() => json({ healthy: false, lastSuccessAt: null, lastError: { message: 'Priority responded 401' } }));
  render(<SyncStatus baseUrl="http://sync.test" />);
  await waitFor(() => expect(screen.getByTestId('sync-status-text')).toHaveTextContent('Priority not syncing'));
  expect(screen.getByTestId('sync-status-error')).toHaveTextContent('Priority responded 401');
});

test('shows offline when the service cannot be reached', async () => {
  fetch.mockRejectedValue(new Error('network down'));
  render(<SyncStatus baseUrl="http://sync.test" />);
  await waitFor(() => expect(screen.getByTestId('sync-status-text')).toHaveTextContent('Sync service offline'));
  expect(screen.getByTestId('sync-status-error')).toHaveTextContent('network down');
});
