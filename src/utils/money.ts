
export function toCents(value: string | number): number {
  if (typeof value === 'number') {
    return Math.round(value * 100);
  }
  const normalized = value.replace(',', '.');
  return Math.round(parseFloat(normalized) * 100);
}


export function fromCents(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}


export function formatCurrency(cents: number, symbol = 'R$'): string {
  return `${symbol} ${fromCents(cents)}`;
}
