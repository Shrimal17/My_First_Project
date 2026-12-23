import {
  PaymentRecoverySimulation,
  type AuthoritativePaymentStatus,
  type PaymentSimulationResult,
  type PaymentSubmission,
} from './transaction-simulation';
import {
  qualifiesForFreeShipping,
  simulateCoupon,
  type SimulatedProduct,
} from './checkout-simulation';

export interface CheckoutIdentity {
  requestId: string;
  orderId: string;
  paymentId: string;
}

export interface IdempotentPaymentResult extends PaymentSimulationResult, CheckoutIdentity {}

export class IdempotentCheckoutSimulation {
  private readonly paymentSimulation = new PaymentRecoverySimulation();
  private readonly identities = new Map<string, CheckoutIdentity>();
  private nextIdentifier = 1;

  submit(
    requestId: string,
    submission: PaymentSubmission,
  ): IdempotentPaymentResult {
    const identity = this.getOrCreateIdentity(requestId);
    const payment = this.paymentSimulation.submitPayment(
      requestId,
      identity.orderId,
      submission,
    );
    return { ...payment, ...identity };
  }

  verifyPaymentStatus(
    requestId: string,
    status: AuthoritativePaymentStatus,
  ): IdempotentPaymentResult {
    const identity = this.identities.get(requestId);
    if (!identity) {
      throw new Error(`Unknown synthetic checkout request: ${requestId}`);
    }

    return {
      ...this.paymentSimulation.verifyPaymentStatus(requestId, status),
      ...identity,
    };
  }

  private getOrCreateIdentity(requestId: string): CheckoutIdentity {
    const existing = this.identities.get(requestId);
    if (existing) {
      return existing;
    }

    const sequence = this.nextIdentifier++;
    const identity = {
      requestId,
      orderId: `synthetic-order-${sequence}`,
      paymentId: `synthetic-payment-${sequence}`,
    };
    this.identities.set(requestId, identity);
    return identity;
  }
}

export async function submitConcurrentDuplicates(
  simulation: IdempotentCheckoutSimulation,
  requestId: string,
  submission: PaymentSubmission,
  count: number,
): Promise<IdempotentPaymentResult[]> {
  if (count < 2) {
    throw new Error('Concurrent duplicate submission requires at least two requests');
  }

  let arrivals = 0;
  let releaseRequests!: () => void;
  const gate = new Promise<void>((resolve) => {
    releaseRequests = resolve;
  });

  return Promise.all(
    Array.from({ length: count }, async () => {
      arrivals += 1;
      if (arrivals === count) {
        releaseRequests();
      }
      await gate;
      return simulation.submit(requestId, submission);
    }),
  );
}

export interface PersistedOrderProduct {
  productId: string;
  quantity: number;
  unitPriceCents: number;
  lineSubtotalCents: number;
  discountCents: number;
}

export interface PersistedOrder {
  requestId: string;
  orderId: string;
  paymentId: string;
  products: PersistedOrderProduct[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number | null;
  finalTotalCents: number | null;
  status: 'confirmed' | 'failed' | 'pending';
}

export function createSyntheticOrderDetails(
  identity: CheckoutIdentity,
  products: SimulatedProduct[],
  quantities: ReadonlyMap<string, number>,
): Omit<PersistedOrder, 'status'> {
  const coupon = simulateCoupon(products, quantities, 'valid');
  const persistedProducts = coupon.lines.map((line) => {
    const product = products.find(({ id }) => id === line.productId);
    if (!product) {
      throw new Error(`Missing synthetic product details for ${line.productId}`);
    }

    return {
      productId: product.id,
      quantity: line.quantity,
      unitPriceCents: product.unitPriceCents,
      lineSubtotalCents: line.subtotalCents,
      discountCents: line.discountCents,
    };
  });

  const discountedSubtotalCents = coupon.subtotalCents - coupon.discountCents;
  // Shipping is known to be free only when both plausible subtotal bases exceed
  // the threshold. Otherwise the basis or non-free shipping amount is unresolved.
  const qualifiesBeforeDiscount = qualifiesForFreeShipping(coupon.subtotalCents);
  const qualifiesAfterDiscount = qualifiesForFreeShipping(discountedSubtotalCents);
  const shippingCents =
    qualifiesBeforeDiscount && qualifiesAfterDiscount ? 0 : null;

  return {
    ...identity,
    products: persistedProducts,
    subtotalCents: coupon.subtotalCents,
    discountCents: coupon.discountCents,
    shippingCents,
    // Tax is deliberately not included because its rate and calculation basis
    // are unspecified; null means the shipping fee/threshold outcome is unresolved.
    finalTotalCents:
      shippingCents === null ? null : discountedSubtotalCents + shippingCents,
  };
}

export type UnconfirmedOrderVisibility = 'include' | 'exclude';

export interface OrderHistoryOptions {
  unconfirmedOrderVisibility?: UnconfirmedOrderVisibility;
}

export class InMemoryOrderHistoryRepository {
  private readonly orders = new Map<string, PersistedOrder>();

  constructor(private readonly options: OrderHistoryOptions = {}) {}

  persist(
    details: Omit<PersistedOrder, 'status'>,
    status: PersistedOrder['status'],
  ): void {
    if (status !== 'confirmed') {
      const visibility = this.options.unconfirmedOrderVisibility;
      if (visibility === undefined) {
        throw new Error(
          'Requires Clarification: failed and pending order-history visibility',
        );
      }
      if (visibility === 'exclude') {
        return;
      }
    }

    const order: PersistedOrder = { ...details, status };
    const existing = this.orders.get(order.orderId);
    if (existing) {
      if (JSON.stringify(existing) !== JSON.stringify(order)) {
        throw new Error(`Conflicting duplicate order details for ${order.orderId}`);
      }
      return;
    }

    this.orders.set(order.orderId, this.cloneOrder(order));
  }

  getHistory(): PersistedOrder[] {
    return [...this.orders.values()].map((order) => this.cloneOrder(order));
  }

  private cloneOrder(order: PersistedOrder): PersistedOrder {
    return {
      ...order,
      products: order.products.map((product) => ({ ...product })),
    };
  }
}
