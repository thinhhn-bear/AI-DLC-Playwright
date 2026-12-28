import { test } from '@fixturesetup';

test.describe('Home page', () => {
  test('Home page loads @smoke', async ({ homePage }) => {
    await homePage.open();
    await homePage.verifyPageHasTitle();
  });
});
