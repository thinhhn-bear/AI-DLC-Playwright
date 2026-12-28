/**
 * Logs in once per user and saves the session, so tests can start logged in. To turn it on:
 * 1. Create a login page object, register it as a fixture, and add the login steps below.
 * 2. Set TEST_USER_NAME and TEST_USER_PASSWORD in .env.
 * 3. In project.config.ts, set loginSetup to true, and sessionCookieName to the app's session cookie.
 * 4. In the spec: test.use({ storageState: getUserAuthPath(standardUser) });
 */
import { saveStorageState } from 'vasu-playwright-utils';
import { test as setup } from '@fixturesetup';
import { validUsers } from '@testdata/users';
import { getUserAuthPath, isUserStorageStateValid } from './cookie-utils';

setup.describe.configure({ mode: 'parallel' });

validUsers.forEach((user, index) => {
  setup(`Save login session for user ${index + 1}`, async () => {
    if (!user.username || !user.password) throw new Error('Set TEST_USER_NAME and TEST_USER_PASSWORD in .env');
    setup.skip(isUserStorageStateValid(user), 'The saved session is still valid');

    // Replace this line with the login steps, for example: await loginPage.login(user);
    throw new Error('Add the login steps in tests/storage-setup/login-storage-setup.ts');

    await saveStorageState(getUserAuthPath(user));
  });
});
