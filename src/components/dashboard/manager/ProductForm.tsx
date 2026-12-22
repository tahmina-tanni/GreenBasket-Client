"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Store } from "lucide-react";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormField, SelectField, TextAreaField } from "@/components/ui/FormField";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useImageUploads } from "@/hooks/useImageUploads";
import { getErrorMessage } from "@/lib/api/client";
import { applyFieldErrors } from "@/lib/formErrors";
import {
  productFormSchema,
  toProductInput,
  type ProductFormValues,
} from "@/lib/validation/dashboard";
import { catalogService } from "@/services/catalog.service";
import { managerService } from "@/services/dashboard.service";
import {
  PRODUCT_UNITS,
  type Category,
  type CategorySummary,
  type ManagedProduct,
} from "@/types/catalog";
import { ImageUploader } from "../ImageUploader";
import { PageHeader, Panel } from "../PageHeader";

const FIELDS = [
  "name",
  "category",
  "description",
  "images",
  "unit",
  "unitQuantity",
  "price",
  "discountPrice",
  "stock",
  "lowStockThreshold",
] as const;

const toFormValues = (product: ManagedProduct | null): ProductFormValues => ({
  name: product?.name ?? "",
  category: product?.category?.id ?? "",
  description: product?.description ?? "",
  images: product?.images ?? [],
  unit: product?.unit ?? "kg",
  unitQuantity: String(product?.unitQuantity ?? 1),
  price: product ? String(product.price) : "",
  discountPrice: product?.discountPrice ? String(product.discountPrice) : "",
  stock: product ? String(product.stock) : "",
  lowStockThreshold: String(product?.lowStockThreshold ?? 10),
  isActive: product?.isActive ?? true,
  isFeatured: product?.isFeatured ?? false,
});

function ProductForm({
  product,
  categories,
  storeName,
}: {
  product: ManagedProduct | null;
  categories: CategorySummary[];
  storeName: string;
}) {
  const router = useRouter();
  const uploads = useImageUploads();
  const [uploading, setUploading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toFormValues(product),
  });

  const onSubmit = async (values: ProductFormValues) => {
    const { category, ...fields } = toProductInput(values);
    uploads.keep();
    try {
      if (product) {
        // An unchanged category is left out: it may have been deactivated in the meantime.
        const changed = category === product.category?.id ? {} : { category };
        await managerService.updateProduct(product.id, { ...fields, ...changed });
      } else {
        await managerService.createProduct({ ...fields, category });
      }
      toast.success(product ? "Product updated." : "Product added to your store.");
      router.push("/dashboard/my-store");
    } catch (error) {
      uploads.unkeep();
      applyFieldErrors(error, FIELDS, setError);
      toast.error(getErrorMessage(error, "The product could not be saved."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Panel title="Photos">
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageUploader
              label="Product images"
              value={field.value}
              onChange={field.onChange}
              onBusyChange={setUploading}
              uploads={uploads}
              max={6}
              error={errors.images?.message}
            />
          )}
        />
      </Panel>

      <Panel title="Details">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            label="Product name"
            placeholder="e.g. Organic Bananas"
            error={errors.name?.message}
            {...register("name")}
          />
          <SelectField
            label="Category"
            error={errors.category?.message}
            hint={
              categories.length === 0 ? "An administrator has to add a category first." : undefined
            }
            {...register("category")}
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>
          <div className="sm:col-span-2">
            <TextAreaField
              label="Description"
              rows={5}
              error={errors.description?.message}
              {...register("description")}
            />
          </div>
          <FormField label="Store name" value={storeName} readOnly disabled />
        </div>
      </Panel>

      <Panel title="Price and stock">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <FormField
            label="Price (BDT)"
            inputMode="decimal"
            error={errors.price?.message}
            {...register("price")}
          />
          <FormField
            label="Sale price (optional)"
            inputMode="decimal"
            hint="Leave empty for no discount."
            error={errors.discountPrice?.message}
            {...register("discountPrice")}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Sold per"
              inputMode="decimal"
              error={errors.unitQuantity?.message}
              {...register("unitQuantity")}
            />
            <SelectField label="Unit" error={errors.unit?.message} {...register("unit")}>
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </SelectField>
          </div>
          <FormField
            label="Stock"
            inputMode="numeric"
            error={errors.stock?.message}
            {...register("stock")}
          />
          <FormField
            label="Low-stock level"
            inputMode="numeric"
            hint="Marked as low stock at or below this number."
            error={errors.lowStockThreshold?.message}
            {...register("lowStockThreshold")}
          />
        </div>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold">
          <label className="flex items-center gap-3">
            <input type="checkbox" className="size-5 accent-brand-700" {...register("isActive")} />
            Show in the shop
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="size-5 accent-brand-700"
              {...register("isFeatured")}
            />
            Feature on the home page
          </label>
        </div>
      </Panel>

      <div className="flex flex-wrap justify-end gap-3">
        <ButtonLink href="/dashboard/my-store" variant="ghost">
          Cancel
        </ButtonLink>
        <Button type="submit" loading={isSubmitting} loadingText="Saving…" disabled={uploading}>
          {product ? "Save changes" : "Add product"}
        </Button>
      </div>
    </form>
  );
}

/** Loads everything the form needs; without `id` it adds a new product. */
export function ProductFormPage({ id }: { id?: string }) {
  const query = useApiQuery(`manager:product-form:${id ?? "new"}`, async (signal) => {
    const [store, categories, product] = await Promise.all([
      managerService.getStore(signal),
      catalogService.listCategories({ signal }),
      id ? managerService.getProduct(id, signal) : null,
    ]);
    return {
      store: store.data.store,
      categories: categories.data.categories as Category[],
      product: product?.data.product ?? null,
    };
  });
  const loaded = query.data;

  // A product's category can have been deactivated since; keep it selectable.
  const own = loaded?.product?.category;
  const categories: CategorySummary[] = loaded?.categories ?? [];
  const choices =
    own && !categories.some((c) => c.id === own.id) ? [...categories, own] : categories;

  return (
    <>
      <PageHeader
        title={id ? "Edit product" : "Add product"}
        description={
          id
            ? "Changes are visible in the shop as soon as you save them."
            : "New products appear in the shop as soon as you add them."
        }
      />
      {query.loading ? (
        <div role="status" aria-label="Loading" className="space-y-6">
          <div className="h-64 animate-pulse rounded-3xl bg-brand-100/50" />
          <div className="h-80 animate-pulse rounded-3xl bg-brand-100/50" />
        </div>
      ) : query.errorStatus === 403 ? (
        <EmptyState
          icon={Store}
          title="No store is assigned to you yet"
          description="You can add products once an administrator has assigned a store to you."
        />
      ) : query.errorStatus === 404 || query.errorStatus === 400 ? (
        <EmptyState
          title="Product not found"
          description="It may have been deleted, or it belongs to another store."
          action={<ButtonLink href="/dashboard/my-store">Back to My Store</ButtonLink>}
        />
      ) : query.error || !loaded ? (
        <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />
      ) : loaded.store.status !== "active" ? (
        <EmptyState
          icon={Store}
          title="Your store is inactive"
          description="Products cannot be changed while the store is inactive. Contact an administrator."
        />
      ) : (
        <ProductForm product={loaded.product} categories={choices} storeName={loaded.store.name} />
      )}
    </>
  );
}
