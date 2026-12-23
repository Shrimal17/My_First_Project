export type CouponEligibility = 'eligible' | 'excluded';
export type CouponResponse = 'valid' | 'invalid' | 'expired';

export interface SimulatedProduct {
  id: string;
  unitPriceCents: number;
  couponEligibility: CouponEligibility;
}

export interface CouponLineResult {
  productId: string;
  quantity: number;
  subtotalCents: number;
  discountCents: number;
}

export interface CouponResult {
  lines: CouponLineResult[];
  subtotalCents: number;
  discountCents: number;
  merchandiseTotalCents: number;
}

export function simulateCoupon(
  products: SimulatedProduct[],
  quantities: ReadonlyMap<string, number>,
  response: CouponResponse,
): CouponResult {
  const lines = products.map((product) => {
    const quantity = quantities.get(product.id) ?? 0;
    const subtotalCents = product.unitPriceCents * quantity;
    let discountCents = 0;
    if (response === 'valid' && product.couponEligibility === 'eligible') {
      const exactDiscountCents = subtotalCents * 0.1;
      if (!Number.isInteger(exactDiscountCents)) {
        throw new Error('Cannot simulate fractional-cent discounts until rounding is clarified');
      }
      discountCents = exactDiscountCents;
    }

    return {
      productId: product.id,
      quantity,
      subtotalCents,
      discountCents,
    };
  });

  const subtotalCents = lines.reduce((sum, line) => sum + line.subtotalCents, 0);
  const discountCents = lines.reduce((sum, line) => sum + line.discountCents, 0);

  return {
    lines,
    subtotalCents,
    discountCents,
    merchandiseTotalCents: subtotalCents - discountCents,
  };
}

export function qualifiesForFreeShipping(orderValueCents: number): boolean {
  return orderValueCents > 500000;
}

export type ConfirmationStatus = 'confirmed' | 'unavailable-stock';

export interface InventoryItem {
  id: string;
  availableStock: number;
}

export interface ConfirmationResult {
  status: ConfirmationStatus;
  stock: ReadonlyMap<string, number>;
}

export class InventorySimulation {
  private readonly stock: Map<string, number>;

  constructor(items: InventoryItem[]) {
    for (const { id, availableStock } of items) {
      if (!Number.isSafeInteger(availableStock) || availableStock < 0) {
        throw new Error(`Invalid synthetic stock for ${id}: ${availableStock}`);
      }
    }
    this.stock = new Map(
      items.map(({ id, availableStock }) => [id, availableStock] as const),
    );
  }

  getStock(itemId: string): number {
    const availableStock = this.stock.get(itemId);
    if (availableStock === undefined) {
      throw new Error(`Unknown simulated inventory item: ${itemId}`);
    }
    return availableStock;
  }

  confirmOrder(quantities: ReadonlyMap<string, number>): ConfirmationResult {
    for (const [itemId, quantity] of quantities) {
      const availableStock = this.getStock(itemId);
      if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        throw new Error(
          'Cannot simulate confirmation for zero, negative, or decimal quantities until clarified',
        );
      }
      if (quantity > availableStock) {
        return { status: 'unavailable-stock', stock: new Map(this.stock) };
      }
    }

    for (const [itemId, quantity] of quantities) {
      this.stock.set(itemId, this.getStock(itemId) - quantity);
    }

    return { status: 'confirmed', stock: new Map(this.stock) };
  }
}
