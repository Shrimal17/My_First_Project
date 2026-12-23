import { expect, test } from '@playwright/test';
import { inventoryScenarios } from './fixtures/mock-checkout-data';
import { InventorySimulation } from './helpers/checkout-simulation';

test.describe('TC04 - Quantity and Inventory Validation (isolated simulation)', () => {
  test('confirms multiple products with changed quantities and decrements stock safely', () => {
    const { backpack, bikeLight } = inventoryScenarios;
    const inventory = new InventorySimulation([backpack, bikeLight]);
    const cartQuantities = new Map([
      [backpack.id, 1],
      [bikeLight.id, 1],
    ]);

    cartQuantities.set(backpack.id, 2);
    cartQuantities.set(bikeLight.id, 3);

    const result = inventory.confirmOrder(cartQuantities);

    expect(result.status).toBe('confirmed');
    expect(inventory.getStock(backpack.id)).toBe(backpack.availableStock - 2);
    expect(inventory.getStock(bikeLight.id)).toBe(bikeLight.availableStock - 3);
    expect([...result.stock.values()].every((stock) => stock >= 0)).toBe(true);
  });

  test('does not confirm unavailable or over-stock items and leaves stock unchanged', () => {
    const { backpack, unavailableItem } = inventoryScenarios;
    const inventory = new InventorySimulation([backpack, unavailableItem]);
    const initialStock = new Map([
      [backpack.id, inventory.getStock(backpack.id)],
      [unavailableItem.id, inventory.getStock(unavailableItem.id)],
    ]);

    const overStockResult = inventory.confirmOrder(
      new Map([[backpack.id, backpack.availableStock + 1]]),
    );
    expect(overStockResult.status).toBe('unavailable-stock');
    expect(inventory.getStock(backpack.id)).toBe(initialStock.get(backpack.id));

    const unavailableResult = inventory.confirmOrder(new Map([[unavailableItem.id, 1]]));
    expect(unavailableResult.status).toBe('unavailable-stock');
    expect(inventory.getStock(unavailableItem.id)).toBe(initialStock.get(unavailableItem.id));
    expect([...unavailableResult.stock.values()].every((stock) => stock >= 0)).toBe(true);
  });

  test.fixme('zero quantity outcome - Requires Clarification', () => {
    // Clarify whether zero means reject, remove from cart, or another defined outcome.
  });

  test.fixme('negative quantity outcome - Requires Clarification', () => {
    // Clarify whether this is rejected and which validation response is required.
  });

  test.fixme('decimal quantity outcome - Requires Clarification', () => {
    // Clarify whether quantities must be whole units and the expected validation response.
  });
});
