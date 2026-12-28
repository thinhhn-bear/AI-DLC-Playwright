import { expect } from '@playwright/test';
import { expectPageToHaveTitle, gotoURL } from 'vasu-playwright-utils';

export class HomePage {
  public async open(): Promise<void> {
    const response = await gotoURL('/');
    expect(response?.ok(), `Home page should load, got HTTP ${response?.status()}`).toBe(true);
  }

  public async verifyPageHasTitle(): Promise<void> {
    await expectPageToHaveTitle(/\S/);
  }
}
