"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Pencil, Plus, Store as StoreIcon, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { ProductImage } from "@/components/product/ProductImage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormField, TextAreaField } from "@/components/ui/FormField";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useImageUploads } from "@/hooks/useImageUploads";
import { useListParams } from "@/hooks/useListParams";
import { getErrorMessage } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import { applyFieldErrors } from "@/lib/formErrors";
import { toQuery } from "@/lib/query";
import { ownStoreFormSchema, type OwnStoreFormValues } from "@/lib/validation/dashboard";
import { managerService } from "@/services/dashboard.service";
import type { ManagedProduct, ManagedStore } from "@/types/catalog";
import { DataTable } from "../DataTable";
import { ImageUploader } from "../ImageUploader";
import { ListPanel } from "../ListPanel";
import { PageHeader } from "../PageHeader";
import { ACTIVE_OPTIONS, AVAILABILITY_OPTIONS, productColumns } from "../ProductCells";
import { ActiveBadge } from "../StatusBadge";

const STORE_FIELDS = [
  "description",
  "logo",
  "coverImage",
  "phone",
  "email",
  "address",
  "city",
] as const;

/** The details a manager may change; name, delivery charge and status belong to the admin. */
function OwnStoreForm({
  store,
  onClose,
  onSaved,
}: {
  store: ManagedStore;
  onClose: () => void;
  onSaved: () => void;
}) {
  const uploads = useImageUploads();
  const [uploading, setUploading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OwnStoreFormValues>({
    resolver: zodResolver(ownStoreFormSchema),
    defaultValues: {
      description: store.description ?? "",
      logo: store.logo ?? "",
      coverImage: store.coverImage ?? "",
      phone: store.phone ?? "",
      email: store.email ?? "",
      address: store.address,
      city: store.city,
    },
  });

  const onSubmit = async (values: OwnStoreFormValues) => {
    uploads.keep();
    try {
      await managerService.updateStore(values);
      toast.success("Store details updated.");
      onSaved();
    } catch (error) {
      uploads.unkeep();
      applyFieldErrors(error, STORE_FIELDS, setError);
      toast.error(getErrorMessage(error, "The store could not be updated."));
    }
  };

  return (
    <Modal
      title="Edit store details"
      description="Name, delivery charge and status are managed by an administrator."
      onClose={onClose}
      busy={isSubmitting}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Address" error={errors.address?.message} {...register("address")} />
          <FormField label="City" error={errors.city?.message} {...register("city")} />
          <FormField
            label="Phone (optional)"
            type="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <FormField
            label="Email (optional)"
            type="email"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>
        <TextAreaField
          label="Description (optional)"
          rows={3}
          error={errors.description?.message}
          {...register("description")}
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {(["logo", "coverImage"] as const).map((name) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field }) => (
                <ImageUploader
                  label={name === "logo" ? "Logo (optional)" : "Cover image (optional)"}
                  value={field.value ? [field.value] : []}
                  onChange={(urls) => field.onChange(urls[0] ?? "")}
                  onBusyChange={setUploading}
                  uploads={uploads}
                  error={errors[name]?.message}
                />
              )}
            />
          ))}
        </div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} loadingText="Saving…" disabled={uploading}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function StoreCard({ store, onEdit }: { store: ManagedStore; onEdit: () => void }) {
  return (
    <section
      aria-label="Store details"
      className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-5 shadow-card sm:flex-row sm:items-center sm:p-6"
    >
      <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-700 text-white">
        {store.logo ? (
          <ProductImage src={store.logo} alt="" sizes="4rem" className="bg-white" />
        ) : (
          <StoreIcon aria-hidden className="size-7" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">{store.name}</h2>
          <ActiveBadge active={store.status === "active"} />
        </div>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden className="size-4 shrink-0" /> {store.address}, {store.city}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Truck aria-hidden className="size-4 shrink-0" />
            {store.deliveryCharge > 0
              ? `${formatPrice(store.deliveryCharge)} delivery`
              : "Free delivery"}
          </span>
        </p>
      </div>
      {store.status === "active" && (
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Pencil aria-hidden className="size-3.5" /> Edit details
        </Button>
      )}
    </section>
  );
}

function ProductList({ editable }: { editable: boolean }) {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    availability: params.get("availability"),
    isActive: params.get("isActive"),
    page: params.page,
    limit: 10,
  };
  const query = useApiQuery(`manager:products:${toQuery(filters)}`, (signal) =>
    managerService.listProducts(filters, signal),
  );
  const products = query.data?.data.products ?? [];
  const [deleting, setDeleting] = useState<ManagedProduct | null>(null);
  const [busy, setBusy] = useState(false);

  const remove = async (product: ManagedProduct) => {
    setBusy(true);
    try {
      await managerService.deleteProduct(product.id);
      toast.success(`${product.name} was deleted.`);
      setDeleting(null);
      // Step back when the last product of a later page was deleted.
      if (products.length === 1 && params.page > 1) params.setParams({ page: params.page - 1 });
      else query.retry();
    } catch (error) {
      toast.error(getErrorMessage(error, "The product could not be deleted."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ListPanel
        params={params}
        searchPlaceholder="Search your products"
        filters={[
          { name: "availability", label: "Stock", options: AVAILABILITY_OPTIONS },
          { name: "isActive", label: "Status", options: ACTIVE_OPTIONS },
        ]}
        query={query}
        count={products.length}
        meta={query.data?.meta}
        empty={{
          title: "No products yet",
          description: "Add your first product to start selling.",
          action: editable ? (
            <ButtonLink href="/dashboard/products/new">Add product</ButtonLink>
          ) : undefined,
        }}
      >
        <DataTable
          caption="Products"
          rows={products}
          columns={[
            ...productColumns,
            ...(editable
              ? [
                  {
                    header: "Actions",
                    align: "right" as const,
                    cell: (product: ManagedProduct) => (
                      <div className="flex justify-end gap-2">
                        <ButtonLink
                          href={`/dashboard/products/${product.id}/edit`}
                          variant="outline"
                          size="sm"
                        >
                          <Pencil aria-hidden className="size-3.5" /> Edit
                        </ButtonLink>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="px-3!"
                          onClick={() => setDeleting(product)}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 aria-hidden className="size-4 text-red-600" />
                        </Button>
                      </div>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </ListPanel>
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          description="It disappears from the shop and cannot be restored. Past orders keep their details. To hide it for a while, edit it and turn off “Show in the shop”."
          confirmLabel="Delete product"
          busy={busy}
          onConfirm={() => void remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}

export function MyStorePage() {
  const query = useApiQuery("manager:store", (signal) => managerService.getStore(signal));
  const [editing, setEditing] = useState(false);
  const store = query.data?.data.store;
  const active = store?.status === "active";

  return (
    <>
      <PageHeader
        title="My Store"
        description="Your store's details and every product you sell."
        action={
          active && (
            <ButtonLink href="/dashboard/products/new">
              <Plus aria-hidden className="size-4" /> Add product
            </ButtonLink>
          )
        }
      />
      {query.loading ? (
        <div
          role="status"
          aria-label="Loading your store"
          className="h-28 animate-pulse rounded-3xl bg-brand-100/50"
        />
      ) : query.errorStatus === 403 ? (
        <EmptyState
          icon={StoreIcon}
          title="No store is assigned to you yet"
          description="An administrator assigns each store to its manager. Come back once that is done."
        />
      ) : !store ? (
        <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />
      ) : (
        <>
          <StoreCard store={store} onEdit={() => setEditing(true)} />
          {!active && (
            <p className="rounded-2xl bg-citrus-100 px-5 py-4 text-sm text-citrus-700">
              Your store is inactive, so it is hidden from the shop and cannot be changed. Contact
              an administrator.
            </p>
          )}
          <ProductList editable={active} />
        </>
      )}
      {editing && store && (
        <OwnStoreForm
          store={store}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            query.retry();
          }}
        />
      )}
    </>
  );
}
