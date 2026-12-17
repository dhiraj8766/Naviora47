export function expenseTotals(
  items: { amount: number; currency: string }[],
  currency: string,
): number {
  return items.filter((x) => x.currency === currency).reduce((sum, x) => sum + Number(x.amount), 0);
}
export function passwordsMatch(password: string, confirmation: string): boolean {
  return password === confirmation;
}
export function tripDatesValid(departure: string, returnDate: string): boolean {
  return !departure || !returnDate || returnDate >= departure;
}
