import { HTTP_STATUS } from '@/constants/httpStatus';
import { fetchUrl } from '@/services/httpClient';

/**
 * Finds an open tab by URL.
 * @param {string} url
 * @returns {Promise<object|null>}
 */
export async function findTab(url) {
  const tabs = (await browser.tabs.query({})).filter((tab) => tab.url === url && !tab.frozen);
  return tabs.find((tab) => tab.active) ?? tabs[0] ?? null;
}

/**
 * Gets the page from the tab or downloads it.
 * @param {string} url
 * @param {object|null} tab
 * @returns {Promise<{html: string|null, httpStatus: number}>}
 */
export async function getPage(url, tab) {
  if (tab) {
    try {
      const content = await browser.tabs.sendMessage(tab.id, { action: 'getHTML' });
      if (content?.html) return { html: content.html, httpStatus: HTTP_STATUS.OK };
    } catch (e) {
      console.warn('The tab gives no answer, downloading the page', e);
    }
  }
  return fetchUrl(url, 15000);
}
