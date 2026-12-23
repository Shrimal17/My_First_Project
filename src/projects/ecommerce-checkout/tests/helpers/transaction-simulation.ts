export interface InventoryCheckoutRequest {
  customerId: string;
  quantities: ReadonlyMap<string, number>;
}

export type InventoryConfirmation = 'confirmed' | 'rejected-insufficient-stock';

export interface InventoryCheckoutResult {
  customerId: string;
  confirmation: InventoryConfirmation;
  stock: ReadonlyMap<string, number>;
}

export class InventoryRaceSimulation {
  private readonly stock: Map<string, number>;

  constructor(initialStock: ReadonlyMap<string, number>) {
    for (const [productId, quantity] of initialStock) {
      if (!Number.isSafeInteger(quantity) || quantity < 0) {
        throw new Error(`Invalid synthetic stock for ${productId}: ${quantity}`);
      }
    }
    this.stock = new Map(initialStock);
  }

  getStock(productId: string): number {
    const quantity = this.stock.get(productId);
    if (quantity === undefined) {
      throw new Error(`Unknown synthetic inventory item: ${productId}`);
    }
    return quantity;
  }

  checkout(request: InventoryCheckoutRequest): InventoryCheckoutResult {
    for (const [productId, requestedQuantity] of request.quantities) {
      const availableQuantity = this.getStock(productId);
      if (!Number.isSafeInteger(requestedQuantity) || requestedQuantity <= 0) {
        throw new Error(
          'Requires Clarification: checkout behavior for zero, negative, or decimal quantities',
        );
      }
      if (requestedQuantity > availableQuantity) {
        return this.result(request.customerId, 'rejected-insufficient-stock');
      }
    }

    for (const [productId, requestedQuantity] of request.quantities) {
      this.stock.set(productId, this.getStock(productId) - requestedQuantity);
    }

    return this.result(request.customerId, 'confirmed');
  }

  async competeForStock(
    requests: readonly InventoryCheckoutRequest[],
  ): Promise<InventoryCheckoutResult[]> {
    if (requests.length < 2) {
      throw new Error('A controlled stock competition requires at least two customers');
    }

    let arrivals = 0;
    let releaseCompetitors!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseCompetitors = resolve;
    });

    return Promise.all(
      requests.map(async (request) => {
        arrivals += 1;
        if (arrivals === requests.length) {
          releaseCompetitors();
        }
        await gate;
        return this.checkout(request);
      }),
    );
  }

  private result(
    customerId: string,
    confirmation: InventoryConfirmation,
  ): InventoryCheckoutResult {
    return {
      customerId,
      confirmation,
      stock: new Map(this.stock),
    };
  }
}

export type PaymentSubmission = 'success' | 'declined' | 'timeout';
export type AuthoritativePaymentStatus = 'succeeded' | 'declined' | 'unknown';
export type PaymentStatus = 'succeeded' | 'declined' | 'unknown';
export type SuccessfulChargeStatus = 'recorded' | 'not-recorded' | 'unknown';
export type OrderConfirmationStatus = 'confirmed' | 'not-confirmed';

interface PaymentAttempt {
  orderId: string;
  paymentStatus: PaymentStatus;
  successfulChargeStatus: SuccessfulChargeStatus;
  orderConfirmed: boolean;
}

export interface PaymentSimulationResult {
  paymentStatus: PaymentStatus;
  successfulChargeStatus: SuccessfulChargeStatus;
  orderConfirmation: OrderConfirmationStatus;
  successfulChargeCount: number | null;
  confirmedOrderCount: number;
}

export class PaymentRecoverySimulation {
  private readonly attempts = new Map<string, PaymentAttempt>();
  private readonly successfulCharges = new Set<string>();
  private readonly confirmedOrders = new Set<string>();

  submitPayment(
    idempotencyKey: string,
    orderId: string,
    submission: PaymentSubmission,
  ): PaymentSimulationResult {
    const existing = this.attempts.get(idempotencyKey);
    if (existing) {
      if (existing.orderId !== orderId) {
        throw new Error('A simulated idempotency key cannot be reused for another order');
      }
      return this.result(existing);
    }

    const attempt: PaymentAttempt = {
      orderId,
      paymentStatus:
        submission === 'success'
          ? 'succeeded'
          : submission === 'declined'
            ? 'declined'
            : 'unknown',
      successfulChargeStatus:
        submission === 'success'
          ? 'recorded'
          : submission === 'declined'
            ? 'not-recorded'
            : 'unknown',
      orderConfirmed: submission === 'success',
    };
    this.attempts.set(idempotencyKey, attempt);

    if (attempt.paymentStatus === 'succeeded') {
      this.recordSuccess(idempotencyKey, attempt);
    }

    return this.result(attempt);
  }

  verifyPaymentStatus(
    idempotencyKey: string,
    authoritativeStatus: AuthoritativePaymentStatus,
  ): PaymentSimulationResult {
    const attempt = this.attempts.get(idempotencyKey);
    if (!attempt) {
      throw new Error(`Unknown synthetic payment attempt: ${idempotencyKey}`);
    }

    if (attempt.paymentStatus === 'unknown' && authoritativeStatus !== 'unknown') {
      attempt.paymentStatus = authoritativeStatus;
      attempt.successfulChargeStatus =
        authoritativeStatus === 'succeeded' ? 'recorded' : 'not-recorded';
      attempt.orderConfirmed = authoritativeStatus === 'succeeded';
      if (attempt.orderConfirmed) {
        this.recordSuccess(idempotencyKey, attempt);
      }
    }

    return this.result(attempt);
  }

  private recordSuccess(idempotencyKey: string, attempt: PaymentAttempt): void {
    this.successfulCharges.add(idempotencyKey);
    this.confirmedOrders.add(attempt.orderId);
  }

  private result(attempt: PaymentAttempt): PaymentSimulationResult {
    const hasUnknownCharge = [...this.attempts.values()].some(
      ({ successfulChargeStatus }) => successfulChargeStatus === 'unknown',
    );
    return {
      paymentStatus: attempt.paymentStatus,
      successfulChargeStatus: attempt.successfulChargeStatus,
      orderConfirmation: attempt.orderConfirmed ? 'confirmed' : 'not-confirmed',
      successfulChargeCount: hasUnknownCharge ? null : this.successfulCharges.size,
      confirmedOrderCount: this.confirmedOrders.size,
    };
  }
}
