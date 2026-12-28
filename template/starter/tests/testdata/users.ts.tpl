export interface User {
  username: string;
  password: string;
}

// Never put real credentials here: set them in .env, and in GitHub Secrets for CI
export const standardUser: User = {
  username: process.env.TEST_USER_NAME ?? '',
  password: process.env.TEST_USER_PASSWORD ?? '',
};

// Users whose session is saved before the tests when loginSetup is true
export const validUsers: User[] = [standardUser];
