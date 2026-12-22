"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormField, SelectField, TextAreaField } from "@/components/ui/FormField";
import { Modal } from "@/components/ui/Modal";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useImageUploads } from "@/hooks/useImageUploads";
import { getErrorMessage } from "@/lib/api/client";
import { applyFieldErrors } from "@/lib/formErrors";
import { storeFormSchema, type StoreFormValues } from "@/lib/validation/dashboard";
import { adminService } from "@/services/dashboard.service";
import type { ManagedStore } from "@/types/catalog";
import { ImageUploader } from "../ImageUploader";

const FIELDS = [
  "name",
  "description",
  "logo",
  "coverImage",
  "phone",
  "email",
  "address",
  "city",
  "deliveryCharge",
  "status",
  "manager",
] as const;

/** Creates a store, or edits the given one (including its manager and status). */
export function StoreForm({
  store,
  onClose,
  onSaved,
}: {
  store: ManagedStore | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const uploads = useImageUploads();
  const [uploading, setUploading] = useState(false);
  const managers = useApiQuery("admin:assignable-managers", (signal) =>
    adminService.assignableManagers(signal),
  );
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: {
      name: store?.name ?? "",
      description: store?.description ?? "",
      logo: store?.logo ?? "",
      coverImage: store?.coverImage ?? "",
      phone: store?.phone ?? "",
      email: store?.email ?? "",
      address: store?.address ?? "",
      city: store?.city ?? "",
      deliveryCharge: String(store?.deliveryCharge ?? 60),
      status: store?.status ?? "active",
      manager: store?.manager?.id ?? "",
    },
  });

  // A manager can run one store only; the current manager stays selectable, even if inactive.
  const current = store?.manager ?? null;
  const available = (managers.data?.data.managers ?? []).filter(
    (manager) => !manager.store && manager.id !== current?.id,
  );

  const onSubmit = async (values: StoreFormValues) => {
    const { manager, ...fields } = values;
    const input = {
      ...fields,
      deliveryCharge: Number(values.deliveryCharge),
      // Sent only when changed: the API checks that a newly assigned manager is active.
      ...(manager === (current?.id ?? "") ? {} : { manager }),
    };
    uploads.keep();
    try {
      if (store) await adminService.updateStore(store.id, input);
      else await adminService.createStore(input);
      toast.success(store ? "Store updated." : "Store created.");
      onSaved();
    } catch (error) {
      uploads.unkeep();
      applyFieldErrors(error, FIELDS, setError);
      toast.error(getErrorMessage(error, "The store could not be saved."));
    }
  };

  return (
    <Modal
      title={store ? "Edit store" : "Create store"}
      description={store ? store.name : "Add a store and, if you like, assign its manager now."}
      onClose={onClose}
      busy={isSubmitting}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Store name" error={errors.name?.message} {...register("name")} />
          <FormField label="City" error={errors.city?.message} {...register("city")} />
        </div>
        <FormField label="Address" error={errors.address?.message} {...register("address")} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
          <FormField
            label="Delivery charge (BDT)"
            inputMode="decimal"
            error={errors.deliveryCharge?.message}
            {...register("deliveryCharge")}
          />
          <SelectField
            label="Status"
            error={errors.status?.message}
            hint="An inactive store and its products are hidden from the shop."
            {...register("status")}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </SelectField>
        </div>
        {/* Rendered once the choices are loaded, so the current manager stays selected. */}
        <SelectField
          key={managers.loading ? "loading" : "ready"}
          label="Store manager"
          disabled={managers.loading}
          error={errors.manager?.message ?? managers.error}
          hint={
            managers.loading
              ? "Loading managers…"
              : "Only active managers without a store can be assigned."
          }
          {...register("manager")}
        >
          <option value="">No manager</option>
          {current && (
            <option value={current.id}>
              {current.name} ({current.email})
            </option>
          )}
          {available.map((manager) => (
            <option key={manager.id} value={manager.id}>
              {manager.name} ({manager.email})
            </option>
          ))}
        </SelectField>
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
            {store ? "Save changes" : "Create store"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
