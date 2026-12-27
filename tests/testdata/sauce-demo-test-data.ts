export interface User {
  username: string;
  password: string;
}

// Defaults are the public saucedemo accounts. For a real app, set these in .env and remove the defaults.
const userPassword = process.env.TEST_USER_PASSWORD ?? 'secret_sauce';

export const standardUserCredentials: User = {
  username: process.env.STANDARD_USER_NAME ?? 'standard_user',
  password: userPassword,
};

export const visualTestUserCredentials: User = {
  username: process.env.VISUAL_USER_NAME ?? 'visual_user',
  password: userPassword,
};

export const invalidUserCredentials: User = {
  username: 'invalid_user',
  password: 'invalid_password',
};

export const validUsers: User[] = [standardUserCredentials, visualTestUserCredentials];
