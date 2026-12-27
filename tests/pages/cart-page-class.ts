import { clickAndNavigate, expectElementToBeDisabled, expectElementToHaveText, gotoURL } from 'vasu-playwright-utils';
import { getLocatorByRole, getLocatorByTestId } from 'vasu-playwright-utils';
import { ItemListPage } from '@pages/item-list-page-class';

export class CartPage extends ItemListPage {
  private readonly pageTitle = () => getLocatorByTestId('title');
  private readonly checkoutButton = () => getLocatorByRole('button', { name: 'Checkout' });

  public async navigate(): Promise<void> {
    await gotoURL('/cart.html');
    await this.verifyCartPageIsDisplayed();
  }

  public async verifyCartPageIsDisplayed(): Promise<void> {
    await expectElementToHaveText(this.pageTitle(), 'Your Cart');
  }

  public async checkout(): Promise<void> {
    await clickAndNavigate(this.checkoutButton());
  }

  public async verifyCheckoutButtonIsDisabled(): Promise<void> {
    await expectElementToBeDisabled(this.checkoutButton(), 'Checkout should be disabled when the cart is empty');
  }
}
