export interface User {
  username: string;
  password: string;
}

// An unset GitHub secret arrives as an empty string, so treat empty as missing
const env = (name: string, fallback: string): string => {
  const value = process.env[name];
  return value === undefined || value === '' ? fallback : value;
};

// The fallbacks are the public saucedemo accounts. Never put real credentials here: use .env
const userPassword = env('TEST_USER_PASSWORD', 'secret_sauce');

export const standardUserCredentials: User = {
  username: env('TEST_USER_NAME', 'standard_user'),
  password: userPassword,
};

export const visualTestUserCredentials: User = {
  username: env('VISUAL_USER_NAME', 'visual_user'),
  password: userPassword,
};

export const invalidUserCredentials: User = {
  username: 'invalid_user',
  password: 'invalid_password',
};

// Users whose session is saved before the tests
export const validUsers: User[] = [standardUserCredentials, visualTestUserCredentials];
