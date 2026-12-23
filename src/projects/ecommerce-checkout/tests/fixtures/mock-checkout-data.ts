import type { SimulatedProduct } from '../helpers/checkout-simulation';

// Verified rules represented by these fixtures: 10% off eligible items, no
// discount on excluded items, free shipping only above MUR 5,000, and no
// confirmation for unavailable stock. All products and inventory values here
// are synthetic mock inputs, not SauceDemo catalog data.
export const couponScenarios = {
  eligibleOnly: [
    { id: 'eligible-item', unitPriceCents: 10000, couponEligibility: 'eligible' },
  ],
  excludedOnly: [
    { id: 'excluded-item', unitPriceCents: 6000, couponEligibility: 'excluded' },
  ],
  mixed: [
    { id: 'mixed-eligible-item', unitPriceCents: 10000, couponEligibility: 'eligible' },
    { id: 'mixed-excluded-item', unitPriceCents: 6000, couponEligibility: 'excluded' },
  ],
} satisfies Record<string, SimulatedProduct[]>;

export const shippingBoundaryValues = [
  // Candidate order-value inputs; whether the threshold uses a pre- or post-discount
  // value remains unresolved.
  { amount: 'MUR 4,999.99', valueCents: 499999, qualifiesForFreeShipping: false },
  { amount: 'MUR 5,000.00', valueCents: 500000, qualifiesForFreeShipping: false },
  { amount: 'MUR 5,000.01', valueCents: 500001, qualifiesForFreeShipping: true },
] as const;

export const inventoryScenarios = {
  backpack: { id: 'synthetic-backpack', availableStock: 5 },
  bikeLight: { id: 'synthetic-bike-light', availableStock: 3 },
  unavailableItem: { id: 'synthetic-unavailable-item', availableStock: 0 },
} as const;

// Requires Clarification:
// - Real coupon codes and product eligibility; invalid/expired response behavior.
// - Discount rounding and tax basis.
// - Shipping threshold basis and the shipping fee at/below the threshold.
// - Outcomes for zero/negative/decimal quantities and quantity limits.
