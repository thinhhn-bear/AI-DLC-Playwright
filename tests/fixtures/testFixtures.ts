import { CartPage } from '@pages/cart-page-class';
import { CheckoutCompletePage } from '@pages/checkout-complete-page-class';
import { CheckoutInformationPage } from '@pages/checkout-information-page-class';
import { CheckoutOverviewPage } from '@pages/checkout-overview-page-class';
import { LoginPage } from '@pages/login-page-class';
import { MiniCart } from '@pages/mini-cart-class';
import { ProductsPage } from '@pages/products-page-class';
import { test as baseTest } from '@pagesetup';

// Extend the built-in test fixtures with your custom fixtures
export const test = baseTest.extend<{
  loginPage: LoginPage;
  productsPage: ProductsPage;
  miniCartPage: MiniCart;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
}>({
  // Initialize your page objects here
  loginPage: async ({ page: _page }, use) => {
    await use(new LoginPage());
  },
  productsPage: async ({ page: _page }, use) => {
    await use(new ProductsPage());
  },
  miniCartPage: async ({ page: _page }, use) => {
    await use(new MiniCart());
  },
  cartPage: async ({ page: _page }, use) => {
    await use(new CartPage());
  },
  checkoutInfoPage: async ({ page: _page }, use) => {
    await use(new CheckoutInformationPage());
  },
  checkoutOverviewPage: async ({ page: _page }, use) => {
    await use(new CheckoutOverviewPage());
  },
  checkoutCompletePage: async ({ page: _page }, use) => {
    await use(new CheckoutCompletePage());
  },
});

export const expect = test.expect;
