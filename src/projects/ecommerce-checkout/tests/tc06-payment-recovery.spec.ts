import { expect, test } from '@playwright/test';
import { PaymentRecoverySimulation } from './helpers/transaction-simulation';

// These in-memory gateway responses and identifiers are synthetic; no real charge,
// order, payment gateway, or timeout duration is used.
test.describe('TC06 - Payment Failure and Recovery (isolated simulation)', () => {
  test('records one successful charge and confirmed order for repeated submissions', () => {
    const payments = new PaymentRecoverySimulation();
    const idempotencyKey = 'synthetic-payment-key-success';
    const orderId = 'synthetic-order-success';

    const firstSubmission = payments.submitPayment(idempotencyKey, orderId, 'success');
    const repeatedSubmission = payments.submitPayment(idempotencyKey, orderId, 'success');

    expect(firstSubmission.paymentStatus).toBe('succeeded');
    expect(firstSubmission.successfulChargeStatus).toBe('recorded');
    expect(firstSubmission.orderConfirmation).toBe('confirmed');
    expect(repeatedSubmission.successfulChargeCount).toBe(1);
    expect(repeatedSubmission.confirmedOrderCount).toBe(1);
  });

  test('a declined payment has no successful charge or confirmed order', () => {
    const payments = new PaymentRecoverySimulation();
    const result = payments.submitPayment(
      'synthetic-payment-key-declined',
      'synthetic-order-declined',
      'declined',
    );

    expect(result.paymentStatus).toBe('declined');
    expect(result.successfulChargeStatus).toBe('not-recorded');
    expect(result.orderConfirmation).toBe('not-confirmed');
    expect(result.successfulChargeCount).toBe(0);
    expect(result.confirmedOrderCount).toBe(0);
  });

  test('does not report a timeout as success and recovers once status is verified', () => {
    const payments = new PaymentRecoverySimulation();
    const idempotencyKey = 'synthetic-payment-key-timeout';
    const orderId = 'synthetic-order-timeout';

    const timedOut = payments.submitPayment(idempotencyKey, orderId, 'timeout');

    expect(timedOut.paymentStatus).toBe('unknown');
    expect(timedOut.successfulChargeStatus).toBe('unknown');
    expect(timedOut.orderConfirmation).toBe('not-confirmed');
    expect(timedOut.successfulChargeCount).toBeNull();
    expect(timedOut.confirmedOrderCount).toBe(0);

    const repeatedSubmission = payments.submitPayment(idempotencyKey, orderId, 'timeout');
    expect(repeatedSubmission.paymentStatus).toBe('unknown');
    expect(repeatedSubmission.orderConfirmation).toBe('not-confirmed');

    const recovered = payments.verifyPaymentStatus(idempotencyKey, 'succeeded');
    expect(recovered.paymentStatus).toBe('succeeded');
    expect(recovered.successfulChargeStatus).toBe('recorded');
    expect(recovered.orderConfirmation).toBe('confirmed');
    expect(recovered.successfulChargeCount).toBe(1);
    expect(recovered.confirmedOrderCount).toBe(1);

    const retryAfterRecovery = payments.submitPayment(idempotencyKey, orderId, 'success');
    expect(retryAfterRecovery.successfulChargeCount).toBe(1);
    expect(retryAfterRecovery.confirmedOrderCount).toBe(1);
  });

  test('authoritative declined status resolves a timeout without confirmation', () => {
    const payments = new PaymentRecoverySimulation();
    const idempotencyKey = 'synthetic-payment-key-timeout-declined';
    const orderId = 'synthetic-order-timeout-declined';

    payments.submitPayment(idempotencyKey, orderId, 'timeout');
    const recovered = payments.verifyPaymentStatus(idempotencyKey, 'declined');

    expect(recovered.paymentStatus).toBe('declined');
    expect(recovered.successfulChargeStatus).toBe('not-recorded');
    expect(recovered.orderConfirmation).toBe('not-confirmed');
    expect(recovered.successfulChargeCount).toBe(0);
    expect(recovered.confirmedOrderCount).toBe(0);
  });
});

// Requires Clarification: failed/pending order-record persistence, authoritative
// status source and eventual-consistency window, key generation/retention, and retry
// behavior after a decline. The simulation only counts confirmed orders and successful charges.
