import { expectElementToBeVisible, expectElementToHaveText } from 'vasu-playwright-utils';
import { getLocatorByRole, getLocatorByTestId } from 'vasu-playwright-utils';

export class CheckoutCompletePage {
  private readonly pageTitle = () => getLocatorByTestId('title');
  private readonly thankYouHeading = () => getLocatorByRole('heading', { name: 'Thank you for your order!' });

  public async verifyOrderIsSuccessful(): Promise<void> {
    await expectElementToHaveText(this.pageTitle(), 'Checkout: Complete!');
    await expectElementToBeVisible(this.thankYouHeading(), 'Order confirmation should be displayed');
  }
}
