import { Locator, Page } from '@playwright/test';
import { parseCurrency } from '../helpers/pricing';

export interface CustomerInformation {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  async fillFirstName(value: string): Promise<void> {
    await this.page.locator('#first-name').fill(value);
  }

  async fillLastName(value: string): Promise<void> {
    await this.page.locator('#last-name').fill(value);
  }

  async fillPostalCode(value: string): Promise<void> {
    await this.page.locator('#postal-code').fill(value);
  }

  async fillCustomerInformation(
    customer: CustomerInformation
  ): Promise<void> {
    await this.fillFirstName(customer.firstName);
    await this.fillLastName(customer.lastName);
    await this.fillPostalCode(customer.postalCode);
  }

  async continue(): Promise<void> {
    await this.page.locator('#continue').click();
  }

  errorMessage(): Locator {
    return this.page.locator('[data-test="error"]');
  }

  itemNames(): Locator {
    return this.page.locator('.cart_item .inventory_item_name');
  }

  async getItemSubtotal(): Promise<number> {
    const text = await this.page
      .locator('.summary_subtotal_label')
      .innerText();

    return parseCurrency(text);
  }

  async getTax(): Promise<number> {
    const text = await this.page
      .locator('.summary_tax_label')
      .innerText();

    return parseCurrency(text);
  }

  async getTotal(): Promise<number> {
    const text = await this.page
      .locator('.summary_total_label')
      .innerText();

    return parseCurrency(text);
  }

  async finish(): Promise<void> {
    await this.page.locator('#finish').click();
  }

  completeHeader(): Locator {
    return this.page.locator('.complete-header');
  }
}