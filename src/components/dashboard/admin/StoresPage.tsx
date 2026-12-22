"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useListParams } from "@/hooks/useListParams";
import { getErrorMessage } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import { toQuery } from "@/lib/query";
import { adminService } from "@/services/dashboard.service";
import type { ManagedStore } from "@/types/catalog";
import { DataTable } from "../DataTable";
import { ListPanel } from "../ListPanel";
import { PageHeader } from "../PageHeader";
import { ActiveBadge } from "../StatusBadge";
import { StoreForm } from "./StoreForm";

export function StoresPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    status: params.get("status"),
    page: params.page,
    limit: 10,
  };
  const query = useApiQuery(`admin:stores:${toQuery(filters)}`, (signal) =>
    adminService.listStores(filters, signal),
  );
  const stores = query.data?.data.stores ?? [];
  /** `null` = closed, `"new"` = creating, otherwise the store being edited. */
  const [editing, setEditing] = useState<ManagedStore | "new" | null>(null);
  const [deactivating, setDeactivating] = useState<ManagedStore | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const setStatus = async (store: ManagedStore, status: ManagedStore["status"]) => {
    setBusyId(store.id);
    try {
      await adminService.updateStore(store.id, { status });
      toast.success(`${store.name} is now ${status}.`);
      setDeactivating(null);
      query.retry();
    } catch (error) {
      toast.error(getErrorMessage(error, "The store could not be updated."));
    } finally {
      setBusyId(null);
    }
  };

  const createButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus aria-hidden className="size-4" /> Create store
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Stores"
        description="Create stores, assign their managers and decide which stores are open in the shop."
        action={createButton}
      />
      <ListPanel
        params={params}
        searchPlaceholder="Search by name, city or address"
        filters={[
          {
            name: "status",
            label: "Status",
            options: [
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
          },
        ]}
        query={query}
        count={stores.length}
        meta={query.data?.meta}
        empty={{
          title: "No stores yet",
          description: "Create the first store, then assign a Store Manager to it.",
          action: createButton,
        }}
      >
        <DataTable
          caption="Stores"
          rows={stores}
          columns={[
            {
              header: "Store",
              cell: (store) => (
                <>
                  <span className="font-semibold">{store.name}</span>
                  <span className="block text-xs text-muted">
                    {store.address}, {store.city}
                  </span>
                </>
              ),
            },
            {
              header: "Manager",
              cell: (store) =>
                store.manager ? (
                  <>
                    {store.manager.name}
                    <span className="block text-xs text-muted">{store.manager.email}</span>
                  </>
                ) : (
                  <span className="text-muted">Not assigned</span>
                ),
            },
            {
              header: "Delivery",
              cell: (store) =>
                store.deliveryCharge > 0 ? formatPrice(store.deliveryCharge) : "Free",
            },
            {
              header: "Status",
              cell: (store) => <ActiveBadge active={store.status === "active"} />,
            },
            {
              header: "Actions",
              align: "right",
              cell: (store) => (
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(store)}
                    aria-label={`Edit ${store.name}`}
                  >
                    <Pencil aria-hidden className="size-3.5" /> Edit
                  </Button>
                  {store.status === "active" ? (
                    <Button variant="ghost" size="sm" onClick={() => setDeactivating(store)}>
                      Deactivate
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      loading={busyId === store.id}
                      onClick={() => void setStatus(store, "active")}
                    >
                      Activate
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </ListPanel>
      {editing && (
        <StoreForm
          store={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            query.retry();
          }}
        />
      )}
      {deactivating && (
        <ConfirmDialog
          title={`Deactivate ${deactivating.name}?`}
          description="The store and all of its products are hidden from the shop, and its manager cannot change them until you activate it again. Existing orders are kept."
          confirmLabel="Deactivate"
          busy={busyId === deactivating.id}
          onConfirm={() => void setStatus(deactivating, "inactive")}
          onClose={() => setDeactivating(null)}
        />
      )}
    </>
  );
}
