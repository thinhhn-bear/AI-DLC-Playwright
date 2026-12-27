import { click, expectElementToBeHidden, expectElementToBeVisible } from 'vasu-playwright-utils';
import { getLocatorByTestId, getLocatorByText } from 'vasu-playwright-utils';

export class ProductsPage {
  private readonly productsContainer = () => getLocatorByTestId('inventory-container');
  // Find the product card by name, then the button inside it, so the order of products does not matter
  private readonly productCard = (name: string) =>
    getLocatorByTestId('inventory-item').filter({ has: getLocatorByText(name, { exact: true }) });
  private readonly addToCartButton = (name: string) =>
    this.productCard(name).getByRole('button', { name: 'Add to cart' });

  public async verifyProductsPageIsDisplayed(): Promise<void> {
    await expectElementToBeVisible(this.productsContainer(), 'Logged in user should see Products');
  }

  public async verifyProductsPageIsNotDisplayed(): Promise<void> {
    await expectElementToBeHidden(this.productsContainer(), 'Products should not be displayed');
  }

  public async addToCart(productName: string): Promise<void> {
    await click(this.addToCartButton(productName));
  }
}
