"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useListParams } from "@/hooks/useListParams";
import { getErrorMessage } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";
import { adminService } from "@/services/dashboard.service";
import type { ManagerAccount } from "@/types/dashboard";
import { DataTable } from "../DataTable";
import { ListPanel } from "../ListPanel";
import { PageHeader } from "../PageHeader";
import { ActiveBadge } from "../StatusBadge";

export function ManagersPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    status: params.get("status"),
    page: params.page,
    limit: 15,
  };
  const query = useApiQuery(`admin:managers:${toQuery(filters)}`, (signal) =>
    adminService.listManagers(filters, signal),
  );
  const managers = query.data?.data.managers ?? [];
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deactivating, setDeactivating] = useState<ManagerAccount | null>(null);

  const setStatus = async (manager: ManagerAccount, status: "active" | "inactive") => {
    setBusyId(manager.id);
    try {
      await adminService.setManagerStatus(manager.id, status);
      toast.success(`${manager.name} is now ${status}.`);
      setDeactivating(null);
      query.retry();
    } catch (error) {
      toast.error(getErrorMessage(error, "The account could not be updated."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Store managers"
        description="Registered Store Manager accounts. Assign a manager to a store from the Stores page."
      />
      <ListPanel
        params={params}
        searchPlaceholder="Search by name or email"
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
        count={managers.length}
        meta={query.data?.meta}
        empty={{
          title: "No store managers yet",
          description: "People who register as a Store Manager are listed here.",
        }}
      >
        <DataTable
          caption="Store managers"
          rows={managers}
          columns={[
            {
              header: "Manager",
              cell: (manager) => (
                <>
                  <span className="font-semibold">{manager.name}</span>
                  <span className="block text-xs text-muted">{manager.email}</span>
                </>
              ),
            },
            { header: "Store", cell: (manager) => manager.store?.name ?? "Not assigned" },
            {
              header: "Last sign-in",
              cell: (manager) => (manager.lastLoginAt ? formatDate(manager.lastLoginAt) : "Never"),
            },
            {
              header: "Status",
              cell: (manager) => <ActiveBadge active={manager.status === "active"} />,
            },
            {
              header: "Actions",
              align: "right",
              cell: (manager) =>
                manager.status === "active" ? (
                  <Button variant="outline" size="sm" onClick={() => setDeactivating(manager)}>
                    Deactivate
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    loading={busyId === manager.id}
                    onClick={() => void setStatus(manager, "active")}
                  >
                    Activate
                  </Button>
                ),
            },
          ]}
        />
      </ListPanel>
      {deactivating && (
        <ConfirmDialog
          title={`Deactivate ${deactivating.name}?`}
          description="They are signed out everywhere and cannot sign in until you activate the account again. Their store and products stay online."
          confirmLabel="Deactivate"
          busy={busyId === deactivating.id}
          onConfirm={() => void setStatus(deactivating, "inactive")}
          onClose={() => setDeactivating(null)}
        />
      )}
    </>
  );
}
