import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { RequestStore, requestStore } from './RequestStore';

describe('RequestStore Edge Cases', () => {
  let store: RequestStore;

  beforeEach(() => {
    localStorage.clear();
    store = new RequestStore();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loadTabs should handle invalid JSON', () => {
    localStorage.setItem('requestTabs', 'invalid-json');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const newStore = new RequestStore();
    newStore.loadTabs();

    expect(consoleSpy).toHaveBeenCalledWith('Failed to load tabs', expect.any(Error));
    expect(newStore.tabs.length).toBeGreaterThan(0); // Should have default tab
  });

  it('loadTabs should handle empty array JSON', () => {
    localStorage.setItem('requestTabs', '[]');
    const newStore = new RequestStore();
    expect(newStore.tabs.length).toBe(1); // Should create default tab
  });

  it('importCollections should handle invalid JSON', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = store.importCollections('invalid-json');
    expect(result).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith('Failed to import collections', expect.any(Error));
  });

  it('importEnvironments should handle invalid JSON', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = store.importEnvironments('invalid-json');
    expect(result).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith('Failed to import environments', expect.any(Error));
  });


  it('keeps the fragment out of query params and preserves it while editing params', () => {
    store.setUrl('https://api.example.com/users?page=1#list');
    expect(store.queryParams).toEqual([
      { key: 'page', value: '1' },
      { key: '', value: '' },
    ]);

    store.setQueryParams([{ key: 'page', value: '2' }, { key: '', value: '' }]);
    expect(store.url).toBe('https://api.example.com/users?page=2#list');
  });

  it('ignores value-only rows when rebuilding the query string', () => {
    store.setUrl('https://api.example.com/users#top');
    store.setQueryParams([{ key: '', value: 'draft' }, { key: '', value: '' }]);
    expect(store.url).toBe('https://api.example.com/users#top');
  });

  it('does not throw when queryParams is empty and a URL without query is set', () => {
    store.setQueryParams([]);
    expect(() => store.setUrl('https://api.example.com')).not.toThrow();
    expect(store.queryParams).toEqual([{ key: '', value: '' }]);
  });

  it('restores a saved custom Content-Type instead of dropping it', () => {
    store.loadHistoryItem({
      id: 'h1',
      method: 'POST',
      url: 'https://api.example.com/xml',
      headers: [{ key: 'Content-Type', value: 'application/xml' }],
      body: '<a/>',
      bodyType: 'text',
      date: 'now',
    });
    expect(store.headers).toEqual([
      { key: 'Content-Type', value: 'application/xml' },
      { key: '', value: '' },
    ]);
  });

  it('restores saved tab headers and fragment from localStorage', () => {
    localStorage.setItem('requestTabs', JSON.stringify([{
      id: 'tab-1',
      name: 'Saved',
      method: 'POST',
      url: 'https://api.example.com/users?page=1#list',
      queryParams: [{ key: 'page', value: '1' }, { key: '', value: '' }],
      headers: [{ key: 'Content-Type', value: 'text/csv' }, { key: '', value: '' }],
      bodyType: 'text',
      body: 'a,b',
      bodyFormData: [{ key: '', value: '', type: 'text' }],
      bodyUrlEncoded: [{ key: '', value: '' }],
      auth: { type: 'none' },
    }]));
    const loaded = new RequestStore();
    expect(loaded.tabs[0].url).toBe('https://api.example.com/users?page=1#list');
    expect(loaded.tabs[0].headers).toEqual([
      { key: 'Content-Type', value: 'text/csv' },
      { key: '', value: '' },
    ]);
  });

  it('should use default tab if activeTabId is not found', () => {
      store.addTab(); // tab 1
      store.addTab(); // tab 2
      const tab1Id = store.tabs[0].id;
      store.setActiveTab('non-existent-id');

      expect(store.activeTab.id).toBe(tab1Id);
  });
});
