import { expect, test } from '@playwright/test';
import { couponScenarios, shippingBoundaryValues } from './fixtures/mock-checkout-data';
import { calculateSubtotal, toFixedCurrency } from './helpers/pricing';
import { qualifiesForFreeShipping, simulateCoupon } from './helpers/checkout-simulation';

test.describe('TC03 - Coupon and Shipping Rules (isolated simulation)', () => {
  test('applies the valid coupon only to eligible products and independently calculates merchandise totals', () => {
    for (const products of Object.values(couponScenarios)) {
      const quantities = new Map(products.map((product) => [product.id, 1] as const));
      const result = simulateCoupon(products, quantities, 'valid');

      const expectedSubtotal = calculateSubtotal(products.map(({ unitPriceCents }) => unitPriceCents / 100));
      const expectedEligibleSubtotal = calculateSubtotal(
        products
          .filter(({ couponEligibility }) => couponEligibility === 'eligible')
          .map(({ unitPriceCents }) => unitPriceCents / 100),
      );
      const expectedDiscount = expectedEligibleSubtotal * 0.1;
      // Tax and shipping are excluded because their calculation rules are unresolved.
      const expectedMerchandiseTotal = expectedSubtotal - expectedDiscount;

      expect(toFixedCurrency(result.subtotalCents / 100)).toBe(toFixedCurrency(expectedSubtotal));
      expect(toFixedCurrency(result.discountCents / 100)).toBe(toFixedCurrency(expectedDiscount));
      expect(toFixedCurrency(result.merchandiseTotalCents / 100)).toBe(
        toFixedCurrency(expectedMerchandiseTotal),
      );
      expect(
        result.lines
          .filter((line) => line.discountCents > 0)
          .every((line) =>
            products.some(
              (product) =>
                product.id === line.productId && product.couponEligibility === 'eligible',
            ),
          ),
      ).toBe(true);
    }
  });

  test('invalid and expired coupon responses produce no discount', () => {
    const products = couponScenarios.eligibleOnly;
    const quantities = new Map(products.map((product) => [product.id, 1] as const));
    const expectedSubtotal = calculateSubtotal(products.map(({ unitPriceCents }) => unitPriceCents / 100));

    for (const response of ['invalid', 'expired'] as const) {
      const result = simulateCoupon(products, quantities, response);

      expect(result.discountCents).toBe(0);
      expect(toFixedCurrency(result.merchandiseTotalCents / 100)).toBe(
        toFixedCurrency(expectedSubtotal),
      );
    }
  });

  test('free-shipping eligibility is strictly above MUR 5,000', () => {
    for (const scenario of shippingBoundaryValues) {
      expect(qualifiesForFreeShipping(scenario.valueCents), scenario.amount).toBe(
        scenario.qualifiesForFreeShipping,
      );
    }
  });
});
