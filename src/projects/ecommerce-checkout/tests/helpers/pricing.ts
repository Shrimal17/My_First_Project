export function parseCurrency(value: string): number {
  const amount = value.match(/-?(?:\d+\.?\d*)|(?:\.\d+)/)?.[0];
  if (!amount) {
    throw new Error(`Unable to parse currency value: ${value}`);
  }
  return Number(amount);
}

export function calculateSubtotal(prices: number[]): number {
  return prices.reduce((subtotal, price) => subtotal + price, 0);
}

export function toFixedCurrency(amount: number): string {
  return amount.toFixed(2);
}
