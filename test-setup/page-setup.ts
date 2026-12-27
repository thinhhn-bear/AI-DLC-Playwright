/**
 * Page-setup.ts: This module is responsible for setting up the initial state of a page before each test. It includes a
 * hook that runs before each test, setting the page context. By centralizing these setup operations, it ensures a
 * consistent starting point for each test, improving test reliability. It also exports a base test object with a
 * beforeEach hook already set up. This can be used to define tests with the page context set up.
 */

import { BrowserContext, test as baseTest, expect } from '@playwright/test';
import { setPage } from 'vasu-playwright-utils';
import { BASE_URL } from '@playwright-config';

/**
 * Signs in to Cloudflare Access when CF_CLIENT_ID and CF_CLIENT_SECRET are set. Cloudflare answers with a cookie for the
 * app's domain, so the secret is sent only to BASE_URL. Do not use extraHTTPHeaders for this: it sends the secret with
 * every request, including those to third parties.
 */
async function signInToCloudflareAccess(context: BrowserContext): Promise<void> {
  const { CF_CLIENT_ID, CF_CLIENT_SECRET } = process.env;
  if (!CF_CLIENT_ID || !CF_CLIENT_SECRET) return;
  await context.request.get(BASE_URL, {
    headers: { 'CF-Access-Client-Id': CF_CLIENT_ID, 'CF-Access-Client-Secret': CF_CLIENT_SECRET },
    maxRedirects: 0,
  });
}

/**
 * A hook that runs before each test, setting the page context. The base test object with a beforeEach hook is already
 * set up. This can be used to define tests with the page context set up.
 *
 * @param {Page} page - The page context provided by Playwright.
 */
export const test = baseTest.extend<{ testHook: void }>({
  testHook: [
    async ({ page }, use) => {
      // console.log('BEFORE EACH HOOK FROM FIXTURE');
      await signInToCloudflareAccess(page.context());
      setPage(page);
      await use();
      // console.log('AFTER EACH HOOK FROM FIXTURE');
    },
    { auto: true },
  ],
});

export { expect };
