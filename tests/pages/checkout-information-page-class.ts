import { click, fill, gotoURL } from 'vasu-playwright-utils';
import { expectElementNotToContainText, expectElementNotToHaveText } from 'vasu-playwright-utils';
import { expectElementToBeHidden, expectElementToBeVisible } from 'vasu-playwright-utils';
import { expectElementToContainText, expectElementToHaveText } from 'vasu-playwright-utils';
import { getLocatorByLabel, getLocatorByRole, getLocatorByTestId } from 'vasu-playwright-utils';
import { Recipient } from '@testdata/sauce-demo-test-data';

export class CheckoutInformationPage {
  private readonly pageTitle = () => getLocatorByTestId('title');
  private readonly firstName = () => getLocatorByLabel('First Name');
  private readonly lastName = () => getLocatorByLabel('Last Name');
  private readonly postalCode = () => getLocatorByLabel('Zip/Postal Code');
  private readonly continueButton = () => getLocatorByRole('button', { name: 'Continue' });
  private readonly errorMessage = () => getLocatorByTestId('error');

  public async navigate(): Promise<void> {
    await gotoURL('/checkout-step-one.html');
  }

  public async verifyPageIsDisplayed(): Promise<void> {
    await expectElementToHaveText(this.pageTitle(), 'Checkout: Your Information');
  }

  public async fillInformation(recipient: Recipient): Promise<void> {
    await fill(this.firstName(), recipient.firstName);
    await fill(this.lastName(), recipient.lastName);
    await fill(this.postalCode(), recipient.postalCode);
  }

  // click, not clickAndNavigate: the page stays here when the information is rejected
  public async continue(): Promise<void> {
    await click(this.continueButton());
  }

  // Match the field name only: the requirement does not fix the wording of the message
  public async verifyErrorNames(fieldName: RegExp): Promise<void> {
    await expectElementToContainText(this.errorMessage(), fieldName);
  }

  // Call after verifyErrorNames: a missing error message would not contain the field name either
  public async verifyErrorDoesNotName(fieldName: RegExp): Promise<void> {
    await expectElementNotToContainText(this.errorMessage(), fieldName);
  }

  // The requirement does not say where the app should go, so no URL is checked
  public async verifyPageIsNotAccessible(): Promise<void> {
    // Wait for the app to render first, otherwise the two checks below can pass on a blank page
    await expectElementToBeVisible(this.pageTitle());
    await expectElementNotToHaveText(this.pageTitle(), 'Checkout: Your Information');
    await expectElementToBeHidden(this.firstName(), 'The information form should not be accessible');
  }
}
