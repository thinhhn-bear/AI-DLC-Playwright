/** Everything that differs between projects. Secrets and per-environment values belong in .env, not here. */
export const projectConfig = {
  /** Default address of the app under test. The URL variable in .env overrides it. */
  baseUrl: 'https://www.saucedemo.com',
  /** HTML attribute that getLocatorByTestId() reads. */
  testIdAttribute: 'data-test',
  /** Log in once before the tests and save the session. See tests/storage-setup/login-storage-setup.ts. */
  loginSetup: true,
  /** Cookie that shows whether a saved session is still valid. Empty: log in again on every run. */
  sessionCookieName: 'session-username',
};
