import { expect, test } from '@playwright/test';
import {
  IdempotentCheckoutSimulation,
  submitConcurrentDuplicates,
} from './helpers/order-management-simulation';

// Mock-only idempotency scenarios; the identifiers and payment results are synthetic.
// The idempotency key is scoped to one logical checkout for these simulations.
// Requires Clarification: production key generation, retention, and cross-session scope.
test.describe('TC07 - Duplicate Submission Prevention (isolated simulation)', () => {
  test('keeps identifiers and successful charge/order counts stable after a timeout retry', () => {
    const checkout = new IdempotentCheckoutSimulation();
    const requestId = 'synthetic-logical-checkout-timeout';

    const timedOut = checkout.submit(requestId, 'timeout');
    expect(timedOut.paymentStatus).toBe('unknown');
    expect(timedOut.orderConfirmation).toBe('not-confirmed');

    const recovered = checkout.verifyPaymentStatus(requestId, 'succeeded');
    const retry = checkout.submit(requestId, 'success');

    expect(recovered.paymentStatus).toBe('succeeded');
    expect(retry.requestId).toBe(timedOut.requestId);
    expect(retry.orderId).toBe(timedOut.orderId);
    expect(retry.paymentId).toBe(timedOut.paymentId);
    expect(retry.paymentStatus).toBe('succeeded');
    expect(recovered.orderId).toBe(timedOut.orderId);
    expect(recovered.paymentId).toBe(timedOut.paymentId);
    expect(retry.successfulChargeCount).toBe(1);
    expect(retry.confirmedOrderCount).toBe(1);
  });

  test('concurrent duplicate submissions resolve to one payment, charge, and order', async () => {
    const checkout = new IdempotentCheckoutSimulation();
    const submissions = await submitConcurrentDuplicates(
      checkout,
      'synthetic-logical-checkout-concurrent',
      'success',
      2,
    );

    expect(new Set(submissions.map(({ requestId }) => requestId)).size).toBe(1);
    expect(new Set(submissions.map(({ orderId }) => orderId)).size).toBe(1);
    expect(new Set(submissions.map(({ paymentId }) => paymentId)).size).toBe(1);
    expect(submissions.every(({ paymentStatus }) => paymentStatus === 'succeeded')).toBe(true);
    expect(
      submissions.every(({ orderConfirmation }) => orderConfirmation === 'confirmed'),
    ).toBe(true);
    expect(submissions.every(({ successfulChargeCount }) => successfulChargeCount === 1)).toBe(
      true,
    );
    expect(submissions.every(({ confirmedOrderCount }) => confirmedOrderCount === 1)).toBe(true);
  });
});
