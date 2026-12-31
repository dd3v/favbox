import { beforeEach, describe, expect, it, vi } from 'vitest';
import browser from 'webextension-polyfill';
import { findTab, getPage } from '@/ext/sw/page';
import { fetchUrl } from '@/services/httpClient';

vi.mock('webextension-polyfill', () => ({ default: { tabs: { query: vi.fn(), sendMessage: vi.fn() } } }));
vi.mock('@/services/httpClient', () => ({ fetchUrl: vi.fn() }));

const URL = 'https://a.com/';
const downloaded = { html: 'downloaded', httpStatus: 200 };

beforeEach(() => {
  vi.resetAllMocks();
  fetchUrl.mockResolvedValue(downloaded);
});

describe('findTab', () => {
  it('should not take another open page', async () => {
    browser.tabs.query.mockResolvedValue([{ id: 1, url: 'https://b.com/', active: true }]);
    expect(await findTab(URL)).toBeNull();
  });

  it('should take the active tab first', async () => {
    browser.tabs.query.mockResolvedValue([{ id: 1, url: URL }, { id: 2, url: URL, active: true }]);
    expect((await findTab(URL)).id).toBe(2);
  });

  it('should take the page from a tab in the background', async () => {
    browser.tabs.query.mockResolvedValue([{ id: 1, url: 'https://b.com/', active: true }, { id: 2, url: URL }]);
    expect((await findTab(URL)).id).toBe(2);
  });

  it('should leave a frozen tab alone', async () => {
    browser.tabs.query.mockResolvedValue([{ id: 1, url: URL, frozen: true }]);
    expect(await findTab(URL)).toBeNull();
  });
});

describe('getPage', () => {
  it('should take the page from its tab', async () => {
    browser.tabs.sendMessage.mockResolvedValue({ html: 'open' });
    expect(await getPage(URL, { id: 2 })).toEqual({ html: 'open', httpStatus: 200 });
    expect(fetchUrl).not.toHaveBeenCalled();
  });

  it('should download the page when it is not open', async () => {
    expect(await getPage(URL, null)).toEqual(downloaded);
    expect(browser.tabs.sendMessage).not.toHaveBeenCalled();
  });

  it('should download the page when the tab answers with nothing', async () => {
    browser.tabs.sendMessage.mockResolvedValue(undefined);
    expect(await getPage(URL, { id: 2 })).toEqual(downloaded);
  });

  it('should download the page when the tab gives no answer', async () => {
    browser.tabs.sendMessage.mockRejectedValue(new Error('Receiving end does not exist'));
    expect(await getPage(URL, { id: 2 })).toEqual(downloaded);
  });
});
