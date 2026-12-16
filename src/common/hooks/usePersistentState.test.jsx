import { renderHook, act } from '@testing-library/react';
import { usePersistentState, readStoredValue, STORAGE_PREFIX } from './usePersistentState';

describe('usePersistentState', () => {
  test('starts from the initial value when nothing is stored', () => {
    const { result } = renderHook(() => usePersistentState('items', ['a']));
    expect(result.current[0]).toEqual(['a']);
  });

  test('accepts a function as the initial value', () => {
    const { result } = renderHook(() => usePersistentState('items', () => ['lazy']));
    expect(result.current[0]).toEqual(['lazy']);
  });

  test('saves updates to localStorage', () => {
    const { result } = renderHook(() => usePersistentState('items', []));
    act(() => result.current[1](['saved']));
    expect(JSON.parse(window.localStorage.getItem(`${STORAGE_PREFIX}items`))).toEqual(['saved']);
  });

  test('restores the stored value on the next mount', () => {
    const first = renderHook(() => usePersistentState('items', []));
    act(() => first.result.current[1](['kept']));
    first.unmount();

    const second = renderHook(() => usePersistentState('items', ['fallback']));
    expect(second.result.current[0]).toEqual(['kept']);
  });

  test('falls back to the initial value when stored JSON is corrupt', () => {
    window.localStorage.setItem(`${STORAGE_PREFIX}items`, '{not json');
    const { result } = renderHook(() => usePersistentState('items', ['fallback']));
    expect(result.current[0]).toEqual(['fallback']);
  });

  test('falls back to the initial value when the stored value fails validation', () => {
    window.localStorage.setItem(`${STORAGE_PREFIX}items`, JSON.stringify({ not: 'an array' }));
    const { result } = renderHook(() => usePersistentState('items', ['fallback'], Array.isArray));
    expect(result.current[0]).toEqual(['fallback']);
  });

  test('keeps working in memory when localStorage throws', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result } = renderHook(() => usePersistentState('items', []));
    act(() => result.current[1](['in memory']));
    expect(result.current[0]).toEqual(['in memory']);
    setItem.mockRestore();
  });

  test('readStoredValue returns undefined for a missing key', () => {
    expect(readStoredValue('missing')).toBeUndefined();
  });
});
