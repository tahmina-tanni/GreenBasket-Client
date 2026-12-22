import { z } from "zod";

/** Form rules mirroring the API's, for immediate feedback. The server validates again. */

const MAX_PRICE = 1_000_000;

const numberText = (label: string, rule: (value: number) => string | null) =>
  z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const number = Number(value);
      const message =
        value === "" || !Number.isFinite(number) ? `${label} must be a number` : rule(number);
      if (message) ctx.addIssue({ code: "custom", message });
    });

const twoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

const priceRule = (label: string) => (value: number) =>
  value <= 0
    ? `${label} must be greater than 0`
    : value > MAX_PRICE
      ? `${label} is too high`
      : twoDecimals(value)
        ? null
        : `${label} can have at most 2 decimal places`;

const wholeNumber = (label: string, max: number) => (value: number) =>
  !Number.isInteger(value) || value < 0
    ? `${label} must be a whole number, 0 or more`
    : value > max
      ? `${label} is too high`
      : null;

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} is too long`);

export const productFormSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(120, "Name is too long"),
    category: z.string().min(1, "Choose a category"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(3000, "Description is too long"),
    images: z.array(z.string()).min(1, "Add at least one image").max(6, "Use at most 6 images"),
    unit: z.string().min(1, "Choose a unit"),
    unitQuantity: numberText("Quantity", (value) =>
      value <= 0 || value > 100_000 ? "Quantity must be between 0 and 100,000" : null,
    ),
    price: numberText("Price", priceRule("Price")),
    discountPrice: z.string().trim(),
    stock: numberText("Stock", wholeNumber("Stock", 1_000_000)),
    lowStockThreshold: numberText("Low-stock level", wholeNumber("Low-stock level", 100_000)),
    isActive: z.boolean(),
    isFeatured: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (!values.discountPrice) return;
    const sale = Number(values.discountPrice);
    const message = !Number.isFinite(sale)
      ? "Sale price must be a number"
      : (priceRule("Sale price")(sale) ??
        (sale >= Number(values.price) ? "Sale price must be lower than the regular price" : null));
    if (message) ctx.addIssue({ code: "custom", path: ["discountPrice"], message });
  });
export type ProductFormValues = z.infer<typeof productFormSchema>;

/** Form text → the API's typed body. An empty sale price removes the discount. */
export const toProductInput = (values: ProductFormValues) => ({
  ...values,
  unitQuantity: Number(values.unitQuantity),
  price: Number(values.price),
  discountPrice: values.discountPrice ? Number(values.discountPrice) : null,
  stock: Number(values.stock),
  lowStockThreshold: Number(values.lowStockThreshold),
});

const storeDetails = {
  description: optionalText(1000, "Description"),
  logo: z.string(),
  coverImage: z.string(),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[0-9][0-9\s-]{5,18}$/.test(v), "Enter a valid phone number"),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address",
    ),
  address: z.string().trim().min(5, "Address is too short").max(300, "Address is too long"),
  city: z.string().trim().min(2, "City is too short").max(80, "City is too long"),
};

export const storeFormSchema = z.object({
  ...storeDetails,
  name: z.string().trim().min(2, "Name is too short").max(100, "Name is too long"),
  deliveryCharge: numberText("Delivery charge", (value) =>
    value < 0 || value > 5000 ? "Delivery charge must be between 0 and 5,000" : null,
  ),
  status: z.enum(["active", "inactive"]),
  manager: z.string(),
});
export type StoreFormValues = z.infer<typeof storeFormSchema>;

export const ownStoreFormSchema = z.object(storeDetails);
export type OwnStoreFormValues = z.infer<typeof ownStoreFormSchema>;

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
  description: optionalText(500, "Description"),
  image: z.string(),
  isActive: z.boolean(),
});
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
