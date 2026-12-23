import { expect, test } from '@playwright/test';
import { couponScenarios } from './fixtures/mock-checkout-data';
import {
  createSyntheticOrderDetails,
  IdempotentCheckoutSimulation,
  InMemoryOrderHistoryRepository,
} from './helpers/order-management-simulation';
import type { SimulatedProduct } from './helpers/checkout-simulation';

// Persistence is in-memory only. Tax is not modeled because its rate/basis is unspecified.
// Requires Clarification: shipping threshold basis/fee and failed/pending order visibility.
function quantitiesAboveShippingThreshold(
  products: SimulatedProduct[],
): Map<string, number> {
  const eligibleProduct = products.find(
    ({ couponEligibility }) => couponEligibility === 'eligible',
  );
  if (!eligibleProduct) {
    throw new Error('The synthetic cart fixture requires an eligible product');
  }

  const eligibleQuantity =
    Math.floor(500000 / (eligibleProduct.unitPriceCents * 0.9)) + 1;
  return new Map(
    products.map((product) => [
      product.id,
      product.couponEligibility === 'eligible' ? eligibleQuantity : 1,
    ] as const),
  );
}

test.describe('TC08 - Order History Verification (isolated simulation)', () => {
  test('persists one confirmed order with independently verified details and totals', () => {
    const checkout = new IdempotentCheckoutSimulation();
    const history = new InMemoryOrderHistoryRepository();
    const requestId = 'synthetic-logical-checkout-history';
    const products = couponScenarios.mixed;
    const quantities = quantitiesAboveShippingThreshold(products);
    const payment = checkout.submit(requestId, 'success');
    expect(payment.orderConfirmation).toBe('confirmed');

    const details = createSyntheticOrderDetails(payment, products, quantities);
    expect(details.shippingCents).toBe(0);
    history.persist(details, 'confirmed');

    const expectedSubtotalCents = products.reduce(
      (subtotal, product) =>
        subtotal + product.unitPriceCents * (quantities.get(product.id) ?? 0),
      0,
    );
    const expectedDiscountCents = products
      .filter(({ couponEligibility }) => couponEligibility === 'eligible')
      .reduce(
        (discount, product) =>
          discount +
          product.unitPriceCents *
            (quantities.get(product.id) ?? 0) *
            0.1,
        0,
      );
    const expectedDiscountedSubtotalCents =
      expectedSubtotalCents - expectedDiscountCents;
    const expectedShippingCents =
      expectedSubtotalCents > 500000 && expectedDiscountedSubtotalCents > 500000
        ? 0
        : null;
    const expectedFinalTotalCents =
      expectedShippingCents === null
        ? null
        : expectedDiscountedSubtotalCents + expectedShippingCents;

    const storedOrders = history.getHistory();
    expect(storedOrders).toHaveLength(1);

    const storedOrder = storedOrders[0];
    if (!storedOrder) {
      throw new Error('Expected the confirmed synthetic order in history');
    }
    expect(storedOrder).toMatchObject({
      requestId,
      orderId: payment.orderId,
      paymentId: payment.paymentId,
      status: 'confirmed',
      subtotalCents: expectedSubtotalCents,
      discountCents: expectedDiscountCents,
      shippingCents: expectedShippingCents,
      finalTotalCents: expectedFinalTotalCents,
    });
    expect(storedOrder.products).toEqual(
      products.map((product) => {
        const quantity = quantities.get(product.id) ?? 0;
        const lineSubtotalCents = product.unitPriceCents * quantity;
        return {
          productId: product.id,
          quantity,
          unitPriceCents: product.unitPriceCents,
          lineSubtotalCents,
          discountCents:
            product.couponEligibility === 'eligible'
              ? lineSubtotalCents * 0.1
              : 0,
        };
      }),
    );
    expect(storedOrder.finalTotalCents).toBe(expectedFinalTotalCents);
  });

  test('a repeated logical checkout keeps the history entry unique', () => {
    const checkout = new IdempotentCheckoutSimulation();
    const history = new InMemoryOrderHistoryRepository();
    const requestId = 'synthetic-logical-checkout-duplicate-history';
    const payment = checkout.submit(requestId, 'success');
    const products = couponScenarios.eligibleOnly;
    const quantities = quantitiesAboveShippingThreshold(products);
    const details = createSyntheticOrderDetails(
      payment,
      products,
      quantities,
    );

    history.persist(details, 'confirmed');
    const repeatedPayment = checkout.submit(requestId, 'success');
    history.persist(
      createSyntheticOrderDetails(
        repeatedPayment,
        products,
        quantities,
      ),
      'confirmed',
    );

    expect(repeatedPayment.orderId).toBe(payment.orderId);
    expect(repeatedPayment.paymentId).toBe(payment.paymentId);
    expect(repeatedPayment.successfulChargeCount).toBe(1);
    expect(repeatedPayment.confirmedOrderCount).toBe(1);
    expect(history.getHistory()).toHaveLength(1);
  });

  test('failed and pending visibility requires an explicit repository policy', () => {
    const details = createSyntheticOrderDetails(
      {
        requestId: 'synthetic-logical-checkout-visibility',
        orderId: 'synthetic-order-visibility',
        paymentId: 'synthetic-payment-visibility',
      },
      couponScenarios.eligibleOnly,
      new Map([[couponScenarios.eligibleOnly[0].id, 1]]),
    );

    const includeRepository = new InMemoryOrderHistoryRepository({
      unconfirmedOrderVisibility: 'include',
    });
    includeRepository.persist(details, 'pending');
    expect(includeRepository.getHistory()).toHaveLength(1);

    const excludeRepository = new InMemoryOrderHistoryRepository({
      unconfirmedOrderVisibility: 'exclude',
    });
    excludeRepository.persist(details, 'failed');
    expect(excludeRepository.getHistory()).toHaveLength(0);

    const unspecifiedRepository = new InMemoryOrderHistoryRepository();
    expect(() => unspecifiedRepository.persist(details, 'pending')).toThrow(
      /Requires Clarification/,
    );
  });
});
