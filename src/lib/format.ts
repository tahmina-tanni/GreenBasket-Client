import type { Product, ProductAvailability } from "@/types/catalog";

const taka = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Prices are in Bangladeshi taka, e.g. "৳1,250". */
export const formatPrice = (amount: number) => taka.format(amount);

/** Detailed money format for cart and order summaries, e.g. "৳1,250.00". */
export const formatMoney = (value: number, currency = "BDT"): string =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

export const formatDate = (value: string | Date): string =>
  new Intl.DateTimeFormat("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

const UNIT_LABELS: Record<Product["unit"], [string, string]> = {
  kg: ["kg", "kg"],
  g: ["g", "g"],
  litre: ["litre", "litres"],
  ml: ["ml", "ml"],
  piece: ["piece", "pieces"],
  pack: ["pack", "packs"],
  dozen: ["dozen", "dozen"],
  bunch: ["bunch", "bunches"],
};

/** "1 kg", "500 g", "2 litres", "1 dozen". */
export const formatUnit = ({ unit, unitQuantity }: Pick<Product, "unit" | "unitQuantity">) => {
  const [one, many] = UNIT_LABELS[unit] ?? [unit, unit];
  const quantity = Number(unitQuantity.toFixed(2)); // 1.5, not 1.50
  return `${quantity} ${Number(unitQuantity) === 1 ? one : many}`;
};

export const AVAILABILITY_LABEL: Record<ProductAvailability, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
};
