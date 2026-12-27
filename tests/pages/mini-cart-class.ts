import { click, expectElementToBeHidden, expectElementToHaveText, getLocatorByTestId } from 'vasu-playwright-utils';

export class MiniCart {
  private readonly miniCartCount = () => getLocatorByTestId('shopping-cart-badge');
  private readonly cartLink = () => getLocatorByTestId('shopping-cart-link');

  public async verifyMiniCartCount(expectedMiniCartCount: string): Promise<void> {
    await expectElementToHaveText(this.miniCartCount(), expectedMiniCartCount);
  }

  // The badge is not rendered when the cart is empty. Assert the page title first, so the page has rendered
  public async verifyMiniCartIsEmpty(): Promise<void> {
    await expectElementToBeHidden(this.miniCartCount(), 'Cart should be empty');
  }

  // click, not clickAndNavigate: the header link stays on the next page. Assert the cart page title after this
  public async openCart(): Promise<void> {
    await click(this.cartLink());
  }
}
