import { click, clickAndNavigate, fill, gotoURL } from 'vasu-playwright-utils';
import { expectElementToBeAttached, expectElementToBeVisible, expectElementToContainText } from 'vasu-playwright-utils';
import { getLocatorByLabel, getLocatorByRole, getLocatorByTestId } from 'vasu-playwright-utils';
import { invalidUserCredentials, standardUserCredentials } from '@testdata/sauce-demo-test-data';

export class LoginPage {
  // Clear, stable names: use label and role
  private readonly userName = () => getLocatorByLabel('Username');
  private readonly password = () => getLocatorByLabel('Password');
  private readonly loginButton = () => getLocatorByRole('button', { name: 'Login' });
  // Dynamic text, or hidden until the menu opens: use test ID
  private readonly errorMessage = () => getLocatorByTestId('error');
  private readonly logoutLink = () => getLocatorByTestId('logout-sidebar-link');

  // Paths are relative to baseURL, so the URL variable in .env selects the environment
  public async navigateToSauceDemoLoginPage(): Promise<void> {
    await gotoURL('/');
  }

  public async navigateToSauceDemoInventoryPage(): Promise<void> {
    await gotoURL('/inventory.html');
  }

  public async loginWithValidCredentials(validCredentials = standardUserCredentials): Promise<void> {
    await fill(this.userName(), validCredentials.username);
    await fill(this.password(), validCredentials.password);
    await clickAndNavigate(this.loginButton());
    await this.verifyUserIsLoggedin();
  }

  public async verifyUserIsLoggedin(): Promise<void> {
    await expectElementToBeAttached(this.logoutLink(), 'User should be Logged in successfully');
  }

  public async loginWithInvalidCredentials(invalidCredentials = invalidUserCredentials): Promise<void> {
    await fill(this.userName(), invalidCredentials.username);
    await fill(this.password(), invalidCredentials.password);
    await click(this.loginButton());
    // Check the text: opening the inventory page while logged out already shows a different error
    await expectElementToContainText(this.errorMessage(), 'Username and password do not match any user');
  }

  public async verifyLoginPageIsDisplayed(): Promise<void> {
    await expectElementToBeVisible(this.loginButton(), 'Login page should be displayed');
  }
}
