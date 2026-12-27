import { expectElementToHaveText, getLocatorByTestId } from 'vasu-playwright-utils';

export class MiniCart {
  private readonly miniCartCount = () => getLocatorByTestId('shopping-cart-badge');

  public async verifyMiniCartCount(expectedMiniCartCount: string): Promise<void> {
    await expectElementToHaveText(this.miniCartCount(), expectedMiniCartCount);
  }
}
