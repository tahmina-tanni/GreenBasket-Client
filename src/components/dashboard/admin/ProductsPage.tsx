"use client";

import { useApiQuery } from "@/hooks/useApiQuery";
import { useListParams } from "@/hooks/useListParams";
import { toQuery } from "@/lib/query";
import { adminService } from "@/services/dashboard.service";
import { DataTable } from "../DataTable";
import { ListPanel } from "../ListPanel";
import { PageHeader } from "../PageHeader";
import { ACTIVE_OPTIONS, AVAILABILITY_OPTIONS, productColumns } from "../ProductCells";

/** Read-only for administrators: each product is managed by its store's manager. */
export function ProductsPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    store: params.get("store"),
    category: params.get("category"),
    availability: params.get("availability"),
    isActive: params.get("isActive"),
    page: params.page,
    limit: 15,
  };
  const query = useApiQuery(`admin:products:${toQuery(filters)}`, (signal) =>
    adminService.listProducts(filters, signal),
  );
  const options = useApiQuery("admin:product-filters", async (signal) => {
    const [stores, categories] = await Promise.all([
      adminService.listStores({ limit: 50 }, signal),
      adminService.listCategories({}, signal),
    ]);
    const toOption = ({ id, name }: { id: string; name: string }) => ({ value: id, label: name });
    return {
      stores: stores.data.stores.map(toOption),
      categories: categories.data.categories.map(toOption),
    };
  });
  const products = query.data?.data.products ?? [];

  return (
    <>
      <PageHeader
        title="Products"
        description="Every store's products, including hidden ones. Store Managers add and edit the products of their own store."
      />
      <ListPanel
        params={params}
        searchPlaceholder="Search products"
        filters={[
          { name: "store", label: "Store", options: options.data?.stores ?? [] },
          { name: "category", label: "Category", options: options.data?.categories ?? [] },
          { name: "availability", label: "Stock", options: AVAILABILITY_OPTIONS },
          { name: "isActive", label: "Status", options: ACTIVE_OPTIONS },
        ]}
        query={query}
        count={products.length}
        meta={query.data?.meta}
        empty={{
          title: "No products yet",
          description: "Products appear here when Store Managers add them.",
        }}
      >
        <DataTable
          caption="Products"
          rows={products}
          columns={[
            productColumns[0],
            { header: "Store", cell: (product) => product.store?.name ?? "—" },
            ...productColumns.slice(1),
          ]}
        />
      </ListPanel>
    </>
  );
}
