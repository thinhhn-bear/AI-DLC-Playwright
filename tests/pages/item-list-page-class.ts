import { expectElementToHaveCount, expectElementToHaveText } from 'vasu-playwright-utils';
import { getLocatorByTestId, getLocatorByText } from 'vasu-playwright-utils';

// Shared by the pages that list the items of an order: the cart and the order overview
export class ItemListPage {
  private readonly itemRows = () => getLocatorByTestId('inventory-item');
  private readonly itemRow = (name: string) => this.itemRows().filter({ has: getLocatorByText(name, { exact: true }) });
  private readonly itemQuantity = (name: string) => this.itemRow(name).getByTestId('item-quantity');
  private readonly itemPrice = (name: string) => this.itemRow(name).getByTestId('inventory-item-price');

  public async verifyItem(name: string, quantity: string, price: string): Promise<void> {
    await expectElementToHaveText(this.itemQuantity(name), quantity);
    await expectElementToHaveText(this.itemPrice(name), price);
  }

  // Assert the page title first: a count of 0 also matches a page that has not rendered yet
  public async verifyItemCount(count: number): Promise<void> {
    await expectElementToHaveCount(this.itemRows(), count);
  }
}
