const currency = new Intl.NumberFormat("en-IE", {
  style: "currency", currency: "EUR", minimumFractionDigits: 0,
});

export function euros(cents: number) {
  return currency.format(cents / 100);
}
