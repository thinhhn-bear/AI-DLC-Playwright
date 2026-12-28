import { HomePage } from '@pages/home-page-class';
import { test as baseTest } from '@pagesetup';

// Register every page object here, so tests receive it as a parameter
export const test = baseTest.extend<{
  homePage: HomePage;
}>({
  homePage: async ({ page: _page }, use) => {
    await use(new HomePage());
  },
});

export const expect = test.expect;
