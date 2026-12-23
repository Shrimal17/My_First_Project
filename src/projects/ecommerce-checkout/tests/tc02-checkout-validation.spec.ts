import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { customer, productNames } from './fixtures/test-data';

test.describe('TC02 - Checkout Validation', () => {
  test('blocks checkout until mandatory customer information is complete', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await login.open();
    await login.login('standard_user', 'secret_sauce');
    await inventory.addProduct(productNames.backpack);
    await inventory.openCart();
    await cart.checkout();

    await checkout.continue();
    await expect(checkout.errorMessage()).toHaveText('Error: First Name is required');
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    await checkout.fillFirstName(customer.firstName);
    await checkout.continue();
    await expect(checkout.errorMessage()).toHaveText('Error: Last Name is required');
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    await checkout.fillLastName(customer.lastName);
    await checkout.continue();
    await expect(checkout.errorMessage()).toHaveText('Error: Postal Code is required');
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    await checkout.fillPostalCode(customer.postalCode);
    await checkout.continue();

    await expect(page).toHaveURL(/checkout-step-two\.html/);
  });
});
