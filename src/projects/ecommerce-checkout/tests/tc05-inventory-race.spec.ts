import { expect, test } from '@playwright/test';
import {
  InventoryRaceSimulation,
  type InventoryCheckoutRequest,
} from './helpers/transaction-simulation';

// Synthetic mock-only scenarios; no SauceDemo inventory API or real orders are used.
// Cart additions do not reserve stock in this simulation. Whether adding to cart
// reserves stock in the intended system is Requires Clarification.
test.describe('TC05 - Inventory Race Condition (isolated simulation)', () => {
  test('revalidates a two-unit cart after another customer consumes available stock', () => {
    const productId = 'synthetic-product';
    const inventory = new InventoryRaceSimulation(new Map([[productId, 2]]));
    const firstCustomerCart: InventoryCheckoutRequest = {
      customerId: 'synthetic-customer-a',
      quantities: new Map([[productId, 2]]),
    };
    const otherCustomerPurchase = inventory.checkout({
      customerId: 'synthetic-customer-b',
      quantities: new Map([[productId, 2]]),
    });

    expect(otherCustomerPurchase.confirmation).toBe('confirmed');
    expect(inventory.getStock(productId)).toBe(0);

    const stockBeforeRejectedCheckout = inventory.getStock(productId);
    const rejectedCheckout = inventory.checkout(firstCustomerCart);

    expect(rejectedCheckout.confirmation).toBe('rejected-insufficient-stock');
    expect(rejectedCheckout.stock.get(productId)).toBe(stockBeforeRejectedCheckout);
    expect(inventory.getStock(productId)).toBe(stockBeforeRejectedCheckout);
    expect([...rejectedCheckout.stock.values()].every((quantity) => quantity >= 0)).toBe(true);
  });

  test('atomically rejects a multi-product checkout if any line is unavailable', () => {
    const availableProductId = 'synthetic-available-product';
    const lowStockProductId = 'synthetic-low-stock-product';
    const inventory = new InventoryRaceSimulation(
      new Map([
        [availableProductId, 3],
        [lowStockProductId, 1],
      ]),
    );

    const result = inventory.checkout({
      customerId: 'synthetic-customer',
      quantities: new Map([
        [availableProductId, 1],
        [lowStockProductId, 2],
      ]),
    });

    expect(result.confirmation).toBe('rejected-insufficient-stock');
    expect(inventory.getStock(availableProductId)).toBe(3);
    expect(inventory.getStock(lowStockProductId)).toBe(1);
    expect([...result.stock.values()].every((quantity) => quantity >= 0)).toBe(true);
  });

  test('allows only one of two simultaneous customers to purchase the last unit', async () => {
    const productId = 'synthetic-last-unit';
    const inventory = new InventoryRaceSimulation(new Map([[productId, 1]]));
    const competitors: InventoryCheckoutRequest[] = [
      {
        customerId: 'synthetic-customer-a',
        quantities: new Map([[productId, 1]]),
      },
      {
        customerId: 'synthetic-customer-b',
        quantities: new Map([[productId, 1]]),
      },
    ];

    const results = await inventory.competeForStock(competitors);

    expect(results.filter(({ confirmation }) => confirmation === 'confirmed')).toHaveLength(1);
    expect(
      results.filter(({ confirmation }) => confirmation === 'rejected-insufficient-stock'),
    ).toHaveLength(1);
    expect(inventory.getStock(productId)).toBe(0);
    expect(results.every(({ stock }) => [...stock.values()].every((quantity) => quantity >= 0))).toBe(
      true,
    );
  });
});
