// spec: specs/checkout-test-plan.md
import { test } from '@fixturesetup';
import { CartPage } from '@pages/cart-page-class';
import { CheckoutInformationPage } from '@pages/checkout-information-page-class';
import { CheckoutOverviewPage } from '@pages/checkout-overview-page-class';
import {
  backpack,
  backpackAndBikeLightSummary,
  bikeLight,
  checkoutRecipient,
  recipientsWithASpacesOnlyField,
  recipientsWithAnEmptyField,
} from '@testdata/sauce-demo-test-data';

test.describe.configure({ mode: 'parallel' });

// Known differences between the app and the requirements: see D1-D3 in the test plan.
// test.fail() goes right before the assertion that fails, so a failure in an earlier step is still reported.
// When the app is fixed, the test reports "Expected to fail, but passed": remove test.fail() then.

// Shared by the scenarios that start on the order overview page
async function proceedFromCartToOverview(
  cartPage: CartPage,
  checkoutInfoPage: CheckoutInformationPage,
  checkoutOverviewPage: CheckoutOverviewPage,
): Promise<void> {
  await cartPage.checkout();
  await checkoutInfoPage.verifyPageIsDisplayed();
  await checkoutInfoPage.fillInformation(checkoutRecipient);
  await checkoutInfoPage.continue();
  await checkoutOverviewPage.verifyPageIsDisplayed();
}

test.describe('Checkout', () => {
  test.beforeEach('Log in', async ({ loginPage }) => {
    await loginPage.navigateToSauceDemoLoginPage();
    await loginPage.loginWithValidCredentials();
  });

  test.describe('With products in the cart', () => {
    test.beforeEach('Add two products and open the cart', async ({ productsPage, miniCartPage, cartPage }) => {
      await productsPage.addToCart(backpack.name);
      await productsPage.addToCart(bikeLight.name);
      await miniCartPage.verifyMiniCartCount('2');
      await miniCartPage.openCart();
      await cartPage.verifyCartPageIsDisplayed();
    });

    test('REQ-01: Order succeeds and the cart is emptied @smoke', async ({
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
      miniCartPage,
    }) => {
      await proceedFromCartToOverview(cartPage, checkoutInfoPage, checkoutOverviewPage);

      // 1. Finish the order
      await checkoutOverviewPage.finish();

      // 2. Verify the order confirmation is displayed
      await checkoutCompletePage.verifyOrderIsSuccessful();

      // 3. Verify the cart is empty
      await miniCartPage.verifyMiniCartIsEmpty();
    });

    test('REQ-02: Order overview matches the cart @smoke', async ({
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
    }) => {
      // 1. Verify the items in the cart
      await cartPage.verifyItemCount(2);
      await cartPage.verifyItem(backpack.name, '1', backpack.price);
      await cartPage.verifyItem(bikeLight.name, '1', bikeLight.price);

      // 2. Enter the information and continue to the order overview
      await proceedFromCartToOverview(cartPage, checkoutInfoPage, checkoutOverviewPage);

      // 3. Verify the overview lists the same items
      await checkoutOverviewPage.verifyItemCount(2);
      await checkoutOverviewPage.verifyItem(backpack.name, '1', backpack.price);
      await checkoutOverviewPage.verifyItem(bikeLight.name, '1', bikeLight.price);
    });

    test('REQ-03: Item total, tax and total are correct @smoke', async ({
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
    }) => {
      await proceedFromCartToOverview(cartPage, checkoutInfoPage, checkoutOverviewPage);

      // 1. Verify the amounts
      const { itemTotal, tax, total } = backpackAndBikeLightSummary;
      await checkoutOverviewPage.verifySummary(itemTotal, tax, total);
    });

    test('REQ-05: Cancel on the order overview keeps the cart @reg', async ({
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      productsPage,
      miniCartPage,
    }) => {
      await proceedFromCartToOverview(cartPage, checkoutInfoPage, checkoutOverviewPage);

      // 1. Cancel the order
      await checkoutOverviewPage.cancel();

      // 2. Verify the products page is displayed
      await productsPage.verifyProductsPageIsDisplayed();

      // 3. Open the cart
      await miniCartPage.verifyMiniCartCount('2');
      await miniCartPage.openCart();
      await cartPage.verifyCartPageIsDisplayed();

      // 4. Verify the items are still in the cart
      await cartPage.verifyItemCount(2);
      await cartPage.verifyItem(backpack.name, '1', backpack.price);
      await cartPage.verifyItem(bikeLight.name, '1', bikeLight.price);
    });

    test.describe('On the information step', () => {
      test.beforeEach('Go to the information step', async ({ cartPage, checkoutInfoPage }) => {
        await cartPage.checkout();
        await checkoutInfoPage.verifyPageIsDisplayed();
      });

      recipientsWithAnEmptyField.forEach(({ description, recipient, expectedError }) => {
        test(`REQ-04: Reject ${description} @reg`, async ({ checkoutInfoPage }) => {
          // 1. Submit the information
          await checkoutInfoPage.fillInformation(recipient);
          await checkoutInfoPage.continue();

          // 2. Verify the error names the field and the page does not change
          await checkoutInfoPage.verifyErrorNames(expectedError);
          await checkoutInfoPage.verifyPageIsDisplayed();
        });
      });

      test('REQ-04: Report only First Name when all fields are empty @reg', async ({ checkoutInfoPage }) => {
        // 1. Continue without entering anything
        await checkoutInfoPage.continue();

        // 2. Verify only the first empty field is reported and the page does not change
        await checkoutInfoPage.verifyErrorNames(/First Name/);
        await checkoutInfoPage.verifyErrorDoesNotName(/Last Name/);
        await checkoutInfoPage.verifyErrorDoesNotName(/Postal Code/);
        await checkoutInfoPage.verifyPageIsDisplayed();
      });

      recipientsWithASpacesOnlyField.forEach(({ description, recipient, expectedError }) => {
        test(`REQ-04: Reject ${description} @reg`, async ({ checkoutInfoPage }) => {
          // 1. Submit the information
          await checkoutInfoPage.fillInformation(recipient);
          await checkoutInfoPage.continue();

          // 2. Verify the error names the field and the page does not change
          test.fail(true, 'D1: the app accepts a field that contains only spaces');
          await checkoutInfoPage.verifyErrorNames(expectedError);
          await checkoutInfoPage.verifyPageIsDisplayed();
        });
      });
    });
  });

  test('REQ-06: Checkout is disabled when the cart is empty @reg', async ({ cartPage }) => {
    // 1. Open the empty cart
    await cartPage.navigate();
    await cartPage.verifyItemCount(0);

    // 2. Verify Checkout is disabled
    test.fail(true, 'D2: the app leaves Checkout enabled when the cart is empty');
    await cartPage.verifyCheckoutButtonIsDisabled();
  });

  test('REQ-06: Information step is not accessible with an empty cart @reg', async ({
    miniCartPage,
    checkoutInfoPage,
  }) => {
    // 1. Verify the cart is empty
    await miniCartPage.verifyMiniCartIsEmpty();

    // 2. Open the information step by its URL
    await checkoutInfoPage.navigate();

    // 3. Verify the step is not accessible
    test.fail(true, 'D3: the app shows the information form when the cart is empty');
    await checkoutInfoPage.verifyPageIsNotAccessible();
  });
});
