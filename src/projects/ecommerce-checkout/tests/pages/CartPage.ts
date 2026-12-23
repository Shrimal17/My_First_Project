import { Locator, Page } from '@playwright/test';
import { parseCurrency } from '../helpers/pricing';

export interface CartItem {
  name: string;
  price: number;
}

export class CartPage {
  constructor(private readonly page: Page) {}

  itemNames(): Locator {
    return this.page.locator('.cart_item .inventory_item_name');
  }

  async removeProduct(name: string): Promise<void> {
    await this.page.locator('.cart_item').filter({ hasText: name }).getByRole('button', { name: 'Remove' }).click();
  }

  async getItems(): Promise<CartItem[]> {
    const rows = this.page.locator('.cart_item');
    const items: CartItem[] = [];

    for (let index = 0; index < await rows.count(); index++) {
      const row = rows.nth(index);
      items.push({
        name: await row.locator('.inventory_item_name').innerText(),
        price: parseCurrency(await row.locator('.inventory_item_price').innerText()),
      });
    }

    return items;
  }

  async checkout(): Promise<void> {
    await this.page.locator('#checkout').click();
  }
}
