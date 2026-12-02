import type { DiscountType } from "@prisma/client";

export const PAYMENT_METHODS = [
  "Dinheiro",
  "Pix",
  "Cartão de crédito",
  "Cartão de débito",
  "Boleto",
  "Transferência",
];

/** Como a forma aparece numa frase: "R$ 100,00 em dinheiro", "via Pix"... */
export function paymentMethodPhrase(method: string) {
  const phrases: Record<string, string> = {
    Dinheiro: "em dinheiro",
    Pix: "via Pix",
    "Cartão de crédito": "no cartão de crédito",
    "Cartão de débito": "no cartão de débito",
    Boleto: "via boleto",
    Transferência: "via transferência bancária",
  };
  return phrases[method] ?? method.toLowerCase();
}

export function quoteTotals(quote: {
  discount: number;
  discountType: DiscountType;
  items: { value: number }[];
}) {
  const subtotal = quote.items.reduce((sum, item) => sum + item.value, 0);
  const rawDiscount =
    quote.discountType === "PERCENTUAL"
      ? (subtotal * quote.discount) / 100
      : quote.discount;
  const discount = Math.min(Math.max(rawDiscount, 0), subtotal);

  return { subtotal, discount, total: subtotal - discount };
}
