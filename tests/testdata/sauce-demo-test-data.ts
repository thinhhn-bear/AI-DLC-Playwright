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

export interface Product {
  name: string;
  price: string;
}

export const backpack: Product = { name: 'Sauce Labs Backpack', price: '$29.99' };
export const bikeLight: Product = { name: 'Sauce Labs Bike Light', price: '$9.99' };

export interface Recipient {
  firstName: string;
  lastName: string;
  postalCode: string;
}

// Fake person: never put real personal data here
export const checkoutRecipient: Recipient = { firstName: 'An', lastName: 'Tester', postalCode: '70000' };

// Backpack + bike light: item total 29.99 + 9.99 = 39.98
// Tax 8% of the item total: 39.98 x 0.08 = 3.1984, rounded half up = 3.20
// Total: 39.98 + 3.20 = 43.18
export const backpackAndBikeLightSummary = {
  itemTotal: 'Item total: $39.98',
  tax: 'Tax: $3.20',
  total: 'Total: $43.18',
};

export interface RejectedRecipient {
  description: string;
  recipient: Recipient;
  expectedError: RegExp;
}

export const recipientsWithAnEmptyField: RejectedRecipient[] = [
  {
    description: 'empty First Name',
    recipient: { ...checkoutRecipient, firstName: '' },
    expectedError: /First Name/,
  },
  { description: 'empty Last Name', recipient: { ...checkoutRecipient, lastName: '' }, expectedError: /Last Name/ },
  {
    description: 'empty Postal Code',
    recipient: { ...checkoutRecipient, postalCode: '' },
    expectedError: /Postal Code/,
  },
];

const spacesOnly = '   ';

export const recipientsWithASpacesOnlyField: RejectedRecipient[] = [
  {
    description: 'spaces-only First Name',
    recipient: { ...checkoutRecipient, firstName: spacesOnly },
    expectedError: /First Name/,
  },
  {
    description: 'spaces-only Last Name',
    recipient: { ...checkoutRecipient, lastName: spacesOnly },
    expectedError: /Last Name/,
  },
  {
    description: 'spaces-only Postal Code',
    recipient: { ...checkoutRecipient, postalCode: spacesOnly },
    expectedError: /Postal Code/,
  },
];
