"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProductImage } from "@/components/product/ProductImage";
import { Button } from "@/components/ui/Button";
import { FormField, TextAreaField } from "@/components/ui/FormField";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useImageUploads } from "@/hooks/useImageUploads";
import { useListParams } from "@/hooks/useListParams";
import { getErrorMessage } from "@/lib/api/client";
import { applyFieldErrors } from "@/lib/formErrors";
import { toQuery } from "@/lib/query";
import { categoryFormSchema, type CategoryFormValues } from "@/lib/validation/dashboard";
import { adminService } from "@/services/dashboard.service";
import type { Category } from "@/types/catalog";
import { DataTable } from "../DataTable";
import { ImageUploader } from "../ImageUploader";
import { ListPanel } from "../ListPanel";
import { PageHeader } from "../PageHeader";
import { ACTIVE_OPTIONS } from "../ProductCells";
import { ActiveBadge } from "../StatusBadge";

function CategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category: Category | null;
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
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      image: category?.image ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const onSubmit = async (values: CategoryFormValues) => {
    uploads.keep();
    try {
      if (category) await adminService.updateCategory(category.id, values);
      else await adminService.createCategory(values);
      toast.success(category ? "Category updated." : "Category created.");
      onSaved();
    } catch (error) {
      uploads.unkeep();
      applyFieldErrors(error, ["name", "description", "image"], setError);
      toast.error(getErrorMessage(error, "The category could not be saved."));
    }
  };

  return (
    <Modal
      title={category ? "Edit category" : "Create category"}
      onClose={onClose}
      busy={isSubmitting}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField label="Name" error={errors.name?.message} {...register("name")} />
        <TextAreaField
          label="Description (optional)"
          rows={3}
          error={errors.description?.message}
          {...register("description")}
        />
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <ImageUploader
              label="Image (optional)"
              value={field.value ? [field.value] : []}
              onChange={(urls) => field.onChange(urls[0] ?? "")}
              onBusyChange={setUploading}
              uploads={uploads}
              error={errors.image?.message}
            />
          )}
        />
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-5 accent-brand-700"
            {...register("isActive")}
          />
          <span>
            <span className="font-semibold">Active</span>
            <span className="block text-muted">
              An inactive category and its products are hidden from the shop.
            </span>
          </span>
        </label>
        <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} loadingText="Saving…" disabled={uploading}>
            {category ? "Save changes" : "Create category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function CategoriesPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    isActive: params.get("isActive"),
    page: params.page,
    limit: 10,
  };
  const query = useApiQuery(`admin:categories:${toQuery(filters)}`, (signal) =>
    adminService.listCategories(filters, signal),
  );
  const categories = query.data?.data.categories ?? [];
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const run = async (category: Category, action: () => Promise<unknown>, done: string) => {
    setBusyId(category.id);
    try {
      await action();
      toast.success(done);
      query.retry();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
      setDeleting(null);
    }
  };

  const createButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus aria-hidden className="size-4" /> Create category
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Categories"
        description="Group the products in the shop. A category that still has products can be deactivated but not deleted."
        action={createButton}
      />
      <ListPanel
        params={params}
        searchPlaceholder="Search categories"
        filters={[{ name: "isActive", label: "Status", options: ACTIVE_OPTIONS }]}
        query={query}
        count={categories.length}
        meta={query.data?.meta}
        empty={{
          title: "No categories yet",
          description: "Store Managers need at least one category to add products.",
          action: createButton,
        }}
      >
        <DataTable
          caption="Categories"
          rows={categories}
          columns={[
            {
              header: "Category",
              cell: (category) => (
                <div className="flex items-center justify-end gap-3 lg:justify-start">
                  <span className="relative order-last size-12 shrink-0 overflow-hidden rounded-xl border border-line bg-cream lg:order-first">
                    <ProductImage src={category.image} alt="" sizes="3rem" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{category.name}</span>
                    {category.description && (
                      <span className="line-clamp-1 text-xs text-muted">
                        {category.description}
                      </span>
                    )}
                  </span>
                </div>
              ),
            },
            { header: "Products", cell: (category) => category.productCount ?? 0 },
            {
              header: "Status",
              cell: (category) => <ActiveBadge active={category.isActive} />,
            },
            {
              header: "Actions",
              align: "right",
              cell: (category) => {
                const inUse = (category.productCount ?? 0) > 0;
                return (
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditing(category)}
                      aria-label={`Edit ${category.name}`}
                    >
                      <Pencil aria-hidden className="size-3.5" /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      loading={busyId === category.id && !deleting}
                      onClick={() =>
                        void run(
                          category,
                          () =>
                            adminService.updateCategory(category.id, {
                              isActive: !category.isActive,
                            }),
                          `${category.name} is now ${category.isActive ? "inactive" : "active"}.`,
                        )
                      }
                    >
                      {category.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-3!"
                      disabled={inUse}
                      onClick={() => setDeleting(category)}
                      aria-label={`Delete ${category.name}`}
                      title={inUse ? "Has products; deactivate it instead" : "Delete"}
                    >
                      <Trash2 aria-hidden className="size-4 text-red-600" />
                    </Button>
                  </div>
                );
              },
            },
          ]}
        />
      </ListPanel>
      {editing && (
        <CategoryForm
          category={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            query.retry();
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          description="This cannot be undone. Categories with products are never deleted."
          confirmLabel="Delete category"
          busy={busyId === deleting.id}
          onConfirm={() =>
            void run(
              deleting,
              () => adminService.deleteCategory(deleting.id),
              `${deleting.name} was deleted.`,
            )
          }
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
