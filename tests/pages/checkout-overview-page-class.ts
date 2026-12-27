import { clickAndNavigate, expectElementToHaveText } from 'vasu-playwright-utils';
import { getLocatorByRole, getLocatorByTestId } from 'vasu-playwright-utils';
import { ItemListPage } from '@pages/item-list-page-class';

export class CheckoutOverviewPage extends ItemListPage {
  private readonly pageTitle = () => getLocatorByTestId('title');
  private readonly finishButton = () => getLocatorByRole('button', { name: 'Finish' });
  private readonly cancelButton = () => getLocatorByRole('button', { name: 'Cancel' });
  private readonly itemTotalLabel = () => getLocatorByTestId('subtotal-label');
  private readonly taxLabel = () => getLocatorByTestId('tax-label');
  private readonly totalLabel = () => getLocatorByTestId('total-label');

  public async verifyPageIsDisplayed(): Promise<void> {
    await expectElementToHaveText(this.pageTitle(), 'Checkout: Overview');
  }

  public async verifySummary(itemTotal: string, tax: string, total: string): Promise<void> {
    await expectElementToHaveText(this.itemTotalLabel(), itemTotal);
    await expectElementToHaveText(this.taxLabel(), tax);
    await expectElementToHaveText(this.totalLabel(), total);
  }

  public async cancel(): Promise<void> {
    await clickAndNavigate(this.cancelButton());
  }

  public async finish(): Promise<void> {
    await clickAndNavigate(this.finishButton());
  }
}
