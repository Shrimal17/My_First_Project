import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { customer, productNames } from './fixtures/test-data';
import { calculateSubtotal, toFixedCurrency } from './helpers/pricing';

test.describe('TC01 - Complete E2E Checkout', () => {
  test('completes a checkout with multiple products after removing one', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await login.open();
    await login.login('standard_user', 'secret_sauce');

    await inventory.addProduct(productNames.backpack);
    await inventory.addProduct(productNames.bikeLight);
    await inventory.addProduct(productNames.boltTShirt);

    await inventory.openCart();
    await cart.removeProduct(productNames.boltTShirt);

    await expect(cart.itemNames()).toHaveCount(2);
    await expect(cart.itemNames()).toContainText([productNames.backpack, productNames.bikeLight]);
    await expect(cart.itemNames().filter({ hasText: productNames.boltTShirt })).toHaveCount(0);

    const cartItems = await cart.getItems();
    const expectedSubtotal = calculateSubtotal(cartItems.map(({ price }) => price));

    await cart.checkout();
    await checkout.fillCustomerInformation(customer);
    await checkout.continue();

    await expect(checkout.itemNames()).toContainText([productNames.backpack, productNames.bikeLight]);

    const displayedSubtotal = await checkout.getItemSubtotal();
    const tax = await checkout.getTax();
    const displayedTotal = await checkout.getTotal();

    expect(toFixedCurrency(displayedSubtotal)).toBe(toFixedCurrency(expectedSubtotal));
    expect(toFixedCurrency(displayedTotal)).toBe(toFixedCurrency(expectedSubtotal + tax));

    await checkout.finish();

    await expect(checkout.completeHeader()).toHaveText('Thank you for your order!');
  });
});
